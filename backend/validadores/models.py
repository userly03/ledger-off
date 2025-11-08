from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator

User = get_user_model()

class Revision(models.Model):
    """
    Modelo para registrar revisiones técnicas realizadas por validadores
    """
    ESTADO_CHOICES = [
        ('aprobado', 'Aprobado'),
        ('observado', 'Observado'),
        ('rechazado', 'Rechazado'),
        ('pendiente', 'Pendiente'),
    ]

    RESULTADO_CHOICES = [
        ('aprobado', 'Aprobado'),
        ('observado', 'Observado'),
        ('rechazado', 'Rechazado'),
    ]

    proyecto = models.ForeignKey(
        'funcionarios.Proyecto',  # Asumiendo que existe en app funcionarios
        on_delete=models.CASCADE,
        related_name='revisiones_validadores',
        verbose_name='Proyecto'
    )
    
    validador = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='revisiones_realizadas',
        verbose_name='Validador',
        limit_choices_to={'groups__name': 'VALIDADOR'}  # Solo usuarios con rol VALIDADOR
    )

    # Campos de la revisión
    comentario = models.TextField(
        verbose_name='Comentarios de la revisión',
        blank=True,
        null=True
    )
    
    resultado = models.CharField(
        max_length=20,
        choices=RESULTADO_CHOICES,
        verbose_name='Resultado de la revisión'
    )
    
    score_precio = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        verbose_name='Score de precio (0-100)',
        null=True,
        blank=True
    )
    
    score_riesgo = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        verbose_name='Score de riesgo (0-100)',
        null=True,
        blank=True
    )
    
    fuente_datos = models.TextField(
        verbose_name='Fuentes de datos utilizadas',
        help_text='APIs externas consultadas: SUNAT, MercadoLibre, INEI, OSCE',
        blank=True,
        null=True
    )
    
    hash_revision = models.CharField(
        max_length=64,
        verbose_name='Hash SHA-256 de la revisión',
        unique=True,
        help_text='Hash para integridad de datos'
    )
    
    fecha_revision = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Fecha y hora de la revisión'
    )
    
    # Campos para el sistema W-de-N (Witness-de-N)
    w_de_n_actual = models.PositiveIntegerField(
        default=1,
        verbose_name='Validadores actuales (W)'
    )
    
    w_de_n_requerido = models.PositiveIntegerField(
        default=3,
        verbose_name='Validadores requeridos (N)'
    )
    
    estado_w_de_n = models.CharField(
        max_length=20,
        choices=ESTADO_CHOICES,
        default='pendiente',
        verbose_name='Estado W-de-N'
    )

    class Meta:
        verbose_name = 'Revisión de Validador'
        verbose_name_plural = 'Revisiones de Validadores'
        ordering = ['-fecha_revision']
        indexes = [
            models.Index(fields=['proyecto', 'fecha_revision']),
            models.Index(fields=['validador', 'fecha_revision']),
            models.Index(fields=['resultado']),
            models.Index(fields=['hash_revision']),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=['proyecto', 'validador'],
                name='unique_revision_validador_proyecto'
            )
        ]

    def __str__(self):
        return f"Revisión {self.id} - {self.proyecto} por {self.validador}"

    def save(self, *args, **kwargs):
        # Actualizar estado del proyecto cuando se aprueba
        if self.resultado == 'aprobado' and self.proyecto.estado != 'aprobado':
            self.proyecto.estado = 'aprobado'
            self.proyecto.save()
        
        # Generar hash si no existe
        if not self.hash_revision:
            import hashlib
            import secrets
            unique_data = f"{self.proyecto_id}{self.validador_id}{secrets.token_hex(16)}"
            self.hash_revision = hashlib.sha256(unique_data.encode()).hexdigest()
        
        super().save(*args, **kwargs)


