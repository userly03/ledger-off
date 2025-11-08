# funcionarios/views/servicios/views_notificaciones.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated


class NotificacionesView(APIView):
    """
    Vista para obtener notificaciones del funcionario
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        # Simular notificaciones (en producción vendrían de la base de datos)
        notificaciones = [
            {
                'id': 1,
                'titulo': 'Proyecto validado',
                'mensaje': 'El proyecto "Hospital Lima Norte" ha sido validado por el MEF',
                'fecha': '2025-01-15T10:30:00Z',
                'leida': False,
                'tipo': 'success'
            },
            {
                'id': 2,
                'titulo': 'Documento observado',
                'mensaje': 'El expediente técnico requiere correcciones',
                'fecha': '2025-01-14T15:45:00Z',
                'leida': True,
                'tipo': 'warning'
            }
        ]
        
        return Response(notificaciones)