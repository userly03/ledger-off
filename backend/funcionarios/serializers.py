from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    Proyecto, DistribucionAnual, EntregableClave, FuenteFinanciamiento,
    DocumentoProyecto, AvanceProyecto, CompraProyecto, EvidenciaCompra,
    ValidadorProyecto, EntregaAvance, EvidenciaEntrega
)
from funcionarios.services.document_tools import calcular_hash_archivo

from funcionarios.services.apis_gubernamentales import (
    validar_siaf,
    validar_ruc_sunat,
    consultar_seace,
    consultar_indicadores_inei
)


User = get_user_model()


class DistribucionAnualSerializer(serializers.ModelSerializer):
    """Serializer para distribución anual del presupuesto"""
    
    class Meta:
        model = DistribucionAnual
        fields = ['id', 'anio', 'monto']
        read_only_fields = ['id']


class EntregableClaveSerializer(serializers.ModelSerializer):
    """Serializer para entregables clave del proyecto"""
    
    class Meta:
        model = EntregableClave
        fields = ['id', 'nombre', 'fecha_estimada', 'completado', 'fecha_completado']
        read_only_fields = ['id']


class FuenteFinanciamientoSerializer(serializers.ModelSerializer):
    """Serializer para fuentes de financiamiento"""
    
    fuente_display = serializers.CharField(source='get_fuente_display', read_only=True)
    
    class Meta:
        model = FuenteFinanciamiento
        fields = ['id', 'fuente', 'fuente_display', 'monto', 'porcentaje', 'entidad']
        read_only_fields = ['id']


class ProyectoCreateSerializer(serializers.ModelSerializer):
    """Serializer para creación de proyectos con datos completos"""
    
    # Campos relacionados anidados
    distribucion_anual = DistribucionAnualSerializer(many=True, required=False)
    entregables_clave = EntregableClaveSerializer(many=True, required=False)
    fuentes_financiamiento = FuenteFinanciamientoSerializer(many=True, required=False)
    
    # Campos de validación
    siaf_validado = serializers.BooleanField(read_only=True)
    siaf_mismatch = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = Proyecto
        fields = [
            # Identificación del Proyecto
            'nombre', 'codigo_siaf', 'codigo_snip', 'sector', 'fase_proyecto', 
            'tipo_ejecucion', 'region', 'distrito', 'unidad_ejecutora', 
            'descripcion', 'latitud', 'longitud',
            
            # Presupuesto y Financiamiento
            'presupuesto_total', 'moneda', 'fuente_fondos', 'tolerancia_porcentaje',
            
            # Cronograma
            'fecha_inicio', 'fecha_fin_estimada', 'duracion_meses',
            
            # Equipo y Responsables
            'funcionario_responsable', 'supervisor_tecnico', 'contacto_contraloria',
            'funcionario_verificado', 'supervisor_verificado', 'contraloria_verificado',
            
            # Relaciones anidadas
            'distribucion_anual', 'entregables_clave', 'fuentes_financiamiento',
            
            # Validación SIAF
            'siaf_validado', 'siaf_mismatch'
        ]
    
    def validate_codigo_siaf(self, value):
        """Validar formato del código SIAF"""
        if not value:
            raise serializers.ValidationError("El código SIAF es obligatorio")
        
        # Validar formato básico (puede personalizarse según reglas SIAF)
        if len(value) < 5:
            raise serializers.ValidationError("El código SIAF debe tener al menos 5 caracteres")
        
        # Verificar si ya existe un proyecto con este código SIAF
        if Proyecto.objects.filter(codigo_siaf=value).exists():
            raise serializers.ValidationError("Ya existe un proyecto con este código SIAF")
        
        return value
    
    def validate_presupuesto_total(self, value):
        """Validar que el presupuesto sea positivo"""
        if value <= 0:
            raise serializers.ValidationError("El presupuesto total debe ser mayor a 0")
        return value
    
    def validate(self, data):
        """Validaciones cruzadas"""
        # Validar que fecha fin sea posterior a fecha inicio
        if data.get('fecha_inicio') and data.get('fecha_fin_estimada'):
            if data['fecha_fin_estimada'] <= data['fecha_inicio']:
                raise serializers.ValidationError({
                    'fecha_fin_estimada': 'La fecha de fin debe ser posterior a la fecha de inicio'
                })
        
        # Validar duración en meses
        if data.get('duracion_meses') and data['duracion_meses'] <= 0:
            raise serializers.ValidationError({
                'duracion_meses': 'La duración en meses debe ser mayor a 0'
            })
        
        return data
    
    def create(self, validated_data):
        """Crear proyecto con relaciones anidadas"""
        # Extraer datos de relaciones anidadas
        distribucion_data = validated_data.pop('distribucion_anual', [])
        entregables_data = validated_data.pop('entregables_clave', [])
        fuentes_data = validated_data.pop('fuentes_financiamiento', [])
        
        # Asignar usuario autenticado como creador
        validated_data['creado_por'] = self.context['request'].user
        
        # Si el funcionario responsable no se especifica, usar el usuario autenticado
        if not validated_data.get('funcionario_responsable'):
            validated_data['funcionario_responsable'] = self.context['request'].user
        
        # Crear proyecto principal
        proyecto = Proyecto.objects.create(**validated_data)
        
        # Crear distribuciones anuales
        for dist_data in distribucion_data:
            DistribucionAnual.objects.create(proyecto=proyecto, **dist_data)
        
        # Crear entregables clave
        for entregable_data in entregables_data:
            EntregableClave.objects.create(proyecto=proyecto, **entregable_data)
        
        # Crear fuentes de financiamiento
        for fuente_data in fuentes_data:
            FuenteFinanciamiento.objects.create(proyecto=proyecto, **fuente_data)
        
        # Generar hash fractal del proyecto
        proyecto.generar_hash_fractal()
        proyecto.save()
        
        return proyecto


