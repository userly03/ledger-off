"use client"

import { useState, useEffect, useMemo } from "react"
import { useAuth } from "@/context/AuthContext"
import {
  BarChart3,
  AlertTriangle,
  Users,
  Building2,
  MapPin,
  Search,
  Download,
  RefreshCw,
  X,
  Eye,
  DollarSign,
  Clock,
  FileText,
} from "lucide-react"
import { loadFractalData, FRACTAL_SYNC_EVENT } from "@/lib/services/fractalSync"
import type { FractalData } from "@/lib/mocks/fractalData"
import FractalAuditTrail from "@/components/audit/FractalAuditTrail"
import CequesSidePanel from "@/components/shared/CequesSidePanel"

export default function NationalAuditorDashboard() {
  const { logout } = useAuth()
  const [fractalData, setFractalData] = useState<FractalData | null>(null)
  const [lastSync, setLastSync] = useState<string>("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSyncing, setIsSyncing] = useState(false)

  // Active tab state
  const [activeTab, setActiveTab] = useState<"auditoria" | "entidades" | "proveedores" | "regiones" | "usuarios">(
    "auditoria",
  )

  // Search and filters
  const [searchQuery, setSearchQuery] = useState("")
  const [filterRegion, setFilterRegion] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterAlert, setFilterAlert] = useState("all")

  // Side panels
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null)
  const [selectedSupplier, setSelectedSupplier] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<string | null>(null)
  const [showAuditTrail, setShowAuditTrail] = useState(false)
  const [showCeques, setShowCeques] = useState(false)
  const [showEvidence, setShowEvidence] = useState(false)

  // Expanded rows for hierarchical view
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set())

  // Load data on mount
  useEffect(() => {
    const data = loadFractalData()
    setFractalData(data)
    setLastSync(data.lastSync)
    setIsLoading(false)

    // Listen for sync events
    const handleSync = (event: CustomEvent) => {
      setFractalData(event.detail)
      setLastSync(event.detail.lastSync)
    }

    window.addEventListener(FRACTAL_SYNC_EVENT as any, handleSync as any)
    return () => window.removeEventListener(FRACTAL_SYNC_EVENT as any, handleSync as any)
  }, [])

  // Manual sync
  const handleManualSync = () => {
    setIsSyncing(true)
    setTimeout(() => {
      const data = loadFractalData()
      setFractalData(data)
      setLastSync(data.lastSync)
      setIsSyncing(false)
    }, 1000)
  }

  // Calculate national metrics
  const nationalMetrics = useMemo(() => {
    if (!fractalData) return null

    const totalProjects = fractalData.projects.length
    const totalBudget = fractalData.projects.reduce((sum, p) => {
      const budget = Number.parseFloat(p.presupuesto.replace(/[^\d.]/g, ""))
      return sum + budget
    }, 0)

    const activeRegions = new Set(fractalData.projects.map((p) => p.ubicacion.split(",")[1]?.trim() || "Lima")).size

    const validatedProjects = fractalData.projects.filter((p) => p.estado === "en_ejecucion").length
    const validationPercentage = Math.round((validatedProjects / totalProjects) * 100)

    // Calculate W-de-N consensus rate
    const totalValidations = fractalData.itemValidations.length
    const consensusValidations = fractalData.itemValidations.filter((v) => v.consensusReached).length
    const consensusRate = totalValidations > 0 ? Math.round((consensusValidations / totalValidations) * 100) : 0

    // Calculate compliance index (mock calculation)
    const complianceIndex = Math.round(
      validationPercentage * 0.4 +
        consensusRate * 0.3 +
        (100 - (fractalData.projects.filter((p) => p.estado === "bloqueado").length / totalProjects) * 100) * 0.3,
    )

    return {
      totalProjects,
      totalBudget,
      activeRegions,
      validationPercentage,
      consensusRate,
      complianceIndex,
    }
  }, [fractalData])

  // Calculate alert summary
  const alertSummary = useMemo(() => {
    if (!fractalData) return { overpricing: 0, delay: 0, documentation: 0 }

    const overpricing = fractalData.projects.filter((p) => p.estado === "bloqueado").length
    const delay = fractalData.projects.filter((p) => p.avance < 50).length
    const documentation = fractalData.items.filter((i) => i.validationStatus === "pending").length

    return { overpricing, delay, documentation }
  }, [fractalData])

  // Filter projects
  const filteredProjects = useMemo(() => {
    if (!fractalData) return []

    return fractalData.projects.filter((project) => {
      const matchesSearch =
        searchQuery === "" ||
        project.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.ubicacion.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesRegion = filterRegion === "all" || project.ubicacion.includes(filterRegion)

      const matchesStatus = filterStatus === "all" || project.estado === filterStatus

      const matchesAlert =
        filterAlert === "all" ||
        (filterAlert === "overpricing" && project.estado === "bloqueado") ||
        (filterAlert === "delay" && project.avance < 50)

      return matchesSearch && matchesRegion && matchesStatus && matchesAlert
    })
  }, [fractalData, searchQuery, filterRegion, filterStatus, filterAlert])

  // Aggregate entities
  const entities = useMemo(() => {
    if (!fractalData) return []

    const entityMap = new Map<
      string,
      { name: string; totalBudget: number; projectCount: number; compliance: number; alerts: number }
    >()

    fractalData.projects.forEach((project) => {
      const entityName = project.validadores[0] || "Desconocido"
      const budget = Number.parseFloat(project.presupuesto.replace(/[^\d.]/g, ""))
      const hasAlert = project.estado === "bloqueado" || project.avance < 50

      if (!entityMap.has(entityName)) {
        entityMap.set(entityName, {
          name: entityName,
          totalBudget: 0,
          projectCount: 0,
          compliance: 0,
          alerts: 0,
        })
      }

      const entity = entityMap.get(entityName)!
      entity.totalBudget += budget
      entity.projectCount += 1
      if (hasAlert) entity.alerts += 1
    })

    // Calculate compliance percentage
    entityMap.forEach((entity) => {
      entity.compliance = Math.round(((entity.projectCount - entity.alerts) / entity.projectCount) * 100)
    })

    return Array.from(entityMap.values()).sort((a, b) => b.totalBudget - a.totalBudget)
  }, [fractalData])

  // Aggregate suppliers
  const suppliers = useMemo(() => {
    if (!fractalData) return []

    const supplierMap = new Map<
      string,
      { name: string; projectCount: number; totalContracted: number; avgValidation: number; alerts: number }
    >()

    fractalData.items.forEach((item) => {
      const supplierName = item.supplier || "Desconocido"
      const contracted = item.unitPrice * item.quantity
      const hasAlert = item.alertLevel === "high" || item.alertLevel === "critical"

      if (!supplierMap.has(supplierName)) {
        supplierMap.set(supplierName, {
          name: supplierName,
          projectCount: 0,
          totalContracted: 0,
          avgValidation: 0,
          alerts: 0,
        })
      }

      const supplier = supplierMap.get(supplierName)!
      supplier.totalContracted += contracted
      supplier.projectCount += 1
      if (hasAlert) supplier.alerts += 1
    })

    // Calculate average validation percentage
    supplierMap.forEach((supplier) => {
      const validations = fractalData.itemValidations.filter((v) =>
        fractalData.items.find((i) => i.id === v.itemId && i.supplier === supplier.name),
      )
      const approved = validations.filter((v) => v.consensusReached).length
      supplier.avgValidation = validations.length > 0 ? Math.round((approved / validations.length) * 100) : 0
    })

    return Array.from(supplierMap.values()).sort((a, b) => b.totalContracted - a.totalContracted)
  }, [fractalData])

  // Regional data
  const regions = useMemo(() => {
    if (!fractalData) return []

    const regionMap = new Map<
      string,
      { name: string; compliance: number; totalFunds: number; projectCount: number; alerts: number }
    >()

    fractalData.projects.forEach((project) => {
      const regionName = project.ubicacion.split(",")[1]?.trim() || "Lima"
      const budget = Number.parseFloat(project.presupuesto.replace(/[^\d.]/g, ""))
      const hasAlert = project.estado === "bloqueado" || project.avance < 50

      if (!regionMap.has(regionName)) {
        regionMap.set(regionName, {
          name: regionName,
          compliance: 0,
          totalFunds: 0,
          projectCount: 0,
          alerts: 0,
        })
      }

      const region = regionMap.get(regionName)!
      region.totalFunds += budget
      region.projectCount += 1
      if (hasAlert) region.alerts += 1
    })

    // Calculate compliance percentage
    regionMap.forEach((region) => {
      region.compliance = Math.round(((region.projectCount - region.alerts) / region.projectCount) * 100)
    })

    return Array.from(regionMap.values()).sort((a, b) => b.totalFunds - a.totalFunds)
  }, [fractalData])

  // Users data (mock)
  const users = useMemo(() => {
    return [
      {
        id: "1",
        name: "Juan Pérez",
        role: "official",
        entity: "Ministerio de Educación",
        activityLevel: 87,
        validations: 45,
        uploads: 123,
      },
      {
        id: "2",
        name: "María García",
        role: "validator",
        entity: "Colegio de Ingenieros",
        activityLevel: 92,
        validations: 156,
        uploads: 89,
      },
      {
        id: "3",
        name: "Carlos López",
        role: "citizen",
        entity: "N/A",
        activityLevel: 34,
        validations: 0,
        uploads: 12,
      },
    ]
  }, [])

  if (isLoading || !fractalData || !nationalMetrics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg font-semibold text-gray-700">Cargando Dashboard Nacional...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 text-white py-4 px-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-md">
              <span className="text-red-600 font-bold text-lg">FL</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold">Auditoría Nacional - Fractal Ledger</h1>
              <p className="text-sm text-red-100">Supervisión y Análisis Nacional de Proyectos Públicos</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={handleManualSync}
              disabled={isSyncing}
              className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center space-x-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
              <span>Sincronizar</span>
            </button>
            <div className="text-right">
              <div className="text-xs font-medium text-red-100">Administrador Nacional</div>
              <div className="text-xs text-red-200">{new Date(lastSync).toLocaleTimeString("es-PE")}</div>
            </div>
            <button
              onClick={logout}
              className="bg-red-800 hover:bg-red-900 px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>

      {/* Top Summary - Macro Metrics */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
          <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md p-4 md:p-6 border border-white hover:shadow-lg transition-all">
            <div className="text-sm text-gray-500 mb-2 font-medium">Total Proyectos Nacional</div>
            <div className="text-lg font-bold text-gray-800">{nationalMetrics.totalProjects.toLocaleString()}</div>
            <div className="text-xs text-gray-400 mt-2">En todo el país</div>
          </div>

          <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md p-4 md:p-6 border border-white hover:shadow-lg transition-all">
            <div className="text-sm text-gray-500 mb-2 font-medium">Presupuesto Total</div>
            <div className="text-lg font-bold text-gray-800">S/ {(nationalMetrics.totalBudget / 1000).toFixed(1)}M</div>
            <div className="text-xs text-gray-400 mt-2">Gestionado nacionalmente</div>
          </div>

          <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md p-4 md:p-6 border border-white hover:shadow-lg transition-all">
            <div className="text-sm text-gray-500 mb-2 font-medium">Regiones Activas</div>
            <div className="text-lg font-bold text-gray-800">{nationalMetrics.activeRegions}</div>
            <div className="text-xs text-gray-400 mt-2">De 25 regiones</div>
          </div>

          <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md p-4 md:p-6 border border-white hover:shadow-lg transition-all">
            <div className="text-sm text-gray-500 mb-2 font-medium">% Proyectos Validados</div>
            <div className="text-lg font-bold text-gray-800">{nationalMetrics.validationPercentage}%</div>
            <div className="text-xs text-gray-400 mt-2">Validación completa</div>
          </div>

          <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md p-4 md:p-6 border border-white hover:shadow-lg transition-all">
            <div className="text-sm text-gray-500 mb-2 font-medium">Consenso W-de-N</div>
            <div className="text-lg font-bold text-gray-800">{nationalMetrics.consensusRate}%</div>
            <div className="text-xs text-gray-400 mt-2">Tasa promedio</div>
          </div>

          <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md p-4 md:p-6 border border-white hover:shadow-lg transition-all">
            <div className="text-sm text-gray-500 mb-2 font-medium">Índice de Cumplimiento</div>
            <div className="text-lg font-bold text-gray-800">{nationalMetrics.complianceIndex}/100</div>
            <div className="text-xs text-gray-400 mt-2">Nacional</div>
          </div>
        </div>

        {/* Middle Analytics Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* National Alerts Summary */}
          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-all">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span>Resumen de Alertas Nacionales</span>
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl border border-red-100 hover:shadow-md transition-all cursor-pointer">
                <div className="flex items-center space-x-3">
                  <DollarSign className="w-5 h-5 text-red-600" />
                  <div>
                    <div className="font-semibold text-gray-900">Sobreprecio</div>
                    <div className="text-sm text-gray-500">{alertSummary.overpricing} proyectos</div>
                  </div>
                </div>
                <div className="text-2xl font-bold text-red-600">{alertSummary.overpricing}</div>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-xl border border-yellow-100 hover:shadow-md transition-all cursor-pointer">
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-yellow-600" />
                  <div>
                    <div className="font-semibold text-gray-900">Retraso</div>
                    <div className="text-sm text-gray-500">{alertSummary.delay} proyectos</div>
                  </div>
                </div>
                <div className="text-2xl font-bold text-yellow-600">{alertSummary.delay}</div>
              </div>
              <div className="flex items-center justify-between p-3 bg-orange-50 rounded-xl border border-orange-100 hover:shadow-md transition-all cursor-pointer">
                <div className="flex items-center space-x-3">
                  <FileText className="w-5 h-5 text-orange-600" />
                  <div>
                    <div className="font-semibold text-gray-900">Documentación</div>
                    <div className="text-sm text-gray-500">{alertSummary.documentation} items</div>
                  </div>
                </div>
                <div className="text-2xl font-bold text-orange-600">{alertSummary.documentation}</div>
              </div>
            </div>
          </div>

          {/* Regional Compliance Map */}
          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-all">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              <span>Mapa de Cumplimiento Regional</span>
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {regions.slice(0, 9).map((region) => (
                <div
                  key={region.name}
                  className={`p-3 rounded-xl text-center cursor-pointer transition-all hover:shadow-lg shadow-sm ${
                    region.compliance >= 80
                      ? "bg-green-50 border-2 border-green-500"
                      : region.compliance >= 60
                        ? "bg-yellow-50 border-2 border-yellow-500"
                        : "bg-red-50 border-2 border-red-500"
                  }`}
                  title={`${region.name}\nValidación: ${region.compliance}% • Alertas: ${region.alerts}`}
                >
                  <div className="text-xs font-semibold text-gray-900 truncate">{region.name}</div>
                  <div
                    className={`text-lg font-bold mt-1 ${
                      region.compliance >= 80
                        ? "text-green-600"
                        : region.compliance >= 60
                          ? "text-yellow-600"
                          : "text-red-600"
                    }`}
                  >
                    {region.compliance}%
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center space-x-4 mt-4 text-xs">
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded" style={{ backgroundColor: "#16A34A" }}></div>
                <span>≥80%</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded" style={{ backgroundColor: "#EAB308" }}></div>
                <span>60-79%</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded" style={{ backgroundColor: "#DC2626" }}></div>
                <span>&lt;60%</span>
              </div>
            </div>
          </div>

          {/* Ceques Network Graph */}
          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-all">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Users className="w-5 h-5 text-purple-600" />
              <span>Red Ceques (Relaciones)</span>
            </h3>
            <div className="relative h-36 bg-gradient-radial from-white via-purple-50 to-purple-100 rounded-xl flex items-center justify-center">
              {/* Mock network diagram */}
              <svg className="w-52 h-36" viewBox="0 0 200 150">
                {/* Suppliers */}
                <circle cx="50" cy="75" r="15" fill="#ef4444" opacity="0.8" />
                <text x="50" y="80" textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">
                  P
                </text>

                {/* Officials */}
                <circle cx="100" cy="40" r="15" fill="#6366f1" opacity="0.8" />
                <text x="100" y="45" textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">
                  F
                </text>

                {/* Validators */}
                <circle cx="150" cy="75" r="15" fill="#10b981" opacity="0.8" />
                <text x="150" y="80" textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">
                  V
                </text>

                {/* Projects */}
                <circle cx="100" cy="110" r="15" fill="#f59e0b" opacity="0.8" />
                <text x="100" y="115" textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">
                  O
                </text>

                {/* Connections */}
                <line x1="50" y1="75" x2="100" y2="40" stroke="#94a3b8" strokeWidth="2" />
                <line x1="100" y1="40" x2="150" y2="75" stroke="#94a3b8" strokeWidth="2" />
                <line x1="150" y1="75" x2="100" y2="110" stroke="#94a3b8" strokeWidth="2" />
                <line x1="100" y1="110" x2="50" y2="75" stroke="#94a3b8" strokeWidth="2" />
              </svg>
            </div>
            <div className="flex items-center justify-center space-x-3 mt-4 text-xs">
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span>Proveedores</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>Funcionarios</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Validadores</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Tab Section */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100">
          {/* Tabs */}
          <div className="flex border-b">
            {[
              { id: "auditoria", label: "Auditoría Nacional", icon: BarChart3 },
              { id: "entidades", label: "Entidades", icon: Building2 },
              { id: "proveedores", label: "Proveedores", icon: Users },
              { id: "regiones", label: "Regiones", icon: MapPin },
              { id: "usuarios", label: "Usuarios", icon: Users },
            ].map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  className={`flex-1 py-4 px-6 font-semibold transition-colors flex items-center justify-center space-x-2 ${
                    activeTab === tab.id
                      ? "text-red-600 border-b-2 border-red-600 bg-red-50"
                      : "text-gray-600 hover:text-red-600 hover:bg-gray-50"
                  }`}
                  onClick={() => setActiveTab(tab.id as any)}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* Auditoría Nacional Tab */}
            {activeTab === "auditoria" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-800">Todos los Proyectos Nacionales</h3>
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Buscar proyectos..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                    <select
                      value={filterRegion}
                      onChange={(e) => setFilterRegion(e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <option value="all">Todas las regiones</option>
                      {regions.map((r) => (
                        <option key={r.name} value={r.name}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <option value="all">Todos los estados</option>
                      <option value="en_ejecucion">En Ejecución</option>
                      <option value="en_validacion">En Validación</option>
                      <option value="bloqueado">Bloqueado</option>
                    </select>
                    <select
                      value={filterAlert}
                      onChange={(e) => setFilterAlert(e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <option value="all">Todas las alertas</option>
                      <option value="overpricing">Sobreprecio</option>
                      <option value="delay">Retraso</option>
                    </select>
                    <button className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors flex items-center space-x-2">
                      <Download className="w-4 h-4" />
                      <span>Exportar</span>
                    </button>
                  </div>
                </div>

                {/* Projects Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b-2 border-red-600 sticky top-0">
                      <tr>
                        <th className="text-left p-3 font-semibold text-gray-900">Proyecto</th>
                        <th className="text-left p-3 font-semibold text-gray-900">Región</th>
                        <th className="text-left p-3 font-semibold text-gray-900">Entidad</th>
                        <th className="text-left p-3 font-semibold text-gray-900">Presupuesto</th>
                        <th className="text-left p-3 font-semibold text-gray-900">Validación %</th>
                        <th className="text-left p-3 font-semibold text-gray-900">Alertas</th>
                        <th className="text-left p-3 font-semibold text-gray-900">Última Act.</th>
                        <th className="text-left p-3 font-semibold text-gray-900">Estado</th>
                        <th className="text-left p-3 font-semibold text-gray-900">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProjects.slice(0, 20).map((project) => (
                        <tr key={project.id} className="border-b hover:bg-purple-50 transition-colors">
                          <td className="p-3">
                            <div className="font-semibold text-gray-900">{project.nombre}</div>
                            <div className="text-xs text-gray-500">{project.ubicacion}</div>
                          </td>
                          <td className="p-3 text-gray-800">{project.ubicacion.split(",")[1]?.trim() || "Lima"}</td>
                          <td className="p-3 text-gray-800">{project.validadores[0] || "N/A"}</td>
                          <td className="p-3 font-semibold text-gray-900">{project.presupuesto}</td>
                          <td className="p-3">
                            <div className="flex items-center space-x-2">
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-green-600 h-2 rounded-full"
                                  style={{ width: `${project.avance}%` }}
                                ></div>
                              </div>
                              <span className="text-xs font-semibold text-gray-800">{project.avance}%</span>
                            </div>
                          </td>
                          <td className="p-3">
                            {project.estado === "bloqueado" ? (
                              <span className="bg-red-100 text-red-600 px-2 py-1 rounded text-xs font-semibold">
                                Crítico
                              </span>
                            ) : project.avance < 50 ? (
                              <span className="bg-yellow-100 text-yellow-600 px-2 py-1 rounded text-xs font-semibold">
                                Retraso
                              </span>
                            ) : (
                              <span className="bg-green-100 text-green-600 px-2 py-1 rounded text-xs font-semibold">
                                Normal
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-xs text-gray-500">Hace 2 días</td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-1 rounded text-xs font-semibold ${
                                project.estado === "en_ejecucion"
                                  ? "bg-green-100 text-green-600"
                                  : project.estado === "en_validacion"
                                    ? "bg-yellow-100 text-yellow-600"
                                    : "bg-red-100 text-red-600"
                              }`}
                            >
                              {project.estado.replace("_", " ")}
                            </span>
                          </td>
                          <td className="p-3">
                            <button
                              onClick={() => {
                                setSelectedProject(project.id.toString())
                                setShowAuditTrail(true)
                              }}
                              className="text-sm text-purple-600 hover:underline font-medium flex items-center space-x-1"
                            >
                              <Eye className="w-4 h-4" />
                              <span>Ver Detalle</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 text-sm text-gray-500 text-center">
                  Mostrando {Math.min(20, filteredProjects.length)} de {filteredProjects.length} proyectos
                </div>
              </div>
            )}

            {/* Entidades Tab */}
            {activeTab === "entidades" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-800">Entidades Ejecutoras</h3>
                  <button className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors flex items-center space-x-2">
                    <Download className="w-4 h-4" />
                    <span>Exportar</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {entities.map((entity) => (
                    <div
                      key={entity.name}
                      className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => {
                        setSelectedEntity(entity.name)
                        setShowCeques(true)
                      }}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800 mb-1">{entity.name}</h4>
                          <div className="text-sm text-gray-600">
                            {entity.projectCount} proyecto{entity.projectCount !== 1 ? "s" : ""}
                          </div>
                        </div>
                        <div
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            entity.compliance >= 80
                              ? "bg-green-100 text-green-600"
                              : entity.compliance >= 60
                                ? "bg-yellow-100 text-yellow-600"
                                : "bg-red-100 text-red-600"
                          }`}
                        >
                          {entity.compliance}%
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Presupuesto Total:</span>
                          <span className="font-semibold">S/ {(entity.totalBudget / 1000).toFixed(1)}M</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Alertas:</span>
                          <span className="font-semibold text-red-600">{entity.alerts}</span>
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <div className="text-xs text-gray-500 mb-1">Cumplimiento</div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              entity.compliance >= 80
                                ? "bg-green-600"
                                : entity.compliance >= 60
                                  ? "bg-yellow-600"
                                  : "bg-red-600"
                            }`}
                            style={{ width: `${entity.compliance}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Proveedores Tab */}
            {activeTab === "proveedores" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-800">Proveedores y Contratistas</h3>
                  <button className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors flex items-center space-x-2">
                    <Download className="w-4 h-4" />
                    <span>Exportar</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100 border-b-2 border-red-600">
                      <tr>
                        <th className="text-left p-3 font-semibold text-gray-700">Proveedor</th>
                        <th className="text-left p-3 font-semibold text-gray-700"># Proyectos</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Total Contratado</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Validación Promedio</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Alertas</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {suppliers.slice(0, 15).map((supplier) => (
                        <tr key={supplier.name} className="border-b hover:bg-gray-50">
                          <td className="p-3 font-semibold text-gray-800">{supplier.name}</td>
                          <td className="p-3 text-gray-600">{supplier.projectCount}</td>
                          <td className="p-3 font-semibold text-gray-800">
                            S/ {(supplier.totalContracted / 1000).toFixed(1)}K
                          </td>
                          <td className="p-3">
                            <div className="flex items-center space-x-2">
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-green-600 h-2 rounded-full"
                                  style={{ width: `${supplier.avgValidation}%` }}
                                ></div>
                              </div>
                              <span className="text-xs font-semibold">{supplier.avgValidation}%</span>
                            </div>
                          </td>
                          <td className="p-3">
                            {supplier.alerts > 0 ? (
                              <span className="bg-red-100 text-red-600 px-2 py-1 rounded text-xs font-semibold">
                                {supplier.alerts}
                              </span>
                            ) : (
                              <span className="bg-green-100 text-green-600 px-2 py-1 rounded text-xs font-semibold">
                                0
                              </span>
                            )}
                          </td>
                          <td className="p-3">
                            <button
                              onClick={() => {
                                setSelectedSupplier(supplier.name)
                                setShowCeques(true)
                              }}
                              className="text-red-600 hover:underline text-xs font-semibold flex items-center space-x-1"
                            >
                              <Eye className="w-4 h-4" />
                              <span>Ver Red</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Regiones Tab */}
            {activeTab === "regiones" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-800">Análisis por Región</h3>
                  <button className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors flex items-center space-x-2">
                    <Download className="w-4 h-4" />
                    <span>Exportar</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {regions.map((region) => (
                    <div
                      key={region.name}
                      className={`rounded-xl p-4 cursor-pointer transition-all hover:shadow-lg ${
                        region.compliance >= 80
                          ? "bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-500"
                          : region.compliance >= 60
                            ? "bg-gradient-to-br from-yellow-50 to-yellow-100 border-2 border-yellow-500"
                            : "bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-500"
                      }`}
                      onClick={() => setFilterRegion(region.name)}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-gray-800">{region.name}</h4>
                        <div
                          className={`text-2xl font-bold ${
                            region.compliance >= 80
                              ? "text-green-600"
                              : region.compliance >= 60
                                ? "text-yellow-600"
                                : "text-red-600"
                          }`}
                        >
                          {region.compliance}%
                        </div>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Proyectos:</span>
                          <span className="font-semibold">{region.projectCount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Fondos:</span>
                          <span className="font-semibold">S/ {(region.totalFunds / 1000).toFixed(1)}M</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Alertas:</span>
                          <span className="font-semibold text-red-600">{region.alerts}</span>
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-gray-300">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              region.compliance >= 80
                                ? "bg-green-600"
                                : region.compliance >= 60
                                  ? "bg-yellow-600"
                                  : "bg-red-600"
                            }`}
                            style={{ width: `${region.compliance}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Usuarios Tab */}
            {activeTab === "usuarios" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-800">Usuarios del Sistema</h3>
                  <button className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors flex items-center space-x-2">
                    <Download className="w-4 h-4" />
                    <span>Exportar</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100 border-b-2 border-red-600">
                      <tr>
                        <th className="text-left p-3 font-semibold text-gray-700">Nombre</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Rol</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Entidad</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Nivel de Actividad</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Validaciones</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Subidas</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user.id} className="border-b hover:bg-gray-50">
                          <td className="p-3 font-semibold text-gray-800">{user.name}</td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-1 rounded text-xs font-semibold ${
                                user.role === "official"
                                  ? "bg-blue-100 text-blue-600"
                                  : user.role === "validator"
                                    ? "bg-green-100 text-green-600"
                                    : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {user.role === "official"
                                ? "Funcionario"
                                : user.role === "validator"
                                  ? "Validador"
                                  : "Ciudadano"}
                            </span>
                          </td>
                          <td className="p-3 text-gray-600">{user.entity}</td>
                          <td className="p-3">
                            <div className="flex items-center space-x-2">
                              <div className="w-20 bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-blue-600 h-2 rounded-full"
                                  style={{ width: `${user.activityLevel}%` }}
                                ></div>
                              </div>
                              <span className="text-xs font-semibold">{user.activityLevel}%</span>
                            </div>
                          </td>
                          <td className="p-3 text-gray-600">{user.validations}</td>
                          <td className="p-3 text-gray-600">{user.uploads}</td>
                          <td className="p-3">
                            <button
                              onClick={() => {
                                setSelectedUser(user.id)
                                setShowAuditTrail(true)
                              }}
                              className="text-red-600 hover:underline text-xs font-semibold flex items-center space-x-1"
                            >
                              <Eye className="w-4 h-4" />
                              <span>Ver Trazabilidad</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Side Panels */}
      {showAuditTrail && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-end">
          <div className="bg-white w-full max-w-2xl h-full shadow-2xl overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">Auditoría Fractal</h3>
              <button
                onClick={() => {
                  setShowAuditTrail(false)
                  setSelectedProject(null)
                  setSelectedUser(null)
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              <FractalAuditTrail projectId={selectedProject || undefined} userId={selectedUser || undefined} />
            </div>
          </div>
        </div>
      )}

      {showCeques && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-end">
          <div className="bg-white w-full max-w-2xl h-full shadow-2xl overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">Red Ceques</h3>
              <button
                onClick={() => {
                  setShowCeques(false)
                  setSelectedEntity(null)
                  setSelectedSupplier(null)
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              <CequesSidePanel
                entityName={selectedEntity || selectedSupplier || ""}
                onClose={() => {
                  setShowCeques(false)
                  setSelectedEntity(null)
                  setSelectedSupplier(null)
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
