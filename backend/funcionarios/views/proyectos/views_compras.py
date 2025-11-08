# funcionarios/views/proyectos/views_compras.py
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from ..base import BaseProyectoViewSet, ArchivoHashMixin
from ..permisos import PERMISOS_POR_DEFECTO, PuedeAnularCompra, PuedeReemplazarCompra
from ...models import CompraProyecto, EvidenciaCompra
from ...serializers import (
    CompraProyectoSerializer, CompraProyectoCreateSerializer,
    EvidenciaCompraSerializer, SUNATValidationSerializer, SEACEConsultaSerializer
)


class CompraProyectoViewSet(BaseProyectoViewSet):
    """
    ViewSet para gestión de compras de proyectos
    """
    permission_classes = PERMISOS_POR_DEFECTO['compras']
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['proyecto', 'categoria', 'estado', 'alerta', 'record_state']
    search_fields = ['descripcion', 'proveedor', 'proveedor_ruc']
    ordering_fields = ['fecha_compra', 'precio_total', 'created_at']
    ordering = ['-fecha_compra']
    queryset = CompraProyecto.objects.all()

    def get_queryset(self):
        """
        Optimizar queryset con prefetch de evidencias
        """
        queryset = super().get_queryset()
        return queryset.prefetch_related('evidencias')

    def get_serializer_class(self):
        """
        Usar diferentes serializers según la acción
        """
        if self.action == 'create':
            return CompraProyectoCreateSerializer
        return CompraProyectoSerializer

    def perform_create(self, serializer):
        """
        Crear compra y calcular precio total automáticamente
        """
        compra = serializer.save()
        
        # Calcular precio total automáticamente
        compra.precio_total = compra.cantidad * compra.precio_unitario
        compra.save()
        
        # Registrar auditoría
        self.registrar_auditoria(
            accion='REGISTRAR_COMPRA',
            entidad_tipo='compra',
            entidad_id=compra.id,
            detalles=f"Compra registrada: {compra.descripcion} por S/ {compra.precio_total}"
        )

    @action(detail=True, methods=['post'], permission_classes=[PuedeAnularCompra])
    def anular(self, request, pk=None):
        """
        Anular registro de compra
        """
        compra = self.get_object()
        razon = request.data.get('razon_anulacion', '')
        
        if not razon:
            return Response(
                {'error': 'La razón de anulación es requerida'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        compra.record_state = 'anulated'
        compra.razon_anulacion = razon
        compra.save()
        
        # Registrar auditoría
        self.registrar_auditoria(
            accion='ANULAR_COMPRA',
            entidad_tipo='compra',
            entidad_id=compra.id,
            detalles=f"Compra anulada: {razon}"
        )
        
        return Response({
            'record_state': compra.record_state,
            'mensaje': 'Compra anulada exitosamente'
        })

    @action(detail=True, methods=['post'], permission_classes=[PuedeReemplazarCompra])
    def reemplazar(self, request, pk=None):
        """
        Crear nueva versión de compra reemplazando la anterior
        """
        compra_original = self.get_object()
        
        # Crear nueva compra basada en la original
        nueva_compra_data = {
            'proyecto': compra_original.proyecto.id,
            'categoria': compra_original.categoria,
            'descripcion': compra_original.descripcion,
            'cantidad': compra_original.cantidad,
            'unidad': compra_original.unidad,
            'precio_unitario': compra_original.precio_unitario,
            'proveedor': compra_original.proveedor,
            'proveedor_ruc': compra_original.proveedor_ruc,
            'fecha_compra': compra_original.fecha_compra,
            'sufijos': compra_original.sufijos,
        }
        
        # Actualizar con datos de la request si existen
        nueva_compra_data.update(request.data)
        
        serializer = CompraProyectoCreateSerializer(
            data=nueva_compra_data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        nueva_compra = serializer.save()
        
        # Marcar compra original como reemplazada
        compra_original.record_state = 'replaced'
        compra_original.registro_anterior = nueva_compra
        compra_original.save()
        
        # Registrar auditoría
        self.registrar_auditoria(
            accion='REEMPLAZAR_COMPRA',
            entidad_tipo='compra',
            entidad_id=nueva_compra.id,
            detalles=f"Compra reemplazada. Original: {compra_original.id}, Nueva: {nueva_compra.id}"
        )
        
        return Response(
            CompraProyectoSerializer(nueva_compra).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=['post'])
    def validar_sunat(self, request):
        """
        Validar RUC con SUNAT
        """
        serializer = SUNATValidationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        return Response(serializer.validated_data)

    @action(detail=False, methods=['post'])
    def consultar_seace(self, request):
        """
        Consultar información en SEACE
        """
        serializer = SEACEConsultaSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        return Response(serializer.validated_data)

    def get_entidad_tipo(self):
        return 'compra'

    def get_entidad_nombre(self):
        return 'Compra'

    def get_nombre_instancia(self, instance):
        return instance.descripcion


class EvidenciaCompraViewSet(BaseProyectoViewSet, ArchivoHashMixin):
    """
    ViewSet para gestión de evidencias de compras
    """
    permission_classes = PERMISOS_POR_DEFECTO['evidencias_compras']
    serializer_class = EvidenciaCompraSerializer
    queryset = EvidenciaCompra.objects.all()

    def get_queryset(self):
        """
        Optimizar queryset con select_related
        """
        queryset = super().get_queryset()
        return queryset.select_related('compra', 'compra__proyecto')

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
            accion='SUBIR_EVIDENCIA_COMPRA',
            entidad_tipo='evidencia_compra',
            entidad_id=evidencia.id,
            detalles=f"Evidencia {evidencia.nombre} subida para compra {evidencia.compra.descripcion}"
        )

    def get_entidad_tipo(self):
        return 'evidencia_compra'

    def get_entidad_nombre(self):
        return 'Evidencia de Compra'

    def get_nombre_instancia(self, instance):
        return instance.nombre