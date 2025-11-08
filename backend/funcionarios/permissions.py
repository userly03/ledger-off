from rest_framework import permissions
from django.contrib.auth import get_user_model
from .models import Proyecto

User = get_user_model()


class EsFuncionarioPublico(permissions.BasePermission):
    """
    Permiso que verifica que el usuario sea un funcionario público
    """
    message = "Solo los funcionarios públicos pueden acceder a este recurso"
    
    def has_permission(self, request, view):
        # Verificar que el usuario esté autenticado
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Verificar que el usuario tenga rol de funcionario público
        return hasattr(request.user, 'rol') and request.user.rol == 'official'


class EsPropietarioProyecto(permissions.BasePermission):
    """
    Permiso que verifica que el usuario sea el propietario del proyecto
    """
    message = "Solo puede acceder a los proyectos que le pertenecen"
    
    def has_permission(self, request, view):
        # Este permiso se aplica principalmente a nivel de objeto
        # Para permisos a nivel de vista, verificamos que el usuario sea funcionario
        return hasattr(request.user, 'rol') and request.user.rol == 'official'
    
    def has_object_permission(self, request, view, obj):
        """
        Verificar permisos a nivel de objeto para diferentes tipos de modelos
        """
        user = request.user
        
        # Para proyectos directamente
        if isinstance(obj, Proyecto):
            return self._es_propietario_proyecto(user, obj)
        
        # Para objetos relacionados con proyectos (documentos, avances, compras, etc.)
        elif hasattr(obj, 'proyecto'):
            return self._es_propietario_proyecto(user, obj.proyecto)
        
        # Para validadores de proyectos
        elif hasattr(obj, 'validador_proyecto'):
            return self._es_propietario_proyecto(user, obj.validador_proyecto.proyecto)
        
        # Para otros objetos que tengan relación indirecta
        elif hasattr(obj, 'compra') and hasattr(obj.compra, 'proyecto'):
            return self._es_propietario_proyecto(user, obj.compra.proyecto)
        
        elif hasattr(obj, 'entrega') and hasattr(obj.entrega, 'proyecto'):
            return self._es_propietario_proyecto(user, obj.entrega.proyecto)
        
        # Por defecto, denegar acceso si no podemos determinar la relación
        return False
    
    def _es_propietario_proyecto(self, user, proyecto):
        """
        Verificar si el usuario es propietario del proyecto
        """
        return (proyecto.creado_por == user or 
                proyecto.funcionario_responsable == user)


class PuedeCrearProyecto(permissions.BasePermission):
    """
    Permiso que verifica que el usuario pueda crear proyectos
    """
    message = "No tiene permisos para crear nuevos proyectos"
    
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Solo funcionarios públicos pueden crear proyectos
        if not (hasattr(request.user, 'rol') and request.user.rol == 'official'):
            return False
        
        # Verificar límites de proyectos si es necesario
        return self._puede_crear_proyecto_adicional(request.user)
    
    def _puede_crear_proyecto_adicional(self, user):
        """
        Verificar si el usuario puede crear proyectos adicionales
        (podría implementarse lógica de límites aquí)
        """
        # Por ahora, todos los funcionarios pueden crear proyectos ilimitados
        # En el futuro, podríamos limitar por presupuesto, cantidad, etc.
        return True


class PuedeModificarProyecto(permissions.BasePermission):
    """
    Permiso que verifica que el usuario pueda modificar un proyecto
    """
    message = "No tiene permisos para modificar este proyecto"
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Solo el creador o funcionario responsable puede modificar
        if not (obj.creado_por == user or obj.funcionario_responsable == user):
            return False
        
        # Verificar que el proyecto esté en estado modificable
        return self._proyecto_es_modificable(obj)
    
    def _proyecto_es_modificable(self, proyecto):
        """
        Verificar si el proyecto puede ser modificado según su estado
        """
        # Proyectos en borrador o en revisión pueden ser modificados
        estados_modificables = ['borrador', 'en_revision']
        
        # Proyectos en ejecución solo pueden modificar ciertos campos
        if proyecto.estado == 'en_ejecucion':
            # En este caso, el permiso se aplicaría a nivel de campo
            return True
        
        # Proyectos bloqueados, completados o suspendidos no pueden modificarse
        estados_no_modificables = ['bloqueado', 'completado', 'suspendido']
        
        return proyecto.estado in estados_modificables