class DocumentoValidacion(models.Model):
    """
    Modelo para documentos subidos durante el proceso de validación
    """
    TIPO_DOCUMENTO_CHOICES = [
        ('informe_tecnico', 'Informe Técnico'),
        ('certificado_calidad', 'Certificado de Calidad'),
        ('acta_conformidad', 'Acta de Conformidad'),
        ('evidencia_fotografica', 'Evidencia Fotográfica'),
        ('planos', 'Planos y Especificaciones'),
        ('analisis_precios', 'Análisis de Precios'),
        ('otro', 'Otro'),
    ]

    revision = models.ForeignKey(
        Revision,
        on_delete=models.CASCADE,
        related_name='documentos',
        verbose_name='Revisión asociada'
    )
    
    nombre = models.CharField(
        max_length=255,
        verbose_name='Nombre del documento'
    )
    
    tipo = models.CharField(
        max_length=50,
        choices=TIPO_DOCUMENTO_CHOICES,
        verbose_name='Tipo de documento'
    )
    
    archivo = models.FileField(
        upload_to='validadores/documentos/%Y/%m/%d/',
        verbose_name='Archivo',
        help_text='Formatos permitidos: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG (max. 10MB)'
    )
    
    descripcion = models.TextField(
        verbose_name='Descripción del documento',
        blank=True,
        null=True
    )
    
    fecha_subida = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Fecha de subida'
    )
    
    hash_documento = models.CharField(
        max_length=64,
        verbose_name='Hash SHA-256 del documento',
        unique=True,
        help_text='Hash para verificar integridad del archivo'
    )
    
    tamaño_archivo = models.PositiveIntegerField(
        verbose_name='Tamaño del archivo en bytes',
        help_text='Tamaño calculado automáticamente'
    )

    class Meta:
        verbose_name = 'Documento de Validación'
        verbose_name_plural = 'Documentos de Validación'
        ordering = ['-fecha_subida']
        indexes = [
            models.Index(fields=['revision', 'fecha_subida']),
            models.Index(fields=['tipo']),
            models.Index(fields=['hash_documento']),
        ]

    def __str__(self):
        return f"{self.nombre} - {self.get_tipo_display()}"

    def save(self, *args, **kwargs):
        # Calcular tamaño del archivo
        if self.archivo:
            self.tamaño_archivo = self.archivo.size
        
        # Generar hash si no existe
        if not self.hash_documento:
            import hashlib
            import secrets
            unique_data = f"{self.nombre}{self.revision_id}{secrets.token_hex(16)}"
            self.hash_documento = hashlib.sha256(unique_data.encode()).hexdigest()
        
        super().save(*args, **kwargs)


class AlertaPrecio(models.Model):
    """
    Modelo para alertas de sobreprecio detectadas automáticamente
    """
    CATEGORIA_CHOICES = [
        ('materiales', 'Materiales'),
        ('maquinaria', 'Maquinaria'),
        ('personal', 'Personal'),
        ('servicios', 'Servicios'),
    ]

    NIVEL_ALERTA_CHOICES = [
        ('critico', 'Crítico'),
        ('alerta', 'Alerta'),
        ('normal', 'Normal'),
    ]

    proyecto = models.ForeignKey(
        'funcionarios.Proyecto',
        on_delete=models.CASCADE,
        related_name='alertas_precio',
        verbose_name='Proyecto'
    )
    
    categoria = models.CharField(
        max_length=20,
        choices=CATEGORIA_CHOICES,
        verbose_name='Categoría del item'
    )
    
    descripcion = models.TextField(
        verbose_name='Descripción de la alerta'
    )
    
    precio_promedio = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        verbose_name='Precio promedio de mercado'
    )
    
    precio_detectado = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        verbose_name='Precio detectado en proyecto'
    )
    
    desviacion_porcentual = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        verbose_name='Desviación porcentual (%)'
    )
    
    fuente_api = models.CharField(
        max_length=100,
        verbose_name='Fuente de datos API',
        choices=[
            ('sunat', 'SUNAT API'),
            ('mercadolibre', 'MercadoLibre API'),
            ('inei', 'INEI API'),
            ('osce', 'OSCE API'),
            ('multiple', 'Múltiples fuentes'),
        ]
    )
    
    nivel_alerta = models.CharField(
        max_length=20,
        choices=NIVEL_ALERTA_CHOICES,
        verbose_name='Nivel de alerta'
    )
    
    fecha_alerta = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Fecha y hora de la alerta'
    )
    
    revisada = models.BooleanField(
        default=False,
        verbose_name='¿Alerta revisada?'
    )
    
    item_referencia = models.CharField(
        max_length=500,
        verbose_name='Item específico con sobreprecio',
        blank=True,
        null=True
    )

    class Meta:
        verbose_name = 'Alerta de Precio'
        verbose_name_plural = 'Alertas de Precio'
        ordering = ['-fecha_alerta']
        indexes = [
            models.Index(fields=['proyecto', 'fecha_alerta']),
            models.Index(fields=['categoria']),
            models.Index(fields=['nivel_alerta']),
            models.Index(fields=['revisada']),
        ]

    def __str__(self):
        return f"Alerta {self.nivel_alerta} - {self.categoria} - {self.proyecto}"

    def save(self, *args, **kwargs):
        # Calcular desviación porcentual automáticamente si no está definida
        if self.precio_promedio and self.precio_detectado and not self.desviacion_porcentual:
            if self.precio_promedio > 0:
                self.desviacion_porcentual = (
                    (self.precio_detectado - self.precio_promedio) / self.precio_promedio * 100
                )
        
        # Determinar nivel de alerta basado en desviación
        if not self.nivel_alerta and self.desviacion_porcentual:
            if self.desviacion_porcentual > 25:
                self.nivel_alerta = 'critico'
            elif self.desviacion_porcentual > 15:
                self.nivel_alerta = 'alerta'
            else:
                self.nivel_alerta = 'normal'
        
        super().save(*args, **kwargs)


