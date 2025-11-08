from django.urls import path, include
from rest_framework.routers import DefaultRouter
from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static

# Configuración del router principal para API viewsets
router = DefaultRouter()

# =============================================================================
# INCLUIR ROUTERS DE LAS APPS
# =============================================================================

# Incluir routers de las apps existentes
from funcionarios.urls import router as funcionarios_router
router.registry.extend(funcionarios_router.registry)

# =============================================================================
# ROUTERS PARA LA APP VALIDADORES (ELIMINAR DUPLICADOS)
# =============================================================================

# ELIMINAR ESTOS REGISTROS DUPLICADOS:
# from validadores import views as validadores_views
# router.register(r'validadores/revisiones', validadores_views.RevisionViewSet, basename='revision')
# router.register(r'validadores/documentos', validadores_views.DocumentoValidacionViewSet, basename='documentovalidacion')
# router.register(r'validadores/alertas', validadores_views.AlertaPrecioViewSet, basename='alertaprecio')
# router.register(r'validadores/historial', validadores_views.HistorialValidacionViewSet, basename='historialvalidacion')
# router.register(r'validadores/items-validacion', validadores_views.ItemValidacionViewSet, basename='itemvalidacion')

# =============================================================================
# URL PATTERNS PRINCIPALES
# =============================================================================

urlpatterns = [
    # Admin Django
    path('admin/', admin.site.urls),
    
    # =========================================================================
    # API PRINCIPAL - Todos los endpoints bajo /api/
    # =========================================================================
    
    # Incluir todas las rutas del router principal (funcionarios)
    path('api/', include(router.urls)),
    
    # =========================================================================
    # AUTHENTICATION - Endpoints de autenticación
    # =========================================================================
    
    # Incluir URLs de autenticación desde la app auth
    path('api/', include('usuarios.urls')),
    
    # =========================================================================
    # VALIDADORES - Incluir router completo de validadores
    # =========================================================================
    
    path('api/validadores/', include('validadores.urls')),
    
    # =========================================================================
    # FUNCIONARIOS - Ya incluido en el router principal
    # =========================================================================
    # Los endpoints de funcionarios ya están en path('api/', include(router.urls))
]

# =============================================================================
# CONFIGURACIÓN PARA ARCHIVOS MEDIA EN DESARROLLO
# =============================================================================

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)