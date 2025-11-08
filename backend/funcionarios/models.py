from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone

User = get_user_model()

class Proyecto(models.Model):
    """
    Modelo para proyectos públicos gestionados por funcionarios
    """
    
    # Campos de timestamp manuales (REEMPLAZO de TimestampedModel)
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Estados del proyecto
    ESTADO_CHOICES = [
        ('borrador', 'Borrador'),
        ('en_revision', 'En Revisión'),
        ('en_ejecucion', 'En Ejecución'),
        ('bloqueado', 'Bloqueado'),
        ('completado', 'Completado'),
        ('suspendido', 'Suspendido'),
    ]
    
    # Sectores de proyecto
    SECTOR_CHOICES = [
        ('infraestructura', 'Infraestructura y Construcción'),
        ('salud', 'Salud Pública'),
        ('educacion', 'Educación'),
        ('transporte', 'Transporte y Comunicaciones'),
        ('saneamiento', 'Saneamiento y Agua Potable'),
        ('energia', 'Energía y Minas'),
        ('agricultura', 'Agricultura y Riego'),
        ('vivienda', 'Vivienda y Urbanismo'),
    ]
    
    # Fases del proyecto
    FASE_CHOICES = [
        ('preinversion', 'Preinversión'),
        ('ejecucion', 'Ejecución'),
        ('postinversion', 'Postinversión'),
    ]
    
    # Tipos de ejecución
    TIPO_EJECUCION_CHOICES = [
        ('contrata', 'Contrata (Licitación Pública)'),
        ('directa', 'Administración Directa'),
        ('mixta', 'Ejecución Mixta'),
        ('obras_impuestos', 'Obras por Impuestos'),
        ('app', 'Asociación Público-Privada (APP)'),
        ('financiamiento_externo', 'Financiamiento Externo'),
    ]
    
    # Fuentes de fondos
    FUENTE_FONDOS_CHOICES = [
        ('mef', 'MEF - Presupuesto Nacional'),
        ('canon', 'Canon Minero/Petrolero'),
        ('regalias', 'Regalías'),
        ('donacion', 'Donación Internacional'),
        ('prestamo', 'Préstamo Internacional (BID, BM)'),
        ('recursos_propios', 'Recursos Propios'),
    ]
    
    # Identificación del Proyecto
    nombre = models.CharField(max_length=500, verbose_name="Nombre del Proyecto")
    codigo_siaf = models.CharField(max_length=50, unique=True, verbose_name="Código SIAF")
    codigo_snip = models.CharField(max_length=50, blank=True, null=True, verbose_name="Código SNIP/Invierte.pe")
    sector = models.CharField(max_length=50, choices=SECTOR_CHOICES, default='infraestructura')
    fase_proyecto = models.CharField(max_length=20, choices=FASE_CHOICES, default='ejecucion')
    tipo_ejecucion = models.CharField(max_length=30, choices=TIPO_EJECUCION_CHOICES, default='contrata')
    
    # Ubicación
    region = models.CharField(max_length=100, verbose_name="Región")
    distrito = models.CharField(max_length=100, verbose_name="Distrito")
    unidad_ejecutora = models.CharField(max_length=200, verbose_name="Unidad Ejecutora")
    latitud = models.DecimalField(max_digits=10, decimal_places=6, blank=True, null=True)
    longitud = models.DecimalField(max_digits=10, decimal_places=6, blank=True, null=True)
    
    # Descripción
    descripcion = models.TextField(verbose_name="Descripción del Proyecto")
    
    # Presupuesto y Financiamiento
    presupuesto_total = models.DecimalField(
        max_digits=15, 
        decimal_places=2, 
        verbose_name="Presupuesto Total"
    )
    moneda = models.CharField(max_length=3, default='PEN', choices=[('PEN', 'Soles'), ('USD', 'Dólares')])
    fuente_fondos = models.CharField(max_length=30, choices=FUENTE_FONDOS_CHOICES, default='mef')
    tolerancia_porcentaje = models.DecimalField(
        max_digits=5, 
        decimal_places=2, 
        default=5.0,
        validators=[MinValueValidator(0), MaxValueValidator(20)],
        verbose_name="Tolerancia de Variación (%)"
    )
    
    # Cronograma
    fecha_inicio = models.DateField(verbose_name="Fecha de Inicio")
    fecha_fin_estimada = models.DateField(verbose_name="Fecha Fin Estimada")
    duracion_meses = models.IntegerField(verbose_name="Duración en Meses")
    
    # Equipo y Responsables
    funcionario_responsable = models.ForeignKey(
        User, 
        on_delete=models.PROTECT,
        related_name='proyectos_responsable',
        verbose_name="Funcionario Responsable"
    )
    supervisor_tecnico = models.CharField(max_length=200, verbose_name="Supervisor Técnico")
    contacto_contraloria = models.CharField(max_length=200, verbose_name="Contacto Contraloría")
    
    # Verificaciones de identidad
    funcionario_verificado = models.BooleanField(default=False)
    supervisor_verificado = models.BooleanField(default=False)
    contraloria_verificado = models.BooleanField(default=False)
    
    # Estado y control
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default='borrador')
    avance_fisico = models.DecimalField(
        max_digits=5, 
        decimal_places=2, 
        default=0.0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        verbose_name="Avance Físico (%)"
    )
    avance_financiero = models.DecimalField(
        max_digits=5, 
        decimal_places=2, 
        default=0.0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        verbose_name="Avance Financiero (%)"
    )
    
    # Firma y Hash Fractal
    firma_digital = models.TextField(blank=True, verbose_name="Firma Digital")
    #hash_fractal = models.CharField(max_length=256, blank=True, verbose_name="Hash Fractal")
    hash_fractal = models.TextField(blank=True, verbose_name="Hash Fractal")
    timestamp_hash = models.DateTimeField(blank=True, null=True, verbose_name="Timestamp del Hash")
    
    # Relaciones
    creado_por = models.ForeignKey(
        User, 
        on_delete=models.CASCADE,
        related_name='proyectos_creados'
    )
    validadores = models.ManyToManyField(
        User, 
        through='ValidadorProyecto',
        related_name='proyectos_validados',
        blank=True
    )
    
    class Meta:
        db_table = 'funcionarios_proyecto'
        verbose_name = 'Proyecto'
        verbose_name_plural = 'Proyectos'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['codigo_siaf']),
            models.Index(fields=['estado']),
            models.Index(fields=['sector']),
            models.Index(fields=['region']),
        ]
    
    def __str__(self):
        return f"{self.nombre} ({self.codigo_siaf})"
    
    def save(self, *args, **kwargs):
        """
        Guardar proyecto con generación de hash fractal
        """
        # Guardar primero para obtener ID
        super().save(*args, **kwargs)
        
        # Solo entonces generar hash si no existe y no es borrador
        if not self.hash_fractal and self.estado != 'borrador':
            try:
                # Llamar al método que genera el hash
                self.generar_hash_fractal()
                # Guardar solo los campos del hash
                super().save(update_fields=['hash_fractal', 'timestamp_hash', 'firma_digital'])
            except Exception as e:
                print(f'Advertencia: No se pudo generar hash fractal: {e}')
    
    def generar_hash_fractal(self):
        """Genera el hash fractal único para el proyecto"""
        from funcionarios.services.project_hash import generar_hash_proyecto

        self.hash_fractal, self.timestamp_hash = generar_hash_proyecto(self)
        self.firma_digital = f"FIRMA_ED25519_{self.creado_por.id}_{self.timestamp_hash}"


