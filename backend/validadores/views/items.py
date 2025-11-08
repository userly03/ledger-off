# validadores/views/items.py
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from ..models import ItemValidacion, Revision
from ..serializers import ItemValidacionSerializer
from usuarios.permissions import IsValidador


class ItemValidacionViewSet(viewsets.ModelViewSet):
    """
    ViewSet para el sistema W-de-N de validaciones por item
    """
    queryset = ItemValidacion.objects.select_related('proyecto', 'validador').all()
    serializer_class = ItemValidacionSerializer
    permission_classes = [IsAuthenticated, IsValidador]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['estado', 'proyecto']
    search_fields = ['item_id', 'comentario']
    ordering_fields = ['fecha_validacion']
    ordering = ['-fecha_validacion']

    def get_queryset(self):
        """
        Filtrar validaciones de items por validador autenticado
        """
        queryset = super().get_queryset()
        
        if self.request.user.groups.filter(name='VALIDADOR').exists():
            queryset = queryset.filter(validador=self.request.user)
        
        return queryset

    def perform_create(self, serializer):
        """
        Crear validación de item asignando automáticamente el validador
        """
        serializer.save(validador=self.request.user)

    @action(detail=False, methods=['get'])
    def por_proyecto(self, request):
        """
        Endpoint para obtener validaciones de items por proyecto
        GET /api/validadores/items-validacion/por-proyecto/?proyecto_id=1
        """
        proyecto_id = request.query_params.get('proyecto_id')
        
        if not proyecto_id:
            return Response(
                {'error': 'proyecto_id es requerido'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Verificar que el validador tiene acceso al proyecto
        try:
            Revision.objects.get(proyecto_id=proyecto_id, validador=request.user)
        except Revision.DoesNotExist:
            return Response(
                {'error': 'No tiene permisos para ver items de este proyecto'},
                status=status.HTTP_403_FORBIDDEN
            )

        items = self.get_queryset().filter(proyecto_id=proyecto_id)
        serializer = self.get_serializer(items, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def resumen_w_de_n(self, request):
        """
        Endpoint para resumen del sistema W-de-N
        GET /api/validadores/items-validacion/resumen-w-de-n/
        """
        items = self.get_queryset()
        
        resumen = {
            'total_items': items.count(),
            'items_aprobados': items.filter(estado='approved').count(),
            'items_observados': items.filter(estado='observed').count(),
            'items_rechazados': items.filter(estado='rejected').count(),
            'items_pendientes': items.filter(estado='pending').count(),
            'eficiencia_validacion': self._calcular_eficiencia(items),
        }

        return Response(resumen)

    def _calcular_eficiencia(self, queryset):
        """Calcula la eficiencia de validación"""
        total = queryset.count()
        if total == 0:
            return 0
        
        aprobados = queryset.filter(estado='approved').count()
        return round((aprobados / total) * 100, 2)