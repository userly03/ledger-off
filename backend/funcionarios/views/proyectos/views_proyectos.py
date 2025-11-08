# funcionarios/views/proyectos/views_proyectos.py
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Count, Sum, Avg

from ..base import BaseViewSet, FiltrosComunesMixin, PropietarioFilterMixin, AuditoriaMixin
from ..permisos import PERMISOS_POR_DEFECTO, PermisosProyectoCompletos
from ...models import Proyecto
from ...serializers import (
    ProyectoCreateSerializer, ProyectoListSerializer, 
    ProyectoDetailSerializer, ProyectoUpdateSerializer,
    ProyectoStatsSerializer, SIAFValidationSerializer
)
from funcionarios.services.project_hash import generar_hash_proyecto



class ProyectoViewSet(FiltrosComunesMixin, PropietarioFilterMixin, 
                      AuditoriaMixin, viewsets.ModelViewSet):
    """
    ViewSet para gestión de proyectos por funcionarios públicos
    """
    permission_classes = [PermisosProyectoCompletos]
    queryset = Proyecto.objects.all()
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nombre', 'codigo_siaf', 'codigo_snip', 'region', 'distrito']
    filterset_fields = ['estado', 'sector', 'region', 'fase_proyecto']
    ordering_fields = ['created_at', 'updated_at', 'presupuesto_total', 'avance_fisico']
    ordering = ['-created_at']

    def get_queryset(self):
        """
        Los funcionarios solo pueden ver sus propios proyectos con relaciones optimizadas
        """
        queryset = super().get_queryset()
        
        # Aplicar prefetch_related para optimizar consultas
        queryset = queryset.select_related(
            'creado_por', 'funcionario_responsable'
        ).prefetch_related(
            'distribucion_anual', 'entregables_clave', 'fuentes_financiamiento',
            'validadores', 'documentos', 'avances', 'compras'
        ).distinct()

        # Filtrar por alerta si se especifica
        alerta = self.request.query_params.get('alerta')
        if alerta:
            if alerta == 'rojo':
                queryset = queryset.filter(estado='bloqueado')
            elif alerta == 'amarillo':
                queryset = queryset.filter(estado='en_revision')
            elif alerta == 'verde':
                queryset = queryset.filter(estado__in=['en_ejecucion', 'completado'])

        return queryset

    def get_serializer_class(self):
        """
        Usar diferentes serializers según la acción
        """
        if self.action == 'create':
            return ProyectoCreateSerializer
        elif self.action == 'list':
            return ProyectoListSerializer
        elif self.action in ['retrieve', 'update', 'partial_update']:
            return ProyectoDetailSerializer
        return ProyectoListSerializer

    def perform_create(self, serializer):
        """
        Asignar automáticamente el usuario autenticado como creador
        """
        proyecto = serializer.save(creado_por=self.request.user)
        
        # Registrar auditoría
        self.registrar_auditoria(
            accion='CREAR_PROYECTO',
            entidad_tipo='proyecto',
            entidad_id=proyecto.id,
            detalles=f"Proyecto {proyecto.nombre} creado con código SIAF {proyecto.codigo_siaf}"
        )

    def create(self, request, *args, **kwargs):
        """
        Crear un nuevo proyecto con manejo de errores mejorado
        """
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            self.perform_create(serializer)
            headers = self.get_success_headers(serializer.data)
            
            return Response(
                ProyectoDetailSerializer(serializer.instance).data,
                status=status.HTTP_201_CREATED,
                headers=headers
            )
        except Exception as e:
            return Response(
                {'error': f'Error al crear proyecto: {str(e)}'},
                status=status.HTTP_400_BAD_REQUEST
            )

    # ACCIONES PERSONALIZADAS

    @action(detail=True, methods=['get'])
    def estadisticas(self, request, pk=None):
        """
        Obtener estadísticas detalladas del proyecto
        """
        proyecto = self.get_object()
        
        stats = {
            'documentos_totales': proyecto.documentos.count(),
            'documentos_validados': proyecto.documentos.filter(estado='validado').count(),
            'avances_registrados': proyecto.avances.count(),
            'compras_totales': proyecto.compras.count(),
            'compras_validadas': proyecto.compras.filter(estado='validado').count(),
            'compras_con_alerta': proyecto.compras.filter(alerta__in=['amarillo', 'rojo']).count(),
            'presupuesto_ejecutado': proyecto.compras.aggregate(
                total=Sum('precio_total')
            )['total'] or 0,
            'validadores_asignados': proyecto.validadores.count(),
        }
        
        return Response(stats)

    @action(detail=False, methods=['get'])
    def resumen_global(self, request):
        """
        Resumen global de todos los proyectos del funcionario
        """
        proyectos = self.get_queryset()
        
        stats = {
            'total_proyectos': proyectos.count(),
            'proyectos_activos': proyectos.filter(estado='en_ejecucion').count(),
            'proyectos_revision': proyectos.filter(estado='en_revision').count(),
            'proyectos_bloqueados': proyectos.filter(estado='bloqueado').count(),
            'presupuesto_total': proyectos.aggregate(
                total=Sum('presupuesto_total')
            )['total'] or 0,
            'avance_promedio': proyectos.aggregate(
                promedio=Avg('avance_fisico')
            )['promedio'] or 0,
            'proyectos_con_alerta': proyectos.filter(
                estado__in=['en_revision', 'bloqueado']
            ).count(),
        }
        
        serializer = ProyectoStatsSerializer(stats)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def validar_siaf(self, request):
        """
        Validar código SIAF y presupuesto con sistema SIAF
        """
        serializer = SIAFValidationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        return Response(serializer.validated_data)

    @action(detail=True, methods=['post'])
    def generar_hash_fractal(self, request, pk=None):
        """
        Generar o regenerar hash fractal del proyecto
        """
        proyecto = self.get_object()
        
        # Verificar que el proyecto tenga todos los datos necesarios
        campos_requeridos = ['nombre', 'codigo_siaf', 'presupuesto_total', 'funcionario_responsable']
        campos_faltantes = [campo for campo in campos_requeridos if not getattr(proyecto, campo)]
        
        if campos_faltantes:
            return Response(
                {'error': f'Campos requeridos faltantes: {", ".join(campos_faltantes)}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            proyecto.generar_hash_fractal()
            proyecto.save()
            
            # Registrar auditoría
            self.registrar_auditoria(
                usuario=request.user,
                accion='GENERAR_HASH_FRACTAL',
                entidad_tipo='proyecto',
                entidad_id=proyecto.id,
                detalles=f"Hash fractal generado para proyecto {proyecto.nombre}"
            )
            
            return Response({
                'hash_fractal': proyecto.hash_fractal,
                'timestamp': proyecto.timestamp_hash,
                'mensaje': 'Hash fractal generado exitosamente'
            })
        except Exception as e:
            return Response(
                {'error': f'Error al generar hash fractal: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=True, methods=['post'])
    def actualizar_avance(self, request, pk=None):
        """
        Actualizar avance físico del proyecto
        """
        proyecto = self.get_object()
        nuevo_avance = request.data.get('avance_fisico')
        
        if nuevo_avance is None:
            return Response(
                {'error': 'El campo avance_fisico es requerido'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            nuevo_avance = float(nuevo_avance)
            if not (0 <= nuevo_avance <= 100):
                return Response(
                    {'error': 'El avance debe estar entre 0 y 100'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            proyecto.avance_fisico = nuevo_avance
            proyecto.save()
            
            # Registrar auditoría
            self.registrar_auditoria(
                usuario=request.user,
                accion='ACTUALIZAR_AVANCE',
                entidad_tipo='proyecto',
                entidad_id=proyecto.id,
                detalles=f"Avance actualizado a {nuevo_avance}% para proyecto {proyecto.nombre}"
            )
            
            return Response({
                'avance_fisico': proyecto.avance_fisico,
                'mensaje': 'Avance actualizado exitosamente'
            })
        except ValueError:
            return Response(
                {'error': 'El avance debe ser un número válido'},
                status=status.HTTP_400_BAD_REQUEST
            )

    # Métodos de la clase base
    def get_entidad_tipo(self):
        return 'proyecto'

    def get_entidad_nombre(self):
        return 'Proyecto'

    def get_nombre_instancia(self, instance):
        return instance.nombre