class ProyectoListSerializer(serializers.ModelSerializer):
    """Serializer para listado de proyectos (campos básicos)"""
    
    sector_display = serializers.CharField(source='get_sector_display', read_only=True)
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)
    alerta = serializers.SerializerMethodField()
    validadores = serializers.SerializerMethodField()
    
    class Meta:
        model = Proyecto
        fields = [
            'id', 'nombre', 'codigo_siaf', 'sector', 'sector_display', 
            'region', 'distrito', 'presupuesto_total', 'estado', 'estado_display',
            'avance_fisico', 'fecha_inicio', 'fecha_fin_estimada', 'alerta', 'validadores'
        ]
    
    def get_alerta(self, obj):
        """Determinar nivel de alerta basado en estado y avance"""
        if obj.estado == 'bloqueado':
            return 'rojo'
        elif obj.estado == 'en_revision':
            return 'amarillo'
        else:
            return 'verde'
    
    def get_validadores(self, obj):
        """Obtener lista de validadores asignados"""
        return list(obj.validadores.values_list('username', flat=True))


class ProyectoDetailSerializer(serializers.ModelSerializer):
    """Serializer para detalle completo de proyecto"""
    
    # Campos relacionados
    distribucion_anual = DistribucionAnualSerializer(many=True, read_only=True)
    entregables_clave = EntregableClaveSerializer(many=True, read_only=True)
    fuentes_financiamiento = FuenteFinanciamientoSerializer(many=True, read_only=True)
    documentos_count = serializers.SerializerMethodField()
    avances_count = serializers.SerializerMethodField()
    compras_count = serializers.SerializerMethodField()
    
    # Campos display
    sector_display = serializers.CharField(source='get_sector_display', read_only=True)
    fase_display = serializers.CharField(source='get_fase_proyecto_display', read_only=True)
    tipo_ejecucion_display = serializers.CharField(source='get_tipo_ejecucion_display', read_only=True)
    fuente_fondos_display = serializers.CharField(source='get_fuente_fondos_display', read_only=True)
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)
    
    # Información del creador
    creado_por_nombre = serializers.CharField(source='creado_por.get_full_name', read_only=True)
    funcionario_responsable_nombre = serializers.CharField(
        source='funcionario_responsable.get_full_name', 
        read_only=True
    )
    
    class Meta:
        model = Proyecto
        fields = [
            # Información básica
            'id', 'nombre', 'codigo_siaf', 'codigo_snip', 
            'sector', 'sector_display', 'fase_proyecto', 'fase_display',
            'tipo_ejecucion', 'tipo_ejecucion_display', 'region', 'distrito',
            'unidad_ejecutora', 'descripcion', 'latitud', 'longitud',
            
            # Presupuesto
            'presupuesto_total', 'moneda', 'fuente_fondos', 'fuente_fondos_display',
            'tolerancia_porcentaje',
            
            # Cronograma
            'fecha_inicio', 'fecha_fin_estimada', 'duracion_meses',
            
            # Equipo
            'funcionario_responsable', 'funcionario_responsable_nombre',
            'supervisor_tecnico', 'contacto_contraloria',
            'funcionario_verificado', 'supervisor_verificado', 'contraloria_verificado',
            
            # Estado y avance
            'estado', 'estado_display', 'avance_fisico', 'avance_financiero',
            
            # Hash y firma
            'hash_fractal', 'timestamp_hash', 'firma_digital',
            
            # Relaciones
            'distribucion_anual', 'entregables_clave', 'fuentes_financiamiento',
            'documentos_count', 'avances_count', 'compras_count',
            
            # Metadata
            'creado_por', 'creado_por_nombre', 'created_at', 'updated_at'
        ]
        read_only_fields = ['hash_fractal', 'timestamp_hash', 'created_at', 'updated_at']
    
    def get_documentos_count(self, obj):
        return obj.documentos.count()
    
    def get_avances_count(self, obj):
        return obj.avances.count()
    
    def get_compras_count(self, obj):
        return obj.compras.count()


