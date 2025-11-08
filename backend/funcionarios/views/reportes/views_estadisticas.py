# funcionarios/views/reportes/views_estadisticas.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count, Sum, Avg, Q

from ..permisos import EsFuncionarioPublico
from ...models import Proyecto
from ...serializers import ProyectoStatsSerializer


class DashboardEstadisticasView(APIView):
    """
    Vista para obtener estadísticas del dashboard del funcionario
    """
    permission_classes = [IsAuthenticated, EsFuncionarioPublico]
    
    def get(self, request):
        user = request.user
        
        # Obtener proyectos del usuario
        proyectos = Proyecto.objects.filter(
            Q(creado_por=user) | Q(funcionario_responsable=user)
        )
        
        # Calcular estadísticas
        stats = {
            'total_proyectos': proyectos.count(),
            'proyectos_activos': proyectos.filter(estado='en_ejecucion').count(),
            'proyectos_revision': proyectos.filter(estado='en_revision').count(),
            'proyectos_bloqueados': proyectos.filter(estado='bloqueado').count(),
            'presupuesto_total': proyectos.aggregate(
                total=Sum('presupuesto_total')
            )['total'] or 0,
            'avance_promedio': proyectos.aggregate(
                promedio=Avg('avance_fisico')
            )['promedio'] or 0,
            'proyectos_con_alerta': proyectos.filter(
                Q(estado='en_revision') | Q(estado='bloqueado')
            ).count(),
            'documentos_totales': sum(proyecto.documentos.count() for proyecto in proyectos),
            'compras_totales': sum(proyecto.compras.count() for proyecto in proyectos),
        }
        
        serializer = ProyectoStatsSerializer(stats)
        return Response(serializer.data)