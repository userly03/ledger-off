"""
Servicio para consultar precios de referencia desde APIs gubernamentales
"""
import requests
import json
from typing import Optional, Dict, Any
from django.conf import settings
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

class ServicioPrecios:
    """Clase para consultar precios desde diversas fuentes gubernamentales"""
    
    def __init__(self):
        self.session = requests.Session()
        self.timeout = 30
        # Configurar headers comunes
        self.session.headers.update({
            'User-Agent': 'SistemaFractal/1.0',
            'Accept': 'application/json'
        })
    
    def consultar_precio_sunat(self, producto: str, categoria: str = None) -> Optional[float]:
        """
        Consultar precio de referencia desde SUNAT - Tabla de Precios de Referencia
        """
        try:
            # API de SUNAT para consulta de precios de referencia
            url = "https://api.sunat.gob.pe/v1/contribuyente/comp/electronicos/tipo-precio"
            
            params = {
                'producto': producto,
                'categoria': categoria or 'BIENES'
            }
            
            response = self.session.get(url, timeout=self.timeout)
            
            if response.status_code == 200:
                data = response.json()
                # Estructura esperada de respuesta SUNAT
                if 'precios' in data and data['precios']:
                    return float(data['precios'][0].get('precioUnitario', 0))
            
            # Fallback: consultar tabla de precios históricos
            return self._consultar_precio_sunat_fallback(producto, categoria)
            
        except Exception as e:
            logger.error(f"Error consultando precio SUNAT para {producto}: {str(e)}")
            return self._consultar_precio_sunat_fallback(producto, categoria)
    
    def _consultar_precio_sunat_fallback(self, producto: str, categoria: str = None) -> Optional[float]:
        """Fallback para consulta de precios SUNAT"""
        try:
            # Base de datos de precios de referencia de SUNAT
            url = "https://www.sunat.gob.pe/descarga/PRECIOS/promedio_actual.txt"
            
            response = self.session.get(url, timeout=self.timeout)
            if response.status_code == 200:
                # Procesar archivo de texto con precios
                lines = response.text.split('\n')
                for line in lines:
                    if producto.lower() in line.lower():
                        parts = line.split('|')
                        if len(parts) > 2:
                            return float(parts[2].strip())
            return None
        except Exception as e:
            logger.error(f"Error en fallback SUNAT para {producto}: {str(e)}")
            return None
    
    def consultar_precio_inei(self, producto: str, categoria: str = None) -> Optional[float]:
        """
        Consultar precio desde INEI - Índice de Precios al Por Mayor
        """
        try:
            # API del INEI para índices de precios
            url = "https://estadisticas.inei.gob.pe/estadisticas/indice/api/precios"
            
            payload = {
                'producto': producto,
                'categoria': categoria or 'CONSTRUCCION',
                'periodo': datetime.now().strftime('%Y%m')
            }
            
            response = self.session.post(url, json=payload, timeout=self.timeout)
            
            if response.status_code == 200:
                data = response.json()
                if 'valor' in data:
                    return float(data['valor'])
            
            # Fallback: consultar datos abiertos del INEI
            return self._consultar_precio_inei_fallback(producto, categoria)
            
        except Exception as e:
            logger.error(f"Error consultando precio INEI para {producto}: {str(e)}")
            return self._consultar_precio_inei_fallback(producto, categoria)
    
    def _consultar_precio_inei_fallback(self, producto: str, categoria: str = None) -> Optional[float]:
        """Fallback para consulta de precios INEI"""
        try:
            # Datos abiertos del INEI
            url = "https://cloud.inei.gob.pe/apps/opendata/api/v1/datasets/PRECIOS_CONSTRUCCION"
            
            response = self.session.get(url, timeout=self.timeout)
            if response.status_code == 200:
                data = response.json()
                for item in data.get('data', []):
                    if (producto.lower() in item.get('descripcion', '').lower() or 
                        (categoria and categoria.lower() in item.get('categoria', '').lower())):
                        return float(item.get('precio_promedio', 0))
            return None
        except Exception as e:
            logger.error(f"Error en fallback INEI para {producto}: {str(e)}")
            return None
    
    def consultar_precio_osce(self, item: str) -> Optional[float]:
        """
        Consultar precio desde OSCE - Observatorio de Precios de Referencia
        """
        try:
            # API del OSCE para precios de referencia
            url = "https://api.osce.gob.pe/observatorio/v1/precios-referencia"
            
            params = {
                'descripcion': item,
                'estado': 'ACTIVO'
            }
            
            response = self.session.get(url, params=params, timeout=self.timeout)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('resultados'):
                    precio = data['resultados'][0].get('precioReferencia')
                    return float(precio) if precio else None
            
            # Fallback: consultar datos históricos del OSCE
            return self._consultar_precio_osce_fallback(item)
            
        except Exception as e:
            logger.error(f"Error consultando precio OSCE para {item}: {str(e)}")
            return self._consultar_precio_osce_fallback(item)
    
    def _consultar_precio_osce_fallback(self, item: str) -> Optional[float]:
        """Fallback para consulta de precios OSCE"""
        try:
            # Catálogo de bienes y servicios del OSCE
            url = f"https://www.osce.gob.pe/observatorio/precios/buscar?q={item}"
            
            response = self.session.get(url, timeout=self.timeout)
            if response.status_code == 200:
                # Aquí necesitarías parsear el HTML o usar una API alternativa
                # Por ahora retornamos None para forzar el uso de otras fuentes
                return None
            return None
        except Exception as e:
            logger.error(f"Error en fallback OSCE para {item}: {str(e)}")
            return None
    
    def consultar_precio_mercadolibre(self, producto: str) -> Optional[float]:
        """
        Consultar precio promedio desde MercadoLibre Perú
        Nota: Necesita token de API válido
        """
        try:
            # API de MercadoLibre - necesitas registrarte como desarrollador
            access_token = getattr(settings, 'MERCADOLIBRE_ACCESS_TOKEN', None)
            
            if not access_token:
                logger.warning("Token de MercadoLibre no configurado")
                return None
            
            url = "https://api.mercadolibre.com/sites/MPE/search"
            
            params = {
                'q': producto,
                'limit': 10,
                'access_token': access_token
            }
            
            response = self.session.get(url, params=params, timeout=self.timeout)
            
            if response.status_code == 200:
                data = response.json()
                resultados = data.get('results', [])
                
                if resultados:
                    # Calcular precio promedio de los primeros resultados
                    precios = [float(item['price']) for item in resultados if 'price' in item]
                    if precios:
                        return sum(precios) / len(precios)
            
            return None
            
        except Exception as e:
            logger.error(f"Error consultando precio MercadoLibre para {producto}: {str(e)}")
            return None

# Funciones de conveniencia para uso directo
_servicio = ServicioPrecios()

def consultar_precio_sunat(producto: str, categoria: str = None) -> Optional[float]:
    """Consulta precio desde SUNAT"""
    return _servicio.consultar_precio_sunat(producto, categoria)

def consultar_precio_inei(producto: str, categoria: str = None) -> Optional[float]:
    """Consulta precio desde INEI"""
    return _servicio.consultar_precio_inei(producto, categoria)

def consultar_precio_osce(item: str) -> Optional[float]:
    """Consulta precio desde OSCE"""
    return _servicio.consultar_precio_osce(item)

def consultar_precio_mercadolibre(producto: str) -> Optional[float]:
    """Consulta precio desde MercadoLibre"""
    return _servicio.consultar_precio_mercadolibre(producto)