class HistorialValidacion(models.Model):
    """
    Modelo para el historial de acciones de validación (auditoría)
    """
    ACCION_CHOICES = [
        ('creacion', 'Creación de revisión'),
        ('actualizacion', 'Actualización de resultado'),
        ('aprobacion', 'Aprobación de proyecto'),
        ('observacion', 'Marcado como observado'),
        ('rechazo', 'Rechazo de proyecto'),
        ('documento_subido', 'Documento subido'),
        ('alerta_generada', 'Alerta generada'),
        ('alerta_revisada', 'Alerta revisada'),
    ]

    revision = models.ForeignKey(
        Revision,
        on_delete=models.CASCADE,
        related_name='historial',
        verbose_name='Revisión asociada',
        null=True,
        blank=True
    )
    
    accion = models.CharField(
        max_length=50,
        choices=ACCION_CHOICES,
        verbose_name='Tipo de acción'
    )
    
    usuario = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='acciones_validacion',
        verbose_name='Usuario que realizó la acción'
    )
    
    descripcion = models.TextField(
        verbose_name='Descripción detallada de la acción',
        blank=True,
        null=True
    )
    
    datos_anteriores = models.JSONField(
        verbose_name='Datos anteriores (si aplica)',
        blank=True,
        null=True
    )
    
    datos_nuevos = models.JSONField(
        verbose_name='Datos nuevos (si aplica)',
        blank=True,
        null=True
    )
    
    timestamp = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Fecha y hora de la acción'
    )
    
    hash_accion = models.CharField(
        max_length=64,
        verbose_name='Hash SHA-256 de la acción',
        unique=True,
        help_text='Hash para trazabilidad completa'
    )
    
    ip_address = models.GenericIPAddressField(
        verbose_name='Dirección IP',
        blank=True,
        null=True
    )

    class Meta:
        verbose_name = 'Historial de Validación'
        verbose_name_plural = 'Historial de Validaciones'
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['usuario', 'timestamp']),
            models.Index(fields=['accion']),
            models.Index(fields=['revision', 'timestamp']),
            models.Index(fields=['hash_accion']),
        ]

    def __str__(self):
        return f"{self.get_accion_display()} - {self.usuario} - {self.timestamp}"

    def save(self, *args, **kwargs):
        # Generar hash si no existe
        if not self.hash_accion:
            import hashlib
            import secrets
            unique_data = f"{self.accion}{self.usuario_id}{secrets.token_hex(16)}"
            self.hash_accion = hashlib.sha256(unique_data.encode()).hexdigest()
        
        super().save(*args, **kwargs)


# Modelo adicional para el sistema W-de-N de validaciones por item
class ItemValidacion(models.Model):
    """
    Modelo para validaciones específicas de items (sistema W-de-N)
    """
    ESTADO_CHOICES = [
        ('approved', 'Aprobado'),
        ('observed', 'Observado'),
        ('rejected', 'Rechazado'),
        ('pending', 'Pendiente'),
    ]

    item_id = models.CharField(
        max_length=100,
        verbose_name='ID del item',
        help_text='Identificador único del item en el proyecto'
    )
    
    proyecto = models.ForeignKey(
        'funcionarios.Proyecto',
        on_delete=models.CASCADE,
        related_name='items_validacion',
        verbose_name='Proyecto'
    )
    
    validador = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='items_validados',
        verbose_name='Validador'
    )
    
    estado = models.CharField(
        max_length=20,
        choices=ESTADO_CHOICES,
        verbose_name='Estado de validación'
    )
    
    comentario = models.TextField(
        verbose_name='Comentarios del validador',
        blank=True,
        null=True
    )
    
    sufijos = models.JSONField(
        verbose_name='Metadata adicional (sufijos)',
        blank=True,
        null=True,
        help_text='Información adicional en formato clave-valor'
    )
    
    fecha_validacion = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Fecha de validación'
    )
    
    hash_validacion = models.CharField(
        max_length=64,
        verbose_name='Hash SHA-256 de la validación',
        unique=True
    )

    class Meta:
        verbose_name = 'Validación de Item'
        verbose_name_plural = 'Validaciones de Items'
        ordering = ['-fecha_validacion']
        indexes = [
            models.Index(fields=['item_id', 'proyecto']),
            models.Index(fields=['validador', 'fecha_validacion']),
            models.Index(fields=['estado']),
            models.Index(fields=['hash_validacion']),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=['item_id', 'proyecto', 'validador'],
                name='unique_validacion_item_validador'
            )
        ]

    def __str__(self):
        return f"Validación {self.item_id} - {self.get_estado_display()}"

    def save(self, *args, **kwargs):
        # Generar hash si no existe
        if not self.hash_validacion:
            import hashlib
            import secrets
            unique_data = f"{self.item_id}{self.proyecto_id}{self.validador_id}{secrets.token_hex(16)}"
            self.hash_validacion = hashlib.sha256(unique_data.encode()).hexdigest()
        
        super().save(*args, **kwargs)