class PuedeEliminarProyecto(permissions.BasePermission):
    """
    Permiso que verifica que el usuario pueda eliminar un proyecto
    """
    message = "No tiene permisos para eliminar este proyecto"
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Solo el creador puede eliminar
        if obj.creado_por != user:
            return False
        
        # Solo proyectos en estado borrador pueden eliminarse
        return obj.estado == 'borrador'


class PuedeRegistrarAvance(permissions.BasePermission):
    """
    Permiso que verifica que el usuario pueda registrar avances
    """
    message = "No tiene permisos para registrar avances en este proyecto"
    
    def has_permission(self, request, view):
        # Solo funcionarios públicos pueden registrar avances
        return hasattr(request.user, 'rol') and request.user.rol == 'official'
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Para proyectos directamente
        if isinstance(obj, Proyecto):
            return self._puede_registrar_avance_proyecto(user, obj)
        
        # Para avances existentes
        elif hasattr(obj, 'proyecto'):
            return self._puede_registrar_avance_proyecto(user, obj.proyecto)
        
        return False
    
    def _puede_registrar_avance_proyecto(self, user, proyecto):
        """
        Verificar si el usuario puede registrar avances en el proyecto
        """
        # Solo el creador o funcionario responsable puede registrar avances
        if not (proyecto.creado_por == user or proyecto.funcionario_responsable == user):
            return False
        
        # Solo proyectos en ejecución pueden recibir avances
        return proyecto.estado == 'en_ejecucion'


class PuedeSubirDocumentos(permissions.BasePermission):
    """
    Permiso que verifica que el usuario pueda subir documentos
    """
    message = "No tiene permisos para subir documentos a este proyecto"
    
    def has_permission(self, request, view):
        # Solo funcionarios públicos pueden subir documentos
        return hasattr(request.user, 'rol') and request.user.rol == 'official'
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Para proyectos directamente
        if isinstance(obj, Proyecto):
            return self._puede_subir_documentos_proyecto(user, obj)
        
        # Para documentos existentes
        elif hasattr(obj, 'proyecto'):
            return self._puede_subir_documentos_proyecto(user, obj.proyecto)
        
        return False
    
    def _puede_subir_documentos_proyecto(self, user, proyecto):
        """
        Verificar si el usuario puede subir documentos al proyecto
        """
        # Solo el creador o funcionario responsable puede subir documentos
        if not (proyecto.creado_por == user or proyecto.funcionario_responsable == user):
            return False
        
        # Proyectos en borrador, revisión o ejecución pueden recibir documentos
        estados_permitidos = ['borrador', 'en_revision', 'en_ejecucion']
        return proyecto.estado in estados_permitidos


class PuedeGestionarCompras(permissions.BasePermission):
    """
    Permiso que verifica que el usuario pueda gestionar compras
    """
    message = "No tiene permisos para gestionar compras en este proyecto"
    
    def has_permission(self, request, view):
        # Solo funcionarios públicos pueden gestionar compras
        return hasattr(request.user, 'rol') and request.user.rol == 'official'
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Para proyectos directamente
        if isinstance(obj, Proyecto):
            return self._puede_gestionar_compras_proyecto(user, obj)
        
        # Para compras existentes
        elif hasattr(obj, 'proyecto'):
            return self._puede_gestionar_compras_proyecto(user, obj.proyecto)
        
        return False
    
    def _puede_gestionar_compras_proyecto(self, user, proyecto):
        """
        Verificar si el usuario puede gestionar compras en el proyecto
        """
        # Solo el creador o funcionario responsable puede gestionar compras
        if not (proyecto.creado_por == user or proyecto.funcionario_responsable == user):
            return False
        
        # Solo proyectos en ejecución pueden tener compras
        return proyecto.estado == 'en_ejecucion'


