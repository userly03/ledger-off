from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Revision, DocumentoValidacion, AlertaPrecio, HistorialValidacion, ItemValidacion

User = get_user_model()

class RevisionSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo Revision
    """
    proyecto_nombre = serializers.CharField(source='proyecto.nombre', read_only=True)
    proyecto_codigo_siaf = serializers.CharField(source='proyecto.codigoSIAF', read_only=True)
    validador_nombre = serializers.CharField(source='validador.get_full_name', read_only=True)
    validador_email = serializers.CharField(source='validador.email', read_only=True)
    
    # Campos calculados
    progreso_w_de_n = serializers.SerializerMethodField()
    puede_validar = serializers.SerializerMethodField()
    
    class Meta:
        model = Revision
        fields = [
            'id',
            'proyecto',
            'proyecto_nombre',
            'proyecto_codigo_siaf',
            'validador',
            'validador_nombre',
            'validador_email',
            'comentario',
            'resultado',
            'score_precio',
            'score_riesgo',
            'fuente_datos',
            'hash_revision',
            'fecha_revision',
            'w_de_n_actual',
            'w_de_n_requerido',
            'estado_w_de_n',
            'progreso_w_de_n',
            'puede_validar',
        ]
        read_only_fields = [
            'id', 
            'hash_revision', 
            'fecha_revision',
            'proyecto_nombre',
            'proyecto_codigo_siaf',
            'validador_nombre',
            'validador_email',
            'progreso_w_de_n',
            'puede_validar',
        ]
    
    def get_progreso_w_de_n(self, obj):
        """Calcula el progreso del sistema W-de-N"""
        if obj.w_de_n_requerido > 0:
            return round((obj.w_de_n_actual / obj.w_de_n_requerido) * 100, 2)
        return 0
    
    def get_puede_validar(self, obj):
        """Determina si el usuario actual puede validar esta revisión"""
        request = self.context.get('request')
        if request and request.user:
            return request.user == obj.validador
        return False
    
    def validate(self, data):
        """
        Validaciones personalizadas para el modelo Revision
        """
        # Validar que el comentario es obligatorio para estados no aprobados
        resultado = data.get('resultado')
        comentario = data.get('comentario', '')
        
        if resultado != 'aprobado' and not comentario.strip():
            raise serializers.ValidationError({
                'comentario': 'El comentario es obligatorio para estados "Observado" o "Rechazado"'
            })
        
        # Validar scores dentro del rango
        score_precio = data.get('score_precio')
        score_riesgo = data.get('score_riesgo')
        
        if score_precio and (score_precio < 0 or score_precio > 100):
            raise serializers.ValidationError({
                'score_precio': 'El score de precio debe estar entre 0 y 100'
            })
        
        if score_riesgo and (score_riesgo < 0 or score_riesgo > 100):
            raise serializers.ValidationError({
                'score_riesgo': 'El score de riesgo debe estar entre 0 y 100'
            })
        
        return data
    
    def create(self, validated_data):
        """
        Crear una nueva revisión con validaciones adicionales
        """
        # Verificar que el usuario sea validador
        validador = validated_data.get('validador')
        if not validador.groups.filter(name='VALIDADOR').exists():
            raise serializers.ValidationError({
                'validador': 'El usuario debe tener el rol de VALIDADOR'
            })
        
        # Verificar que el proyecto esté en estado válido para revisión
        proyecto = validated_data.get('proyecto')
        if proyecto.estado not in ['en_revision', 'observado']:
            raise serializers.ValidationError({
                'proyecto': 'El proyecto debe estar en estado "en_revision" u "observado" para ser revisado'
            })
        
        return super().create(validated_data)


class DocumentoValidacionSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo DocumentoValidacion
    """
    revision_proyecto = serializers.CharField(source='revision.proyecto.nombre', read_only=True)
    revision_validador = serializers.CharField(source='revision.validador.get_full_name', read_only=True)
    tamaño_formateado = serializers.SerializerMethodField()
    extension = serializers.SerializerMethodField()
    
    class Meta:
        model = DocumentoValidacion
        fields = [
            'id',
            'revision',
            'revision_proyecto',
            'revision_validador',
            'nombre',
            'tipo',
            'archivo',
            'descripcion',
            'fecha_subida',
            'hash_documento',
            'tamaño_archivo',
            'tamaño_formateado',
            'extension',
        ]
        read_only_fields = [
            'id',
            'hash_documento',
            'fecha_subida',
            'tamaño_archivo',
            'tamaño_formateado',
            'extension',
            'revision_proyecto',
            'revision_validador',
        ]
    
    def get_tamaño_formateado(self, obj):
        """Formatea el tamaño del archivo para mostrar"""
        if obj.tamaño_archivo:
            if obj.tamaño_archivo < 1024:
                return f"{obj.tamaño_archivo} B"
            elif obj.tamaño_archivo < 1024 * 1024:
                return f"{obj.tamaño_archivo / 1024:.1f} KB"
            else:
                return f"{obj.tamaño_archivo / (1024 * 1024):.1f} MB"
        return "0 B"
    
    def get_extension(self, obj):
        """Obtiene la extensión del archivo"""
        if obj.archivo:
            return obj.archivo.name.split('.')[-1].upper()
        return ""
    
    def validate_archivo(self, value):
        """
        Validaciones para el archivo subido
        """
        # Validar tamaño máximo (10MB)
        max_size = 10 * 1024 * 1024  # 10MB
        if value.size > max_size:
            raise serializers.ValidationError(
                f"El archivo excede el tamaño máximo permitido de 10MB. Tamaño actual: {value.size / (1024 * 1024):.1f}MB"
            )
        
        # Validar tipos de archivo permitidos
        allowed_types = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'image/jpeg',
            'image/png',
        ]
        
        if value.content_type not in allowed_types:
            raise serializers.ValidationError(
                "Tipo de archivo no permitido. Use PDF, DOC, DOCX, XLS, XLSX, JPG o PNG"
            )
        
        return value
    
    def create(self, validated_data):
        """
        Crear documento con hash automático
        """
        # El tamaño se calcula automáticamente en el modelo
        return super().create(validated_data)


class AlertaPrecioSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo AlertaPrecio
    """
    proyecto_nombre = serializers.CharField(source='proyecto.nombre', read_only=True)
    proyecto_codigo_siaf = serializers.CharField(source='proyecto.codigoSIAF', read_only=True)
    proyecto_ubicacion = serializers.CharField(source='proyecto.ubicacion', read_only=True)
    
    # Campos calculados
    diferencia_absoluta = serializers.SerializerMethodField()
    nivel_alerta_color = serializers.SerializerMethodField()
    tiempo_desde_alerta = serializers.SerializerMethodField()
    
    class Meta:
        model = AlertaPrecio
        fields = [
            'id',
            'proyecto',
            'proyecto_nombre',
            'proyecto_codigo_siaf',
            'proyecto_ubicacion',
            'categoria',
            'descripcion',
            'precio_promedio',
            'precio_detectado',
            'desviacion_porcentual',
            'diferencia_absoluta',
            'fuente_api',
            'nivel_alerta',
            'nivel_alerta_color',
            'fecha_alerta',
            'revisada',
            'item_referencia',
            'tiempo_desde_alerta',
        ]
        read_only_fields = [
            'id',
            'fecha_alerta',
            'diferencia_absoluta',
            'nivel_alerta_color',
            'tiempo_desde_alerta',
            'proyecto_nombre',
            'proyecto_codigo_siaf',
            'proyecto_ubicacion',
        ]
    
    def get_diferencia_absoluta(self, obj):
        """Calcula la diferencia absoluta de precios"""
        if obj.precio_promedio and obj.precio_detectado:
            return obj.precio_detectado - obj.precio_promedio
        return 0
    
    def get_nivel_alerta_color(self, obj):
        """Devuelve el color correspondiente al nivel de alerta"""
        colors = {
            'critico': 'red',
            'alerta': 'yellow',
            'normal': 'green',
        }
        return colors.get(obj.nivel_alerta, 'gray')
    
    def get_tiempo_desde_alerta(self, obj):
        """Calcula el tiempo transcurrido desde la alerta"""
        from django.utils import timezone
        from django.utils.timesince import timesince
        
        if obj.fecha_alerta:
            return timesince(obj.fecha_alerta, timezone.now())
        return ""
    
    def validate(self, data):
        """
        Validaciones personalizadas para alertas de precio
        """
        precio_promedio = data.get('precio_promedio')
        precio_detectado = data.get('precio_detectado')
        
        if precio_promedio and precio_detectado:
            if precio_promedio <= 0:
                raise serializers.ValidationError({
                    'precio_promedio': 'El precio promedio debe ser mayor a 0'
                })
            
            if precio_detectado <= 0:
                raise serializers.ValidationError({
                    'precio_detectado': 'El precio detectado debe ser mayor a 0'
                })
        
        return data
    
    def create(self, validated_data):
        """
        Crear alerta con validación automática de desviación
        """
        # Si no se proporciona desviación, calcularla automáticamente
        precio_promedio = validated_data.get('precio_promedio')
        precio_detectado = validated_data.get('precio_detectado')
        desviacion_porcentual = validated_data.get('desviacion_porcentual')
        
        if precio_promedio and precio_detectado and not desviacion_porcentual:
            if precio_promedio > 0:
                validated_data['desviacion_porcentual'] = (
                    (precio_detectado - precio_promedio) / precio_promedio * 100
                )
        
        return super().create(validated_data)


class HistorialValidacionSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo HistorialValidacion
    """
    usuario_nombre = serializers.CharField(source='usuario.get_full_name', read_only=True)
    usuario_email = serializers.CharField(source='usuario.email', read_only=True)
    revision_proyecto = serializers.CharField(
        source='revision.proyecto.nombre', 
        read_only=True,
        allow_null=True
    )
    
    # Campos para mostrar información legible
    accion_display = serializers.CharField(source='get_accion_display', read_only=True)
    timestamp_formateado = serializers.SerializerMethodField()
    
    class Meta:
        model = HistorialValidacion
        fields = [
            'id',
            'revision',
            'revision_proyecto',
            'accion',
            'accion_display',
            'usuario',
            'usuario_nombre',
            'usuario_email',
            'descripcion',
            'datos_anteriores',
            'datos_nuevos',
            'timestamp',
            'timestamp_formateado',
            'hash_accion',
            'ip_address',
        ]
        read_only_fields = [
            'id',
            'hash_accion',
            'timestamp',
            'timestamp_formateado',
            'usuario_nombre',
            'usuario_email',
            'revision_proyecto',
            'accion_display',
        ]
    
    def get_timestamp_formateado(self, obj):
        """Formatea el timestamp para mostrar"""
        from django.utils import timezone
        from django.utils.formats import date_format
        
        if obj.timestamp:
            return date_format(timezone.localtime(obj.timestamp), "DATETIME_FORMAT")
        return ""
    
    def create(self, validated_data):
        """
        Crear entrada de historial con IP automática
        """
        request = self.context.get('request')
        if request and not validated_data.get('ip_address'):
            validated_data['ip_address'] = self.get_client_ip(request)
        
        return super().create(validated_data)
    
    def get_client_ip(self, request):
        """Obtiene la IP real del cliente"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


class ItemValidacionSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo ItemValidacion (sistema W-de-N)
    """
    proyecto_nombre = serializers.CharField(source='proyecto.nombre', read_only=True)
    validador_nombre = serializers.CharField(source='validador.get_full_name', read_only=True)
    validador_rol = serializers.SerializerMethodField()
    
    # Campos para el frontend
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)
    tiempo_desde_validacion = serializers.SerializerMethodField()
    
    class Meta:
        model = ItemValidacion
        fields = [
            'id',
            'item_id',
            'proyecto',
            'proyecto_nombre',
            'validador',
            'validador_nombre',
            'validador_rol',
            'estado',
            'estado_display',
            'comentario',
            'sufijos',
            'fecha_validacion',
            'hash_validacion',
            'tiempo_desde_validacion',
        ]
        read_only_fields = [
            'id',
            'hash_validacion',
            'fecha_validacion',
            'proyecto_nombre',
            'validador_nombre',
            'validador_rol',
            'estado_display',
            'tiempo_desde_validacion',
        ]
    
    def get_validador_rol(self, obj):
        """Obtiene el rol del validador"""
        if obj.validador.groups.filter(name='VALIDADOR').exists():
            return 'VALIDADOR'
        return 'USUARIO'
    
    def get_tiempo_desde_validacion(self, obj):
        """Calcula el tiempo transcurrido desde la validación"""
        from django.utils import timezone
        from django.utils.timesince import timesince
        
        if obj.fecha_validacion:
            return timesince(obj.fecha_validacion, timezone.now())
        return ""
    
    def validate(self, data):
        """
        Validaciones para items de validación
        """
        estado = data.get('estado')
        comentario = data.get('comentario', '')
        
        # Validar que el comentario es obligatorio para estados no aprobados
        if estado != 'approved' and not comentario.strip():
            raise serializers.ValidationError({
                'comentario': 'El comentario es obligatorio para estados "Observado" o "Rechazado"'
            })
        
        return data
    
    def create(self, validated_data):
        """
        Crear validación de item con verificaciones
        """
        # Verificar que el usuario sea validador
        validador = validated_data.get('validador')
        if not validador.groups.filter(name='VALIDADOR').exists():
            raise serializers.ValidationError({
                'validador': 'El usuario debe tener el rol de VALIDADOR para validar items'
            })
        
        return super().create(validated_data)


