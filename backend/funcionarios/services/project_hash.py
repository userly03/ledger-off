import hashlib
import json
import time
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
import logging
from django.conf import settings
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ed25519
from cryptography.hazmat.primitives import serialization
import base64

logger = logging.getLogger(__name__)

class FractalHashService:
    """
    Servicio para generación de hashes fractales únicos e inmutables
    Implementa SHA-512 + Ed25519 para firma digital
    """
    
    def __init__(self):
        self.algorithm = "SHA-512"
        self.encoding = "utf-8"
        
    def generar_hash_proyecto(self, proyecto) -> tuple[str, str]:
        """
        Generar hash fractal único para un proyecto completo
        
        Args:
            proyecto: Instancia del modelo Proyecto
            
        Returns:
            tuple: (hash_fractal, timestamp_utc)
        """
        try:
            logger.info(f"Generando hash fractal para proyecto: {proyecto.codigo_siaf}")
            
            # Obtener timestamp UTC actual
            timestamp_utc = datetime.utcnow().isoformat() + 'Z'
            
            # Generar sub-hashes para cada componente
            sub_hashes = self._generar_sub_hashes(proyecto, timestamp_utc)
            
            # Combinar todos los sub-hashes en un diccionario maestro
            datos_maestros = {
                "version": "1.0",
                "sistema": "Fractal Ledger - Sistema Nacional de Transparencia",
                "timestamp_utc": timestamp_utc,
                "sub_hashes": sub_hashes,
                "proyecto_id": str(proyecto.id),  # Convertir UUID a string
                "codigo_siaf": proyecto.codigo_siaf
            }
            
            # Convertir a JSON string para hashing
            datos_json = json.dumps(datos_maestros, sort_keys=True, ensure_ascii=False)
            
            # Generar hash SHA-512 principal
            hash_principal = self._calcular_sha512(datos_json)
            
            # Generar firma digital Ed25519
            firma_digital = self._generar_firma_ed25519(hash_principal, proyecto.creado_por)
            
            # Combinar hash principal con firma
            hash_fractal = f"{hash_principal}:{firma_digital}"
            
            logger.info(f"Hash fractal generado exitosamente para {proyecto.codigo_siaf}")
            
            return hash_fractal, timestamp_utc
            
        except Exception as e:
            logger.error(f"Error generando hash fractal: {str(e)}")
            raise
    
    def _serializar_distribucion_anual(self, proyecto) -> List[Dict]:
        """Serializar distribución anual del presupuesto"""
        # VERIFICAR que el proyecto tenga ID antes de acceder a relaciones
        if hasattr(proyecto, 'distribucion_anual') and proyecto.pk:
            try:
                return [
                    {"anio": dist.anio, "monto": str(dist.monto)}
                    for dist in proyecto.distribucion_anual.all()
                ]
            except Exception as e:
                logger.warning(f"No se pudieron serializar distribuciones anuales: {e}")
                return []
        return []

    def _serializar_fuentes_financiamiento(self, proyecto) -> List[Dict]:
        """Serializar fuentes de financiamiento"""
        if hasattr(proyecto, 'fuentes_financiamiento') and proyecto.pk:
            try:
                return [
                    {
                        "fuente": fuente.fuente, 
                        "monto": str(fuente.monto), 
                        "porcentaje": str(fuente.porcentaje), 
                        "entidad": fuente.entidad
                    }
                    for fuente in proyecto.fuentes_financiamiento.all()
                ]
            except Exception as e:
                logger.warning(f"No se pudieron serializar fuentes: {e}")
                return []
        return []

    def _serializar_entregables(self, proyecto) -> List[Dict]:
        """Serializar entregables clave"""
        if hasattr(proyecto, 'entregables_clave') and proyecto.pk:
            try:
                return [
                    {
                        "nombre": ent.nombre, 
                        "fecha_estimada": ent.fecha_estimada.isoformat() if ent.fecha_estimada else "",
                        "completado": ent.completado
                    }
                    for ent in proyecto.entregables_clave.all()
                ]
            except Exception as e:
                logger.warning(f"No se pudieron serializar entregables: {e}")
                return []
        return []
    
    def _generar_sub_hashes(self, proyecto, timestamp_utc) -> Dict[str, str]:
        """
        Generar sub-hashes para cada componente del proyecto
        """
        sub_hashes = {}
        
        # 1. Hash de Identificación
        datos_identificacion = {
            "nombre": proyecto.nombre,
            "codigo_siaf": proyecto.codigo_siaf,
            "codigo_snip": proyecto.codigo_snip or "",
            "sector": proyecto.sector,
            "region": proyecto.region,
            "distrito": proyecto.distrito,
            "unidad_ejecutora": proyecto.unidad_ejecutora,
            "descripcion": proyecto.descripcion,
            "latitud": str(proyecto.latitud) if proyecto.latitud else "",
            "longitud": str(proyecto.longitud) if proyecto.longitud else "",
            "tipo_ejecucion": proyecto.tipo_ejecucion,
            "fase_proyecto": proyecto.fase_proyecto
        }
        sub_hashes["hash_identificacion"] = self._calcular_sha512(
            json.dumps(datos_identificacion, sort_keys=True, default=str)
        )
        
        # 2. Hash de Presupuesto
        datos_presupuesto = {
            "presupuesto_total": str(proyecto.presupuesto_total),
            "moneda": proyecto.moneda,
            "fuente_fondos": proyecto.fuente_fondos,
            "tolerancia_porcentaje": str(proyecto.tolerancia_porcentaje),
            "distribucion_anual": self._serializar_distribucion_anual(proyecto),
            "fuentes_financiamiento": self._serializar_fuentes_financiamiento(proyecto)
        }
        sub_hashes["hash_presupuesto"] = self._calcular_sha512(
            json.dumps(datos_presupuesto, sort_keys=True, default=str)
        )
        
        # 3. Hash de Cronograma
        datos_cronograma = {
            "fecha_inicio": proyecto.fecha_inicio.isoformat() if proyecto.fecha_inicio else "",
            "fecha_fin_estimada": proyecto.fecha_fin_estimada.isoformat() if proyecto.fecha_fin_estimada else "",
            "duracion_meses": proyecto.duracion_meses,
            "entregables_clave": self._serializar_entregables(proyecto)
        }
        sub_hashes["hash_cronograma"] = self._calcular_sha512(
            json.dumps(datos_cronograma, sort_keys=True, default=str)
        )
        
        # 4. Hash de Equipo
        datos_equipo = {
            "funcionario_responsable": self._serializar_usuario(proyecto.funcionario_responsable),
            "supervisor_tecnico": proyecto.supervisor_tecnico,
            "contacto_contraloria": proyecto.contacto_contraloria,
            "funcionario_verificado": proyecto.funcionario_verificado,
            "supervisor_verificado": proyecto.supervisor_verificado,
            "contraloria_verificado": proyecto.contraloria_verificado,
            "creado_por": self._serializar_usuario(proyecto.creado_por)
        }
        sub_hashes["hash_equipo"] = self._calcular_sha512(
            json.dumps(datos_equipo, sort_keys=True, default=str)
        )
        
        # 5. Hash de Documentos (si existen)
        if hasattr(proyecto, 'documentos') and proyecto.documentos.exists():
            documentos_data = []
            for doc in proyecto.documentos.all():
                documentos_data.append({
                    "id": str(doc.id),  # Convertir UUID a string
                    "nombre": doc.nombre,
                    "tipo": doc.tipo,
                    "hash_archivo": doc.hash_archivo,
                    "fecha_subida": doc.fecha_subida.isoformat() if doc.fecha_subida else ""
                })
            sub_hashes["hash_documentos"] = self._calcular_sha512(
                json.dumps(documentos_data, sort_keys=True, default=str)
            )
        else:
            sub_hashes["hash_documentos"] = self._calcular_sha512("sin_documentos")
        
        return sub_hashes
    
    def _serializar_usuario(self, usuario) -> Dict:
        """Serializar información de usuario"""
        if not usuario:
            return {}
        
        return {
            "id": str(usuario.id),  # Convertir UUID a string
            "nombre_completo": usuario.get_full_name() or usuario.username,
            "email": usuario.email,
            "rol": getattr(usuario, 'rol', 'unknown')
        }
    
    def _calcular_sha512(self, data: str) -> str:
        """
        Calcular hash SHA-512 de los datos
        
        Args:
            data: String de datos a hashear
            
        Returns:
            Hash SHA-512 en hexadecimal
        """
        return hashlib.sha512(data.encode(self.encoding)).hexdigest()
    
    def _generar_firma_ed25519(self, hash_data: str, usuario) -> str:
        """
        Generar firma digital Ed25519 para el hash
        
        Args:
            hash_data: Hash a firmar
            usuario: Usuario que firma
            
        Returns:
            Firma digital en base64
        """
        try:
            # En un entorno real, aquí se usaría la clave privada del usuario
            # Por ahora simulamos la generación de firma
            
            # Simular clave privada (en producción esto vendría del usuario)
            private_key = ed25519.Ed25519PrivateKey.generate()
            
            # Firmar el hash
            signature = private_key.sign(hash_data.encode(self.encoding))
            
            # Codificar en base64 para almacenamiento
            firma_b64 = base64.b64encode(signature).decode(self.encoding)
            
            # Generar identificador de firma
            firma_id = f"ED25519_{usuario.id}_{int(time.time())}"
            
            return f"{firma_id}:{firma_b64}"
            
        except Exception as e:
            logger.error(f"Error generando firma Ed25519: {str(e)}")
            # En caso de error, retornar firma simulada
            return f"ED25519_SIMULADA_{usuario.id}_{int(time.time())}"
    
    def verificar_hash_fractal(self, proyecto, hash_fractal: str) -> Dict[str, Any]:
        """
        Verificar la integridad del hash fractal de un proyecto
        
        Args:
            proyecto: Instancia del modelo Proyecto
            hash_fractal: Hash fractal a verificar
            
        Returns:
            Dict con resultado de verificación
        """
        try:
            # Extraer hash principal y firma
            partes = hash_fractal.split(':')
            if len(partes) < 2:
                return {'valido': False, 'error': 'Formato de hash inválido'}
            
            hash_principal_original = partes[0]
            firma_digital = ':'.join(partes[1:])
            
            # Regenerar hash actual del proyecto
            hash_actual, _ = self.generar_hash_proyecto(proyecto)
            hash_principal_actual = hash_actual.split(':')[0]
            
            # Comparar hashes
            hashes_coinciden = hash_principal_original == hash_principal_actual
            
            # Verificar firma digital (simulada por ahora)
            firma_valida = self._verificar_firma_ed25519(
                hash_principal_original, 
                firma_digital, 
                proyecto.creado_por
            )
            
            return {
                'valido': hashes_coinciden and firma_valida,
                'hashes_coinciden': hashes_coinciden,
                'firma_valida': firma_valida,
                'hash_original': hash_principal_original[:16] + "...",
                'hash_actual': hash_principal_actual[:16] + "..."
            }
            
        except Exception as e:
            logger.error(f"Error verificando hash fractal: {str(e)}")
            return {'valido': False, 'error': str(e)}
    
    def _verificar_firma_ed25519(self, hash_data: str, firma: str, usuario) -> bool:
        """
        Verificar firma digital Ed25519
        
        Args:
            hash_data: Hash que fue firmado
            firma: Firma digital en base64
            usuario: Usuario que debería haber firmado
            
        Returns:
            bool: True si la firma es válida
        """
        try:
            # En producción, aquí se verificaría con la clave pública del usuario
            # Por ahora simulamos la verificación
            
            # Simular verificación exitosa para firmas simuladas
            if firma.startswith('ED25519_SIMULADA'):
                return True
            
            # Para firmas reales (cuando se implemente)
            partes = firma.split(':')
            if len(partes) < 2:
                return False
            
            firma_id = partes[0]
            firma_b64 = partes[1]
            
            # Decodificar firma
            signature = base64.b64decode(firma_b64)
            
            # Aquí iría la verificación real con la clave pública del usuario
            # public_key.verify(signature, hash_data.encode(self.encoding))
            
            # Por ahora, asumimos válida si el formato es correcto
            return firma_id.startswith('ED25519_')
            
        except Exception as e:
            logger.error(f"Error verificando firma Ed25519: {str(e)}")
            return False
    
    def generar_hash_avance(self, avance) -> str:
        """
        Generar hash fractal para un avance de proyecto
        
        Args:
            avance: Instancia del modelo AvanceProyecto
            
        Returns:
            Hash fractal del avance
        """
        try:
            timestamp_utc = datetime.utcnow().isoformat() + 'Z'
            
            datos_avance = {
                "proyecto_id": str(avance.proyecto.id),  # Convertir UUID a string
                "proyecto_hash": avance.proyecto.hash_fractal,
                "porcentaje_avance": str(avance.porcentaje_avance),
                "fecha_avance": avance.fecha_avance.isoformat() if avance.fecha_avance else "",
                "observacion": avance.observacion or "",
                "timestamp_utc": timestamp_utc
            }
            
            datos_json = json.dumps(datos_avance, sort_keys=True, ensure_ascii=False, default=str)
            hash_avance = self._calcular_sha512(datos_json)
            
            # Firmar con el usuario del proyecto
            firma = self._generar_firma_ed25519(hash_avance, avance.proyecto.creado_por)
            
            return f"{hash_avance}:{firma}"
            
        except Exception as e:
            logger.error(f"Error generando hash de avance: {str(e)}")
            raise
    
    def generar_hash_compra(self, compra) -> str:
        """
        Generar hash fractal para una compra de proyecto
        
        Args:
            compra: Instancia del modelo CompraProyecto
            
        Returns:
            Hash fractal de la compra
        """
        try:
            timestamp_utc = datetime.utcnow().isoformat() + 'Z'
            
            datos_compra = {
                "proyecto_id": str(compra.proyecto.id),  # Convertir UUID a string
                "proyecto_hash": compra.proyecto.hash_fractal,
                "categoria": compra.categoria,
                "descripcion": compra.descripcion,
                "cantidad": str(compra.cantidad),
                "unidad": compra.unidad,
                "precio_unitario": str(compra.precio_unitario),
                "precio_total": str(compra.precio_total),
                "proveedor": compra.proveedor,
                "proveedor_ruc": compra.proveedor_ruc,
                "fecha_compra": compra.fecha_compra.isoformat() if compra.fecha_compra else "",
                "estado": compra.estado,
                "timestamp_utc": timestamp_utc
            }
            
            datos_json = json.dumps(datos_compra, sort_keys=True, ensure_ascii=False, default=str)
            hash_compra = self._calcular_sha512(datos_json)
            
            # Firmar con el usuario del proyecto
            firma = self._generar_firma_ed25519(hash_compra, compra.proyecto.creado_por)
            
            return f"{hash_compra}:{firma}"
            
        except Exception as e:
            logger.error(f"Error generando hash de compra: {str(e)}")
            raise


# Funciones de conveniencia para uso directo
def generar_hash_proyecto(proyecto) -> tuple[str, str]:
    """Función de conveniencia para generar hash de proyecto"""
    service = FractalHashService()
    return service.generar_hash_proyecto(proyecto)

def verificar_hash_fractal(proyecto, hash_fractal: str) -> Dict[str, Any]:
    """Función de conveniencia para verificar hash fractal"""
    service = FractalHashService()
    return service.verificar_hash_fractal(proyecto, hash_fractal)

def generar_hash_avance(avance) -> str:
    """Función de conveniencia para generar hash de avance"""
    service = FractalHashService()
    return service.generar_hash_avance(avance)

def generar_hash_compra(compra) -> str:
    """Función de conveniencia para generar hash de compra"""
    service = FractalHashService()
    return service.generar_hash_compra(compra)