"use client"

import { useState } from "react"

interface Region {
  id: string
  nombre: string
  proyectos: number
  presupuesto: string
  alertas: number
  eficiencia: number
  coordenadas: { x: number; y: number }
  proyectosDestacados: Array<{
    id: string
    nombre: string
    alerta: "rojo" | "amarillo" | "verde"
    tipo: string
  }>
}

export default function NationalFractalMap() {
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null)
  const [activeFilter, setActiveFilter] = useState("todos")

  const mapData = {
    nivel: "nacional",
    totalProyectos: 15682,
    presupuestoTotal: "S/ 250,000M",
    alertasActivas: 243,

    regiones: [
      {
        id: "lima",
        nombre: "Lima Metropolitana",
        proyectos: 3247,
        presupuesto: "S/ 85,000M",
        alertas: 67,
        eficiencia: 82,
        coordenadas: { x: 45, y: 60 },
        proyectosDestacados: [
          { id: "proj-001", nombre: "Hospital Lima Norte", alerta: "rojo" as const, tipo: "salud" },
          { id: "proj-002", nombre: "Línea 2 del Metro", alerta: "amarillo" as const, tipo: "transporte" },
          { id: "proj-003", nombre: "Planta Tratamiento Agua", alerta: "verde" as const, tipo: "saneamiento" },
        ],
      },
      {
        id: "arequipa",
        nombre: "Arequipa",
        proyectos: 1289,
        presupuesto: "S/ 32,000M",
        alertas: 34,
        eficiencia: 88,
        coordenadas: { x: 35, y: 85 },
        proyectosDestacados: [
          { id: "proj-004", nombre: "Hospital Regional", alerta: "amarillo" as const, tipo: "salud" },
          { id: "proj-005", nombre: "Carretera Arequipa-Juliaca", alerta: "verde" as const, tipo: "transporte" },
        ],
      },
      {
        id: "cusco",
        nombre: "Cusco",
        proyectos: 956,
        presupuesto: "S/ 28,000M",
        alertas: 23,
        eficiencia: 91,
        coordenadas: { x: 50, y: 75 },
        proyectosDestacados: [
          { id: "proj-006", nombre: "Aeropuerto Internacional", alerta: "rojo" as const, tipo: "transporte" },
          { id: "proj-007", nombre: "Sistema Riego Andino", alerta: "verde" as const, tipo: "agricultura" },
        ],
      },
      {
        id: "piura",
        nombre: "Piura",
        proyectos: 872,
        presupuesto: "S/ 18,000M",
        alertas: 45,
        eficiencia: 76,
        coordenadas: { x: 20, y: 40 },
        proyectosDestacados: [
          { id: "proj-008", nombre: "Reconstrucción Post Niño", alerta: "rojo" as const, tipo: "reconstruccion" },
        ],
      },
      {
        id: "loreto",
        nombre: "Loreto",
        proyectos: 543,
        presupuesto: "S/ 12,000M",
        alertas: 28,
        eficiencia: 69,
        coordenadas: { x: 65, y: 35 },
        proyectosDestacados: [
          { id: "proj-009", nombre: "Hospital Iquitos", alerta: "amarillo" as const, tipo: "salud" },
        ],
      },
      {
        id: "puno",
        nombre: "Puno",
        proyectos: 678,
        presupuesto: "S/ 15,000M",
        alertas: 19,
        eficiencia: 85,
        coordenadas: { x: 55, y: 90 },
        proyectosDestacados: [
          { id: "proj-010", nombre: "Planta Energía Solar", alerta: "verde" as const, tipo: "energia" },
        ],
      },
      {
        id: "la libertad",
        nombre: "La Libertad",
        proyectos: 1123,
        presupuesto: "S/ 25,000M",
        alertas: 31,
        eficiencia: 79,
        coordenadas: { x: 25, y: 55 },
        proyectosDestacados: [
          { id: "proj-011", nombre: "Puerto de Salaverry", alerta: "amarillo" as const, tipo: "infraestructura" },
        ],
      },
    ],

    tiposProyecto: [
      { id: "salud", nombre: "Salud", cantidad: 2345, color: "bg-red-500" },
      { id: "transporte", nombre: "Transporte", cantidad: 1890, color: "bg-blue-500" },
      { id: "educacion", nombre: "Educación", cantidad: 1567, color: "bg-green-500" },
      { id: "saneamiento", nombre: "Saneamiento", cantidad: 1234, color: "bg-purple-500" },
      { id: "energia", nombre: "Energía", cantidad: 987, color: "bg-yellow-500" },
      { id: "agricultura", nombre: "Agricultura", cantidad: 765, color: "bg-orange-500" },
    ],
  }

  const getRegionSize = (proyectos: number) => {
    if (proyectos > 2000) return "w-16 h-16"
    if (proyectos > 1000) return "w-14 h-14"
    if (proyectos > 500) return "w-12 h-12"
    return "w-10 h-10"
  }

  const getRegionColor = (eficiencia: number, alertas: number) => {
    if (alertas > 50) return "bg-red-500"
    if (alertas > 20) return "bg-yellow-500"
    if (eficiencia > 85) return "bg-green-500"
    return "bg-blue-500"
  }

  const getAlertBadge = (alerta: "rojo" | "amarillo" | "verde") => {
    const styles = {
      rojo: "bg-red-100 text-red-800 border-red-300",
      amarillo: "bg-yellow-100 text-yellow-800 border-yellow-300",
      verde: "bg-green-100 text-green-800 border-green-300",
    }
    return `px-2 py-1 rounded-full text-xs font-semibold border ${styles[alerta]}`
  }

  const getProjectIcon = (tipo: string) => {
    const icons: Record<string, string> = {
      salud: "🏥",
      transporte: "🚗",
      educacion: "🏫",
      saneamiento: "💧",
      energia: "⚡",
      agricultura: "🌱",
      infraestructura: "🏗️",
      reconstruccion: "🔧",
    }
    return icons[tipo] || "📋"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4">
      {/* Header del Mapa Nacional */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Mapa Fractal Nacional</h1>
            <p className="text-gray-600">Visualización en tiempo real de proyectos públicos en Perú</p>
          </div>

          <div className="grid grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{mapData.totalProyectos.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Proyectos activos</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{mapData.presupuestoTotal}</div>
              <div className="text-sm text-gray-600">Presupuesto total</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600">{mapData.alertasActivas}</div>
              <div className="text-sm text-gray-600">Alertas activas</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">84%</div>
              <div className="text-sm text-gray-600">Eficiencia nacional</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Mapa Interactivo */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            {/* Controles del Mapa */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex space-x-3">
                <button
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    activeFilter === "todos" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                  onClick={() => setActiveFilter("todos")}
                >
                  Todos
                </button>
                <button
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    activeFilter === "alertas" ? "bg-red-600 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                  onClick={() => setActiveFilter("alertas")}
                >
                  Con Alertas
                </button>
                <button
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    activeFilter === "eficientes"
                      ? "bg-green-600 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                  onClick={() => setActiveFilter("eficientes")}
                >
                  Más Eficientes
                </button>
              </div>

              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Alto desempeño</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Alertas moderadas</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Crítico</span>
                </div>
              </div>
            </div>

            {/* Mapa SVG Interactivo */}
            <div className="relative bg-gradient-to-br from-blue-100 to-green-100 rounded-xl p-8 min-h-[600px] border-2 border-gray-300">
              {/* Representación simplificada del mapa del Perú */}
              <div className="relative w-full h-full">
                {/* Región Lima */}
                <div
                  className={`absolute ${getRegionSize(3247)} ${getRegionColor(82, 67)} rounded-full cursor-pointer transform hover:scale-110 transition-all flex items-center justify-center text-white font-bold shadow-lg`}
                  style={{ left: "45%", top: "60%" }}
                  onClick={() => setSelectedRegion(mapData.regiones[0])}
                >
                  <div className="text-center">
                    <div className="text-xs">LIM</div>
                  </div>
                </div>

                {/* Región Arequipa */}
                <div
                  className={`absolute ${getRegionSize(1289)} ${getRegionColor(88, 34)} rounded-full cursor-pointer transform hover:scale-110 transition-all flex items-center justify-center text-white font-bold shadow-lg`}
                  style={{ left: "35%", top: "85%" }}
                  onClick={() => setSelectedRegion(mapData.regiones[1])}
                >
                  <div className="text-center">
                    <div className="text-xs">ARE</div>
                  </div>
                </div>

                {/* Región Cusco */}
                <div
                  className={`absolute ${getRegionSize(956)} ${getRegionColor(91, 23)} rounded-full cursor-pointer transform hover:scale-110 transition-all flex items-center justify-center text-white font-bold shadow-lg`}
                  style={{ left: "50%", top: "75%" }}
                  onClick={() => setSelectedRegion(mapData.regiones[2])}
                >
                  <div className="text-center">
                    <div className="text-xs">CUS</div>
                  </div>
                </div>

                {/* Región Piura */}
                <div
                  className={`absolute ${getRegionSize(872)} ${getRegionColor(76, 45)} rounded-full cursor-pointer transform hover:scale-110 transition-all flex items-center justify-center text-white font-bold shadow-lg`}
                  style={{ left: "20%", top: "40%" }}
                  onClick={() => setSelectedRegion(mapData.regiones[3])}
                >
                  <div className="text-center">
                    <div className="text-xs">PIU</div>
                  </div>
                </div>

                {/* Región Loreto */}
                <div
                  className={`absolute ${getRegionSize(543)} ${getRegionColor(69, 28)} rounded-full cursor-pointer transform hover:scale-110 transition-all flex items-center justify-center text-white font-bold shadow-lg`}
                  style={{ left: "65%", top: "35%" }}
                  onClick={() => setSelectedRegion(mapData.regiones[4])}
                >
                  <div className="text-center">
                    <div className="text-xs">LOR</div>
                  </div>
                </div>

                {/* Región Puno */}
                <div
                  className={`absolute ${getRegionSize(678)} ${getRegionColor(85, 19)} rounded-full cursor-pointer transform hover:scale-110 transition-all flex items-center justify-center text-white font-bold shadow-lg`}
                  style={{ left: "55%", top: "90%" }}
                  onClick={() => setSelectedRegion(mapData.regiones[5])}
                >
                  <div className="text-center">
                    <div className="text-xs">PUN</div>
                  </div>
                </div>

                {/* Región La Libertad */}
                <div
                  className={`absolute ${getRegionSize(1123)} ${getRegionColor(79, 31)} rounded-full cursor-pointer transform hover:scale-110 transition-all flex items-center justify-center text-white font-bold shadow-lg`}
                  style={{ left: "25%", top: "55%" }}
                  onClick={() => setSelectedRegion(mapData.regiones[6])}
                >
                  <div className="text-center">
                    <div className="text-xs">LAL</div>
                  </div>
                </div>

                {/* Leyenda del mapa */}
                <div className="absolute bottom-4 left-4 bg-white p-4 rounded-lg shadow-lg">
                  <div className="text-sm font-semibold mb-2">Leyenda del Mapa</div>
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                      <span>Alto desempeño &gt;85%</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                      <span>Desempeño medio (70-85%)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
                      <span>Alertas moderadas</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                      <span>Zona crítica</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tipos de Proyecto */}
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-4">Distribución por Tipo de Proyecto</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {mapData.tiposProyecto.map((tipo) => (
                  <div
                    key={tipo.id}
                    className="bg-gray-50 rounded-lg p-4 text-center cursor-pointer hover:bg-gray-100 transition-colors"
                  >
                    <div
                      className={`w-8 h-8 ${tipo.color} rounded-full flex items-center justify-center text-white mx-auto mb-2`}
                    >
                      {getProjectIcon(tipo.id)}
                    </div>
                    <div className="font-semibold text-gray-800">{tipo.nombre}</div>
                    <div className="text-sm text-gray-600">{tipo.cantidad.toLocaleString()} proyectos</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Panel Lateral - Detalles de Región */}
        <div className="space-y-6">
          {/* Detalles de Región Seleccionada */}
          {selectedRegion ? (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">{selectedRegion.nombre}</h3>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <div className="text-xl font-bold text-blue-700">{selectedRegion.proyectos.toLocaleString()}</div>
                    <div className="text-sm text-blue-600">Proyectos</div>
                  </div>
                  <div className="bg-green-50 p-3 rounded-lg">
                    <div className="text-xl font-bold text-green-700">{selectedRegion.presupuesto}</div>
                    <div className="text-sm text-green-600">Presupuesto</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="bg-red-50 p-3 rounded-lg">
                    <div className="text-xl font-bold text-red-700">{selectedRegion.alertas}</div>
                    <div className="text-sm text-red-600">Alertas activas</div>
                  </div>
                  <div className="bg-purple-50 p-3 rounded-lg">
                    <div className="text-xl font-bold text-purple-700">{selectedRegion.eficiencia}%</div>
                    <div className="text-sm text-purple-600">Eficiencia</div>
                  </div>
                </div>

                {/* Proyectos Destacados */}
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">Proyectos Destacados</h4>
                  <div className="space-y-2">
                    {selectedRegion.proyectosDestacados.map((proyecto) => (
                      <div key={proyecto.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div className="flex items-center space-x-2">
                          <span>{getProjectIcon(proyecto.tipo)}</span>
                          <span className="text-sm">{proyecto.nombre}</span>
                        </div>
                        <span className={getAlertBadge(proyecto.alerta)}>{proyecto.alerta}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                  Ver Todos los Proyectos
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Selecciona una Región</h3>
              <p className="text-gray-600 text-sm">
                Haz clic en cualquier región del mapa para ver detalles específicos de proyectos, presupuesto y alertas
                activas.
              </p>
            </div>
          )}

          {/* Filtros Rápidos */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Filtros Avanzados</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">Rango Presupuestal</label>
                <select className="w-full p-2 border border-gray-300 rounded-lg">
                  <option>Todos los montos</option>
                  <option>Menos de S/ 10M</option>
                  <option>S/ 10M - S/ 100M</option>
                  <option>Más de S/ 100M</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-600 mb-1 block">Estado de Proyecto</label>
                <select className="w-full p-2 border border-gray-300 rounded-lg">
                  <option>Todos los estados</option>
                  <option>En planificación</option>
                  <option>En ejecución</option>
                  <option>Concluido</option>
                  <option>Suspendido</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-600 mb-1 block">Nivel de Alerta</label>
                <select className="w-full p-2 border border-gray-300 rounded-lg">
                  <option>Todas las alertas</option>
                  <option>Solo críticas (Rojo)</option>
                  <option>Alertas moderadas (Amarillo)</option>
                  <option>Sin alertas (Verde)</option>
                </select>
              </div>

              <button className="w-full bg-green-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-green-700 transition-colors">
                Aplicar Filtros
              </button>
            </div>
          </div>

          {/* Exportar Datos */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Exportar Datos</h3>
            <div className="grid grid-cols-1 gap-3">
              <button className="bg-blue-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
                Descargar Reporte Regional
              </button>
              <button className="bg-green-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors">
                Exportar a Excel
              </button>
              <button className="bg-purple-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-purple-700 transition-colors">
                Compartir Mapa
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
