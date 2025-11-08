# validadores/views/api_views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count, Avg, Q
from datetime import datetime, timedelta

from ..models import Revision, AlertaPrecio, HistorialValidacion
from ..serializers import RevisionDashboardSerializer
from usuarios.permissions import IsValidador



class DashboardView(APIView):
    """
    Vista para el dashboard principal del validador
    GET /api/validadores/dashboard/
    """
    permission_classes = [IsAuthenticated, IsValidador]
    
    def get(self, request):
        user = request.user
        hoy = datetime.now().date()
        hace_30_dias = hoy - timedelta(days=30)
        
        # Obtener estadísticas de revisiones
        revisiones_stats = Revision.objects.filter(
            validador=user
        ).aggregate(
            total=Count('id'),
            pendientes=Count('id', filter=Q(estado_w_de_n='pendiente')),
            aprobadas=Count('id', filter=Q(resultado='aprobado')),
            observadas=Count('id', filter=Q(resultado='observado')),
            rechazadas=Count('id', filter=Q(resultado='rechazado')),
            score_riesgo_promedio=Avg('score_riesgo'),
            score_precio_promedio=Avg('score_precio')
        )
        
        # Obtener estadísticas de alertas
        alertas_stats = AlertaPrecio.objects.filter(
            proyecto__revisiones__validador=user
        ).aggregate(
            total=Count('id'),
            criticas=Count('id', filter=Q(nivel_alerta='critico')),
            alertas=Count('id', filter=Q(nivel_alerta='alerta')),
            revisadas=Count('id', filter=Q(revisada=True)),
            pendientes=Count('id', filter=Q(revisada=False))
        )
        
        # Obtener actividad reciente
        actividad_reciente = HistorialValidacion.objects.filter(
            usuario=user,
            timestamp__date__gte=hace_30_dias
        ).values('timestamp__date').annotate(
            total=Count('id')
        ).order_by('timestamp__date')
        
        # Proyectos recientes
        proyectos_recientes = Revision.objects.filter(
            validador=user
        ).select_related('proyecto').order_by('-fecha_revision')[:5]
        
        data = {
            'resumen': {
                'revisiones': {
                    'total': revisiones_stats['total'] or 0,
                    'pendientes': revisiones_stats['pendientes'] or 0,
                    'aprobadas': revisiones_stats['aprobadas'] or 0,
                    'observadas': revisiones_stats['observadas'] or 0,
                    'rechazadas': revisiones_stats['rechazadas'] or 0,
                    'score_riesgo_promedio': float(revisiones_stats['score_riesgo_promedio'] or 0),
                    'score_precio_promedio': float(revisiones_stats['score_precio_promedio'] or 0),
                },
                'alertas': {
                    'total': alertas_stats['total'] or 0,
                    'criticas': alertas_stats['criticas'] or 0,
                    'alertas': alertas_stats['alertas'] or 0,
                    'revisadas': alertas_stats['revisadas'] or 0,
                    'pendientes': alertas_stats['pendientes'] or 0,
                },
                'eficiencia': self._calcular_eficiencia(user),
            },
            'actividad_reciente': list(actividad_reciente),
            'proyectos_recientes': RevisionDashboardSerializer(proyectos_recientes, many=True).data,
        }
        
        return Response(data)
    
    def _calcular_eficiencia(self, user):
        """Calcula la eficiencia del validador"""
        total_revisiones = Revision.objects.filter(validador=user).count()
        if total_revisiones == 0:
            return 0
        
        revisiones_completadas = Revision.objects.filter(
            validador=user,
            estado_w_de_n__in=['aprobado', 'observado', 'rechazado']
        ).count()
        
        return round((revisiones_completadas / total_revisiones) * 100, 2)


class ProyectosEnRevisionView(APIView):
    """
    Vista para obtener proyectos en revisión con detalles
    GET /api/validadores/proyectos/en-revision/
    """
    permission_classes = [IsAuthenticated, IsValidador]
    
    def get(self, request):
        user = request.user
        
        # Obtener proyectos en revisión del validador
        proyectos_en_revision = Revision.objects.filter(
            validador=user,
            estado_w_de_n__in=['pendiente', 'en_revision']
        ).select_related('proyecto').distinct()
        
        serializer = RevisionDashboardSerializer(proyectos_en_revision, many=True)
        
        return Response(serializer.data)


class AnalisisPreciosMasivoView(APIView):
    """
    Vista para análisis masivo de precios en múltiples proyectos
    POST /api/validadores/analisis-precios-masivo/
    """
    permission_classes = [IsAuthenticated, IsValidador]
    
    def post(self, request):
        user = request.user
        proyecto_ids = request.data.get('proyecto_ids', [])
        categorias = request.data.get('categorias', [])
        
        if not proyecto_ids:
            return Response(
                {'error': 'proyecto_ids es requerido'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Verificar que el validador tiene acceso a los proyectos
        proyectos_accesibles = Revision.objects.filter(
            proyecto_id__in=proyecto_ids,
            validador=user
        ).values_list('proyecto_id', flat=True)
        
        proyectos_no_accesibles = set(proyecto_ids) - set(proyectos_accesibles)
        if proyectos_no_accesibles:
            return Response(
                {'error': f'No tiene acceso a los proyectos: {list(proyectos_no_accesibles)}'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        resultados = []
        total_alertas_generadas = 0
        
        for proyecto_id in proyectos_accesibles:
            # Aquí se implementaría el análisis masivo de precios
            # Por ahora retornamos datos de ejemplo
            resultado_proyecto = {
                'proyecto_id': proyecto_id,
                'alertas_generadas': 0,
                'categorias_analizadas': categorias,
                'estado': 'completado'
            }
            resultados.append(resultado_proyecto)
        
        # Registrar en historial
        HistorialValidacion.objects.create(
            accion='alerta_generada',
            usuario=user,
            descripcion=f'Análisis masivo de precios en {len(proyectos_accesibles)} proyectos',
            datos_nuevos={
                'proyectos_analizados': len(proyectos_accesibles),
                'categorias': categorias,
                'total_alertas': total_alertas_generadas
            }
        )
        
        return Response({
            'resultados': resultados,
            'total_proyectos_analizados': len(proyectos_accesibles),
            'total_alertas_generadas': total_alertas_generadas
        })