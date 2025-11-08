from rest_framework import permissions

class IsFuncionario(permissions.BasePermission):
    """
    Permiso para funcionarios públicos
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'official')

class IsValidador(permissions.BasePermission):
    """
    Permiso para validadores profesionales
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'validator')

class IsAdministrador(permissions.BasePermission):
    """
    Permiso para administradores del sistema
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'admin')

class IsCiudadano(permissions.BasePermission):
    """
    Permiso para ciudadanos
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'citizen')

class IsFuncionarioOrAdmin(permissions.BasePermission):
    """
    Permiso para funcionarios o administradores
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['official', 'admin']
        )

class IsValidadorOrAdmin(permissions.BasePermission):
    """
    Permiso para validadores o administradores
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['validator', 'admin']
        )

class IsFuncionarioOrValidador(permissions.BasePermission):
    """
    Permiso para funcionarios o validadores
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['official', 'validator']
        )

class IsFuncionarioOrValidadorOrAdmin(permissions.BasePermission):
    """
    Permiso para funcionarios, validadores o administradores
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['official', 'validator', 'admin']
        )

class IsVerifiedValidador(permissions.BasePermission):
    """
    Permiso para validadores verificados
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'validator' and
            request.user.is_verified
        )

class IsAccountOwner(permissions.BasePermission):
    """
    Permiso para que el usuario solo pueda acceder a su propia información
    """
    def has_object_permission(self, request, view, obj):
        # obj debe ser una instancia de CustomUser
        return obj == request.user

class IsAccountOwnerOrAdmin(permissions.BasePermission):
    """
    Permiso para que el usuario acceda a su propia información o admin acceda a cualquier cuenta
    """
    def has_object_permission(self, request, view, obj):
        # obj debe ser una instancia de CustomUser
        return obj == request.user or request.user.role == 'admin'

class IsCommitteeMember(permissions.BasePermission):
    """
    Permiso para miembros de comités ciudadanos
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'citizen' and
            request.user.join_committee
        )

class IsCommitteeCoordinator(permissions.BasePermission):
    """
    Permiso para coordinadores de comités ciudadanos
    """
    def has_permission(self, request, view):
        # Esta lógica debería extenderse según tu modelo de comités
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'citizen' and
            request.user.join_committee
            # Aquí agregarías lógica para verificar si es coordinador
        )

class HasRolePermission(permissions.BasePermission):
    """
    Permiso dinámico que verifica múltiples roles
    """
    def __init__(self, allowed_roles):
        self.allowed_roles = allowed_roles

    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role in self.allowed_roles
        )

class IsReadOnlyOrAuthenticated(permissions.BasePermission):
    """
    Permiso que permite acceso de lectura a cualquiera, pero escritura solo a autenticados
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_authenticated

class IsAuthenticatedAndVerified(permissions.BasePermission):
    """
    Permiso para usuarios autenticados y verificados
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.is_verified
        )

class IsNotLocked(permissions.BasePermission):
    """
    Permiso que verifica que la cuenta no esté bloqueada
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Verificar si la cuenta está bloqueada
        if request.user.is_account_locked():
            return False
        
        return True