class DocumentoProyectoSerializer(serializers.ModelSerializer):
    """Serializer para documentos de proyecto"""
    
    tipo_display = serializers.CharField(source='get_tipo_display', read_only=True)
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)
    proyecto_nombre = serializers.CharField(source='proyecto.nombre', read_only=True)
    proyecto_codigo_siaf = serializers.CharField(source='proyecto.codigo_siaf', read_only=True)
    tamaño_formateado = serializers.SerializerMethodField()
    
    class Meta:
        model = DocumentoProyecto
        fields = [
            'id', 'proyecto', 'proyecto_nombre', 'proyecto_codigo_siaf',
            'nombre', 'tipo', 'tipo_display', 'archivo', 'descripcion',
            'fecha_subida', 'estado', 'estado_display', 'hash_archivo',
            'tamaño', 'tamaño_formateado', 'sufijos'
        ]
        read_only_fields = ['hash_archivo', 'tamaño', 'fecha_subida']
    
    def get_tamaño_formateado(self, obj):
        """Formatear tamaño del archivo para lectura humana"""
        if obj.tamaño < 1024:
            return f"{obj.tamaño} B"
        elif obj.tamaño < 1024 * 1024:
            return f"{obj.tamaño / 1024:.1f} KB"
        else:
            return f"{obj.tamaño / (1024 * 1024):.1f} MB"
    
    def validate_archivo(self, value):
        """Validar archivo subido"""
        # Validar tamaño máximo (10MB)
        max_size = 10 * 1024 * 1024  # 10MB
        if value.size > max_size:
            raise serializers.ValidationError(
                f"El archivo es demasiado grande. Tamaño máximo: {max_size / (1024 * 1024)}MB"
            )
        
        # Validar tipos de archivo permitidos
        allowed_extensions = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.jpg', '.jpeg', '.png']
        if not any(value.name.lower().endswith(ext) for ext in allowed_extensions):
            raise serializers.ValidationError(
                f"Tipo de archivo no permitido. Extensiones permitidas: {', '.join(allowed_extensions)}"
            )
        
        return value
    
    def create(self, validated_data):
        """Crear documento y calcular hash"""
        documento = super().create(validated_data)
        
        # Calcular hash del archivo
        if documento.archivo:
            documento.hash_archivo = calcular_hash_archivo(documento.archivo.path)
            documento.tamaño = documento.archivo.size
            documento.save()
        
        return documento


