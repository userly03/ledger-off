from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

app_name = 'auth'

urlpatterns = [
    # =========================================================================
    # ENDPOINTS PÚBLICOS - Sin autenticación requerida
    # =========================================================================
    
    # Autenticación
    path('auth/login/', views.AuthView.as_view(), name='login'),
    path('auth/register/', views.RegisterView.as_view(), name='register'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # Recuperación de contraseña
    path('auth/password/reset/', views.password_reset_request, name='password_reset_request'),
    path('auth/password/reset/confirm/', views.password_reset_confirm, name='password_reset_confirm'),
    
    # =========================================================================
    # ENDPOINTS DE USUARIO - Requieren autenticación
    # =========================================================================
    
    # Perfil y gestión de cuenta
    path('user/profile/', views.ProfileView.as_view(), name='profile'),
    path('user/password/change/', views.PasswordChangeView.as_view(), name='password_change'),
    path('user/logout/', views.LogoutView.as_view(), name='logout'),
    path('user/check-auth/', views.check_auth, name='check_auth'),
    
    # Documentos
    path('user/documents/upload/', views.DocumentUploadView.as_view(), name='document_upload'),
    
    # Comités ciudadanos (específico para ciudadanos)
    path('user/committees/', views.CommitteeView.as_view(), name='committees'),
    
    # =========================================================================
    # ENDPOINTS ADMINISTRATIVOS - Solo para administradores
    # =========================================================================
    
    # Verificación de usuarios
    path('admin/verifications/', views.UserVerificationView.as_view(), name='user_verifications'),
    
    # Auditoría
    path('admin/audit-logs/', views.AuditLogView.as_view(), name='audit_logs'),
]
