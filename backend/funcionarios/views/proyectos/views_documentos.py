# funcionarios/views/proyectos/views_documentos.py
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from ..base import BaseProyectoViewSet, ValidacionEstadoMixin, ArchivoHashMixin
from ..permisos import PERMISOS_POR_DEFECTO
from ...models import DocumentoProyecto
from ...serializers import DocumentoProyectoSerializer


class DocumentoProyectoViewSet(BaseProyectoViewSet, ValidacionEstadoMixin, ArchivoHashMixin):
    """
    ViewSet para gestión de documentos de proyectos
    """
    permission_classes = PERMISOS_POR_DEFECTO['documentos']
    serializer_class = DocumentoProyectoSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['tipo', 'estado', 'proyecto']
    search_fields = ['nombre', 'descripcion']
    ordering_fields = ['fecha_subida', 'nombre', 'tamaño']
    ordering = ['-fecha_subida']
    queryset = DocumentoProyecto.objects.all()

    def get_serializer_context(self):
        """
        Incluir request en el contexto del serializer
        """
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def perform_create(self, serializer):
        """
        Crear documento y calcular hash del archivo
        """
        documento = serializer.save()
        
        # Calcular hash del archivo usando el mixin
        hash_calculado = self.calcular_hash_archivo(documento)
        if hash_calculado:
            documento.hash_archivo = hash_calculado
            documento.tamaño = documento.archivo.size
            documento.save()
        
        # Registrar auditoría
        self.registrar_auditoria(
            accion='SUBIR_DOCUMENTO',
            entidad_tipo='documento',
            entidad_id=documento.id,
            detalles=f"Documento {documento.nombre} subido para proyecto {documento.proyecto.nombre}"
        )

    # Los métodos validar() y observar() vienen del ValidacionEstadoMixin

    def get_entidad_tipo(self):
        return 'documento'

    def get_entidad_nombre(self):
        return 'Documento'

    def get_nombre_instancia(self, instance):
        return instance.nombre