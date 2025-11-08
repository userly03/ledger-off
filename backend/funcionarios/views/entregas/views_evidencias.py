# funcionarios/views/entregas/views_evidencias.py
from rest_framework import viewsets

from ..base import BaseProyectoViewSet, ArchivoHashMixin
from ..permisos import PERMISOS_POR_DEFECTO
from ...models import EvidenciaEntrega
from ...serializers import EvidenciaEntregaSerializer


class EvidenciaEntregaViewSet(BaseProyectoViewSet, ArchivoHashMixin):
    """
    ViewSet para gestión de evidencias de entregas
    """
    permission_classes = PERMISOS_POR_DEFECTO['evidencias_entregas']
    serializer_class = EvidenciaEntregaSerializer
    queryset = EvidenciaEntrega.objects.all()

    def get_queryset(self):
        """
        Optimizar queryset con select_related
        """
        queryset = super().get_queryset()
        return queryset.select_related('entrega', 'entrega__proyecto')

    def perform_create(self, serializer):
        """
        Crear evidencia y calcular hash del archivo
        """
        evidencia = serializer.save()
        
        # Calcular hash del archivo usando el mixin
        hash_calculado = self.calcular_hash_archivo(evidencia)
        if hash_calculado:
            evidencia.hash_archivo = hash_calculado
            evidencia.save()
        
        # Registrar auditoría
        self.registrar_auditoria(
            accion='SUBIR_EVIDENCIA_ENTREGA',
            entidad_tipo='evidencia_entrega',
            entidad_id=evidencia.id,
            detalles=f"Evidencia {evidencia.nombre} subida para entrega del proyecto {evidencia.entrega.proyecto.nombre}"
        )

    def get_entidad_tipo(self):
        return 'evidencia_entrega'

    def get_entidad_nombre(self):
        return 'Evidencia de Entrega'

    def get_nombre_instancia(self, instance):
        return instance.nombre