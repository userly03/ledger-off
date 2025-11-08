
from pathlib import Path
import os
from dotenv import load_dotenv
from datetime import timedelta

# ===============================
# CARGA DE VARIABLES DE ENTORNO
# ===============================
load_dotenv()
BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key")
DEBUG = os.getenv("DEBUG", "True") == "True"
ALLOWED_HOSTS = os.getenv("ALLOWED_HOSTS", "*").split(",")

# ===============================
# APLICACIONES INSTALADAS
# ===============================
INSTALLED_APPS = [
    # Core Django
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",

    # Frameworks externos
    "rest_framework",
    "rest_framework.authtoken",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "corsheaders",
    "django_filters",

    # Apps del proyecto
    "usuarios",
    "funcionarios",
    "validadores",       # 
    "administrador", 
]

# ===============================
# MIDDLEWARE
# ===============================
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "fractal_backend.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "fractal_backend.wsgi.application"

# ===============================
# BASE DE DATOS (PostgreSQL)
# ===============================
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.getenv("DB_NAME", "narutodb"),
        "USER": os.getenv("DB_USER", "fennec"),
        "PASSWORD": os.getenv("DB_PASSWORD", "rfox06"),
        "HOST": os.getenv("DB_HOST", "localhost"),
        "PORT": os.getenv("DB_PORT", "5432"),
    }
}

# ===============================
# VALIDACIÓN DE CONTRASEÑAS
# ===============================
AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
        "OPTIONS": {
            "min_length": 8,
        }
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
    },
]

# ===============================
# USUARIO PERSONALIZADO
# ===============================
AUTH_USER_MODEL = "usuarios.CustomUser"

# ===============================
# CONFIGURACIÓN REST FRAMEWORK
# ===============================
REST_FRAMEWORK = {
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_RENDERER_CLASSES": [
        "rest_framework.renderers.JSONRenderer",
    ],
    "DEFAULT_PARSER_CLASSES": [
        "rest_framework.parsers.JSONParser",
        "rest_framework.parsers.MultiPartParser",
        "rest_framework.parsers.FormParser",
    ],
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ],
}

# ===============================
# CONFIGURACIÓN JWT MEJORADA
# ===============================
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=60),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "UPDATE_LAST_LOGIN": True,
    
    "ALGORITHM": "HS256",
    "SIGNING_KEY": SECRET_KEY,
    "VERIFYING_KEY": None,
    "AUDIENCE": None,
    "ISSUER": None,
    
    "AUTH_HEADER_TYPES": ("Bearer",),
    "AUTH_HEADER_NAME": "HTTP_AUTHORIZATION",
    "USER_ID_FIELD": "id",
    "USER_ID_CLAIM": "user_id",
    
    "AUTH_TOKEN_CLASSES": ("rest_framework_simplejwt.tokens.AccessToken",),
    "TOKEN_TYPE_CLAIM": "token_type",
    
    "JTI_CLAIM": "jti",
    "SLIDING_TOKEN_REFRESH_EXP_CLAIM": "refresh_exp",
    
    "TOKEN_OBTAIN_SERIALIZER": "rest_framework_simplejwt.serializers.TokenObtainPairSerializer",
    "TOKEN_REFRESH_SERIALIZER": "rest_framework_simplejwt.serializers.TokenRefreshSerializer",
}

# ===============================
# CORS Y FRONTEND - CONFIGURACIÓN COMPLETA
# ===============================
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
]

CORS_ALLOW_CREDENTIALS = True

CORS_ALLOW_HEADERS = [
    "authorization",
    "content-type",
    "x-requested-with",
    "accept",
    "origin",
    "user-agent",
    "x-csrftoken",
    "cache-control",
    "accept-encoding",
]

CORS_ALLOW_METHODS = [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
]

CORS_EXPOSE_HEADERS = [
    "content-type",
    "authorization",
]

# Para desarrollo, puedes permitir todos los orígenes (solo en DEBUG)
if DEBUG:
    CORS_ALLOW_ALL_ORIGINS = True

# ===============================
# CONFIGURACIÓN DE APIS GUBERNAMENTALES
# ===============================
# API Keys para servicios gubernamentales (deben estar en .env)
SUNAT_API_KEY = os.getenv("SUNAT_API_KEY", "")
SIAF_API_KEY = os.getenv("SIAF_API_KEY", "") 
SEACE_API_KEY = os.getenv("SEACE_API_KEY", "")

