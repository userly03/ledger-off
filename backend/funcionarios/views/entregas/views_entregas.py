# funcionarios/views/entregas/views_entregas.py
from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend

from ..base import BaseProyectoViewSet
from ..permisos import PERMISOS_POR_DEFECTO
from ...models import EntregaAvance
from ...serializers import EntregaAvanceSerializer


class EntregaAvanceViewSet(BaseProyectoViewSet):
    """
    ViewSet para gestión de entregas de avance
    """
    permission_classes = PERMISOS_POR_DEFECTO['entregas']
    serializer_class = EntregaAvanceSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['proyecto', 'estado']
    ordering_fields = ['fecha_entrega', 'created_at']
    ordering = ['-fecha_entrega']
    queryset = EntregaAvance.objects.all()

    def get_queryset(self):
        """
        Optimizar queryset con prefetch de evidencias
        """
        queryset = super().get_queryset()
        return queryset.prefetch_related('evidencias')

    def get_entidad_tipo(self):
        return 'entrega_avance'

    def get_entidad_nombre(self):
        return 'Entrega de Avance'

    def get_nombre_instancia(self, instance):
        return f"Entrega {instance.fecha_entrega} - {instance.proyecto.nombre}"