class AvanceProyectoSerializer(serializers.ModelSerializer):
    """Serializer para avances de proyecto"""
    
    proyecto_nombre = serializers.CharField(source='proyecto.nombre', read_only=True)
    proyecto_codigo_siaf = serializers.CharField(source='proyecto.codigo_siaf', read_only=True)
    bloque_validado_display = serializers.BooleanField(source='bloque_validado', read_only=True)
    
    class Meta:
        model = AvanceProyecto
        fields = [
            'id', 'proyecto', 'proyecto_nombre', 'proyecto_codigo_siaf',
            'porcentaje_avance', 'fecha_avance', 'observacion',
            'hash_fractal', 'bloque_validado', 'bloque_validado_display',
            'created_at'
        ]
        read_only_fields = ['hash_fractal', 'bloque_validado', 'created_at']
    
    def validate_porcentaje_avance(self, value):
        """Validar que el porcentaje esté entre 0 y 100"""
        if value < 0 or value > 100:
            raise serializers.ValidationError("El porcentaje de avance debe estar entre 0 y 100")
        return value
    
    def validate(self, data):
        """Validaciones cruzadas para avances"""
        proyecto = data.get('proyecto') or self.instance.proyecto if self.instance else None
        
        if proyecto and data.get('porcentaje_avance'):
            # No permitir avances menores al actual (a menos que sea corrección)
            avance_actual = proyecto.avance_fisico
            if data['porcentaje_avance'] < avance_actual and not self.instance:
                raise serializers.ValidationError({
                    'porcentaje_avance': f'No puede registrar un avance menor al actual ({avance_actual}%)'
                })
        
        return data
    
    def create(self, validated_data):
        """Crear avance y generar hash fractal"""
        avance = super().create(validated_data)
        
        # Generar hash fractal para el avance
        avance.hash_fractal = f"AVANCE_{avance.proyecto.hash_fractal}_{avance.fecha_avance}"
        avance.save()
        
        return avance


class EvidenciaCompraSerializer(serializers.ModelSerializer):
    """Serializer para evidencias de compras"""
    
    compra_descripcion = serializers.CharField(source='compra.descripcion', read_only=True)
    tamaño_formateado = serializers.SerializerMethodField()
    
    class Meta:
        model = EvidenciaCompra
        fields = [
            'id', 'compra', 'compra_descripcion', 'nombre', 'archivo',
            'tipo_archivo', 'fecha_subida', 'subido_por', 'hash_archivo',
            'sufijos', 'tamaño_formateado'
        ]
        read_only_fields = ['hash_archivo', 'fecha_subida']
    
    def get_tamaño_formateado(self, obj):
        if obj.archivo:
            size = obj.archivo.size
            if size < 1024:
                return f"{size} B"
            elif size < 1024 * 1024:
                return f"{size / 1024:.1f} KB"
            else:
                return f"{size / (1024 * 1024):.1f} MB"
        return "0 B"


