from django.test import TestCase
from django.contrib.auth import get_user_model
from funcionarios.models import Proyecto

User = get_user_model()

class ProyectoModelTest(TestCase):
    def test_crear_proyecto(self):
        user = User.objects.create_user('testuser', 'test@example.com', 'password')
        proyecto = Proyecto.objects.create(
            nombre="Proyecto Test",
            codigo_siaf="TEST001",
            presupuesto_total=100000,
            funcionario_responsable=user,
            creado_por=user,
            region="Lima",
            distrito="Miraflores", 
            unidad_ejecutora="Test Unit",
            descripcion="Descripción test",
            fecha_inicio="2024-01-01",
            fecha_fin_estimada="2024-12-31",
            duracion_meses=12
        )
        self.assertEqual(proyecto.nombre, "Proyecto Test")