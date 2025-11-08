# funcionarios/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter

# Importar views desde la nueva estructura modular usando __init__.py
from .views import (
    ProyectoViewSet, DocumentoProyectoViewSet, AvanceProyectoViewSet,
    CompraProyectoViewSet, EvidenciaCompraViewSet, ValidadorProyectoViewSet,
    EntregaAvanceViewSet, EvidenciaEntregaViewSet, DistribucionAnualViewSet,
    EntregableClaveViewSet, FuenteFinanciamientoViewSet, DashboardEstadisticasView,
    GenerarReportePDFView, ExportarProyectoJSONView, ExportarComprasExcelView,
    AlertasView, NotificacionesView, ValidacionSIAFView, ValidacionRUCView, ConsultaSEACEView
)

# Configuración del router para API viewsets
router = DefaultRouter()

# Proyectos - Endpoints principales
router.register(r'proyectos', ProyectoViewSet, basename='proyecto')

# Documentos de proyectos
router.register(r'documentos', DocumentoProyectoViewSet, basename='documento')

# Avances de proyectos
router.register(r'avances', AvanceProyectoViewSet, basename='avance')

# Compras y adquisiciones
router.register(r'compras', CompraProyectoViewSet, basename='compra')
router.register(r'evidencias-compras', EvidenciaCompraViewSet, basename='evidenciacompra')

# Validadores
router.register(r'validadores', ValidadorProyectoViewSet, basename='validador')

# Entregas y evidencias
router.register(r'entregas', EntregaAvanceViewSet, basename='entrega')
router.register(r'evidencias-entregas', EvidenciaEntregaViewSet, basename='evidenciaentrega')

# Relaciones simples de proyectos
router.register(r'distribuciones-anuales', DistribucionAnualViewSet, basename='distribucionanual')
router.register(r'entregables', EntregableClaveViewSet, basename='entregable')
router.register(r'fuentes-financiamiento', FuenteFinanciamientoViewSet, basename='fuentefinanciamiento')

# URLs específicas para la aplicación de funcionarios
urlpatterns = [
    # API principal con todos los endpoints
    # CAMBIAR: Ya no usar prefijo funcionarios aquí, se maneja en el principal
    path('', include(router.urls)),
    
    # Endpoints adicionales específicos
    path('dashboard/estadisticas/', 
         DashboardEstadisticasView.as_view(), 
         name='dashboard-estadisticas'),
    
    # Endpoints para integraciones con APIs gubernamentales
    path('integraciones/validar-siaf/', 
         ValidacionSIAFView.as_view(), 
         name='validar-siaf'),
    
    path('integraciones/validar-ruc/', 
         ValidacionRUCView.as_view(), 
         name='validar-ruc'),
    
    path('integraciones/consultar-seace/', 
         ConsultaSEACEView.as_view(), 
         name='consultar-seace'),
]

# URLs para reportes y exportaciones
urlpatterns += [
    path('reportes/proyectos-pdf/<int:proyecto_id>/', 
         GenerarReportePDFView.as_view(), 
         name='reporte-proyecto-pdf'),
    
    path('reportes/proyectos-json/<int:proyecto_id>/', 
         ExportarProyectoJSONView.as_view(), 
         name='exportar-proyecto-json'),
    
    path('reportes/compras-excel/', 
         ExportarComprasExcelView.as_view(), 
         name='exportar-compras-excel'),
]

# URLs para notificaciones y alertas
urlpatterns += [
    path('notificaciones/', 
         NotificacionesView.as_view(), 
         name='notificaciones'),
    
    path('alertas/', 
         AlertasView.as_view(), 
         name='alertas'),
]

# Incluir URLs de la aplicación en el proyecto principal
app_name = 'funcionarios'