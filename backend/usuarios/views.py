from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils import timezone
from django.contrib.auth import authenticate
from django.db import transaction
import logging

from .models import CustomUser, AuditLog, UserDocument, CitizenCommittee, CommitteeMembership
from .serializers import (
    UserRegistrationSerializer, ValidatorRegistrationSerializer, CitizenRegistrationSerializer,
    LoginSerializer, UserProfileSerializer, UserUpdateSerializer, PasswordChangeSerializer,
    PasswordResetRequestSerializer, PasswordResetConfirmSerializer, AuditLogSerializer,
    DocumentUploadSerializer, CommitteeJoinSerializer, CitizenCommitteeSerializer,
    CommitteeMembershipSerializer
)
from .permissions import IsFuncionario, IsValidador, IsAdministrador

logger = logging.getLogger(__name__)

class AuthView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request, *args, **kwargs):
        """
        Endpoint único para login que maneja todos los tipos de usuarios
        """
        serializer = LoginSerializer(data=request.data)
        
        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = serializer.validated_data['user']
            
            # Generar tokens JWT
            refresh = RefreshToken.for_user(user)
            
            # Log de auditoría para login exitoso
            AuditLog.objects.create(
                user=user,
                event='login_success',
                role=user.role,
                identifier=user.email,
                ip_address=self.get_client_ip(request),
                user_agent=request.META.get('HTTP_USER_AGENT', '')
            )
            
            # Preparar datos de respuesta según el rol
            user_data = UserProfileSerializer(user).data
            
            return Response({
                'success': True,
                'message': 'Login exitoso',
                'user': user_data,
                'tokens': {
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                }
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error en login: {str(e)}")
            return Response({
                'success': False,
                'error': 'Error interno del servidor'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request, *args, **kwargs):
        """
        Endpoint único para registro que maneja diferentes tipos de usuarios
        """
        role = request.data.get('role', 'citizen')
        
        # Seleccionar serializer según el rol
        if role == 'validator':
            serializer_class = ValidatorRegistrationSerializer
        elif role == 'citizen':
            serializer_class = CitizenRegistrationSerializer
        else:
            serializer_class = UserRegistrationSerializer
        
        serializer = serializer_class(data=request.data)
        
        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            with transaction.atomic():
                user = serializer.save()
                
                # Log de auditoría para registro
                AuditLog.objects.create(
                    user=user,
                    event='register',
                    role=user.role,
                    identifier=user.email,
                    ip_address=self.get_client_ip(request),
                    user_agent=request.META.get('HTTP_USER_AGENT', ''),
                    additional_data={'registration_type': role}
                )
                
                # Generar tokens JWT para auto-login después del registro
                refresh = RefreshToken.for_user(user)
                
                user_data = UserProfileSerializer(user).data
                
                return Response({
                    'success': True,
                    'message': 'Registro exitoso',
                    'user': user_data,
                    'tokens': {
                        'refresh': str(refresh),
                        'access': str(refresh.access_token),
                    }
                }, status=status.HTTP_201_CREATED)
                
        except Exception as e:
            logger.error(f"Error en registro: {str(e)}")
            return Response({
                'success': False,
                'error': 'Error interno del servidor durante el registro'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip

class ProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, *args, **kwargs):
        """
        Obtener perfil del usuario autenticado
        """
        try:
            serializer = UserProfileSerializer(request.user)
            return Response({
                'success': True,
                'user': serializer.data
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error obteniendo perfil: {str(e)}")
            return Response({
                'success': False,
                'error': 'Error al obtener el perfil'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def put(self, request, *args, **kwargs):
        """
        Actualizar perfil del usuario
        """
        try:
            serializer = UserUpdateSerializer(
                request.user, 
                data=request.data, 
                partial=True
            )
            
            if not serializer.is_valid():
                return Response({
                    'success': False,
                    'errors': serializer.errors
                }, status=status.HTTP_400_BAD_REQUEST)
            
            user = serializer.save()
            
            # Log de auditoría para actualización de perfil
            AuditLog.objects.create(
                user=request.user,
                event='profile_update',
                role=request.user.role,
                identifier=request.user.email,
                ip_address=self.get_client_ip(request),
                user_agent=request.META.get('HTTP_USER_AGENT', '')
            )
            
            user_data = UserProfileSerializer(user).data
            
            return Response({
                'success': True,
                'message': 'Perfil actualizado exitosamente',
                'user': user_data
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error actualizando perfil: {str(e)}")
            return Response({
                'success': False,
                'error': 'Error al actualizar el perfil'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip

class PasswordChangeView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, *args, **kwargs):
        """
        Cambiar contraseña del usuario autenticado
        """
        serializer = PasswordChangeSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = serializer.save()
            
            # Log de auditoría para cambio de contraseña
            AuditLog.objects.create(
                user=request.user,
                event='password_change',
                role=request.user.role,
                identifier=request.user.email,
                ip_address=self.get_client_ip(request),
                user_agent=request.META.get('HTTP_USER_AGENT', '')
            )
            
            return Response({
                'success': True,
                'message': 'Contraseña cambiada exitosamente'
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error cambiando contraseña: {str(e)}")
            return Response({
                'success': False,
                'error': 'Error al cambiar la contraseña'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip

class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, *args, **kwargs):
        """
        Logout del usuario - Invalida el token refresh
        """
        try:
            refresh_token = request.data.get('refresh')
            
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            
            # Log de auditoría para logout
            AuditLog.objects.create(
                user=request.user,
                event='logout',
                role=request.user.role,
                identifier=request.user.email,
                ip_address=self.get_client_ip(request),
                user_agent=request.META.get('HTTP_USER_AGENT', '')
            )
            
            return Response({
                'success': True,
                'message': 'Logout exitoso'
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error en logout: {str(e)}")
            return Response({
                'success': False,
                'error': 'Error durante el logout'
            }, status=status.HTTP_400_BAD_REQUEST)
    
    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip

class DocumentUploadView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, *args, **kwargs):
        """
        Subir documento para el usuario autenticado
        """
        serializer = DocumentUploadSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            document = serializer.save()
            
            return Response({
                'success': True,
                'message': 'Documento subido exitosamente',
                'document': {
                    'id': str(document.id),
                    'document_type': document.document_type,
                    'original_filename': document.original_filename,
                    'uploaded_at': document.uploaded_at
                }
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            logger.error(f"Error subiendo documento: {str(e)}")
            return Response({
                'success': False,
                'error': 'Error al subir el documento'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class CommitteeView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, *args, **kwargs):
        """
        Listar comités ciudadanos disponibles
        """
        try:
            region = request.query_params.get('region')
            province = request.query_params.get('province')
            district = request.query_params.get('district')
            
            committees = CitizenCommittee.objects.filter(is_active=True)
            
            # Filtrar por ubicación si se proporciona
            if region:
                committees = committees.filter(region=region)
            if province:
                committees = committees.filter(province=province)
            if district:
                committees = committees.filter(district=district)
            
            serializer = CitizenCommitteeSerializer(committees, many=True)
            
            return Response({
                'success': True,
                'committees': serializer.data
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error listando comités: {str(e)}")
            return Response({
                'success': False,
                'error': 'Error al listar los comités'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def post(self, request, *args, **kwargs):
        """
        Unirse a un comité ciudadano
        """
        # Solo ciudadanos pueden unirse a comités
        if request.user.role != 'citizen':
            return Response({
                'success': False,
                'error': 'Solo los ciudadanos pueden unirse a comités'
            }, status=status.HTTP_403_FORBIDDEN)
        
        serializer = CommitteeJoinSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            membership = serializer.save()
            
            return Response({
                'success': True,
                'message': 'Te has unido al comité exitosamente',
                'membership': CommitteeMembershipSerializer(membership).data
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            logger.error(f"Error uniéndose a comité: {str(e)}")
            return Response({
                'success': False,
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)

class UserVerificationView(APIView):
    permission_classes = [IsAdministrador]
    
    def get(self, request, *args, **kwargs):
        """
        Listar usuarios pendientes de verificación (para administradores)
        """
        try:
            # Usuarios validadores pendientes de verificación
            pending_users = CustomUser.objects.filter(
                role='validator',
                is_verified=False
            )
            
            serializer = UserProfileSerializer(pending_users, many=True)
            
            return Response({
                'success': True,
                'pending_verifications': serializer.data
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error listando verificaciones pendientes: {str(e)}")
            return Response({
                'success': False,
                'error': 'Error al listar verificaciones pendientes'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def post(self, request, *args, **kwargs):
        """
        Aprobar o rechazar verificación de usuario
        """
        user_id = request.data.get('user_id')
        action = request.data.get('action')  # 'approve' or 'reject'
        notes = request.data.get('notes', '')
        
        if not user_id or not action:
            return Response({
                'success': False,
                'error': 'Se requiere user_id y action'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = CustomUser.objects.get(id=user_id, role='validator')
            
            if action == 'approve':
                user.is_verified = True
                user.save()
                message = 'Usuario verificado exitosamente'
            elif action == 'reject':
                # Podríamos marcar para revisión adicional o eliminar
                message = 'Usuario rechazado'
            else:
                return Response({
                    'success': False,
                    'error': 'Acción no válida'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            return Response({
                'success': True,
                'message': message
            }, status=status.HTTP_200_OK)
            
        except CustomUser.DoesNotExist:
            return Response({
                'success': False,
                'error': 'Usuario no encontrado'
            }, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            logger.error(f"Error en verificación: {str(e)}")
            return Response({
                'success': False,
                'error': 'Error en el proceso de verificación'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class AuditLogView(APIView):
    permission_classes = [IsAdministrador]
    
    def get(self, request, *args, **kwargs):
        """
        Obtener logs de auditoría (solo administradores)
        """
        try:
            # Parámetros de paginación y filtrado
            page = int(request.query_params.get('page', 1))
            page_size = int(request.query_params.get('page_size', 50))
            event_type = request.query_params.get('event_type')
            role = request.query_params.get('role')
            
            start_index = (page - 1) * page_size
            end_index = start_index + page_size
            
            logs = AuditLog.objects.all().order_by('-timestamp')
            
            # Aplicar filtros
            if event_type:
                logs = logs.filter(event=event_type)
            if role:
                logs = logs.filter(role=role)
            
            total_count = logs.count()
            logs_page = logs[start_index:end_index]
            
            serializer = AuditLogSerializer(logs_page, many=True)
            
            return Response({
                'success': True,
                'logs': serializer.data,
                'pagination': {
                    'page': page,
                    'page_size': page_size,
                    'total_count': total_count,
                    'total_pages': (total_count + page_size - 1) // page_size
                }
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error obteniendo logs de auditoría: {str(e)}")
            return Response({
                'success': False,
                'error': 'Error al obtener los logs de auditoría'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Vistas basadas en funciones para compatibilidad
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def password_reset_request(request):
    """
    Solicitar restablecimiento de contraseña
    """
    serializer = PasswordResetRequestSerializer(data=request.data)
    
    if not serializer.is_valid():
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # En producción, aquí enviaríamos un email con el token
    # Por ahora, solo simulamos el proceso
    
    return Response({
        'success': True,
        'message': 'Si el email existe, se enviarán instrucciones para restablecer la contraseña'
    }, status=status.HTTP_200_OK)

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def password_reset_confirm(request):
    """
    Confirmar restablecimiento de contraseña con token
    """
    serializer = PasswordResetConfirmSerializer(data=request.data)
    
    if not serializer.is_valid():
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # En producción, aquí verificaríamos el token y actualizaríamos la contraseña
    # Por ahora, solo simulamos el proceso
    
    return Response({
        'success': True,
        'message': 'Contraseña restablecida exitosamente'
    }, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def check_auth(request):
    """
    Verificar si el usuario está autenticado y obtener datos básicos
    """
    try:
        user_data = UserProfileSerializer(request.user).data
        
        return Response({
            'success': True,
            'authenticated': True,
            'user': user_data
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        logger.error(f"Error verificando autenticación: {str(e)}")
        return Response({
            'success': False,
            'authenticated': False,
            'error': 'Error verificando autenticación'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)