# Configuración de timeouts para APIs
API_REQUEST_TIMEOUT = 30
API_MAX_RETRIES = 3

# URLs de APIs gubernamentales (modo desarrollo/producción)
if DEBUG:
    SIAF_API_URL = "https://api.apis.net.pe/v1/siaf"
    SUNAT_API_URL = "https://api.apis.net.pe/v1/ruc"
    SEACE_API_URL = "https://api.seace.gob.pe"
else:
    SIAF_API_URL = "https://api.apis.net.pe/v1/siaf"
    SUNAT_API_URL = "https://api.apis.net.pe/v1/ruc"
    SEACE_API_URL = "https://api.seace.gob.pe"

# ===============================
# CONFIGURACIÓN DE HASHING FRACTAL
# ===============================
FRACTAL_HASH_CONFIG = {
    "ALGORITHM": "SHA-512",
    "ENCODING": "utf-8",
    "SALT": os.getenv("HASH_SALT", "fractal-ledger-peru-2025"),
    "VERSION": "1.0"
}

# ===============================
# CONFIGURACIÓN DE DOCUMENTOS
# ===============================
DOCUMENT_CONFIG = {
    "MAX_FILE_SIZE": 10 * 1024 * 1024,  # 10MB
    "ALLOWED_EXTENSIONS": [
        "pdf", "doc", "docx", "xls", "xlsx", 
        "jpg", "jpeg", "png", "gif", "txt"
    ],
    "UPLOAD_DIR": "documentos/",
    "TEMP_DIR": "/tmp/fractal_uploads/"
}

# ===============================
# ARCHIVOS ESTÁTICOS Y MEDIA
# ===============================
STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"

# Configuración para archivos subidos
FILE_UPLOAD_MAX_MEMORY_SIZE = 5 * 1024 * 1024  # 5MB
DATA_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024  # 10MB

# ===============================
# CONFIGURACIÓN DE CRIPTOGRAFÍA
# ===============================
ED25519_KEYS_DIR = os.path.join(BASE_DIR, "keys")

# ===============================
# CONFIGURACIÓN DE EMAIL
# ===============================
EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
EMAIL_HOST = "smtp.gmail.com"
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = os.getenv("EMAIL_USER", "")
EMAIL_HOST_PASSWORD = os.getenv("EMAIL_PASSWORD", "")
DEFAULT_FROM_EMAIL = EMAIL_HOST_USER or "no-reply@fractalledger.pe"

# ===============================
# SEGURIDAD ADICIONAL
# ===============================
if not DEBUG:
    SECURE_SSL_REDIRECT = True
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True

# ===============================
# INTERNACIONALIZACIÓN
# ===============================
LANGUAGE_CODE = "es-pe"
TIME_ZONE = "America/Lima"
USE_I18N = True
USE_TZ = True

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# ===============================
# CONFIGURACIONES DE SEGURIDAD
# ===============================
# Tiempo de expiración para códigos OTP
OTP_EXPIRY_MINUTES = 10

# Límites de seguridad
MAX_LOGIN_ATTEMPTS = 5
ACCOUNT_LOCKOUT_DURATION = 15  # minutos

# Dominios institucionales permitidos para funcionarios
INSTITUTIONAL_EMAIL_DOMAINS = [
    "mef.gob.pe",
    "contraloria.gob.pe", 
    "pcm.gob.pe",
    "minsa.gob.pe",
    "minedu.gob.pe",
    "mtc.gob.pe",
    "institucion.gob.pe",
]

# ===============================
# LOGGING PARA DEBUG
# ===============================
if DEBUG:
    LOGGING = {
        "version": 1,
        "disable_existing_loggers": False,
        "handlers": {
            "console": {
                "class": "logging.StreamHandler",
            },
        },
        "root": {
            "handlers": ["console"],
            "level": "INFO",
        },
        "loggers": {
            "django": {
                "handlers": ["console"],
                "level": "INFO",
                "propagate": False,
            },
            "usuarios": {
                "handlers": ["console"],
                "level": "DEBUG",
                "propagate": False,
            },
            "funcionarios": {
                "handlers": ["console"],
                "level": "DEBUG",
                "propagate": False,
            },
        },
    }
