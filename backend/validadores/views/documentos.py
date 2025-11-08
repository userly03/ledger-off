# validadores/views/documentos.py
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from ..models import DocumentoValidacion
from ..serializers import DocumentoValidacionSerializer
from usuarios.permissions import IsValidador


class DocumentoValidacionViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestionar documentos de validación
    """
    queryset = DocumentoValidacion.objects.select_related('revision', 'revision__proyecto').all()
    serializer_class = DocumentoValidacionSerializer
    permission_classes = [IsAuthenticated, IsValidador]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['tipo', 'revision__proyecto']
    search_fields = ['nombre', 'descripcion']
    ordering_fields = ['fecha_subida', 'tamaño_archivo']
    ordering = ['-fecha_subida']

    def get_queryset(self):
        """
        Filtrar documentos por revisiones del validador autenticado
        """
        queryset = super().get_queryset()
        
        if self.request.user.groups.filter(name='VALIDADOR').exists():
            queryset = queryset.filter(revision__validador=self.request.user)
        
        return queryset

    def perform_create(self, serializer):
        """
        Crear documento validando que pertenezca a una revisión del validador
        """
        revision = serializer.validated_data.get('revision')
        
        if revision.validador != self.request.user:
            from rest_framework import serializers
            raise serializers.ValidationError(
                'No puede agregar documentos a revisiones de otros validadores'
            )
        
        serializer.save()

    @action(detail=True, methods=['get'])
    def descargar(self, request, pk=None):
        """
        Endpoint para descargar documento
        GET /api/validadores/documentos/{id}/descargar/
        """
        documento = self.get_object()
        
        # Verificar permisos
        if documento.revision.validador != request.user:
            return Response(
                {'error': 'No tiene permisos para descargar este documento'},
                status=status.HTTP_403_FORBIDDEN
            )

        # En producción, aquí se serviría el archivo
        return Response({
            'documento': documento.nombre,
            'url_descarga': documento.archivo.url,
            'hash_verificacion': documento.hash_documento
        })