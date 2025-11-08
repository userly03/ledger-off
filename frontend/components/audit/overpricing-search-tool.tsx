"use client"

import { useState } from "react"

interface Filter {
  id: string
  label: string
  icon: string
}

interface Pattern {
  id: string
  type: string
  severity: "critical" | "high" | "medium" | "low"
  title: string
  description: string
  providers?: string[]
  materials?: string[]
  contractType?: string
  projects: number
  totalAmount: string
  avgOverprice: number
  regions: string[]
  timeframe: string
  evidence: Array<{
    project?: string
    material?: string
    marketPrice?: string
    govPrice?: string
    overprice?: string
    normalTime?: string
    emergencyTime?: string
    priceIncrease?: string
    amount?: string
  }>
}

interface Alert {
  id: string
  type: string
  title: string
  description: string
  confidence: number
  date: string
}

interface Provider {
  name: string
  overpriceCases: number
  totalAmount: string
}

export default function OverpricingSearchTool() {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeFilters, setActiveFilters] = useState<string[]>([])
  const [searchResults, setSearchResults] = useState<typeof overpricingData | null>(null)
  const [selectedResult, setSelectedResult] = useState<Pattern | null>(null)

  // Filtros disponibles
  const availableFilters: Filter[] = [
    { id: "same_provider_3", label: "Mismo proveedor +3 proyectos", icon: "🏢" },
    { id: "price_25_over", label: "Precio >25% mercado", icon: "💰" },
    { id: "same_director", label: "Mismo director en múltiples", icon: "👤" },
    { id: "emergency_contracts", label: "Contratos de emergencia", icon: "🚨" },
    { id: "no_bidding", label: "Adjudicación directa", icon: "📋" },
    { id: "recent_changes", label: "Modificaciones recientes", icon: "🔄" },
  ]

  // Datos de ejemplo de sobreprecios detectados
  const overpricingData = {
    totalCases: 1247,
    totalAmount: "S/ 8,450M",
    avgOverprice: 37.4,

    patterns: [
      {
        id: "pattern-001",
        type: "same_provider_multiple",
        severity: "high" as const,
        title: "Constructora XYZ en 8 proyectos",
        description: "Mismo proveedor con sobreprecios sistemáticos en múltiples regiones",
        providers: ["Constructora XYZ S.A.C."],
        projects: 8,
        totalAmount: "S/ 1,200M",
        avgOverprice: 42.3,
        regions: ["Lima", "Arequipa", "Cusco"],
        timeframe: "Ene 2023 - Mar 2024",
        evidence: [
          { project: "Hospital Lima Norte", overprice: "45%", amount: "S/ 85M" },
          { project: "Carretera Arequipa", overprice: "38%", amount: "S/ 320M" },
          { project: "Aeropuerto Cusco", overprice: "52%", amount: "S/ 650M" },
        ],
      },
      {
        id: "pattern-002",
        type: "material_overpricing",
        severity: "critical" as const,
        title: "Sobreprecio en materiales construcción",
        description: "Precios consistentemente 50-80% sobre mercado en cemento y acero",
        materials: ["Cemento Type I", "Acero construcción", "Tubería PVC"],
        projects: 23,
        totalAmount: "S/ 450M",
        avgOverprice: 63.7,
        regions: ["Lima Metropolitana"],
        timeframe: "2023-2024",
        evidence: [
          {
            material: "Cemento 42kg",
            marketPrice: "S/ 43.50",
            govPrice: "S/ 78.00",
            overprice: "79%",
          },
          {
            material: "Acero tonelada",
            marketPrice: "S/ 3,900",
            govPrice: "S/ 6,800",
            overprice: "74%",
          },
        ],
      },
      {
        id: "pattern-003",
        type: "emergency_abuse",
        severity: "medium" as const,
        title: "Uso abusivo de contratos emergencia",
        description: "32 contratos declarados de emergencia sin justificación válida",
        contractType: "Emergencia",
        projects: 32,
        totalAmount: "S/ 890M",
        avgOverprice: 28.9,
        regions: ["Piura", "Lambayeque", "La Libertad"],
        timeframe: "Post fenómeno Niño 2023",
        evidence: [
          {
            project: "Reconstrucción escuela",
            normalTime: "90 días",
            emergencyTime: "15 días",
            priceIncrease: "35%",
          },
          {
            project: "Reparación carretera",
            normalTime: "120 días",
            emergencyTime: "30 días",
            priceIncrease: "42%",
          },
        ],
      },
    ],

    recentAlerts: [
      {
        id: "alert-001",
        type: "new_pattern",
        title: "Nuevo patrón detectado",
        description: "5 proveedores relacionados con mismo director",
        confidence: 94,
        date: "Hoy, 08:30",
      },
      {
        id: "alert-002",
        type: "price_spike",
        title: "Pico de precios detectado",
        description: "Cemento +85% en compras municipales",
        confidence: 87,
        date: "Ayer, 15:45",
      },
    ],

    topProviders: [
      { name: "Constructora XYZ S.A.C.", overpriceCases: 12, totalAmount: "S/ 1,200M" },
      { name: "Materiales Perú S.A.", overpriceCases: 8, totalAmount: "S/ 680M" },
      { name: "Ingeniería Rápida S.A.C.", overpriceCases: 6, totalAmount: "S/ 450M" },
    ],
  }

  const SeverityBadge = ({ severity }: { severity: "critical" | "high" | "medium" | "low" }) => {
    const styles = {
      critical: "bg-red-100 text-red-800 border-red-300",
      high: "bg-orange-100 text-orange-800 border-orange-300",
      medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
      low: "bg-blue-100 text-blue-800 border-blue-300",
    }

    const labels = {
      critical: "Crítico",
      high: "Alto",
      medium: "Medio",
      low: "Bajo",
    }

    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${styles[severity]}`}>
        {labels[severity]}
      </span>
    )
  }

  const ConfidenceIndicator = ({ confidence }: { confidence: number }) => (
    <div className="flex items-center space-x-2">
      <div className="w-16 bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${
            confidence > 90 ? "bg-green-500" : confidence > 75 ? "bg-yellow-500" : "bg-red-500"
          }`}
          style={{ width: `${confidence}%` }}
        ></div>
      </div>
      <span className="text-sm text-gray-600">{confidence}%</span>
    </div>
  )

  const toggleFilter = (filterId: string) => {
    setActiveFilters((prev) => (prev.includes(filterId) ? prev.filter((f) => f !== filterId) : [...prev, filterId]))
  }

  const executeSearch = () => {
    // Simular búsqueda con filtros
    setSearchResults(overpricingData)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Buscador de Sobreprecios</h1>
            <p className="text-gray-600">Herramienta avanzada para investigación de patrones de corrupción</p>
          </div>

          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-red-600">{overpricingData.totalCases.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Casos detectados</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">{overpricingData.totalAmount}</div>
              <div className="text-sm text-gray-600">Monto total</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">{overpricingData.avgOverprice}%</div>
              <div className="text-sm text-gray-600">Sobreprecio promedio</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Panel principal de búsqueda */}
        <div className="lg:col-span-3 space-y-6">
          {/* Barra de búsqueda y filtros */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Búsqueda Avanzada</label>
              <div className="flex space-x-3">
                <input
                  type="text"
                  placeholder="Ej: cemento, Constructora XYZ, hospital..."
                  className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                  onClick={executeSearch}
                >
                  🔍 Buscar
                </button>
              </div>
            </div>

            {/* Filtros rápidos */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Filtros de Patrones</label>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                {availableFilters.map((filter) => (
                  <button
                    key={filter.id}
                    className={`p-3 border rounded-lg text-left transition-all ${
                      activeFilters.includes(filter.id)
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-200 bg-white hover:bg-gray-50"
                    }`}
                    onClick={() => toggleFilter(filter.id)}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{filter.icon}</span>
                      <span className="text-sm font-semibold">{filter.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Filtros activos */}
            {activeFilters.length > 0 && (
              <div className="mt-4">
                <div className="text-sm text-gray-600 mb-2">Filtros activos:</div>
                <div className="flex flex-wrap gap-2">
                  {activeFilters.map((filterId) => {
                    const filter = availableFilters.find((f) => f.id === filterId)
                    return (
                      <span
                        key={filterId}
                        className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold flex items-center space-x-1"
                      >
                        <span>{filter?.icon}</span>
                        <span>{filter?.label}</span>
                        <button onClick={() => toggleFilter(filterId)} className="text-blue-600 hover:text-blue-800">
                          ×
                        </button>
                      </span>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Resultados de búsqueda */}
          {searchResults && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">Patrones Detectados</h3>
                <div className="text-sm text-gray-600">{searchResults.patterns.length} patrones encontrados</div>
              </div>

              <div className="space-y-6">
                {searchResults.patterns.map((pattern) => (
                  <div
                    key={pattern.id}
                    className="border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
                    onClick={() => setSelectedResult(pattern)}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg text-gray-800">{pattern.title}</h4>
                        <p className="text-gray-600 mt-1">{pattern.description}</p>
                      </div>
                      <SeverityBadge severity={pattern.severity} />
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
                      <div>
                        <div className="text-sm text-gray-600">Proyectos</div>
                        <div className="font-semibold">{pattern.projects}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Monto total</div>
                        <div className="font-semibold text-red-600">{pattern.totalAmount}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Sobreprecio avg</div>
                        <div className="font-semibold text-orange-600">{pattern.avgOverprice}%</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Regiones</div>
                        <div className="font-semibold">{pattern.regions.join(", ")}</div>
                      </div>
                    </div>

                    {/* Evidencia rápida */}
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="text-sm font-semibold text-gray-700 mb-2">Evidencia destacada:</div>
                      <div className="space-y-1">
                        {pattern.evidence.slice(0, 2).map((item, index) => (
                          <div key={index} className="flex justify-between text-sm">
                            <span>{item.project || item.material}</span>
                            <span className="font-semibold text-red-600">{item.overprice || item.priceIncrease}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Panel lateral */}
        <div className="space-y-6">
          {/* Alertas en tiempo real */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Alertas Recientes</h3>
            <div className="space-y-3">
              {overpricingData.recentAlerts.map((alert) => (
                <div key={alert.id} className="border-l-4 border-red-500 bg-red-50 p-3 rounded-r-lg">
                  <div className="font-semibold text-red-800 text-sm">{alert.title}</div>
                  <div className="text-xs text-red-600 mb-2">{alert.description}</div>
                  <div className="flex justify-between items-center">
                    <ConfidenceIndicator confidence={alert.confidence} />
                    <span className="text-xs text-gray-500">{alert.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top proveedores con sobreprecios */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Proveedores con Más Casos</h3>
            <div className="space-y-3">
              {overpricingData.topProviders.map((provider, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <div>
                    <div className="font-semibold text-sm">{provider.name}</div>
                    <div className="text-xs text-gray-600">{provider.overpriceCases} casos</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-red-600 text-sm">{provider.totalAmount}</div>
                    <div className="text-xs text-gray-500">monto total</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Herramientas de exportación */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Exportar Investigación</h3>
            <div className="space-y-3">
              <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
                📊 Generar Reporte PDF
              </button>
              <button className="w-full bg-green-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors">
                📈 Exportar a Excel
              </button>
              <button className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-purple-700 transition-colors">
                🔗 Compartir Enlace
              </button>
              <button className="w-full bg-red-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors">
                🚨 Reportar a Fiscalía
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de detalle del patrón */}
      {selectedResult && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-gray-800">{selectedResult.title}</h3>
                <button onClick={() => setSelectedResult(null)} className="text-gray-500 hover:text-gray-700">
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <div className="bg-blue-50 p-4 rounded-xl">
                  <div className="text-sm text-blue-600 mb-1">Severidad</div>
                  <SeverityBadge severity={selectedResult.severity} />
                </div>
                <div className="bg-green-50 p-4 rounded-xl">
                  <div className="text-sm text-green-600 mb-1">Proyectos afectados</div>
                  <div className="text-2xl font-bold text-green-700">{selectedResult.projects}</div>
                </div>
                <div className="bg-red-50 p-4 rounded-xl">
                  <div className="text-sm text-red-600 mb-1">Monto total</div>
                  <div className="text-2xl font-bold text-red-700">{selectedResult.totalAmount}</div>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-3">Evidencia Detallada</h4>
                <div className="space-y-3">
                  {selectedResult.evidence.map((item, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-3">
                      {item.project && (
                        <div className="flex justify-between items-center">
                          <span className="font-semibold">{item.project}</span>
                          <span className="text-red-600 font-semibold">{item.overprice}</span>
                        </div>
                      )}
                      {item.material && (
                        <div className="space-y-2">
                          <div className="font-semibold">{item.material}</div>
                          <div className="flex justify-between text-sm">
                            <span>Precio mercado: {item.marketPrice}</span>
                            <span>Precio gobierno: {item.govPrice}</span>
                          </div>
                          <div className="text-center font-semibold text-red-600">Sobreprecio: {item.overprice}</div>
                        </div>
                      )}
                      {item.normalTime && (
                        <div className="flex justify-between text-sm">
                          <span>Tiempo normal: {item.normalTime}</span>
                          <span>Tiempo emergencia: {item.emergencyTime}</span>
                          <span className="text-red-600">+{item.priceIncrease}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex space-x-3">
                <button className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                  Descargar Evidencia Completa
                </button>
                <button className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors">
                  Reportar a Autoridades
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
