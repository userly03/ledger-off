from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.utils import timezone
import uuid

class CustomUserManager(BaseUserManager):
    def create_user(self, email, dni=None, password=None, **extra_fields):
        if not email:
            raise ValueError('El email debe ser proporcionado')
        email = self.normalize_email(email)
        user = self.model(email=email, dni=dni, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'admin')
        
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser debe tener is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser debe tener is_superuser=True.')
        
        return self.create_user(email, password=password, **extra_fields)

class CustomUser(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = [
        ('citizen', 'Ciudadano'),
        ('validator', 'Validador Profesional'),
        ('official', 'Funcionario Público'),
        ('admin', 'Administrador'),
    ]
    
    VALIDATOR_TYPE_CHOICES = [
        ('technical', 'Técnico/Ingeniero'),
        ('financial', 'Financiero/Contable'),
        ('environmental', 'Ambiental/Comunitario/Salud'),
        ('other', 'Otro/Independiente'),
    ]
    
    DOCUMENT_TYPE_CHOICES = [
        ('dni-fisico', 'DNI Físico'),
        ('dni-electronico', 'DNI Electrónico (DNIe)'),
        ('carnet-extranjeria', 'Carné de Extranjería'),
    ]

    # Información básica
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)
    dni = models.CharField(max_length=8, unique=True, null=True, blank=True)
    phone = models.CharField(max_length=15, null=True, blank=True)
    
    # Roles y permisos
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='citizen')
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_verified = models.BooleanField(default=False)
    
    # Información personal
    first_name = models.CharField(max_length=100, null=True, blank=True)
    last_name = models.CharField(max_length=100, null=True, blank=True)
    
    # Campos específicos para validadores
    validator_type = models.CharField(max_length=20, choices=VALIDATOR_TYPE_CHOICES, null=True, blank=True)
    validator_other_field = models.CharField(max_length=100, null=True, blank=True)
    colegiatura = models.CharField(max_length=50, null=True, blank=True)
    institution = models.CharField(max_length=200, null=True, blank=True)
    document_type = models.CharField(max_length=20, choices=DOCUMENT_TYPE_CHOICES, null=True, blank=True)
    
    # Ubicación (común para todos los usuarios)
    region = models.CharField(max_length=100, null=True, blank=True)
    province = models.CharField(max_length=100, null=True, blank=True)
    district = models.CharField(max_length=100, null=True, blank=True)
    
    # Campos para funcionarios públicos
    institutional_email = models.EmailField(null=True, blank=True)
    public_institution = models.CharField(max_length=200, null=True, blank=True)
    
    # Comités ciudadanos
    join_committee = models.BooleanField(default=False)
    selected_committee = models.CharField(max_length=100, null=True, blank=True)
    
    # Seguridad y auditoría
    login_attempts = models.IntegerField(default=0)
    last_login_attempt = models.DateTimeField(null=True, blank=True)
    is_locked = models.BooleanField(default=False)
    locked_until = models.DateTimeField(null=True, blank=True)
    
    # Timestamps
    date_joined = models.DateTimeField(default=timezone.now)
    last_updated = models.DateTimeField(auto_now=True)
    
    # Archivos (rutas serán manejadas por FileField en modelos separados)
    credential_file_path = models.CharField(max_length=500, null=True, blank=True)
    certificate_file_path = models.CharField(max_length=500, null=True, blank=True)
    selfie_file_path = models.CharField(max_length=500, null=True, blank=True)
    backup_file_path = models.CharField(max_length=500, null=True, blank=True)

    objects = CustomUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    class Meta:
        db_table = 'auth_users'
        verbose_name = 'Usuario'
        verbose_name_plural = 'Usuarios'
        indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['dni']),
            models.Index(fields=['role']),
            models.Index(fields=['region', 'province', 'district']),
        ]

    def __str__(self):
        return f"{self.email} ({self.get_role_display()})"

    def get_full_name(self):
        if self.first_name and self.last_name:
            return f"{self.first_name} {self.last_name}"
        return self.email

    def get_short_name(self):
        return self.first_name or self.email.split('@')[0]

    def is_account_locked(self):
        if not self.is_locked:
            return False
        
        if self.locked_until and timezone.now() > self.locked_until:
            self.is_locked = False
            self.login_attempts = 0
            self.locked_until = None
            self.save()
            return False
        
        return True

    def increment_login_attempts(self, max_attempts=5, lock_duration_minutes=15):
        self.login_attempts += 1
        self.last_login_attempt = timezone.now()
        
        if self.login_attempts >= max_attempts:
            self.is_locked = True
            self.locked_until = timezone.now() + timezone.timedelta(minutes=lock_duration_minutes)
        
        self.save()

    def reset_login_attempts(self):
        self.login_attempts = 0
        self.is_locked = False
        self.locked_until = None
        self.save()

    def is_institutional_email(self):
        institutional_domains = [
            '@mef.gob.pe',
            '@contraloria.gob.pe', 
            '@pcm.gob.pe',
            '@minsa.gob.pe',
            '@minedu.gob.pe',
            '@mtc.gob.pe',
            '@institucion.gob.pe',
        ]
        return any(self.email.lower().endswith(domain) for domain in institutional_domains)