class DistribucionAnual(models.Model):
    """
    Distribución anual del presupuesto del proyecto
    """
    # Campos de timestamp manuales
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)
    
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name='distribucion_anual')
    anio = models.IntegerField(verbose_name="Año")
    monto = models.DecimalField(max_digits=15, decimal_places=2, verbose_name="Monto (S/)")
    
    class Meta:
        db_table = 'funcionarios_distribucion_anual'
        verbose_name = 'Distribución Anual'
        verbose_name_plural = 'Distribuciones Anuales'
        unique_together = ['proyecto', 'anio']
        ordering = ['anio']
    
    def __str__(self):
        return f"{self.proyecto.codigo_siaf} - {self.anio}: S/ {self.monto}"


class EntregableClave(models.Model):
    """
    Entregables clave del proyecto con fechas estimadas
    """
    # Campos de timestamp manuales
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)
    
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name='entregables_clave')
    nombre = models.CharField(max_length=300, verbose_name="Nombre del Entregable")
    fecha_estimada = models.DateField(verbose_name="Fecha Estimada")
    completado = models.BooleanField(default=False)
    fecha_completado = models.DateField(blank=True, null=True)
    
    class Meta:
        db_table = 'funcionarios_entregable'
        verbose_name = 'Entregable Clave'
        verbose_name_plural = 'Entregables Clave'
        ordering = ['fecha_estimada']
    
    def __str__(self):
        return f"{self.nombre} - {self.fecha_estimada}"


