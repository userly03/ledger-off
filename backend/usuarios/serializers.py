from rest_framework import serializers
from django.contrib.auth import authenticate
from django.utils import timezone
from .models import CustomUser, AuditLog, UserDocument, CitizenCommittee, CommitteeMembership
import re

class UserDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserDocument
        fields = [
            'id', 'document_type', 'file', 'original_filename', 
            'file_size', 'mime_type', 'uploaded_at', 'is_verified'
        ]
        read_only_fields = ['id', 'original_filename', 'file_size', 'mime_type', 'uploaded_at']

class CitizenCommitteeSerializer(serializers.ModelSerializer):
    class Meta:
        model = CitizenCommittee
        fields = ['id', 'name', 'description', 'region', 'province', 'district', 'committee_type', 'is_active']
        read_only_fields = ['id', 'created_at']

class CommitteeMembershipSerializer(serializers.ModelSerializer):
    committee = CitizenCommitteeSerializer(read_only=True)
    
    class Meta:
        model = CommitteeMembership
        fields = ['id', 'committee', 'joined_at', 'is_active', 'role']
        read_only_fields = ['id', 'joined_at']

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8, style={'input_type': 'password'})
    password_confirm = serializers.CharField(write_only=True, style={'input_type': 'password'})
    phone = serializers.CharField(required=False, max_length=15)
    
    class Meta:
        model = CustomUser
        fields = [
            'email', 'dni', 'password', 'password_confirm', 'first_name', 'last_name', 
            'phone', 'role', 'region', 'province', 'district'
        ]
    
    def validate_email(self, value):
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError("Este email ya está registrado.")
        return value.lower()
    
    def validate_dni(self, value):
        if value and CustomUser.objects.filter(dni=value).exists():
            raise serializers.ValidationError("Este DNI ya está registrado.")
        if value and len(value) != 8:
            raise serializers.ValidationError("El DNI debe tener 8 dígitos.")
        if value and not value.isdigit():
            raise serializers.ValidationError("El DNI debe contener solo números.")
        return value
    
    def validate_password(self, value):
        # Validación de contraseña segura
        if len(value) < 8:
            raise serializers.ValidationError("La contraseña debe tener al menos 8 caracteres.")
        
        # Para roles oficial y admin, requerir contraseña más fuerte
        role = self.initial_data.get('role')
        if role in ['official', 'admin']:
            if len(value) < 12:
                raise serializers.ValidationError("La contraseña debe tener al menos 12 caracteres para este rol.")
            if not re.search(r'[A-Z]', value):
                raise serializers.ValidationError("La contraseña debe contener al menos una letra mayúscula.")
            if not re.search(r'[0-9]', value):
                raise serializers.ValidationError("La contraseña debe contener al menos un número.")
            if not re.search(r'[!@#$%^&*(),.?":{}|<>]', value):
                raise serializers.ValidationError("La contraseña debe contener al menos un símbolo.")
        
        return value
    
    def validate(self, data):
        if data.get('password') != data.get('password_confirm'):
            raise serializers.ValidationError({"password_confirm": "Las contraseñas no coinciden."})
        
        # Validaciones específicas por rol
        role = data.get('role')
        
        if role == 'official':
            email = data.get('email', '')
            if not any(email.lower().endswith(domain) for domain in [
                '@mef.gob.pe', '@contraloria.gob.pe', '@pcm.gob.pe', 
                '@minsa.gob.pe', '@minedu.gob.pe', '@mtc.gob.pe', '@institucion.gob.pe'
            ]):
                raise serializers.ValidationError({
                    "email": "Los funcionarios públicos deben usar correo institucional."
                })
        
        return data
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        
        user = CustomUser.objects.create_user(**validated_data)
        user.set_password(password)
        
        # Para ciudadanos, marcamos como verificado automáticamente
        if user.role == 'citizen':
            user.is_verified = True
        
        user.save()
        return user

