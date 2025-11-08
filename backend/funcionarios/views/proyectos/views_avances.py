# funcionarios/views/proyectos/views_avances.py
from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from ..base import BaseProyectoViewSet, AuditoriaMixin
from ..permisos import PERMISOS_POR_DEFECTO
from ...models import AvanceProyecto
from ...serializers import AvanceProyectoSerializer


class AvanceProyectoViewSet(BaseProyectoViewSet, AuditoriaMixin):
    """
    ViewSet para gestión de avances de proyectos
    """
    permission_classes = PERMISOS_POR_DEFECTO['avances']
    serializer_class = AvanceProyectoSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['proyecto', 'bloque_validado']
    ordering_fields = ['fecha_avance', 'porcentaje_avance', 'created_at']
    ordering = ['-fecha_avance']
    queryset = AvanceProyecto.objects.all()

    def perform_create(self, serializer):
        """
        Crear avance y actualizar proyecto padre si es mayor al actual
        """
        avance = serializer.save()
        
        # Actualizar avance del proyecto si es mayor al actual
        if avance.porcentaje_avance > avance.proyecto.avance_fisico:
            avance.proyecto.avance_fisico = avance.porcentaje_avance
            avance.proyecto.save()
        
        # Registrar auditoría
        self.registrar_auditoria(
            accion='REGISTRAR_AVANCE',
            entidad_tipo='avance',
            entidad_id=avance.id,
            detalles=f"Avance registrado: {avance.porcentaje_avance}% para proyecto {avance.proyecto.nombre}"
        )

    @action(detail=True, methods=['post'])
    def validar_bloque(self, request, pk=None):
        """
        Marcar bloque de avance como validado
        """
        avance = self.get_object()
        avance.bloque_validado = True
        avance.save()
        
        # Registrar auditoría
        self.registrar_auditoria(
            accion='VALIDAR_BLOQUE_AVANCE',
            entidad_tipo='avance',
            entidad_id=avance.id,
            detalles=f"Bloque de avance validado para proyecto {avance.proyecto.nombre}"
        )
        
        return Response({
            'bloque_validado': avance.bloque_validado,
            'mensaje': 'Bloque de avance marcado como validado'
        })

    def get_entidad_tipo(self):
        return 'avance'

    def get_entidad_nombre(self):
        return 'Avance'

    def get_nombre_instancia(self, instance):
        return f"Avance {instance.porcentaje_avance}% - {instance.proyecto.nombre}"