class FuenteFinanciamiento(models.Model):
    """
    Fuentes de financiamiento del proyecto
    """
    # Campos de timestamp manuales
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)
    
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name='fuentes_financiamiento')
    fuente = models.CharField(max_length=30, choices=Proyecto.FUENTE_FONDOS_CHOICES)
    monto = models.DecimalField(max_digits=15, decimal_places=2, verbose_name="Monto (S/)")
    porcentaje = models.DecimalField(
        max_digits=5, 
        decimal_places=2,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        verbose_name="Porcentaje (%)"
    )
    entidad = models.CharField(max_length=200, verbose_name="Entidad")
    
    class Meta:
        db_table = 'funcionarios_fuente_financiamiento'
        verbose_name = 'Fuente de Financiamiento'
        verbose_name_plural = 'Fuentes de Financiamiento'
    
    def __str__(self):
        return f"{self.get_fuente_display()} - {self.entidad}: S/ {self.monto}"


class DocumentoProyecto(models.Model):
    """
    Documentos asociados a un proyecto
    """
    # Campos de timestamp manuales
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)
    
    TIPO_CHOICES = [
        ('perfil', 'Estudio de Perfil / Factibilidad'),
        ('expediente', 'Expediente Técnico'),
        ('certificacion', 'Certificación Presupuestal'),
        ('resolucion', 'Resolución / Contrato'),
        ('informe', 'Informe'),
        ('acta', 'Acta'),
        ('reporte_fotografico', 'Reporte Fotográfico'),
        ('contrato', 'Contrato'),
        ('factura', 'Factura'),
        ('otro', 'Otros'),
    ]
    
    ESTADO_CHOICES = [
        ('pendiente', 'Pendiente'),
        ('validado', 'Validado'),
        ('observado', 'Observado'),
        ('rechazado', 'Rechazado'),
    ]
    
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name='documentos')
    nombre = models.CharField(max_length=300, verbose_name="Nombre del Documento")
    tipo = models.CharField(max_length=30, choices=TIPO_CHOICES)
    archivo = models.FileField(
        upload_to='documentos/proyectos/%Y/%m/%d/',
        verbose_name="Archivo",
        max_length=500
    )
    descripcion = models.TextField(blank=True, verbose_name="Descripción")
    fecha_subida = models.DateField(auto_now_add=True, verbose_name="Fecha de Subida")
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default='pendiente')
    hash_archivo = models.CharField(max_length=64, blank=True, verbose_name="Hash SHA256 del Archivo")
    tamaño = models.BigIntegerField(default=0, verbose_name="Tamaño del archivo (bytes)")
    
    # Metadata adicional
    sufijos = models.JSONField(default=dict, blank=True, verbose_name="Etiquetas y Metadatos")
    
    class Meta:
        db_table = 'funcionarios_documento'
        verbose_name = 'Documento de Proyecto'
        verbose_name_plural = 'Documentos de Proyecto'
        ordering = ['-fecha_subida']
    
    def __str__(self):
        return f"{self.nombre} - {self.proyecto.codigo_siaf}"
    
    def save(self, *args, **kwargs):
        # Calcular hash del archivo si se sube uno nuevo
        if self.archivo and not self.hash_archivo:
            from funcionarios.services.document_tools import calcular_hash_archivo

            self.hash_archivo = calcular_hash_archivo(self.archivo.path)
            self.tamaño = self.archivo.size
        super().save(*args, **kwargs)