class CompraProyectoSerializer(serializers.ModelSerializer):
    """Serializer para compras de proyecto"""
    
    categoria_display = serializers.CharField(source='get_categoria_display', read_only=True)
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)
    alerta_display = serializers.CharField(source='get_alerta_display', read_only=True)
    record_state_display = serializers.CharField(source='get_record_state_display', read_only=True)
    
    # Relaciones
    evidencias = EvidenciaCompraSerializer(many=True, read_only=True)
    evidencias_count = serializers.IntegerField(source='evidencias.count', read_only=True)
    
    proyecto_nombre = serializers.CharField(source='proyecto.nombre', read_only=True)
    proyecto_codigo_siaf = serializers.CharField(source='proyecto.codigo_siaf', read_only=True)
    
    class Meta:
        model = CompraProyecto
        fields = [
            'id', 'proyecto', 'proyecto_nombre', 'proyecto_codigo_siaf',
            'categoria', 'categoria_display', 'descripcion', 'cantidad', 'unidad',
            'precio_unitario', 'precio_total', 'proveedor', 'proveedor_ruc',
            'fecha_compra', 'estado', 'estado_display', 'alerta', 'alerta_display',
            'razon_alerta', 'record_state', 'record_state_display',
            'razon_anulacion', 'fecha_anulacion', 'registro_anterior',
            'sufijos', 'evidencias', 'evidencias_count', 'created_at'
        ]
        read_only_fields = ['precio_total', 'created_at']
    
    def validate_proveedor_ruc(self, value):
        """Validar formato RUC"""
        if value and len(value) != 11:
            raise serializers.ValidationError("El RUC debe tener 11 dígitos")
        return value
    
    def validate(self, data):
        """Validaciones cruzadas para compras"""
        # Validar que cantidad y precio unitario sean positivos
        if data.get('cantidad') and data['cantidad'] <= 0:
            raise serializers.ValidationError({
                'cantidad': 'La cantidad debe ser mayor a 0'
            })
        
        if data.get('precio_unitario') and data['precio_unitario'] <= 0:
            raise serializers.ValidationError({
                'precio_unitario': 'El precio unitario debe ser mayor a 0'
            })
        
        return data


class CompraProyectoCreateSerializer(serializers.ModelSerializer):
    """Serializer específico para creación de compras"""
    
    class Meta:
        model = CompraProyecto
        fields = [
            'proyecto', 'categoria', 'descripcion', 'cantidad', 'unidad',
            'precio_unitario', 'proveedor', 'proveedor_ruc', 'fecha_compra', 'sufijos'
        ]
    
    def create(self, validated_data):
        """Crear compra y calcular precio total"""
        compra = super().create(validated_data)
        
        # Calcular precio total automáticamente
        compra.precio_total = compra.cantidad * compra.precio_unitario
        compra.save()
        
        return compra


class ValidadorProyectoSerializer(serializers.ModelSerializer):
    """Serializer para validadores de proyecto"""
    
    validador_nombre = serializers.CharField(source='validador.get_full_name', read_only=True)
    validador_email = serializers.CharField(source='validador.email', read_only=True)
    proyecto_nombre = serializers.CharField(source='proyecto.nombre', read_only=True)
    
    class Meta:
        model = ValidadorProyecto
        fields = [
            'id', 'proyecto', 'proyecto_nombre', 'validador', 'validador_nombre',
            'validador_email', 'rol', 'fecha_asignacion', 'activo'
        ]
        read_only_fields = ['fecha_asignacion']


class EvidenciaEntregaSerializer(serializers.ModelSerializer):
    """Serializer para evidencias de entregas"""
    
    class Meta:
        model = EvidenciaEntrega
        fields = [
            'id', 'entrega', 'nombre_archivo', 'tipo_archivo', 'fecha_subida',
            'subido_por', 'hash_archivo', 'sufijos'
        ]
        read_only_fields = ['hash_archivo']


class EntregaAvanceSerializer(serializers.ModelSerializer):
    """Serializer para entregas de avance"""
    
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)
    evidencias = EvidenciaEntregaSerializer(many=True, read_only=True)
    proyecto_nombre = serializers.CharField(source='proyecto.nombre', read_only=True)
    
    class Meta:
        model = EntregaAvance
        fields = [
            'id', 'proyecto', 'proyecto_nombre', 'titulo', 'descripcion',
            'fecha_entrega', 'estado', 'estado_display', 'cantidad_evidencias',
            'evidencias', 'hash_fractal', 'created_at'
        ]
        read_only_fields = ['hash_fractal', 'cantidad_evidencias', 'created_at']


