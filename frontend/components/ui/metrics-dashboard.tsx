"use client"

import { useState } from "react"

const MetricsDashboard = () => {
  const [timeRange, setTimeRange] = useState("12meses")
  const [selectedRegion, setSelectedRegion] = useState("nacional")

  // Datos de métricas e impacto
  const metricsData = {
    tiempoRange: timeRange,
    region: selectedRegion,

    kpisPrincipales: {
      ahorroTotal: "S/ 15,240M",
      confianzaCiudadana: 68,
      eficienciaSistema: 94,
      proyectosAuditados: "15,682",
      reduccionTiempoDeteccion: "87%",
      validadoresActivos: "50,247",
    },

    tendencias: {
      ahorroMensual: [
        { mes: "Ene", ahorro: 450, proyectos: 1200 },
        { mes: "Feb", ahorro: 620, proyectos: 1450 },
        { mes: "Mar", ahorro: 780, proyectos: 1680 },
        { mes: "Abr", ahorro: 920, proyectos: 1920 },
        { mes: "May", ahorro: 1100, proyectos: 2150 },
        { mes: "Jun", ahorro: 1250, proyectos: 2380 },
        { mes: "Jul", ahorro: 1420, proyectos: 2610 },
        { mes: "Ago", ahorro: 1580, proyectos: 2840 },
        { mes: "Sep", ahorro: 1750, proyectos: 3070 },
        { mes: "Oct", ahorro: 1920, proyectos: 3300 },
        { mes: "Nov", ahorro: 2100, proyectos: 3530 },
        { mes: "Dic", ahorro: 2280, proyectos: 3760 },
      ],

      confianzaHistorica: [
        { periodo: "Pre-Fractal", confianza: 32 },
        { periodo: "Mes 3", confianza: 41 },
        { periodo: "Mes 6", confianza: 49 },
        { periodo: "Mes 9", confianza: 56 },
        { periodo: "Mes 12", confianza: 68 },
      ],

      eficienciaPorSector: [
        { sector: "Salud", eficiencia: 96, proyectos: 2345 },
        { sector: "Educación", eficiencia: 94, proyectos: 1890 },
        { sector: "Transporte", eficiencia: 92, proyectos: 3120 },
        { sector: "Energía", eficiencia: 89, proyectos: 987 },
        { sector: "Agricultura", eficiencia: 91, proyectos: 765 },
      ],
    },

    impactoEconomico: {
      ahorroPorRegion: [
        { region: "Lima", ahorro: "S/ 5,200M", proyectos: 5247 },
        { region: "Arequipa", ahorro: "S/ 1,800M", proyectos: 1289 },
        { region: "Cusco", ahorro: "S/ 1,450M", proyectos: 956 },
        { region: "La Libertad", ahorro: "S/ 1,200M", proyectos: 1123 },
        { region: "Piura", ahorro: "S/ 980M", proyectos: 872 },
      ],

      ahorroPorTipo: [
        { tipo: "Sobreprecios", monto: "S/ 8,450M", porcentaje: 55 },
        { tipo: "Eficiencia administrativa", monto: "S/ 4,120M", porcentaje: 27 },
        { tipo: "Prevención fraudes", monto: "S/ 2,670M", porcentaje: 18 },
      ],

      retornoInversion: {
        inversionTotal: "S/ 800M",
        ahorroAnual: "S/ 15,240M",
        roiAnual: "1,805%",
        periodoRecuperacion: "2.1 meses",
      },
    },

    metricasSociales: {
      participacionCiudadana: {
        totalValidadores: "50,247",
        crecimientoMensual: "12%",
        distribucion: [
          { grupo: "Ciudadanos", cantidad: "25,397", porcentaje: 51 },
          { grupo: "Técnicos", cantidad: "15,189", porcentaje: 30 },
          { grupo: "Funcionarios", cantidad: "9,661", porcentaje: 19 },
        ],
      },

      satisfaccionUsuarios: {
        general: 4.7,
        porGrupo: [
          { grupo: "Ciudadanos", satisfaccion: 4.8 },
          { grupo: "Funcionarios", satisfaccion: 4.5 },
          { grupo: "Proveedores", satisfaccion: 4.3 },
          { grupo: "Periodistas", satisfaccion: 4.9 },
        ],
      },

      casosExitosos: [
        { caso: "Hospital Lima Norte", ahorro: "S/ 85M", impacto: "15,000 pacientes beneficiados" },
        { caso: "Programa alimentación", ahorro: "S/ 120M", impacto: "50,000 niños mejor alimentados" },
        { caso: "Carretera interoceánica", ahorro: "S/ 320M", impacto: "2M personas con mejor transporte" },
      ],
    },

    comparativasInternacionales: {
      rankingTransparencia: {
        actual: 28,
        anterior: 85,
        mejora: "+57 posiciones",
      },
      indicadoresGlobales: [
        { indicador: "Índice Percepción Corrupción", antes: 35, ahora: 68, cambio: "+33" },
        { indicador: "E-Gov Development Index", antes: 0.62, ahora: 0.84, cambio: "+0.22" },
        { indicador: "Open Data Index", antes: 45, ahora: 82, cambio: "+37" },
      ],
    },
  }

  const KpiCard = ({
    title,
    value,
    change,
    icon,
    color,
  }: {
    title: string
    value: string
    change?: string
    icon: string
    color: string
  }) => (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex justify-between items-start">
        <div>
          <div className={`text-2xl font-bold ${color}`}>{value}</div>
          <div className="text-sm text-gray-600 mt-1">{title}</div>
          {change && <div className="text-xs text-green-600 font-semibold mt-2">{change}</div>}
        </div>
        <div className="text-3xl">{icon}</div>
      </div>
    </div>
  )

  const ProgressBar = ({
    percentage,
    color,
    label,
    value,
  }: {
    percentage: number
    color: string
    label: string
    value: string
  }) => (
    <div className="mb-4">
      <div className="flex justify-between text-sm text-gray-600 mb-1">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div className={`h-3 rounded-full ${color}`} style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  )

  const MetricTrend = ({ data, color, title }: { data: any[]; color: string; title: string }) => (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h3 className="font-semibold text-gray-800 mb-4">{title}</h3>
      <div className="flex items-end space-x-1 h-32">
        {data.map((item, index) => (
          <div key={index} className="flex-1 flex flex-col items-center">
            <div
              className={`w-full ${color} rounded-t-lg`}
              style={{ height: `${(item.ahorro || item.confianza) / 25}px` }}
            ></div>
            <div className="text-xs text-gray-500 mt-1">{item.mes || item.periodo}</div>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard de Métricas de Impacto</h1>
            <p className="text-gray-600">Seguimiento del impacto del Fractal Ledger en Perú</p>
          </div>

          <div className="flex space-x-4">
            <select
              className="p-2 border border-gray-300 rounded-lg"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <option value="3meses">Últimos 3 meses</option>
              <option value="6meses">Últimos 6 meses</option>
              <option value="12meses">Últimos 12 meses</option>
              <option value="todo">Todo el histórico</option>
            </select>

            <select
              className="p-2 border border-gray-300 rounded-lg"
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
            >
              <option value="nacional">Nacional</option>
              <option value="lima">Lima</option>
              <option value="arequipa">Arequipa</option>
              <option value="cusco">Cusco</option>
              <option value="norte">Región Norte</option>
              <option value="sur">Región Sur</option>
            </select>
          </div>
        </div>
      </div>

      {/* KPIs Principales */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <KpiCard
          title="Ahorro Total Detectado"
          value={metricsData.kpisPrincipales.ahorroTotal}
          change="+28% vs período anterior"
          icon="💰"
          color="text-green-600"
        />
        <KpiCard
          title="Confianza Ciudadana"
          value={`${metricsData.kpisPrincipales.confianzaCiudadana}%`}
          change="+36% desde implementación"
          icon="🤝"
          color="text-blue-600"
        />
        <KpiCard
          title="Eficiencia del Sistema"
          value={`${metricsData.kpisPrincipales.eficienciaSistema}%`}
          change="+15% optimización"
          icon="⚡"
          color="text-purple-600"
        />
        <KpiCard
          title="Proyectos Auditados"
          value={metricsData.kpisPrincipales.proyectosAuditados}
          change="95% cobertura nacional"
          icon="📊"
          color="text-orange-600"
        />
        <KpiCard
          title="Reducción Tiempo Detección"
          value={metricsData.kpisPrincipales.reduccionTiempoDeteccion}
          change="De 18 a 2.3 meses"
          icon="⏱️"
          color="text-red-600"
        />
        <KpiCard
          title="Validadores Activos"
          value={metricsData.kpisPrincipales.validadoresActivos}
          change="+15% mensual"
          icon="👥"
          color="text-indigo-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Tendencias de Ahorro */}
        <MetricTrend
          data={metricsData.tendencias.ahorroMensual}
          color="bg-green-500"
          title="Evolución Mensual del Ahorro (Millones S/)"
        />

        {/* Evolución de Confianza */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Evolución de la Confianza Ciudadana</h3>
          <div className="space-y-4">
            {metricsData.tendencias.confianzaHistorica.map((item, index) => (
              <div key={index}>
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>{item.periodo}</span>
                  <span>{item.confianza}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="h-3 rounded-full bg-blue-500" style={{ width: `${item.confianza}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Impacto Económico */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Impacto Económico por Región</h3>
          <div className="space-y-3">
            {metricsData.impactoEconomico.ahorroPorRegion.map((region, index) => (
              <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <div>
                  <div className="font-semibold text-sm">{region.region}</div>
                  <div className="text-xs text-gray-600">{region.proyectos} proyectos</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-green-600 text-sm">{region.ahorro}</div>
                  <div className="text-xs text-gray-500">ahorro total</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Distribución del Ahorro */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Distribución del Ahorro por Tipo</h3>
          <div className="space-y-4">
            {metricsData.impactoEconomico.ahorroPorTipo.map((tipo, index) => (
              <ProgressBar
                key={index}
                percentage={tipo.porcentaje}
                color="bg-green-500"
                label={tipo.tipo}
                value={tipo.monto}
              />
            ))}
          </div>

          <div className="mt-6 p-4 bg-green-50 rounded-xl">
            <div className="text-center">
              <div className="text-lg font-bold text-green-700">
                {metricsData.impactoEconomico.retornoInversion.roiAnual}
              </div>
              <div className="text-sm text-green-600">ROI Anual</div>
              <div className="text-xs text-green-500 mt-1">
                Inversión: {metricsData.impactoEconomico.retornoInversion.inversionTotal}
              </div>
            </div>
          </div>
        </div>

        {/* Eficiencia por Sector */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Eficiencia por Sector</h3>
          <div className="space-y-4">
            {metricsData.tendencias.eficienciaPorSector.map((sector, index) => (
              <div key={index}>
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>{sector.sector}</span>
                  <span>{sector.eficiencia}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="h-2 rounded-full bg-purple-500" style={{ width: `${sector.eficiencia}%` }}></div>
                </div>
                <div className="text-xs text-gray-500 text-right mt-1">{sector.proyectos} proyectos</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Participación Ciudadana */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Participación Ciudadana</h3>
          <div className="text-center mb-4">
            <div className="text-3xl font-bold text-blue-600">
              {metricsData.metricasSociales.participacionCiudadana.totalValidadores}
            </div>
            <div className="text-sm text-gray-600">Validadores activos</div>
            <div className="text-xs text-green-600 font-semibold mt-1">
              Crecimiento mensual: {metricsData.metricasSociales.participacionCiudadana.crecimientoMensual}
            </div>
          </div>

          <div className="space-y-3">
            {metricsData.metricasSociales.participacionCiudadana.distribucion.map((grupo, index) => (
              <ProgressBar
                key={index}
                percentage={grupo.porcentaje}
                color="bg-blue-500"
                label={grupo.grupo}
                value={`${grupo.cantidad} (${grupo.porcentaje}%)`}
              />
            ))}
          </div>
        </div>

        {/* Satisfacción de Usuarios */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Satisfacción de Usuarios</h3>
          <div className="text-center mb-6">
            <div className="text-4xl font-bold text-orange-600">
              {metricsData.metricasSociales.satisfaccionUsuarios.general}/5
            </div>
            <div className="text-sm text-gray-600">Puntuación promedio</div>
          </div>

          <div className="space-y-3">
            {metricsData.metricasSociales.satisfaccionUsuarios.porGrupo.map((grupo, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-sm text-gray-700">{grupo.grupo}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-orange-500"
                      style={{ width: `${grupo.satisfaccion * 20}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold">{grupo.satisfaccion}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Casos de Éxito */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mt-6">
        <h3 className="font-semibold text-gray-800 mb-4">Casos de Éxito Destacados</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {metricsData.metricasSociales.casosExitosos.map((caso, index) => (
            <div key={index} className="border border-gray-200 rounded-xl p-4 text-center">
              <div className="text-2xl mb-2">✅</div>
              <h4 className="font-semibold text-gray-800 mb-2">{caso.caso}</h4>
              <div className="text-lg font-bold text-green-600 mb-1">{caso.ahorro}</div>
              <div className="text-sm text-gray-600">{caso.impacto}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Comparativas Internacionales */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mt-6">
        <h3 className="font-semibold text-gray-800 mb-4">Posicionamiento Internacional</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="text-center">
            <div className="text-4xl font-bold text-purple-600 mb-2">
              #{metricsData.comparativasInternacionales.rankingTransparencia.actual}
            </div>
            <div className="text-lg text-gray-700">Ranking Mundial de Transparencia</div>
            <div className="text-green-600 font-semibold">
              {metricsData.comparativasInternacionales.rankingTransparencia.mejora}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Anterior: #{metricsData.comparativasInternacionales.rankingTransparencia.anterior}
            </div>
          </div>

          <div className="space-y-3">
            {metricsData.comparativasInternacionales.indicadoresGlobales.map((indicador, index) => (
              <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <div className="text-sm text-gray-700">{indicador.indicador}</div>
                <div className="text-right">
                  <div className="font-semibold text-green-600">{indicador.ahora}</div>
                  <div className="text-xs text-gray-500">
                    Antes: {indicador.antes} • +{indicador.cambio}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MetricsDashboard
