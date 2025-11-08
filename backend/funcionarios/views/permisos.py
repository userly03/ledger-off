# funcionarios/views/permisos.py
from rest_framework.permissions import BasePermission, IsAuthenticated
from funcionarios.models import Proyecto, CompraProyecto

class EsFuncionarioPublico(BasePermission):
    """
    Verifica que el usuario sea un funcionario público
    """
    def has_permission(self, request, view):
        return hasattr(request.user, 'funcionariopublico') and request.user.funcionariopublico.activo


class EsPropietarioProyecto(BasePermission):
    """
    Verifica que el usuario sea propietario del proyecto
    """
    def has_object_permission(self, request, view, obj):
        # Para objetos Proyecto
        if isinstance(obj, Proyecto):
            return obj.creado_por == request.user or obj.funcionario_responsable == request.user
        
        # Para objetos relacionados con Proyecto
        if hasattr(obj, 'proyecto'):
            return obj.proyecto.creado_por == request.user
        
        # Para objetos con relación directa al usuario
        if hasattr(obj, 'creado_por'):
            return obj.creado_por == request.user
        
        return False


class PuedeAnularCompra(BasePermission):
    """
    Permite anular compras bajo ciertas condiciones
    """
    def has_object_permission(self, request, view, obj):
        if not isinstance(obj, CompraProyecto):
            return False
        
        # Solo el propietario puede anular
        if obj.proyecto.creado_por != request.user:
            return False
        
        # Solo compras en estado válido pueden anularse
        return obj.record_state == 'active' and obj.estado != 'anulado'


class PuedeReemplazarCompra(BasePermission):
    """
    Permite reemplazar compras existentes
    """
    def has_object_permission(self, request, view, obj):
        if not isinstance(obj, CompraProyecto):
            return False
        
        # Solo el propietario puede reemplazar
        if obj.proyecto.creado_por != request.user:
            return False
        
        # Solo compras activas pueden reemplazarse
        return obj.record_state == 'active'


class PermisosProyectoCompletos(BasePermission):
    """
    Permisos completos para gestión de proyectos
    """
    def has_permission(self, request, view):
        return (IsAuthenticated().has_permission(request, view) and 
                EsFuncionarioPublico().has_permission(request, view))


# Diccionario centralizado de permisos por tipo de vista
PERMISOS_POR_DEFECTO = {
    'proyectos': [IsAuthenticated, EsFuncionarioPublico],
    'documentos': [IsAuthenticated, EsFuncionarioPublico, EsPropietarioProyecto],
    'avances': [IsAuthenticated, EsFuncionarioPublico, EsPropietarioProyecto],
    'compras': [IsAuthenticated, EsFuncionarioPublico, EsPropietarioProyecto],
    'evidencias_compras': [IsAuthenticated, EsFuncionarioPublico, EsPropietarioProyecto],
    'validadores': [IsAuthenticated, EsFuncionarioPublico, EsPropietarioProyecto],
    'entregas': [IsAuthenticated, EsFuncionarioPublico, EsPropietarioProyecto],
    'evidencias_entregas': [IsAuthenticated, EsFuncionarioPublico, EsPropietarioProyecto],
    'relaciones_simples': [IsAuthenticated, EsFuncionarioPublico, EsPropietarioProyecto],
}