class SIAFValidationSerializer(serializers.Serializer):
    """Serializer para validación con SIAF"""
    
    codigo_siaf = serializers.CharField(max_length=50, required=True)
    presupuesto = serializers.DecimalField(max_digits=15, decimal_places=2, required=True)
    
    def validate(self, data):
        """Validar datos con SIAF"""
        try:
            resultado_siaf = validar_siaf(data['codigo_siaf'], data['presupuesto'])
            
            data['siaf_validado'] = resultado_siaf.get('validado', False)
            data['siaf_mismatch'] = resultado_siaf.get('mismatch', False)
            data['datos_siaf'] = resultado_siaf.get('datos', {})
            data['mensaje'] = resultado_siaf.get('mensaje', '')
            
        except Exception as e:
            raise serializers.ValidationError(f"Error al consultar SIAF: {str(e)}")
        
        return data


class SUNATValidationSerializer(serializers.Serializer):
    """Serializer para validación RUC con SUNAT"""
    
    ruc = serializers.CharField(max_length=11, required=True)
    
    def validate_ruc(self, value):
        """Validar formato RUC"""
        if len(value) != 11:
            raise serializers.ValidationError("El RUC debe tener 11 dígitos")
        if not value.isdigit():
            raise serializers.ValidationError("El RUC debe contener solo números")
        return value
    
    def validate(self, data):
        """Validar RUC con SUNAT"""
        try:
            resultado_sunat = validar_ruc_sunat(data['ruc'])
            
            data['ruc_valido'] = resultado_sunat.get('valido', False)
            data['razon_social'] = resultado_sunat.get('razon_social', '')
            data['estado'] = resultado_sunat.get('estado', '')
            data['direccion'] = resultado_sunat.get('direccion', '')
            
        except Exception as e:
            raise serializers.ValidationError(f"Error al consultar SUNAT: {str(e)}")
        
        return data


class ProyectoStatsSerializer(serializers.Serializer):
    """Serializer para estadísticas de proyectos"""
    
    total_proyectos = serializers.IntegerField()
    proyectos_activos = serializers.IntegerField()
    presupuesto_total = serializers.DecimalField(max_digits=15, decimal_places=2)
    avance_promedio = serializers.DecimalField(max_digits=5, decimal_places=2)
    proyectos_con_alerta = serializers.IntegerField()
    documentos_totales = serializers.IntegerField()
    compras_totales = serializers.IntegerField()


class ProyectoUpdateSerializer(serializers.ModelSerializer):
    """Serializer para actualización parcial de proyectos"""
    
    class Meta:
        model = Proyecto
        fields = [
            'nombre', 'descripcion', 'fecha_inicio', 'fecha_fin_estimada',
            'duracion_meses', 'presupuesto_total', 'avance_fisico', 'estado'
        ]
    
    def update(self, instance, validated_data):
        """Actualizar proyecto y regenerar hash si hay cambios importantes"""
        cambios_importantes = any(
            field in validated_data 
            for field in ['nombre', 'presupuesto_total', 'fecha_inicio', 'fecha_fin_estimada']
        )
        
        proyecto = super().update(instance, validated_data)
        
        if cambios_importantes:
            # Regenerar hash fractal si hay cambios importantes
            proyecto.generar_hash_fractal()
            proyecto.save()
        
        return proyecto

# Serializers para las integraciones con APIs gubernamentales
class SEACEConsultaSerializer(serializers.Serializer):
    """Serializer para consulta SEACE"""
    
    ruc_proveedor = serializers.CharField(max_length=11, required=False)
    codigo_proceso = serializers.CharField(max_length=50, required=False)
    
    def validate(self, data):
        """Validar consulta SEACE"""
        if not data.get('ruc_proveedor') and not data.get('codigo_proceso'):
            raise serializers.ValidationError(
                "Debe proporcionar al menos RUC del proveedor o código de proceso"
            )
        
        try:
            resultado_seace = consultar_seace(
                ruc_proveedor=data.get('ruc_proveedor'),
                codigo_proceso=data.get('codigo_proceso')
            )
            
            data['resultados'] = resultado_seace.get('resultados', [])
            data['total_resultados'] = resultado_seace.get('total', 0)
            
        except Exception as e:
            raise serializers.ValidationError(f"Error al consultar SEACE: {str(e)}")
        
        return data