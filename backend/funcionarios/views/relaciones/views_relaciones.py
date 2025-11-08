# funcionarios/views/relaciones/views_relaciones.py
from rest_framework import viewsets

from ..base import BaseProyectoViewSet
from ..permisos import PERMISOS_POR_DEFECTO
from ...models import DistribucionAnual, EntregableClave, FuenteFinanciamiento
from ...serializers import (
    DistribucionAnualSerializer, 
    EntregableClaveSerializer, 
    FuenteFinanciamientoSerializer
)


class DistribucionAnualViewSet(BaseProyectoViewSet):
    """
    ViewSet para gestión de distribución anual de presupuesto
    """
    permission_classes = PERMISOS_POR_DEFECTO['relaciones_simples']
    serializer_class = DistribucionAnualSerializer
    queryset = DistribucionAnual.objects.all()

    def get_entidad_tipo(self):
        return 'distribucion_anual'

    def get_entidad_nombre(self):
        return 'Distribución Anual'

    def get_nombre_instancia(self, instance):
        return f"{instance.anio} - {instance.proyecto.nombre}"


class EntregableClaveViewSet(BaseProyectoViewSet):
    """
    ViewSet para gestión de entregables clave del proyecto
    """
    permission_classes = PERMISOS_POR_DEFECTO['relaciones_simples']
    serializer_class = EntregableClaveSerializer
    queryset = EntregableClave.objects.all()

    def get_entidad_tipo(self):
        return 'entregable_clave'

    def get_entidad_nombre(self):
        return 'Entregable Clave'

    def get_nombre_instancia(self, instance):
        return instance.descripcion


class FuenteFinanciamientoViewSet(BaseProyectoViewSet):
    """
    ViewSet para gestión de fuentes de financiamiento del proyecto
    """
    permission_classes = PERMISOS_POR_DEFECTO['relaciones_simples']
    serializer_class = FuenteFinanciamientoSerializer
    queryset = FuenteFinanciamiento.objects.all()

    def get_entidad_tipo(self):
        return 'fuente_financiamiento'

    def get_entidad_nombre(self):
        return 'Fuente de Financiamiento'

    def get_nombre_instancia(self, instance):
        return f"{instance.tipo_fuente} - {instance.proyecto.nombre}"