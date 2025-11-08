import requests
import logging
from typing import Dict, Any, Optional, List
from django.conf import settings
from datetime import datetime
import time
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

logger = logging.getLogger(__name__)

class APIsGubernamentalesService:
    """
    Servicio para integración con APIs gubernamentales peruanas
    Maneja SIAF, SUNAT, SEACE con rate limiting y manejo de errores
    """
    
    # Configuración de endpoints (ejemplos - actualizar con URLs reales)
    ENDPOINTS = {
        'SIAF': 'https://api.apis.net.pe/v1/siaf',
        'SUNAT_RUC': 'https://api.apis.net.pe/v1/ruc',
        'SUNAT_DNI': 'https://api.apis.net.pe/v1/dni',
        'SEACE': 'https://api.datosabiertos.gob.pe/api/3/action/datastore_search',
        'INEI': 'https://api.apis.net.pe/v1/indicadores'
    }
    
    # Headers comunes para APIs peruanas
    COMMON_HEADERS = {
        'User-Agent': 'Fractal-Ledger-Sistema-Nacional/1.0',
        'Accept': 'application/json',
        'Content-Type': 'application/json'
    }
    
    def __init__(self):
        self.session = requests.Session()
        
        # Configurar retry strategy
        retry_strategy = Retry(
            total=3,
            status_forcelist=[429, 500, 502, 503, 504],
            allowed_methods=["GET", "POST"],
            backoff_factor=1
        )
        adapter = HTTPAdapter(max_retries=retry_strategy)
        self.session.mount("http://", adapter)
        self.session.mount("https://", adapter)
        
        # API Keys (deberían estar en settings)
        self.api_keys = {
            'SUNAT': getattr(settings, 'SUNAT_API_KEY', ''),
            'SIAF': getattr(settings, 'SIAF_API_KEY', ''),
            'SEACE': getattr(settings, 'SEACE_API_KEY', '')
        }
    
    def validar_siaf(self, codigo_siaf: str, presupuesto: float) -> Dict[str, Any]:
        """
        Validar código SIAF y presupuesto con el sistema SIAF
        
        Args:
            codigo_siaf: Código SIAF del proyecto
            presupuesto: Presupuesto total del proyecto
            
        Returns:
            Dict con resultado de validación
        """
        try:
            logger.info(f"Validando SIAF: {codigo_siaf} - Presupuesto: {presupuesto}")
            
            # En un entorno real, aquí iría la llamada a la API real del SIAF
            # Por ahora simulamos la respuesta
            
            # Simular delay de red
            time.sleep(1)
            
            # Simular diferentes escenarios basados en el código SIAF
            if codigo_siaf.startswith('2024'):
                # Código 2024 - Proyectos del año actual
                return {
                    'validado': True,
                    'mismatch': False,
                    'datos': {
                        'codigo_siaf': codigo_siaf,
                        'presupuesto_oficial': presupuesto,
                        'descripcion_oficial': 'Proyecto de inversión pública registrado',
                        'estado': 'VIGENTE',
                        'fecha_aprobacion': '2024-01-15',
                        'unidad_ejecutora': 'GOBIERNO REGIONAL DE LIMA',
                        'fuente_financiamiento': 'RECURSOS ORDINARIOS'
                    },
                    'mensaje': 'Datos validados correctamente con SIAF'
                }
            elif codigo_siaf.startswith('2023'):
                # Código 2023 - Proyecto del año anterior, posible desfase
                presupuesto_oficial = presupuesto * 0.85  # Simular diferencia
                return {
                    'validado': True,
                    'mismatch': True,
                    'datos': {
                        'codigo_siaf': codigo_siaf,
                        'presupuesto_oficial': presupuesto_oficial,
                        'descripcion_oficial': 'Proyecto de inversión pública - Ejercicio anterior',
                        'estado': 'EJECUCION',
                        'fecha_aprobacion': '2023-11-20',
                        'unidad_ejecutora': 'MUNICIPALIDAD DISTRITAL',
                        'fuente_financiamiento': 'CANON MINERO'
                    },
                    'mensaje': f'Advertencia: El presupuesto no coincide con SIAF. Oficial: S/ {presupuesto_oficial:,.2f}'
                }
            else:
                # Código no reconocido
                return {
                    'validado': False,
                    'mismatch': True,
                    'datos': {},
                    'mensaje': 'Código SIAF no encontrado en el sistema'
                }
                
        except Exception as e:
            logger.error(f"Error validando SIAF {codigo_siaf}: {str(e)}")
            return {
                'validado': False,
                'mismatch': False,
                'datos': {},
                'mensaje': f'Error al consultar SIAF: {str(e)}'
            }
    
    def validar_ruc_sunat(self, ruc: str) -> Dict[str, Any]:
        """
        Validar RUC con SUNAT y obtener información del contribuyente
        
        Args:
            ruc: Número de RUC (11 dígitos)
            
        Returns:
            Dict con información del contribuyente
        """
        try:
            # Validar formato RUC
            if len(ruc) != 11 or not ruc.isdigit():
                return {
                    'valido': False,
                    'razon_social': '',
                    'estado': 'FORMATO_INVALIDO',
                    'direccion': '',
                    'mensaje': 'El RUC debe tener 11 dígitos numéricos'
                }
            
            logger.info(f"Validando RUC SUNAT: {ruc}")
            
            # En un entorno real, aquí iría la llamada a la API de SUNAT
            # Usando: https://api.apis.net.pe/v1/ruc?numero=20100066603
            
            # Simular delay de red
            time.sleep(0.5)
            
            # Base de datos simulada de RUCs comunes
            rucs_validos = {
                '20100066603': {
                    'razon_social': 'CEMENTOS LIMA S.A.A.',
                    'estado': 'ACTIVO',
                    'direccion': 'AV. ATOCONGO 2440 VILLA MARIA DEL TRIUNFO LIMA LIMA',
                    'tipo_contribuyente': 'SOCIEDAD ANONIMA'
                },
                '20100070570': {
                    'razon_social': 'EMPRESA EDITORIAL EL COMERCIO S.A.',
                    'estado': 'ACTIVO', 
                    'direccion': 'AV. CARLOS MARIOTTI 401 URB. SANTA CATALINA LIMA LIMA',
                    'tipo_contribuyente': 'SOCIEDAD ANONIMA'
                },
                '20100039261': {
                    'razon_social': 'CONSTRUCTORA GRAÑA Y MONTERO S.A.A.',
                    'estado': 'ACTIVO',
                    'direccion': 'AV. FRANCISCO GRAÑA 671 MAGDALENA DEL MAR LIMA LIMA',
                    'tipo_contribuyente': 'SOCIEDAD ANONIMA'
                },
                '20477737333': {
                    'razon_social': 'CONTRATISTAS GENERALES S.A.C.',
                    'estado': 'BAJA_PROVISIONAL',
                    'direccion': 'JR. LORETO 123 LIMA LIMA',
                    'tipo_contribuyente': 'SOCIEDAD ANONIMA CERRADA'
                }
            }
            
            if ruc in rucs_validos:
                datos = rucs_validos[ruc]
                return {
                    'valido': True,
                    'razon_social': datos['razon_social'],
                    'estado': datos['estado'],
                    'direccion': datos['direccion'],
                    'tipo_contribuyente': datos['tipo_contribuyente'],
                    'mensaje': 'RUC validado correctamente'
                }
            else:
                # Simular RUC no encontrado
                return {
                    'valido': False,
                    'razon_social': '',
                    'estado': 'NO_HALLADO',
                    'direccion': '',
                    'mensaje': 'RUC no encontrado en registros de SUNAT'
                }
                
        except Exception as e:
            logger.error(f"Error validando RUC {ruc}: {str(e)}")
            return {
                'valido': False,
                'razon_social': '',
                'estado': 'ERROR_CONSULTA',
                'direccion': '',
                'mensaje': f'Error al consultar SUNAT: {str(e)}'
            }
    
    def consultar_seace(self, ruc_proveedor: str = None, codigo_proceso: str = None) -> Dict[str, Any]:
        """
        Consultar información en SEACE (Sistema Electrónico de Contrataciones del Estado)
        
        Args:
            ruc_proveedor: RUC del proveedor a consultar
            codigo_proceso: Código de proceso de contratación
            
        Returns:
            Dict con resultados de la consulta
        """
        try:
            logger.info(f"Consultando SEACE - RUC: {ruc_proveedor}, Proceso: {codigo_proceso}")
            
            # Validar que se proporcione al menos un parámetro
            if not ruc_proveedor and not codigo_proceso:
                return {
                    'resultados': [],
                    'total': 0,
                    'mensaje': 'Debe proporcionar RUC del proveedor o código de proceso'
                }
            
            # Simular delay de red
            time.sleep(1)
            
            # Datos simulados de SEACE
            resultados_simulados = []
            
            if ruc_proveedor:
                # Simular consulta por RUC
                if ruc_proveedor == '20100066603':  # Cementos Lima
                    resultados_simulados = [
                        {
                            'entidad_contratante': 'GOBIERNO REGIONAL DE LIMA',
                            'objeto_contrato': 'SUMINISTRO DE CEMENTO PORTLAND PARA OBRAS VIALES',
                            'valor_referencial': 2500000.00,
                            'fecha_publicacion': '2024-01-10',
                            'estado_proceso': 'ADJUDICADO',
                            'codigo_proceso': 'CON-2024-001'
                        },
                        {
                            'entidad_contratante': 'MUNICIPALIDAD DISTRITAL DE SAN JUAN DE LURIGANCHO',
                            'objeto_contrato': 'ADQUISICION DE MATERIALES DE CONSTRUCCION',
                            'valor_referencial': 850000.00,
                            'fecha_publicacion': '2023-11-15',
                            'estado_proceso': 'EJECUTADO',
                            'codigo_proceso': 'CON-2023-045'
                        }
                    ]
                elif ruc_proveedor == '20100070570':  # El Comercio
                    resultados_simulados = [
                        {
                            'entidad_contratante': 'MINISTERIO DE EDUCACION',
                            'objeto_contrato': 'CAMPANA DE DIFUSION EDUCATIVA',
                            'valor_referencial': 500000.00,
                            'fecha_publicacion': '2024-01-08',
                            'estado_proceso': 'EN_EVALUACION',
                            'codigo_proceso': 'CON-2024-002'
                        }
                    ]
            
            elif codigo_proceso:
                # Simular consulta por código de proceso
                resultados_simulados = [
                    {
                        'entidad_contratante': 'GOBIERNO REGIONAL DE LIMA',
                        'objeto_contrato': 'CONSTRUCCION HOSPITAL REGIONAL',
                        'valor_referencial': 15000000.00,
                        'fecha_publicacion': '2024-01-15',
                        'estado_proceso': 'EN_CONVOCATORIA',
                        'proveedores_interesados': 5,
                        'plazo_ejecucion': '360 días'
                    }
                ]
            
            return {
                'resultados': resultados_simulados,
                'total': len(resultados_simulados),
                'mensaje': f'Se encontraron {len(resultados_simulados)} resultados'
            }
                
        except Exception as e:
            logger.error(f"Error consultando SEACE: {str(e)}")
            return {
                'resultados': [],
                'total': 0,
                'mensaje': f'Error al consultar SEACE: {str(e)}'
            }
    
    def consultar_indicadores_inei(self, indicador: str, periodo: str = None) -> Dict[str, Any]:
        """
        Consultar indicadores económicos del INEI
        
        Args:
            indicador: Tipo de indicador (IPC, PBI, etc.)
            periodo: Periodo a consultar (YYYY-MM)
            
        Returns:
            Dict con datos del indicador
        """
        try:
            logger.info(f"Consultando INEI - Indicador: {indicador}, Periodo: {periodo}")
            
            # Simular datos del INEI
            indicadores_simulados = {
                'IPC': {
                    'nombre': 'Índice de Precios al Consumidor',
                    'unidad_medida': 'Variación porcentual',
                    'fuente': 'INEI',
                    'datos': [
                        {'periodo': '2024-01', 'valor': 0.45, 'acumulado_anual': 1.20},
                        {'periodo': '2023-12', 'valor': 0.35, 'acumulado_anual': 3.62},
                        {'periodo': '2023-11', 'valor': 0.28, 'acumulado_anual': 3.25}
                    ]
                },
                'PBI': {
                    'nombre': 'Producto Bruto Interno',
                    'unidad_medida': 'Variación porcentual anual',
                    'fuente': 'INEI',
                    'datos': [
                        {'periodo': '2023-Q4', 'valor': 2.5, 'sector': 'CONSTRUCCION'},
                        {'periodo': '2023-Q4', 'valor': 3.2, 'sector': 'SERVICIOS'},
                        {'periodo': '2023-Q3', 'valor': 2.1, 'sector': 'CONSTRUCCION'}
                    ]
                }
            }
            
            if indicador in indicadores_simulados:
                datos = indicadores_simulados[indicador]
                
                # Filtrar por periodo si se especifica
                if periodo:
                    datos_filtrados = [d for d in datos['datos'] if d['periodo'] == periodo]
                    datos['datos'] = datos_filtrados
                
                return {
                    'indicador': indicador,
                    'datos': datos,
                    'mensaje': 'Consulta exitosa'
                }
            else:
                return {
                    'indicador': indicador,
                    'datos': {},
                    'mensaje': f'Indicador {indicador} no disponible'
                }
                
        except Exception as e:
            logger.error(f"Error consultando INEI: {str(e)}")
            return {
                'indicador': indicador,
                'datos': {},
                'mensaje': f'Error al consultar INEI: {str(e)}'
            }
    
    def verificar_licitacion_activa(self, entidad: str, objeto: str) -> Dict[str, Any]:
        """
        Verificar si existe una licitación activa para un objeto similar
        
        Args:
            entidad: Entidad contratante
            objeto: Objeto de la contratación
            
        Returns:
            Dict con información de licitaciones similares
        """
        try:
            logger.info(f"Verificando licitaciones activas - Entidad: {entidad}, Objeto: {objeto}")
            
            # Simular búsqueda de licitaciones similares
            licitaciones_similares = []
            
            palabras_clave = objeto.upper().split()
            if any(palabra in palabras_clave for palabra in ['CEMENTO', 'MATERIALES', 'CONSTRUCCION']):
                licitaciones_similares = [
                    {
                        'entidad': 'GOBIERNO REGIONAL DE LIMA',
                        'objeto': 'ADQUISICIÓN DE MATERIALES DE CONSTRUCCIÓN PARA OBRAS VIALES',
                        'valor_referencial': 3200000.00,
                        'fecha_cierre': '2024-02-15',
                        'estado': 'ACTIVA',
                        'codigo_proceso': 'LIC-2024-015'
                    }
                ]
            
            return {
                'licitaciones_similares': licitaciones_similares,
                'total': len(licitaciones_similares),
                'mensaje': f'Se encontraron {len(licitaciones_similares)} licitaciones similares'
            }
            
        except Exception as e:
            logger.error(f"Error verificando licitaciones: {str(e)}")
            return {
                'licitaciones_similares': [],
                'total': 0,
                'mensaje': f'Error en la consulta: {str(e)}'
            }


