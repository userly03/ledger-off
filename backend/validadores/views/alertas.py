# validadores/views/alertas.py
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from django.db.models import Avg

from ..models import AlertaPrecio, Revision, HistorialValidacion
from ..serializers import AlertaPrecioSerializer, AlertaDashboardSerializer
from usuarios.permissions import IsValidador
from funcionarios.services.consultas_precios import consultar_precio_mercadolibre, consultar_precio_inei, consultar_precio_osce

from funcionarios.services.apis_gubernamentales import (
    consultar_seace,
    consultar_indicadores_inei
)

from funcionarios.services.consultas_precios import (
    consultar_precio_mercadolibre, 
    consultar_precio_inei, 
    consultar_precio_osce
)

class AlertaPrecioViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestionar alertas de precio
    """
    queryset = AlertaPrecio.objects.select_related('proyecto').all()
    serializer_class = AlertaPrecioSerializer
    permission_classes = [IsAuthenticated, IsValidador]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['nivel_alerta', 'categoria', 'revisada', 'proyecto']
    search_fields = ['descripcion', 'item_referencia', 'proyecto__nombre']
    ordering_fields = ['fecha_alerta', 'desviacion_porcentual']
    ordering = ['-fecha_alerta']

    def get_queryset(self):
        """
        Filtrar alertas por proyectos que el validador está revisando
        """
        queryset = super().get_queryset()
        
        if self.request.user.groups.filter(name='VALIDADOR').exists():
            # Alertas de proyectos que el validador está revisando
            proyectos_del_validador = Revision.objects.filter(
                validador=self.request.user
            ).values_list('proyecto_id', flat=True)
            
            queryset = queryset.filter(proyecto_id__in=proyectos_del_validador)
        
        return queryset

    @action(detail=False, methods=['post'])
    def analizar_precios(self, request):
        """
        Endpoint para analizar precios usando APIs externas
        POST /api/validadores/alertas/analizar-precios/
        """
        proyecto_id = request.data.get('proyecto_id')
        categoria = request.data.get('categoria')
        items = request.data.get('items', [])

        if not proyecto_id or not categoria:
            return Response(
                {'error': 'proyecto_id y categoria son requeridos'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Verificar que el validador tiene acceso al proyecto
        try:
            revision = Revision.objects.get(
                proyecto_id=proyecto_id,
                validador=request.user
            )
        except Revision.DoesNotExist:
            return Response(
                {'error': 'No tiene permisos para analizar precios de este proyecto'},
                status=status.HTTP_403_FORBIDDEN
            )

        alertas_generadas = []
        fuentes_consultadas = []

        for item in items:
            item_nombre = item.get('nombre')
            precio_proyecto = item.get('precio')
            
            if not item_nombre or not precio_proyecto:
                continue

            # Consultar APIs externas
            precios_mercado = []
            
            try:
                # Consultar MercadoLibre
                precio_ml = consultar_precio_mercadolibre(item_nombre)
                if precio_ml:
                    precios_mercado.append(('MercadoLibre', precio_ml))
                    fuentes_consultadas.append('MercadoLibre')
            except Exception as e:
                print(f"Error consultando MercadoLibre: {e}")

            try:
                # Consultar INEI
                precio_inei = consultar_precio_inei(item_nombre, categoria)
                if precio_inei:
                    precios_mercado.append(('INEI', precio_inei))
                    fuentes_consultadas.append('INEI')
            except Exception as e:
                print(f"Error consultando INEI: {e}")

            try:
                # Consultar OSCE
                precio_osce = consultar_precio_osce(item_nombre)
                if precio_osce:
                    precios_mercado.append(('OSCE', precio_osce))
                    fuentes_consultadas.append('OSCE')
            except Exception as e:
                print(f"Error consultando OSCE: {e}")

            if precios_mercado:
                # Calcular precio promedio
                precios = [precio for _, precio in precios_mercado]
                precio_promedio = sum(precios) / len(precios)
                
                # Calcular desviación
                desviacion = ((precio_proyecto - precio_promedio) / precio_promedio) * 100
                
                # Crear alerta si la desviación es significativa (>15%)
                if abs(desviacion) > 15:  # Corregí para considerar desviaciones positivas y negativas
                    alerta = AlertaPrecio.objects.create(
                        proyecto_id=proyecto_id,
                        categoria=categoria,
                        descripcion=f"Precio de {item_nombre} supera en {desviacion:.1f}% el promedio de mercado",
                        precio_promedio=precio_promedio,
                        precio_detectado=precio_proyecto,
                        desviacion_porcentual=desviacion,
                        fuente_api='multiple',
                        nivel_alerta='critico' if abs(desviacion) > 25 else 'alerta',
                        item_referencia=item_nombre
                    )
                    alertas_generadas.append(AlertaDashboardSerializer(alerta).data)

        # Registrar en historial
        if alertas_generadas:
            HistorialValidacion.objects.create(
                revision=revision,
                accion='alerta_generada',
                usuario=request.user,
                descripcion=f'Generadas {len(alertas_generadas)} alertas de precio',
                datos_nuevos={'alertas_generadas': len(alertas_generadas)}
            )

        return Response({
            'alertas_generadas': alertas_generadas,
            'total_alertas': len(alertas_generadas),
            'fuentes_consultadas': list(set(fuentes_consultadas))
        })

    @action(detail=True, methods=['post'])
    def marcar_revisada(self, request, pk=None):
        """
        Endpoint para marcar alerta como revisada
        POST /api/validadores/alertas/{id}/marcar-revisada/
        """
        alerta = self.get_object()
        alerta.revisada = True
        alerta.save()

        # Registrar en historial
        HistorialValidacion.objects.create(
            accion='alerta_revisada',
            usuario=request.user,
            descripcion=f'Alerta de precio revisada: {alerta.descripcion}',
            datos_nuevos={'alerta_id': alerta.id, 'revisada': True}
        )

        serializer = self.get_serializer(alerta)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def resumen(self, request):
        """
        Endpoint para resumen de alertas
        GET /api/validadores/alertas/resumen/
        """
        alertas = self.get_queryset()
        
        resumen = {
            'total_alertas': alertas.count(),
            'alertas_criticas': alertas.filter(nivel_alerta='critico').count(),
            'alertas_normales': alertas.filter(nivel_alerta='alerta').count(),
            'alertas_revisadas': alertas.filter(revisada=True).count(),
            'alertas_pendientes': alertas.filter(revisada=False).count(),
            'desviacion_promedio': alertas.aggregate(
                avg_desviacion=Avg('desviacion_porcentual')
            )['avg_desviacion'] or 0,
        }

        return Response(resumen)