class PuedeAnularCompra(permissions.BasePermission):
    """
    Permiso que verifica que el usuario pueda anular una compra
    """
    message = "No tiene permisos para anular esta compra"
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Verificar que el usuario sea propietario del proyecto
        if not (obj.proyecto.creado_por == user or 
                obj.proyecto.funcionario_responsable == user):
            return False
        
        # Solo compras activas o en revisión pueden anularse
        if obj.record_state not in ['active', 'in-review']:
            return False
        
        # La compra debe estar en un estado que permita anulación
        return obj.estado in ['pendiente', 'observado']


class PuedeReemplazarCompra(permissions.BasePermission):
    """
    Permiso que verifica que el usuario pueda reemplazar una compra
    """
    message = "No tiene permisos para reemplazar esta compra"
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Verificar que el usuario sea propietario del proyecto
        if not (obj.proyecto.creado_por == user or 
                obj.proyecto.funcionario_responsable == user):
            return False
        
        # Solo compras validadas pueden reemplazarse (para correcciones)
        return obj.record_state == 'active' and obj.estado == 'validado'


class PuedeGenerarHashFractal(permissions.BasePermission):
    """
    Permiso que verifica que el usuario pueda generar hash fractal
    """
    message = "No tiene permisos para generar hash fractal"
    
    def has_permission(self, request, view):
        # Solo funcionarios públicos pueden generar hash fractal
        return hasattr(request.user, 'rol') and request.user.rol == 'official'
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Solo el creador o funcionario responsable puede generar hash
        if not (obj.creado_por == user or obj.funcionario_responsable == user):
            return False
        
        # Solo proyectos que no sean borrador pueden generar hash
        return obj.estado != 'borrador'


class PuedeExportarDatos(permissions.BasePermission):
    """
    Permiso que verifica que el usuario pueda exportar datos
    """
    message = "No tiene permisos para exportar datos"
    
    def has_permission(self, request, view):
        # Solo funcionarios públicos pueden exportar datos
        return hasattr(request.user, 'rol') and request.user.rol == 'official'
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Solo el creador o funcionario responsable puede exportar datos del proyecto
        return obj.creado_por == user or obj.funcionario_responsable == user


class PuedeConsultarAPIsGubernamentales(permissions.BasePermission):
    """
    Permiso que verifica que el usuario pueda consultar APIs gubernamentales
    """
    message = "No tiene permisos para consultar APIs gubernamentales"
    
    def has_permission(self, request, view):
        # Solo funcionarios públicos pueden consultar APIs gubernamentales
        if not (hasattr(request.user, 'rol') and request.user.rol == 'official'):
            return False
        
        # Verificar límites de uso si es necesario
        return self._puede_realizar_consulta(request.user)
    
    def _puede_realizar_consulta(self, user):
        """
        Verificar si el usuario puede realizar consultas a APIs
        (podría implementarse límites de tasa aquí)
        """
        # Por ahora, todos los funcionarios pueden realizar consultas
        # En el futuro, podríamos limitar por cantidad de consultas por día
        return True


class PuedeGestionarValidadores(permissions.BasePermission):
    """
    Permiso que verifica que el usuario pueda gestionar validadores
    """
    message = "No tiene permisos para gestionar validadores"
    
    def has_permission(self, request, view):
        # Solo funcionarios públicos pueden gestionar validadores
        return hasattr(request.user, 'rol') and request.user.rol == 'official'
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Para proyectos directamente
        if isinstance(obj, Proyecto):
            return self._puede_gestionar_validadores_proyecto(user, obj)
        
        # Para relaciones de validadores
        elif hasattr(obj, 'proyecto'):
            return self._puede_gestionar_validadores_proyecto(user, obj.proyecto)
        
        return False
    
    def _puede_gestionar_validadores_proyecto(self, user, proyecto):
        """
        Verificar si el usuario puede gestionar validadores del proyecto
        """
        # Solo el creador puede gestionar validadores
        if proyecto.creado_por != user:
            return False
        
        # Solo proyectos en borrador o revisión pueden tener validadores gestionados
        return proyecto.estado in ['borrador', 'en_revision']


