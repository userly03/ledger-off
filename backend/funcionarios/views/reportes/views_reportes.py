# funcionarios/views/reportes/views_reportes.py
import json
from datetime import datetime
from django.http import HttpResponse
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from openpyxl import Workbook
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from ..permisos import EsFuncionarioPublico
from ...models import Proyecto, CompraProyecto
from ...serializers import ProyectoDetailSerializer


class GenerarReportePDFView(APIView):
    """
    Vista para generar reporte PDF de un proyecto
    """
    permission_classes = [IsAuthenticated, EsFuncionarioPublico]
    
    def get(self, request, proyecto_id):
        try:
            proyecto = Proyecto.objects.get(
                id=proyecto_id,
                creado_por=request.user
            )
        except Proyecto.DoesNotExist:
            return Response(
                {'error': 'Proyecto no encontrado'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Crear respuesta PDF
        response = HttpResponse(content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="proyecto_{proyecto.codigo_siaf}.pdf"'
        
        # Crear PDF
        p = canvas.Canvas(response, pagesize=letter)
        p.setTitle(f"Reporte Proyecto {proyecto.codigo_siaf}")
        
        # Contenido del PDF
        p.drawString(100, 750, f"REPORTE DE PROYECTO - {proyecto.codigo_siaf}")
        p.drawString(100, 730, f"Nombre: {proyecto.nombre}")
        p.drawString(100, 710, f"Ubicación: {proyecto.region}, {proyecto.distrito}")
        p.drawString(100, 690, f"Presupuesto: S/ {proyecto.presupuesto_total:,.2f}")
        p.drawString(100, 670, f"Avance Físico: {proyecto.avance_fisico}%")
        p.drawString(100, 650, f"Estado: {proyecto.get_estado_display()}")
        p.drawString(100, 630, f"Hash Fractal: {proyecto.hash_fractal[:20]}...")
        p.drawString(100, 610, f"Generado el: {datetime.now().strftime('%d/%m/%Y %H:%M')}")
        
        p.showPage()
        p.save()
        
        return response


class ExportarProyectoJSONView(APIView):
    """
    Vista para exportar proyecto completo en JSON
    """
    permission_classes = [IsAuthenticated, EsFuncionarioPublico]
    
    def get(self, request, proyecto_id):
        try:
            proyecto = Proyecto.objects.get(
                id=proyecto_id,
                creado_por=request.user
            )
        except Proyecto.DoesNotExist:
            return Response(
                {'error': 'Proyecto no encontrado'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Serializar datos del proyecto
        serializer = ProyectoDetailSerializer(proyecto)
        
        # Datos adicionales para exportación
        export_data = {
            **serializer.data,
            'version': '1.0',
            'sistema': 'Fractal Ledger',
            'fecha_exportacion': datetime.now().isoformat(),
            'exportado_por': request.user.get_full_name() or request.user.username,
        }
        
        response = HttpResponse(
            json.dumps(export_data, indent=2, ensure_ascii=False),
            content_type='application/json'
        )
        response['Content-Disposition'] = f'attachment; filename="proyecto_{proyecto.codigo_siaf}_{datetime.now().strftime("%Y%m%d")}.json"'
        
        return response


class ExportarComprasExcelView(APIView):
    """
    Vista para exportar compras a Excel
    """
    permission_classes = [IsAuthenticated, EsFuncionarioPublico]
    
    def get(self, request):
        user = request.user
        compras = CompraProyecto.objects.filter(
            proyecto__creado_por=user
        ).select_related('proyecto')
        
        # Crear libro de Excel
        wb = Workbook()
        ws = wb.active
        ws.title = "Compras Proyectos"
        
        # Encabezados
        headers = [
            'Proyecto', 'Código SIAF', 'Categoría', 'Descripción',
            'Cantidad', 'Unidad', 'Precio Unitario', 'Precio Total',
            'Proveedor', 'RUC', 'Fecha Compra', 'Estado', 'Alerta'
        ]
        
        for col, header in enumerate(headers, 1):
            ws.cell(row=1, column=col, value=header)
        
        # Datos
        for row, compra in enumerate(compras, 2):
            ws.cell(row=row, column=1, value=compra.proyecto.nombre)
            ws.cell(row=row, column=2, value=compra.proyecto.codigo_siaf)
            ws.cell(row=row, column=3, value=compra.get_categoria_display())
            ws.cell(row=row, column=4, value=compra.descripcion)
            ws.cell(row=row, column=5, value=float(compra.cantidad))
            ws.cell(row=row, column=6, value=compra.unidad)
            ws.cell(row=row, column=7, value=float(compra.precio_unitario))
            ws.cell(row=row, column=8, value=float(compra.precio_total))
            ws.cell(row=row, column=9, value=compra.proveedor)
            ws.cell(row=row, column=10, value=compra.proveedor_ruc)
            ws.cell(row=row, column=11, value=compra.fecha_compra.isoformat())
            ws.cell(row=row, column=12, value=compra.get_estado_display())
            ws.cell(row=row, column=13, value=compra.get_alerta_display())
        
        # Preparar respuesta
        response = HttpResponse(
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = f'attachment; filename="compras_proyectos_{datetime.now().strftime("%Y%m%d")}.xlsx"'
        
        wb.save(response)
        return response