class AvanceProyecto(models.Model):
    """
    Registro de avances del proyecto
    """
    # Campos de timestamp manuales
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)
    
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name='avances')
    porcentaje_avance = models.DecimalField(
        max_digits=5, 
        decimal_places=2,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        verbose_name="Porcentaje de Avance"
    )
    fecha_avance = models.DateField(verbose_name="Fecha del Avance")
    observacion = models.TextField(blank=True, verbose_name="Observación")
    
    # Datos técnicos del registro
    hash_fractal = models.CharField(blank=True, verbose_name="Hash Fractal del Avance")
    bloque_validado = models.BooleanField(default=False)
    
    class Meta:
        db_table = 'funcionarios_avance'
        verbose_name = 'Avance de Proyecto'
        verbose_name_plural = 'Avances de Proyecto'
        ordering = ['-fecha_avance', '-created_at']
        unique_together = ['proyecto', 'fecha_avance']
    
    def __str__(self):
        return f"{self.proyecto.codigo_siaf} - {self.fecha_avance}: {self.porcentaje_avance}%"
    
    def save(self, *args, **kwargs):
        # Actualizar avance del proyecto principal
        if self.porcentaje_avance > self.proyecto.avance_fisico:
            self.proyecto.avance_fisico = self.porcentaje_avance
            self.proyecto.save(update_fields=['avance_fisico', 'updated_at'])
        
        # Generar hash fractal para el avance
        if not self.hash_fractal:
            from funcionarios.services.project_hash import generar_hash_avance
            self.hash_fractal = generar_hash_avance(self)
        
        super().save(*args, **kwargs)


class CompraProyecto(models.Model):
    """
    Registro de compras y adquisiciones del proyecto
    """
    # Campos de timestamp manuales
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)
    
    CATEGORIA_CHOICES = [
        ('Materiales', 'Materiales'),
        ('Maquinaria', 'Maquinaria'),
        ('Personal', 'Personal'),
        ('Servicios', 'Servicios'),
    ]
    
    ESTADO_CHOICES = [
        ('pendiente', 'Pendiente'),
        ('validado', 'Validado'),
        ('observado', 'Observado'),
    ]
    
    ALERTA_CHOICES = [
        ('verde', 'Verde - Normal'),
        ('amarillo', 'Amarillo - Alerta'),
        ('rojo', 'Rojo - Crítico'),
    ]
    
    RECORD_STATE_CHOICES = [
        ('active', 'Activo'),
        ('in-review', 'En Revisión'),
        ('anulated', 'Anulado'),
        ('replaced', 'Reemplazado'),
    ]
    
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name='compras')
    categoria = models.CharField(max_length=20, choices=CATEGORIA_CHOICES)
    descripcion = models.CharField(max_length=500, verbose_name="Descripción")
    cantidad = models.DecimalField(max_digits=10, decimal_places=2, verbose_name="Cantidad")
    unidad = models.CharField(max_length=50, verbose_name="Unidad")
    precio_unitario = models.DecimalField(max_digits=15, decimal_places=2, verbose_name="Precio Unitario")
    precio_total = models.DecimalField(max_digits=15, decimal_places=2, verbose_name="Precio Total")
    
    # Información del proveedor
    proveedor = models.CharField(max_length=300, verbose_name="Proveedor / Entidad")
    proveedor_ruc = models.CharField(max_length=11, verbose_name="RUC del Proveedor")
    fecha_compra = models.DateField(verbose_name="Fecha de Compra")
    
    # Estado y control
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default='pendiente')
    alerta = models.CharField(max_length=10, choices=ALERTA_CHOICES, default='verde')
    razon_alerta = models.TextField(blank=True, verbose_name="Razón de la Alerta")
    record_state = models.CharField(max_length=15, choices=RECORD_STATE_CHOICES, default='active')
    
    # Para registros anulados o reemplazados
    razon_anulacion = models.TextField(blank=True, verbose_name="Razón de Anulación")
    fecha_anulacion = models.DateTimeField(blank=True, null=True)
    registro_anterior = models.ForeignKey(
        'self', 
        on_delete=models.SET_NULL, 
        blank=True, 
        null=True,
        related_name='registros_siguientes'
    )
    
    # Metadata
    sufijos = models.JSONField(default=dict, blank=True, verbose_name="Etiquetas y Metadatos")
    
    class Meta:
        db_table = 'funcionarios_compra'
        verbose_name = 'Compra de Proyecto'
        verbose_name_plural = 'Compras de Proyecto'
        ordering = ['-fecha_compra', '-created_at']
    
    def __str__(self):
        return f"{self.descripcion} - {self.proveedor}"
    
    def save(self, *args, **kwargs):
        # Calcular precio total automáticamente
        if not self.precio_total:
            self.precio_total = self.cantidad * self.precio_unitario
        super().save(*args, **kwargs)


