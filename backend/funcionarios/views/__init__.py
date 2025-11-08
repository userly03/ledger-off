# funcionarios/views/__init__.py
"""
Exportaciones principales para facilitar imports
"""

# Base y permisos
from .base import BaseViewSet, BaseProyectoViewSet, ValidacionEstadoMixin, ArchivoHashMixin
from .permisos import (
    PERMISOS_POR_DEFECTO, EsFuncionarioPublico, EsPropietarioProyecto,
    PuedeAnularCompra, PuedeReemplazarCompra, PermisosProyectoCompletos
)

# Proyectos
from .proyectos.views_proyectos import ProyectoViewSet
from .proyectos.views_documentos import DocumentoProyectoViewSet
from .proyectos.views_avances import AvanceProyectoViewSet
from .proyectos.views_compras import CompraProyectoViewSet, EvidenciaCompraViewSet

# Relaciones
from .relaciones.views_validadores import ValidadorProyectoViewSet
from .relaciones.views_relaciones import (
    DistribucionAnualViewSet, 
    EntregableClaveViewSet, 
    FuenteFinanciamientoViewSet
)

# Entregas
from .entregas.views_entregas import EntregaAvanceViewSet
from .entregas.views_evidencias import EvidenciaEntregaViewSet

# Reportes
from .reportes.views_estadisticas import DashboardEstadisticasView
from .reportes.views_reportes import (
    GenerarReportePDFView, 
    ExportarProyectoJSONView, 
    ExportarComprasExcelView
)

# Servicios
from .servicios.views_alertas import AlertasView
from .servicios.views_notificaciones import NotificacionesView
from .servicios.views_validaciones import (
    ValidacionSIAFView, 
    ValidacionRUCView, 
    ConsultaSEACEView
)

# Para compatibilidad con imports antiguos
__all__ = [
    # ViewSets principales
    'ProyectoViewSet',
    'DocumentoProyectoViewSet', 
    'AvanceProyectoViewSet',
    'CompraProyectoViewSet',
    'EvidenciaCompraViewSet',
    'ValidadorProyectoViewSet',
    'EntregaAvanceViewSet',
    'EvidenciaEntregaViewSet',
    'DistribucionAnualViewSet',
    'EntregableClaveViewSet',
    'FuenteFinanciamientoViewSet',
    
    # Vistas de API
    'DashboardEstadisticasView',
    'GenerarReportePDFView',
    'ExportarProyectoJSONView',
    'ExportarComprasExcelView',
    'AlertasView',
    'NotificacionesView',
    'ValidacionSIAFView',
    'ValidacionRUCView',
    'ConsultaSEACEView',
    
    # Clases base y permisos
    'BaseViewSet',
    'BaseProyectoViewSet',
    'ValidacionEstadoMixin',
    'ArchivoHashMixin',
    'PERMISOS_POR_DEFECTO',
    'EsFuncionarioPublico',
    'EsPropietarioProyecto',
    'PuedeAnularCompra',
    'PuedeReemplazarCompra',
    'PermisosProyectoCompletos',
]