# Permisos compuestos para casos de uso específicos
class SoloLecturaPropiosProyectos(permissions.BasePermission):
    """
    Permiso que permite solo lectura de proyectos propios
    """
    message = "Solo puede ver los proyectos que le pertenecen"
    
    def has_permission(self, request, view):
        # Solo permitir métodos seguros (GET, HEAD, OPTIONS)
        if request.method not in permissions.SAFE_METHODS:
            return False
        
        # Solo funcionarios públicos pueden ver proyectos
        return hasattr(request.user, 'rol') and request.user.rol == 'official'
    
    def has_object_permission(self, request, view, obj):
        # Para métodos seguros, verificar que el usuario sea propietario
        if request.method in permissions.SAFE_METHODS:
            return (obj.creado_por == request.user or 
                    obj.funcionario_responsable == request.user)
        return False


class PermisosProyectoCompletos(permissions.BasePermission):
    """
    Permiso compuesto que verifica múltiples condiciones para proyectos
    """
    
    def has_permission(self, request, view):
        # Verificar que sea funcionario público
        if not (hasattr(request.user, 'rol') and request.user.rol == 'official'):
            return False
        
        # Para creación, verificar permisos específicos
        if view.action == 'create':
            return PuedeCrearProyecto().has_permission(request, view)
        
        return True
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Verificar propiedad básica
        if not (obj.creado_por == user or obj.funcionario_responsable == user):
            return False
        
        # Permisos específicos por acción
        if view.action in ['update', 'partial_update']:
            return PuedeModificarProyecto().has_object_permission(request, view, obj)
        
        elif view.action == 'destroy':
            return PuedeEliminarProyecto().has_object_permission(request, view, obj)
        
        elif view.action == 'generar_hash_fractal':
            return PuedeGenerarHashFractal().has_object_permission(request, view, obj)
        
        # Para métodos de lectura, siempre permitir si es propietario
        elif request.method in permissions.SAFE_METHODS:
            return True
        
        return False


# Función utilitaria para verificar permisos en servicios
def verificar_permiso_proyecto(usuario, proyecto, accion=None):
    """
    Función utilitaria para verificar permisos sobre un proyecto
    """
    if not (hasattr(usuario, 'rol') and usuario.rol == 'official'):
        return False
    
    # Verificar propiedad básica
    if not (proyecto.creado_por == usuario or proyecto.funcionario_responsable == usuario):
        return False
    
    # Verificaciones específicas por acción
    if accion == 'modificar':
        return proyecto.estado in ['borrador', 'en_revision']
    
    elif accion == 'eliminar':
        return proyecto.estado == 'borrador'
    
    elif accion == 'registrar_avance':
        return proyecto.estado == 'en_ejecucion'
    
    elif accion == 'subir_documento':
        return proyecto.estado in ['borrador', 'en_revision', 'en_ejecucion']
    
    elif accion == 'gestionar_compras':
        return proyecto.estado == 'en_ejecucion'
    
    # Por defecto, permitir si es propietario
    return True


# Configuración de permisos por defecto para diferentes vistas
PERMISOS_POR_DEFECTO = {
    'proyectos': [EsFuncionarioPublico, EsPropietarioProyecto],
    'documentos': [EsFuncionarioPublico, EsPropietarioProyecto, PuedeSubirDocumentos],
    'avances': [EsFuncionarioPublico, EsPropietarioProyecto, PuedeRegistrarAvance],
    'compras': [EsFuncionarioPublico, EsPropietarioProyecto, PuedeGestionarCompras],
    'validadores': [EsFuncionarioPublico, EsPropietarioProyecto, PuedeGestionarValidadores],
}