class EvidenciaCompra(models.Model):
    """
    Evidencias/documentos asociados a una compra
    """
    # Campos de timestamp manuales
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)
    
    compra = models.ForeignKey(CompraProyecto, on_delete=models.CASCADE, related_name='evidencias')
    nombre = models.CharField(max_length=300, verbose_name="Nombre del Archivo")
    archivo = models.FileField(
        upload_to='evidencias/compras/%Y/%m/%d/',
        verbose_name="Archivo",
        max_length=500
    )
    tipo_archivo = models.CharField(max_length=50, verbose_name="Tipo de Archivo")
    fecha_subida = models.DateField(auto_now_add=True, verbose_name="Fecha de Subida")
    subido_por = models.CharField(max_length=200, verbose_name="Subido Por")
    hash_archivo = models.CharField(max_length=64, blank=True, verbose_name="Hash SHA256")
    
    # Metadata
    sufijos = models.JSONField(default=dict, blank=True, verbose_name="Etiquetas")
    
    class Meta:
        db_table = 'funcionarios_evidencia_compra'
        verbose_name = 'Evidencia de Compra'
        verbose_name_plural = 'Evidencias de Compra'
    
    def __str__(self):
        return f"{self.nombre} - {self.compra.descripcion}"


class ValidadorProyecto(models.Model):
    """
    Relación muchos a muchos entre proyectos y validadores
    """
    # Campos de timestamp manuales
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)
    
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE)
    validador = models.ForeignKey(User, on_delete=models.CASCADE)
    rol = models.CharField(max_length=100, verbose_name="Rol del Validador")
    fecha_asignacion = models.DateTimeField(auto_now_add=True)
    activo = models.BooleanField(default=True)
    
    class Meta:
        db_table = 'funcionarios_validador_proyecto'
        verbose_name = 'Validador de Proyecto'
        verbose_name_plural = 'Validadores de Proyecto'
        unique_together = ['proyecto', 'validador']
    
    def __str__(self):
        return f"{self.validador.get_full_name()} - {self.proyecto.codigo_siaf}"


class EntregaAvance(models.Model):
    """
    Entregas y avances físicos del proyecto con evidencias
    """
    # Campos de timestamp manuales
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)
    
    ESTADO_CHOICES = [
        ('validado', 'Validado'),
        ('pendiente', 'Pendiente'),
        ('discrepancia', 'Con Discrepancia'),
    ]
    
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name='entregas')
    titulo = models.CharField(max_length=500, verbose_name="Título de la Entrega")
    descripcion = models.TextField(verbose_name="Descripción")
    fecha_entrega = models.DateField(verbose_name="Fecha de Entrega")
    estado = models.CharField(max_length=15, choices=ESTADO_CHOICES, default='pendiente')
    cantidad_evidencias = models.IntegerField(default=0, verbose_name="Cantidad de Evidencias")
    
    class Meta:
        db_table = 'funcionarios_entrega_avance'
        verbose_name = 'Entrega de Avance'
        verbose_name_plural = 'Entregas de Avance'
        ordering = ['-fecha_entrega']
    
    def __str__(self):
        return f"{self.titulo} - {self.fecha_entrega}"


class EvidenciaEntrega(models.Model):
    """
    Evidencias asociadas a una entrega/avance
    """
    # Campos de timestamp manuales
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)
    
    entrega = models.ForeignKey(EntregaAvance, on_delete=models.CASCADE, related_name='evidencias')
    nombre_archivo = models.CharField(max_length=300, verbose_name="Nombre del Archivo")
    tipo_archivo = models.CharField(max_length=50, verbose_name="Tipo de Archivo")
    fecha_subida = models.DateField(verbose_name="Fecha de Subida")
    subido_por = models.CharField(max_length=200, verbose_name="Subido Por")
    hash_archivo = models.CharField(max_length=64, verbose_name="Hash SHA256")
    sufijos = models.JSONField(default=dict, blank=True, verbose_name="Etiquetas")
    
    class Meta:
        db_table = 'funcionarios_evidencia_entrega'
        verbose_name = 'Evidencia de Entrega'
        verbose_name_plural = 'Evidencias de Entrega'
    
    def __str__(self):
        return f"{self.nombre_archivo} - {self.entrega.titulo}"