class ValidatorRegistrationSerializer(UserRegistrationSerializer):
    validator_type = serializers.ChoiceField(choices=CustomUser.VALIDATOR_TYPE_CHOICES)
    validator_other_field = serializers.CharField(required=False, allow_blank=True)
    colegiatura = serializers.CharField(required=False, allow_blank=True)
    institution = serializers.CharField(required=False, allow_blank=True)
    document_type = serializers.ChoiceField(choices=CustomUser.DOCUMENT_TYPE_CHOICES, default='dni-fisico')
    
    class Meta(UserRegistrationSerializer.Meta):
        fields = UserRegistrationSerializer.Meta.fields + [
            'validator_type', 'validator_other_field', 'colegiatura', 
            'institution', 'document_type'
        ]
    
    def validate(self, data):
        data = super().validate(data)
        
        validator_type = data.get('validator_type')
        validator_other_field = data.get('validator_other_field')
        colegiatura = data.get('colegiatura')
        institution = data.get('institution')
        
        # Validaciones para validadores profesionales
        if validator_type != 'community':
            if not colegiatura:
                raise serializers.ValidationError({
                    "colegiatura": "El número de colegiatura es obligatorio para validadores profesionales."
                })
            if not institution:
                raise serializers.ValidationError({
                    "institution": "La institución o colegio profesional es obligatorio."
                })
        
        if validator_type == 'other' and not validator_other_field:
            raise serializers.ValidationError({
                "validator_other_field": "Debe especificar su campo profesional."
            })
        
        return data
    
    def create(self, validated_data):
        user = super().create(validated_data)
        # Los validadores requieren verificación manual
        user.is_verified = False
        user.save()
        return user

class CitizenRegistrationSerializer(UserRegistrationSerializer):
    join_committee = serializers.BooleanField(default=False)
    selected_committee = serializers.CharField(required=False, allow_blank=True)
    
    class Meta(UserRegistrationSerializer.Meta):
        fields = UserRegistrationSerializer.Meta.fields + ['join_committee', 'selected_committee']
    
    def validate(self, data):
        data = super().validate(data)
        
        join_committee = data.get('join_committee')
        selected_committee = data.get('selected_committee')
        
        if join_committee and not selected_committee:
            raise serializers.ValidationError({
                "selected_committee": "Debe seleccionar un comité si desea unirse."
            })
        
        return data

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=False)
    dni = serializers.CharField(required=False)
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    institutional_email = serializers.EmailField(required=False)  # Para funcionarios
    
    def validate(self, data):
        email = data.get('email')
        dni = data.get('dni')
        password = data.get('password')
        institutional_email = data.get('institutional_email')
        
        # Determinar el identificador a usar
        identifier = institutional_email or email or dni
        
        if not identifier:
            raise serializers.ValidationError("Debe proporcionar email, DNI o correo institucional.")
        
        if not password:
            raise serializers.ValidationError("La contraseña es obligatoria.")
        
        # Buscar usuario por diferentes campos
        if institutional_email:
            user = CustomUser.objects.filter(email=institutional_email).first()
        elif email:
            user = CustomUser.objects.filter(email=email).first()
        else:
            user = CustomUser.objects.filter(dni=dni).first()
        
        if not user:
            raise serializers.ValidationError("Credenciales inválidas.")
        
        # Verificar si la cuenta está bloqueada
        if user.is_account_locked():
            raise serializers.ValidationError("Cuenta bloqueada por demasiados intentos fallidos.")
        
        # Autenticar usuario
        auth_user = authenticate(
            username=user.email,  # Usamos email para autenticación
            password=password
        )
        
        if not auth_user:
            # Incrementar intentos fallidos
            user.increment_login_attempts()
            raise serializers.ValidationError("Credenciales inválidas.")
        
        # Resetear intentos si la autenticación es exitosa
        user.reset_login_attempts()
        data['user'] = user
        return data

class UserProfileSerializer(serializers.ModelSerializer):
    documents = UserDocumentSerializer(many=True, read_only=True)
    committee_memberships = CommitteeMembershipSerializer(many=True, read_only=True)
    full_name = serializers.SerializerMethodField()
    
    class Meta:
        model = CustomUser
        fields = [
            'id', 'email', 'dni', 'phone', 'role', 'first_name', 'last_name', 'full_name',
            'validator_type', 'validator_other_field', 'colegiatura', 'institution', 
            'document_type', 'region', 'province', 'district', 'institutional_email',
            'public_institution', 'join_committee', 'selected_committee', 'is_verified',
            'date_joined', 'last_updated', 'documents', 'committee_memberships'
        ]
        read_only_fields = ['id', 'email', 'role', 'is_verified', 'date_joined', 'last_updated']
    
    def get_full_name(self, obj):
        return obj.get_full_name()

class UserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = [
            'first_name', 'last_name', 'phone', 'region', 'province', 'district',
            'institutional_email', 'public_institution'
        ]
    
    def validate_phone(self, value):
        if value and not value.isdigit():
            raise serializers.ValidationError("El teléfono debe contener solo números.")
        return value

class PasswordChangeSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    new_password = serializers.CharField(write_only=True, min_length=8, style={'input_type': 'password'})
    confirm_password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    
    def validate_current_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("La contraseña actual es incorrecta.")
        return value
    
    def validate(self, data):
        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Las nuevas contraseñas no coinciden."})
        
        # Validar fortaleza de nueva contraseña
        new_password = data['new_password']
        user = self.context['request'].user
        
        if user.role in ['official', 'admin']:
            if len(new_password) < 12:
                raise serializers.ValidationError({
                    "new_password": "La contraseña debe tener al menos 12 caracteres para este rol."
                })
            if not re.search(r'[A-Z]', new_password):
                raise serializers.ValidationError({
                    "new_password": "La contraseña debe contener al menos una letra mayúscula."
                })
            if not re.search(r'[0-9]', new_password):
                raise serializers.ValidationError({
                    "new_password": "La contraseña debe contener al menos un número."
                })
            if not re.search(r'[!@#$%^&*(),.?":{}|<>]', new_password):
                raise serializers.ValidationError({
                    "new_password": "La contraseña debe contener al menos un símbolo."
                })
        
        return data
    
    def save(self, **kwargs):
        user = self.context['request'].user
        user.set_password(self.validated_data['new_password'])
        user.save()
        return user

class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()
    
    def validate_email(self, value):
        if not CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError("No existe un usuario con este email.")
        return value

class PasswordResetConfirmSerializer(serializers.Serializer):
    token = serializers.CharField()
    new_password = serializers.CharField(min_length=8, style={'input_type': 'password'})
    confirm_password = serializers.CharField(style={'input_type': 'password'})
    
    def validate(self, data):
        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Las contraseñas no coinciden."})
        return data

class AuditLogSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source='user.email', read_only=True)
    
    class Meta:
        model = AuditLog
        fields = [
            'id', 'user', 'user_email', 'event', 'role', 'identifier',
            'ip_address', 'user_agent', 'timestamp', 'additional_data'
        ]
        read_only_fields = ['id', 'timestamp']

class DocumentUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserDocument
        fields = ['document_type', 'file']
    
    def validate_file(self, value):
        # Validar tamaño del archivo (máximo 5MB)
        max_size = 5 * 1024 * 1024  # 5MB
        if value.size > max_size:
            raise serializers.ValidationError("El archivo no puede ser mayor a 5MB.")
        
        # Validar tipos de archivo
        allowed_types = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
        if value.content_type not in allowed_types:
            raise serializers.ValidationError(
                "Solo se permiten archivos PDF, JPG, JPEG o PNG."
            )
        
        return value
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['original_filename'] = validated_data['file'].name
        validated_data['file_size'] = validated_data['file'].size
        validated_data['mime_type'] = validated_data['file'].content_type
        
        return super().create(validated_data)

class CommitteeJoinSerializer(serializers.Serializer):
    committee_id = serializers.UUIDField()
    
    def validate_committee_id(self, value):
        try:
            committee = CitizenCommittee.objects.get(id=value, is_active=True)
        except CitizenCommittee.DoesNotExist:
            raise serializers.ValidationError("Comité no encontrado o inactivo.")
        
        return value
    
    def save(self, **kwargs):
        user = self.context['request'].user
        committee = CitizenCommittee.objects.get(id=self.validated_data['committee_id'])
        
        # Verificar si ya es miembro
        if CommitteeMembership.objects.filter(user=user, committee=committee).exists():
            raise serializers.ValidationError("Ya eres miembro de este comité.")
        
        membership = CommitteeMembership.objects.create(
            user=user,
            committee=committee,
            role='member'
        )
        
        # Actualizar el campo en el usuario
        user.join_committee = True
        user.selected_committee = committee.name
        user.save()
        
        return membership