# funcionarios/views/relaciones/views_validadores.py
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from ..base import BaseProyectoViewSet
from ..permisos import PERMISOS_POR_DEFECTO
from ...models import ValidadorProyecto
from ...serializers import ValidadorProyectoSerializer


class ValidadorProyectoViewSet(BaseProyectoViewSet):
    """
    ViewSet para gestión de validadores de proyectos
    """
    permission_classes = PERMISOS_POR_DEFECTO['validadores']
    serializer_class = ValidadorProyectoSerializer
    queryset = ValidadorProyecto.objects.all()

    def get_queryset(self):
        """
        Optimizar queryset con select_related
        """
        queryset = super().get_queryset()
        return queryset.select_related('proyecto', 'validador')

    @action(detail=True, methods=['post'])
    def desactivar(self, request, pk=None):
        """
        Desactivar validador del proyecto
        """
        validador_proyecto = self.get_object()
        validador_proyecto.activo = False
        validador_proyecto.save()
        
        # Registrar auditoría
        self.registrar_auditoria(
            accion='DESACTIVAR_VALIDADOR',
            entidad_tipo='validador_proyecto',
            entidad_id=validador_proyecto.id,
            detalles=f"Validador {validador_proyecto.validador.get_full_name()} desactivado del proyecto {validador_proyecto.proyecto.nombre}"
        )
        
        return Response({
            'activo': validador_proyecto.activo,
            'mensaje': 'Validador desactivado del proyecto'
        })

    def get_entidad_tipo(self):
        return 'validador_proyecto'

    def get_entidad_nombre(self):
        return 'Validador de Proyecto'

    def get_nombre_instancia(self, instance):
        return f"{instance.validador.get_full_name()} - {instance.proyecto.nombre}"