# funcionarios/views/base.py
from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from django.db.models import Q
from django.shortcuts import get_object_or_404

from .permisos import PERMISOS_POR_DEFECTO, EsPropietarioProyecto
from funcionarios.services.document_tools import calcular_hash_archivo

from funcionarios.services.logger_service import registrar_auditoria


class PropietarioFilterMixin:
    """
    Mixin para filtrar querysets por usuario propietario
    """
    def get_queryset(self):
        user = self.request.user
        model = self.queryset.model
        
        # Para modelos con relación directa a Proyecto
        if hasattr(model, 'proyecto'):
            return self.queryset.filter(
                proyecto__creado_por=user
            ).select_related('proyecto')
        
        # Para modelos Proyecto
        elif model._meta.model_name == 'proyecto':
            return self.queryset.filter(
                Q(creado_por=user) | Q(funcionario_responsable=user)
            ).distinct()
        
        # Para otros modelos con creado_por
        elif hasattr(model, 'creado_por'):
            return self.queryset.filter(creado_por=user)
        
        return self.queryset.none()


class AuditoriaMixin:
    """
    Mixin para registro automático de auditoría
    """
    def registrar_auditoria(self, accion, entidad_tipo, entidad_id, detalles=""):
        registrar_auditoria(
            usuario=self.request.user,
            accion=accion,
            entidad_tipo=entidad_tipo,
            entidad_id=entidad_id,
            detalles=detalles
        )


class HashCalculoMixin:
    """
    Mixin para cálculo automático de hash de archivos
    """
    def calcular_hash_archivo(self, instancia, campo_archivo='archivo'):
        archivo = getattr(instancia, campo_archivo, None)
        if archivo and hasattr(archivo, 'path'):
            try:
                return calcular_hash_archivo(archivo.path)
            except (ValueError, OSError):
                return None
        return None


class FiltrosComunesMixin:
    """
    Mixin para configurar filtros, búsqueda y ordenamiento comunes
    """
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    ordering = ['-created_at']


class BaseViewSet(FiltrosComunesMixin, PropietarioFilterMixin, 
                  AuditoriaMixin, HashCalculoMixin, viewsets.ModelViewSet):
    """
    ViewSet base con funcionalidades comunes para todas las vistas
    """
    
    def perform_create(self, serializer):
        """
        Guardar instancia y registrar auditoría
        """
        instance = serializer.save()
        
        # Registrar auditoría de creación
        self.registrar_auditoria(
            accion=f'CREAR_{self.get_entidad_tipo().upper()}',
            entidad_tipo=self.get_entidad_tipo(),
            entidad_id=instance.id,
            detalles=f"{self.get_entidad_nombre()} creado: {self.get_nombre_instancia(instance)}"
        )
        
        # Procesamiento adicional específico de cada ViewSet
        self.post_create_actions(instance)

    def perform_update(self, serializer):
        """
        Guardar actualización y registrar auditoría
        """
        instance = serializer.save()
        
        self.registrar_auditoria(
            accion=f'ACTUALIZAR_{self.get_entidad_tipo().upper()}',
            entidad_tipo=self.get_entidad_tipo(),
            entidad_id=instance.id,
            detalles=f"{self.get_entidad_nombre()} actualizado: {self.get_nombre_instancia(instance)}"
        )
        
        self.post_update_actions(instance)

    def perform_destroy(self, instance):
        """
        Eliminar instancia y registrar auditoría
        """
        entidad_tipo = self.get_entidad_tipo()
        entidad_id = instance.id
        nombre_instancia = self.get_nombre_instancia(instance)
        
        instance.delete()
        
        self.registrar_auditoria(
            accion=f'ELIMINAR_{entidad_tipo.upper()}',
            entidad_tipo=entidad_tipo,
            entidad_id=entidad_id,
            detalles=f"{self.get_entidad_nombre()} eliminado: {nombre_instancia}"
        )

    # Métodos abstractos para implementar en clases hijas
    def get_entidad_tipo(self):
        """Retorna el tipo de entidad para auditoría (ej: 'proyecto', 'documento')"""
        return self.queryset.model._meta.model_name

    def get_entidad_nombre(self):
        """Retorna el nombre legible de la entidad"""
        return self.queryset.model._meta.verbose_name.capitalize()

    def get_nombre_instancia(self, instance):
        """Retorna el nombre identificador de la instancia"""
        return getattr(instance, 'nombre', str(instance))

    def post_create_actions(self, instance):
        """Acciones adicionales después de crear (puede ser sobrescrito)"""
        pass

    def post_update_actions(self, instance):
        """Acciones adicionales después de actualizar (puede ser sobrescrito)"""
        pass


class BaseProyectoViewSet(BaseViewSet):
    """
    ViewSet base específico para entidades relacionadas con Proyecto
    """
    permission_classes = PERMISOS_POR_DEFECTO['relaciones_simples']

    def get_queryset(self):
        """
        Filtra por proyectos del usuario con prefetch optimizado
        """
        user = self.request.user
        model = self.queryset.model
        
        return model.objects.filter(
            proyecto__creado_por=user
        ).select_related('proyecto')


class ValidacionEstadoMixin:
    """
    Mixin para acciones comunes de validación/observación
    """
    @action(detail=True, methods=['post'])
    def validar(self, request, pk=None):
        """
        Marcar instancia como validada
        """
        instance = self.get_object()
        instance.estado = 'validado'
        instance.save()
        
        self.registrar_auditoria(
            accion=f'VALIDAR_{self.get_entidad_tipo().upper()}',
            entidad_tipo=self.get_entidad_tipo(),
            entidad_id=instance.id,
            detalles=f"{self.get_entidad_nombre()} marcado como validado: {self.get_nombre_instancia(instance)}"
        )
        
        return Response({
            'estado': instance.estado,
            'mensaje': f'{self.get_entidad_nombre()} marcado como validado'
        })

    @action(detail=True, methods=['post'])
    def observar(self, request, pk=None):
        """
        Marcar instancia como observada
        """
        instance = self.get_object()
        observacion = request.data.get('observacion', '')
        
        instance.estado = 'observado'
        instance.save()
        
        self.registrar_auditoria(
            accion=f'OBSERVAR_{self.get_entidad_tipo().upper()}',
            entidad_tipo=self.get_entidad_tipo(),
            entidad_id=instance.id,
            detalles=f"{self.get_entidad_nombre()} observado: {observacion}"
        )
        
        return Response({
            'estado': instance.estado,
            'mensaje': f'{self.get_entidad_nombre()} marcado como observado',
            'observacion': observacion
        })


class ArchivoHashMixin(HashCalculoMixin):
    """
    Mixin específico para modelos con archivos que necesitan hash
    """
    def post_create_actions(self, instance):
        """
        Calcular hash del archivo después de crear
        """
        if hasattr(instance, 'archivo') and instance.archivo:
            hash_calculado = self.calcular_hash_archivo(instance)
            if hash_calculado:
                instance.hash_archivo = hash_calculado
                # Calcular tamaño si existe el campo
                if hasattr(instance, 'tamaño'):
                    instance.tamaño = instance.archivo.size
                instance.save()