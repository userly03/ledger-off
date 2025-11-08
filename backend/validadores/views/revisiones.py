# validadores/views/revisiones.py
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from django.db.models import Q, Avg
from django.utils import timezone
from datetime import timedelta

from ..models import Revision, HistorialValidacion
from ..serializers import RevisionSerializer, RevisionDashboardSerializer
from usuarios.permissions import IsValidador


class RevisionViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestionar revisiones de validadores
    """
    queryset = Revision.objects.select_related('proyecto', 'validador').all()
    serializer_class = RevisionSerializer
    permission_classes = [IsAuthenticated, IsValidador]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['resultado', 'estado_w_de_n', 'proyecto__estado']
    search_fields = ['proyecto__nombre', 'proyecto__codigoSIAF', 'comentario']
    ordering_fields = ['fecha_revision', 'score_riesgo', 'score_precio']
    ordering = ['-fecha_revision']

    def get_queryset(self):
        """
        Filtrar revisiones por validador autenticado
        """
        queryset = super().get_queryset()
        
        # Si es validador, solo ver sus propias revisiones
        if self.request.user.groups.filter(name='VALIDADOR').exists():
            queryset = queryset.filter(validador=self.request.user)
        
        return queryset

    def perform_create(self, serializer):
        """
        Crear revisión automáticamente asignando el validador autenticado
        """
        serializer.save(validador=self.request.user)

    @action(detail=False, methods=['get'])
    def proyectos_en_revision(self, request):
        """
        Endpoint personalizado: Listar proyectos en revisión asignados al validador
        GET /api/validadores/revisiones/proyectos-en-revision/
        """
        proyectos_en_revision = self.get_queryset().filter(
            Q(estado_w_de_n='pendiente') | Q(estado_w_de_n='en_revision')
        ).select_related('proyecto').distinct()

        serializer = RevisionDashboardSerializer(proyectos_en_revision, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def aprobar_revision(self, request, pk=None):
        """
        Endpoint para aprobar una revisión
        POST /api/validadores/revisiones/{id}/aprobar/
        """
        revision = self.get_object()
        
        if revision.validador != request.user:
            return Response(
                {'error': 'No tiene permisos para aprobar esta revisión'},
                status=status.HTTP_403_FORBIDDEN
            )

        revision.resultado = 'aprobado'
        revision.estado_w_de_n = 'aprobado'
        revision.save()

        # Registrar en historial
        HistorialValidacion.objects.create(
            revision=revision,
            accion='aprobacion',
            usuario=request.user,
            descripcion=f'Revisión aprobada por {request.user.get_full_name()}',
            datos_nuevos={'resultado': 'aprobado'}
        )

        serializer = self.get_serializer(revision)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def observar_revision(self, request, pk=None):
        """
        Endpoint para observar una revisión
        POST /api/validadores/revisiones/{id}/observar/
        """
        revision = self.get_object()
        comentario = request.data.get('comentario', '')

        if not comentario.strip():
            return Response(
                {'error': 'El comentario es obligatorio para observaciones'},
                status=status.HTTP_400_BAD_REQUEST
            )

        revision.resultado = 'observado'
        revision.estado_w_de_n = 'observado'
        revision.comentario = comentario
        revision.save()

        # Registrar en historial
        HistorialValidacion.objects.create(
            revision=revision,
            accion='observacion',
            usuario=request.user,
            descripcion=f'Revisión observada: {comentario}',
            datos_nuevos={'resultado': 'observado', 'comentario': comentario}
        )

        serializer = self.get_serializer(revision)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def rechazar_revision(self, request, pk=None):
        """
        Endpoint para rechazar una revisión
        POST /api/validadores/revisiones/{id}/rechazar/
        """
        revision = self.get_object()
        comentario = request.data.get('comentario', '')

        if not comentario.strip():
            return Response(
                {'error': 'El comentario es obligatorio para rechazos'},
                status=status.HTTP_400_BAD_REQUEST
            )

        revision.resultado = 'rechazado'
        revision.estado_w_de_n = 'rechazado'
        revision.comentario = comentario
        revision.save()

        # Registrar en historial
        HistorialValidacion.objects.create(
            revision=revision,
            accion='rechazo',
            usuario=request.user,
            descripcion=f'Revisión rechazada: {comentario}',
            datos_nuevos={'resultado': 'rechazado', 'comentario': comentario}
        )

        serializer = self.get_serializer(revision)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def dashboard(self, request):
        """
        Endpoint para estadísticas del dashboard del validador
        GET /api/validadores/revisiones/dashboard/
        """
        user_revisions = self.get_queryset().filter(validador=request.user)
        
        stats = {
            'total_revisiones': user_revisions.count(),
            'revisiones_pendientes': user_revisions.filter(estado_w_de_n='pendiente').count(),
            'revisiones_aprobadas': user_revisions.filter(resultado='aprobado').count(),
            'revisiones_observadas': user_revisions.filter(resultado='observado').count(),
            'revisiones_rechazadas': user_revisions.filter(resultado='rechazado').count(),
            'score_riesgo_promedio': user_revisions.aggregate(
                avg_score=Avg('score_riesgo')
            )['avg_score'] or 0,
            'score_precio_promedio': user_revisions.aggregate(
                avg_score=Avg('score_precio')
            )['avg_score'] or 0,
        }

        return Response(stats)