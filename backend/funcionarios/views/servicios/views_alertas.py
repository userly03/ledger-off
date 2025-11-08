# funcionarios/views/servicios/views_alertas.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q

from ..permisos import EsFuncionarioPublico
from ...models import Proyecto, CompraProyecto


class AlertasView(APIView):
    """
    Vista para obtener alertas del funcionario
    """
    permission_classes = [IsAuthenticated, EsFuncionarioPublico]
    
    def get(self, request):
        user = request.user
        
        # Obtener proyectos con alertas
        proyectos_con_alerta = Proyecto.objects.filter(
            Q(creado_por=user) | Q(funcionario_responsable=user),
            estado__in=['en_revision', 'bloqueado']
        )
        
        # Obtener compras con alerta
        compras_con_alerta = CompraProyecto.objects.filter(
            proyecto__creado_por=user,
            alerta__in=['amarillo', 'rojo']
        )
        
        alertas = []
        
        # Alertas de proyectos
        for proyecto in proyectos_con_alerta:
            if proyecto.estado == 'bloqueado':
                alertas.append({
                    'tipo': 'rojo',
                    'titulo': f'Proyecto bloqueado - {proyecto.nombre}',
                    'descripcion': 'El proyecto está bloqueado y requiere atención inmediata',
                    'entidad': 'proyecto',
                    'entidad_id': proyecto.id,
                    'fecha': proyecto.updated_at.isoformat()
                })
            elif proyecto.estado == 'en_revision':
                alertas.append({
                    'tipo': 'amarillo',
                    'titulo': f'Proyecto en revisión - {proyecto.nombre}',
                    'descripcion': 'El proyecto está en proceso de revisión por validadores',
                    'entidad': 'proyecto',
                    'entidad_id': proyecto.id,
                    'fecha': proyecto.updated_at.isoformat()
                })
        
        # Alertas de compras
        for compra in compras_con_alerta:
            alertas.append({
                'tipo': compra.alerta,
                'titulo': f'Alerta en compra - {compra.descripcion}',
                'descripcion': compra.razon_alerta or 'Compra requiere revisión',
                'entidad': 'compra',
                'entidad_id': compra.id,
                'fecha': compra.updated_at.isoformat()
            })
        
        return Response(alertas)