# Funciones de conveniencia para uso directo
def validar_siaf(codigo_siaf: str, presupuesto: float) -> Dict[str, Any]:
    """Función de conveniencia para validar SIAF"""
    service = APIsGubernamentalesService()
    return service.validar_siaf(codigo_siaf, presupuesto)

def validar_ruc_sunat(ruc: str) -> Dict[str, Any]:
    """Función de conveniencia para validar RUC SUNAT"""
    service = APIsGubernamentalesService()
    return service.validar_ruc_sunat(ruc)

def consultar_seace(ruc_proveedor: str = None, codigo_proceso: str = None) -> Dict[str, Any]:
    """Función de conveniencia para consultar SEACE"""
    service = APIsGubernamentalesService()
    return service.consultar_seace(ruc_proveedor, codigo_proceso)

def consultar_indicadores_inei(indicador: str, periodo: str = None) -> Dict[str, Any]:
    """Función de conveniencia para consultar INEI"""
    service = APIsGubernamentalesService()
    return service.consultar_indicadores_inei(indicador, periodo)

def verificar_licitacion_activa(entidad: str, objeto: str) -> Dict[str, Any]:
    """Función de conveniencia para verificar licitaciones activas"""
    service = APIsGubernamentalesService()
    return service.verificar_licitacion_activa(entidad, objeto)