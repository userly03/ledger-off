# validadores/views/historial.py
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from django.db.models import Count
from django.utils import timezone
from datetime import timedelta

from ..models import HistorialValidacion
from ..serializers import HistorialValidacionSerializer, HistorialResumenSerializer
from usuarios.permissions import IsValidador

class HistorialValidacionViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet de solo lectura para el historial de validaciones
    """
    queryset = HistorialValidacion.objects.select_related(
        'usuario', 'revision', 'revision__proyecto'
    ).all()
    serializer_class = HistorialValidacionSerializer
    permission_classes = [IsAuthenticated, IsValidador]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['accion', 'usuario']
    search_fields = ['descripcion', 'usuario__username']
    ordering_fields = ['timestamp']
    ordering = ['-timestamp']

    def get_queryset(self):
        """
        Filtrar historial por acciones del validador autenticado
        """
        queryset = super().get_queryset()
        
        if self.request.user.groups.filter(name='VALIDADOR').exists():
            # Mostrar historial de sus propias acciones
            queryset = queryset.filter(usuario=self.request.user)
        
        return queryset

    @action(detail=False, methods=['get'])
    def mis_validaciones(self, request):
        """
        Endpoint para historial personal del validador
        GET /api/validadores/historial/mis-validaciones/
        """
        historial = self.get_queryset().filter(usuario=request.user)
        
        # Filtros adicionales
        accion = request.query_params.get('accion')
        if accion:
            historial = historial.filter(accion=accion)
        
        fecha_desde = request.query_params.get('fecha_desde')
        if fecha_desde:
            historial = historial.filter(timestamp__date__gte=fecha_desde)
        
        fecha_hasta = request.query_params.get('fecha_hasta')
        if fecha_hasta:
            historial = historial.filter(timestamp__date__lte=fecha_hasta)

        page = self.paginate_queryset(historial)
        if page is not None:
            serializer = HistorialResumenSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = HistorialResumenSerializer(historial, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def estadisticas(self, request):
        """
        Endpoint para estadísticas del historial
        GET /api/validadores/historial/estadisticas/
        """
        historial = self.get_queryset().filter(usuario=request.user)
        
        # Estadísticas por tipo de acción
        stats_acciones = historial.values('accion').annotate(
            total=Count('id')
        ).order_by('-total')

        # Actividad reciente (últimos 30 días)
        fecha_limite = timezone.now() - timedelta(days=30)
        actividad_reciente = historial.filter(timestamp__gte=fecha_limite).count()

        # Acciones por día (últimos 7 días)
        acciones_por_dia = historial.filter(
            timestamp__gte=timezone.now() - timedelta(days=7)
        ).extra({
            'fecha': "DATE(timestamp)"
        }).values('fecha').annotate(
            total=Count('id')
        ).order_by('fecha')

        return Response({
            'total_acciones': historial.count(),
            'actividad_reciente_30_dias': actividad_reciente,
            'estadisticas_por_accion': list(stats_acciones),
            'acciones_ultima_semana': list(acciones_por_dia),
        })