# Serializers para endpoints específicos del dashboard

class RevisionDashboardSerializer(serializers.ModelSerializer):
    """
    Serializer simplificado para el dashboard de revisiones
    """
    proyecto_nombre = serializers.CharField(source='proyecto.nombre', read_only=True)
    proyecto_estado = serializers.CharField(source='proyecto.estado', read_only=True)
    proyecto_presupuesto = serializers.CharField(source='proyecto.presupuesto', read_only=True)
    proyecto_alerta = serializers.CharField(source='proyecto.alerta', read_only=True)
    
    class Meta:
        model = Revision
        fields = [
            'id',
            'proyecto_nombre',
            'proyecto_estado',
            'proyecto_presupuesto',
            'proyecto_alerta',
            'resultado',
            'fecha_revision',
            'score_riesgo',
        ]


class AlertaDashboardSerializer(serializers.ModelSerializer):
    """
    Serializer simplificado para el dashboard de alertas
    """
    proyecto_nombre = serializers.CharField(source='proyecto.nombre', read_only=True)
    
    class Meta:
        model = AlertaPrecio
        fields = [
            'id',
            'proyecto_nombre',
            'categoria',
            'nivel_alerta',
            'desviacion_porcentual',
            'fecha_alerta',
            'revisada',
        ]


class HistorialResumenSerializer(serializers.ModelSerializer):
    """
    Serializer para resumen del historial
    """
    usuario_nombre = serializers.CharField(source='usuario.get_full_name', read_only=True)
    proyecto_nombre = serializers.CharField(
        source='revision.proyecto.nombre', 
        read_only=True,
        allow_null=True
    )
    
    class Meta:
        model = HistorialValidacion
        fields = [
            'id',
            'accion',
            'usuario_nombre',
            'proyecto_nombre',
            'descripcion',
            'timestamp',
        ]