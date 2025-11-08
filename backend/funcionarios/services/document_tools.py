import hashlib
import os
import magic
from typing import Dict, Any, Tuple, Optional
import logging
from pathlib import Path
from django.core.files.uploadedfile import UploadedFile
from django.conf import settings
from datetime import datetime
import json

logger = logging.getLogger(__name__)

class DocumentToolsService:
    """
    Servicio para manejo y procesamiento de documentos
    Incluye validación, cálculo de hash, y gestión de metadatos
    """
    
    # Tipos MIME permitidos y extensiones correspondientes
    ALLOWED_MIME_TYPES = {
        'application/pdf': ['pdf'],
        'application/msword': ['doc'],
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx'],
        'application/vnd.ms-excel': ['xls'],
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['xlsx'],
        'image/jpeg': ['jpg', 'jpeg'],
        'image/png': ['png'],
        'image/gif': ['gif'],
        'text/plain': ['txt']
    }
    
    # Tamaños máximos en bytes (10MB por defecto)
    MAX_FILE_SIZES = {
        'default': 10 * 1024 * 1024,  # 10MB
        'image': 5 * 1024 * 1024,     # 5MB para imágenes
        'document': 15 * 1024 * 1024  # 15MB para documentos
    }
    
    def __init__(self):
        self.mime = magic.Magic(mime=True)
    
    def validar_documento(self, archivo: UploadedFile) -> Dict[str, Any]:
        """
        Validar documento antes de subirlo al sistema
        
        Args:
            archivo: Archivo subido a validar
            
        Returns:
            Dict con resultado de validación y metadatos
        """
        try:
            logger.info(f"Validando documento: {archivo.name}")
            
            # 1. Validar tamaño
            validacion_tamaño = self._validar_tamaño(archivo)
            if not validacion_tamaño['valido']:
                return validacion_tamaño
            
            # 2. Validar tipo MIME
            validacion_tipo = self._validar_tipo_archivo(archivo)
            if not validacion_tipo['valido']:
                return validacion_tipo
            
            # 3. Calcular hash SHA256
            hash_archivo = self._calcular_hash_archivo(archivo)
            
            # 4. Extraer metadatos
            metadatos = self._extraer_metadatos(archivo, hash_archivo)
            
            logger.info(f"Documento validado exitosamente: {archivo.name}")
            
            return {
                'valido': True,
                'hash_sha256': hash_archivo,
                'metadatos': metadatos,
                'mensaje': 'Documento validado correctamente'
            }
            
        except Exception as e:
            logger.error(f"Error validando documento {archivo.name}: {str(e)}")
            return {
                'valido': False,
                'error': f'Error en validación: {str(e)}',
                'metadatos': {}
            }
    
    def _validar_tamaño(self, archivo: UploadedFile) -> Dict[str, Any]:
        """
        Validar tamaño del archivo según su tipo
        """
        tamaño = archivo.size
        
        # Determinar categoría para límite de tamaño
        if archivo.content_type.startswith('image/'):
            tamaño_maximo = self.MAX_FILE_SIZES['image']
            categoria = 'imagen'
        elif any(archivo.content_type.startswith(tipo) for tipo in 
                ['application/pdf', 'application/msword', 'application/vnd.openxmlformats']):
            tamaño_maximo = self.MAX_FILE_SIZES['document']
            categoria = 'documento'
        else:
            tamaño_maximo = self.MAX_FILE_SIZES['default']
            categoria = 'archivo'
        
        if tamaño > tamaño_maximo:
            tamaño_mb = tamaño_maximo / (1024 * 1024)
            return {
                'valido': False,
                'error': f'El archivo es demasiado grande. Tamaño máximo para {categoria}: {tamaño_mb}MB',
                'tamaño_actual': tamaño,
                'tamaño_maximo': tamaño_maximo
            }
        
        return {
            'valido': True,
            'tamaño': tamaño,
            'categoria': categoria
        }
    
    def _validar_tipo_archivo(self, archivo: UploadedFile) -> Dict[str, Any]:
        """
        Validar tipo MIME y extensión del archivo
        """
        # Verificar tipo MIME
        mime_type = archivo.content_type
        
        if mime_type not in self.ALLOWED_MIME_TYPES:
            tipos_permitidos = ', '.join(self.ALLOWED_MIME_TYPES.keys())
            return {
                'valido': False,
                'error': f'Tipo de archivo no permitido: {mime_type}. Tipos permitidos: {tipos_permitidos}',
                'mime_type': mime_type
            }
        
        # Verificar extensión
        nombre_archivo = archivo.name.lower()
        extensiones_permitidas = self.ALLOWED_MIME_TYPES[mime_type]
        extension_valida = any(nombre_archivo.endswith(ext) for ext in extensiones_permitidas)
        
        if not extension_valida:
            extensiones_str = ', '.join(extensiones_permitidas)
            return {
                'valido': False,
                'error': f'Extensión no coincide con tipo MIME. Extensiones permitidas para {mime_type}: {extensiones_str}',
                'mime_type': mime_type,
                'extensiones_permitidas': extensiones_permitidas
            }
        
        # Verificación adicional con libmagic (detectar MIME real)
        try:
            # Guardar temporalmente para verificación MIME
            archivo_temporal = self._guardar_temporalmente(archivo)
            mime_real = self.mime.from_file(archivo_temporal)
            
            # Limpiar archivo temporal
            os.unlink(archivo_temporal)
            
            if mime_real != mime_type:
                logger.warning(f"MIME type mismatch: declarado={mime_type}, real={mime_real}")
                # Podríamos rechazar aquí o solo advertir
                # Por ahora solo loggamos la advertencia
            
        except Exception as e:
            logger.warning(f"No se pudo verificar MIME real: {str(e)}")
        
        return {
            'valido': True,
            'mime_type': mime_type,
            'extensiones_permitidas': extensiones_permitidas
        }
    
    def _calcular_hash_archivo(self, archivo: UploadedFile) -> str:
        """
        Calcular hash SHA256 del archivo para integridad
        
        Args:
            archivo: Archivo a hashear
            
        Returns:
            Hash SHA256 en hexadecimal
        """
        try:
            # Usar un buffer para archivos grandes
            sha256_hash = hashlib.sha256()
            
            # Guardar temporalmente el archivo
            archivo_temporal = self._guardar_temporalmente(archivo)
            
            # Calcular hash en chunks
            with open(archivo_temporal, "rb") as f:
                for chunk in iter(lambda: f.read(4096), b""):
                    sha256_hash.update(chunk)
            
            # Limpiar archivo temporal
            os.unlink(archivo_temporal)
            
            return sha256_hash.hexdigest()
            
        except Exception as e:
            logger.error(f"Error calculando hash SHA256: {str(e)}")
            raise
    
    def _guardar_temporalmente(self, archivo: UploadedFile) -> str:
        """
        Guardar archivo temporalmente para procesamiento
        """
        temp_dir = getattr(settings, 'FILE_UPLOAD_TEMP_DIR', '/tmp')
        temp_path = os.path.join(temp_dir, f"temp_{datetime.now().timestamp()}_{archivo.name}")
        
        with open(temp_path, 'wb+') as destination:
            for chunk in archivo.chunks():
                destination.write(chunk)
        
        return temp_path
    
    def _extraer_metadatos(self, archivo: UploadedFile, hash_archivo: str) -> Dict[str, Any]:
        """
        Extraer metadatos del archivo
        """
        nombre_archivo = archivo.name
        extension = Path(nombre_archivo).suffix.lower()
        nombre_sin_extension = Path(nombre_archivo).stem
        
        metadatos = {
            'nombre_original': nombre_archivo,
            'nombre_sin_extension': nombre_sin_extension,
            'extension': extension,
            'tamaño_bytes': archivo.size,
            'tamaño_formateado': self._formatear_tamaño(archivo.size),
            'mime_type': archivo.content_type,
            'hash_sha256': hash_archivo,
            'fecha_procesamiento': datetime.now().isoformat(),
            'tipo_documento': self._inferir_tipo_documento(archivo.content_type, nombre_archivo)
        }
        
        return metadatos
    
    def _formatear_tamaño(self, tamaño_bytes: int) -> str:
        """
        Formatear tamaño en bytes a formato legible
        """
        if tamaño_bytes < 1024:
            return f"{tamaño_bytes} B"
        elif tamaño_bytes < 1024 * 1024:
            return f"{tamaño_bytes / 1024:.1f} KB"
        elif tamaño_bytes < 1024 * 1024 * 1024:
            return f"{tamaño_bytes / (1024 * 1024):.1f} MB"
        else:
            return f"{tamaño_bytes / (1024 * 1024 * 1024):.1f} GB"
    
    def _inferir_tipo_documento(self, mime_type: str, nombre_archivo: str) -> str:
        """
        Inferir tipo de documento basado en MIME type y nombre
        """
        nombre_lower = nombre_archivo.lower()
        
        # Mapeo de tipos basado en nombres comunes
        if any(palabra in nombre_lower for palabra in ['factura', 'invoice', 'boleta']):
            return 'factura'
        elif any(palabra in nombre_lower for palabra in ['contrato', 'contract', 'convenio']):
            return 'contrato'
        elif any(palabra in nombre_lower for palabra in ['informe', 'report', 'memoria']):
            return 'informe'
        elif any(palabra in nombre_lower for palabra in ['expediente', 'dossier', 'technical']):
            return 'expediente_tecnico'
        elif any(palabra in nombre_lower for palabra in ['foto', 'photo', 'imagen', 'image']):
            return 'evidencia_fotografica'
        elif any(palabra in nombre_lower for palabra in ['acta', 'minuta', 'minutes']):
            return 'acta'
        elif mime_type.startswith('image/'):
            return 'imagen'
        elif mime_type == 'application/pdf':
            return 'pdf'
        elif 'word' in mime_type:
            return 'documento_word'
        elif 'excel' in mime_type or 'spreadsheet' in mime_type:
            return 'hoja_calculo'
        else:
            return 'otro'
    
    def procesar_sufijos(self, sufijos_data: Dict, archivo: UploadedFile) -> Dict[str, Any]:
        """
        Procesar y validar sufijos (etiquetas/metadatos personalizados)
        
        Args:
            sufijos_data: Diccionario con sufijos a procesar
            archivo: Archivo relacionado
            
        Returns:
            Dict con sufijos procesados y validados
        """
        sufijos_procesados = {}
        
        # Sufijos predefinidos del sistema
        sufijos_sistema = {
            'fecha_procesamiento': datetime.now().isoformat(),
            'tipo_archivo': self._inferir_tipo_documento(archivo.content_type, archivo.name),
            'tamaño_bytes': archivo.size,
            'hash_sha256': self._calcular_hash_archivo(archivo)
        }
        
        # Combinar sufijos del sistema con los proporcionados
        sufijos_procesados.update(sufijos_sistema)
        
        # Validar y limpiar sufijos proporcionados por el usuario
        if sufijos_data:
            for clave, valor in sufijos_data.items():
                # Limitar longitud de claves y valores
                clave_limpia = clave.strip()[:50]
                if isinstance(valor, str):
                    valor_limpio = valor.strip()[:200]
                else:
                    valor_limpio = str(valor)[:200]
                
                sufijos_procesados[clave_limpia] = valor_limpio
        
        return sufijos_procesados
    
    def verificar_integridad_archivo(self, ruta_archivo: str, hash_esperado: str) -> Dict[str, Any]:
        """
        Verificar integridad de un archivo existente comparando su hash
        
        Args:
            ruta_archivo: Ruta al archivo a verificar
            hash_esperado: Hash SHA256 esperado
            
        Returns:
            Dict con resultado de verificación
        """
        try:
            if not os.path.exists(ruta_archivo):
                return {
                    'integro': False,
                    'error': 'Archivo no encontrado',
                    'hash_calculado': '',
                    'hash_esperado': hash_esperado
                }
            
            # Calcular hash actual
            sha256_hash = hashlib.sha256()
            with open(ruta_archivo, "rb") as f:
                for chunk in iter(lambda: f.read(4096), b""):
                    sha256_hash.update(chunk)
            
            hash_calculado = sha256_hash.hexdigest()
            integro = hash_calculado == hash_esperado
            
            return {
                'integro': integro,
                'hash_calculado': hash_calculado,
                'hash_esperado': hash_esperado,
                'ruta_archivo': ruta_archivo,
                'mensaje': 'Archivo íntegro' if integro else 'Archivo modificado o corrupto'
            }
            
        except Exception as e:
            logger.error(f"Error verificando integridad de {ruta_archivo}: {str(e)}")
            return {
                'integro': False,
                'error': str(e),
                'hash_calculado': '',
                'hash_esperado': hash_esperado
            }
    
    def generar_nombre_seguro(self, nombre_original: str, proyecto_id: int, 
                            tipo_documento: str = None) -> str:
        """
        Generar nombre de archivo seguro y único
        
        Args:
            nombre_original: Nombre original del archivo
            proyecto_id: ID del proyecto
            tipo_documento: Tipo de documento (opcional)
            
        Returns:
            Nombre de archivo seguro
        """
        # Extraer extensión
        extension = Path(nombre_original).suffix.lower()
        nombre_base = Path(nombre_original).stem
        
        # Limpiar nombre base (remover caracteres especiales)
        nombre_limpio = self._limpiar_nombre_archivo(nombre_base)
        
        # Timestamp para unicidad
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        
        # Construir nombre seguro
        partes = [
            f"proyecto_{proyecto_id}",
            timestamp,
            nombre_limpio[:50]  # Limitar longitud
        ]
        
        if tipo_documento:
            partes.insert(1, tipo_documento)
        
        nombre_seguro = "_".join(partes) + extension
        
        return nombre_seguro
    
    def _limpiar_nombre_archivo(self, nombre: str) -> str:
        """
        Limpiar nombre de archivo de caracteres especiales
        """
        # Caracteres permitidos
        permitidos = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_."
        
        # Reemplazar espacios con guiones bajos
        nombre = nombre.replace(' ', '_')
        
        # Filtrar caracteres no permitidos
        nombre_limpio = ''.join(c for c in nombre if c in permitidos)
        
        # Limitar longitud
        return nombre_limpio[:100]
    
    def obtener_estadisticas_documentos(self, documentos) -> Dict[str, Any]:
        """
        Generar estadísticas de un conjunto de documentos
        
        Args:
            documentos: QuerySet de documentos
            
        Returns:
            Dict con estadísticas
        """
        total_documentos = documentos.count()
        total_tamaño = sum(doc.tamaño for doc in documentos if hasattr(doc, 'tamaño'))
        
        # Agrupar por tipo
        tipos_count = {}
        for doc in documentos:
            tipo = getattr(doc, 'tipo', 'desconocido')
            tipos_count[tipo] = tipos_count.get(tipo, 0) + 1
        
        return {
            'total_documentos': total_documentos,
            'total_tamaño_bytes': total_tamaño,
            'total_tamaño_formateado': self._formatear_tamaño(total_tamaño),
            'tipos_documento': tipos_count,
            'tamaño_promedio': total_tamaño / total_documentos if total_documentos > 0 else 0
        }


# Funciones de conveniencia para uso directo
def validar_documento(archivo: UploadedFile) -> Dict[str, Any]:
    """Función de conveniencia para validar documento"""
    service = DocumentToolsService()
    return service.validar_documento(archivo)

def calcular_hash_archivo(archivo: UploadedFile) -> str:
    """Función de conveniencia para calcular hash de archivo"""
    service = DocumentToolsService()
    return service._calcular_hash_archivo(archivo)

def verificar_integridad_archivo(ruta_archivo: str, hash_esperado: str) -> Dict[str, Any]:
    """Función de conveniencia para verificar integridad"""
    service = DocumentToolsService()
    return service.verificar_integridad_archivo(ruta_archivo, hash_esperado)

def generar_nombre_seguro(nombre_original: str, proyecto_id: int, tipo_documento: str = None) -> str:
    """Función de conveniencia para generar nombre seguro"""
    service = DocumentToolsService()
    return service.generar_nombre_seguro(nombre_original, proyecto_id, tipo_documento)