# Modelo para logs de auditoría
class AuditLog(models.Model):
    EVENT_CHOICES = [
        ('login_success', 'Login Exitoso'),
        ('login_failed', 'Login Fallido'),
        ('logout', 'Logout'),
        ('register', 'Registro'),
        ('profile_update', 'Actualización de Perfil'),
        ('password_change', 'Cambio de Contraseña'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, null=True, blank=True)
    event = models.CharField(max_length=50, choices=EVENT_CHOICES)
    role = models.CharField(max_length=20, choices=CustomUser.ROLE_CHOICES, null=True, blank=True)
    identifier = models.CharField(max_length=255)  # email o DNI
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    timestamp = models.DateTimeField(default=timezone.now)
    additional_data = models.JSONField(null=True, blank=True)

    class Meta:
        db_table = 'audit_logs'
        verbose_name = 'Log de Auditoría'
        verbose_name_plural = 'Logs de Auditoría'
        indexes = [
            models.Index(fields=['timestamp']),
            models.Index(fields=['event']),
            models.Index(fields=['role']),
        ]
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.event} - {self.identifier} - {self.timestamp}"


# Modelo para gestión de archivos de usuarios
class UserDocument(models.Model):
    DOCUMENT_TYPES = [
        ('credential', 'Credencial Profesional'),
        ('certificate', 'Certificado Digital'),
        ('selfie', 'Selfie con DNI'),
        ('backup', 'Documento de Respaldo'),
        ('other', 'Otro Documento'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='documents')
    document_type = models.CharField(max_length=20, choices=DOCUMENT_TYPES)
    file = models.FileField(upload_to='user_documents/%Y/%m/%d/')
    original_filename = models.CharField(max_length=255)
    file_size = models.BigIntegerField()  # en bytes
    mime_type = models.CharField(max_length=100)
    uploaded_at = models.DateTimeField(default=timezone.now)
    is_verified = models.BooleanField(default=False)
    verification_notes = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'user_documents'
        verbose_name = 'Documento de Usuario'
        verbose_name_plural = 'Documentos de Usuarios'
        indexes = [
            models.Index(fields=['user', 'document_type']),
            models.Index(fields=['uploaded_at']),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.get_document_type_display()}"


# Modelo para comités ciudadanos
class CitizenCommittee(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    description = models.TextField()
    region = models.CharField(max_length=100)
    province = models.CharField(max_length=100)
    district = models.CharField(max_length=100)
    committee_type = models.CharField(max_length=100)  # obras-publicas, salud, educacion, etc.
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)
    
    class Meta:
        db_table = 'citizen_committees'
        verbose_name = 'Comité Ciudadano'
        verbose_name_plural = 'Comités Ciudadanos'
        unique_together = ['name', 'district']

    def __str__(self):
        return f"{self.name} - {self.district}"


# Modelo para membresía en comités
class CommitteeMembership(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='committee_memberships')
    committee = models.ForeignKey(CitizenCommittee, on_delete=models.CASCADE, related_name='members')
    joined_at = models.DateTimeField(default=timezone.now)
    is_active = models.BooleanField(default=True)
    role = models.CharField(max_length=50, default='member')  # member, coordinator, etc.

    class Meta:
        db_table = 'committee_memberships'
        verbose_name = 'Membresía de Comité'
        verbose_name_plural = 'Membresías de Comités'
        unique_together = ['user', 'committee']

    def __str__(self):
        return f"{self.user.email} - {self.committee.name}"