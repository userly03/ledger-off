# validadores/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter

# Importar desde los módulos modulares
from .views import (
    RevisionViewSet,
    DocumentoValidacionViewSet,
    AlertaPrecioViewSet,
    HistorialValidacionViewSet,
    ItemValidacionViewSet,
    DashboardView,
    ProyectosEnRevisionView,
    AnalisisPreciosMasivoView
)

# Crear router para los ViewSets
router = DefaultRouter()
router.register(r'revisiones', RevisionViewSet, basename='revision')
router.register(r'documentos', DocumentoValidacionViewSet, basename='documento')
router.register(r'alertas', AlertaPrecioViewSet, basename='alerta')
router.register(r'historial', HistorialValidacionViewSet, basename='historial')
router.register(r'items-validacion', ItemValidacionViewSet, basename='itemvalidacion')

# URLs específicas adicionales
urlpatterns = [
    # Incluir las rutas del router
    path('', include(router.urls)),
    
    # Endpoints específicos adicionales
    path('dashboard/', DashboardView.as_view(), name='validator-dashboard'),
    path('proyectos/en-revision/', ProyectosEnRevisionView.as_view(), name='proyectos-en-revision'),
    path('analisis-precios-masivo/', AnalisisPreciosMasivoView.as_view(), name='analisis-precios-masivo'),
]

# Configuración de la app
app_name = 'validadores'