# funcionarios/views/servicios/views_validaciones.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from ..permisos import EsFuncionarioPublico
from ...serializers import (
    SIAFValidationSerializer, 
    SUNATValidationSerializer, 
    SEACEConsultaSerializer
)


class ValidacionSIAFView(APIView):
    """
    Vista para validación independiente con SIAF
    """
    permission_classes = [IsAuthenticated, EsFuncionarioPublico]
    
    def post(self, request):
        serializer = SIAFValidationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        return Response(serializer.validated_data)


class ValidacionRUCView(APIView):
    """
    Vista para validación independiente de RUC con SUNAT
    """
    permission_classes = [IsAuthenticated, EsFuncionarioPublico]
    
    def post(self, request):
        serializer = SUNATValidationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        return Response(serializer.validated_data)


class ConsultaSEACEView(APIView):
    """
    Vista para consulta independiente en SEACE
    """
    permission_classes = [IsAuthenticated, EsFuncionarioPublico]
    
    def post(self, request):
        serializer = SEACEConsultaSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        return Response(serializer.validated_data)