"use client"

import { useState, useMemo, useEffect } from "react"
import { useAuth } from "@/context/AuthContext"
import { motion } from "framer-motion"
import {
  Search,
  ChevronLeft,
  ChevronRight,
  FileText,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Upload,
  Shield,
  Package,
  Wrench,
  Briefcase,
  Users,
  Eye,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import { mockProjects } from "@/lib/mocks/projects"
import { mockValidations, mockItemValidations, calculateConsensus, type ItemValidation } from "@/lib/mocks/validations"
import type { Item } from "@/lib/mocks/items"
import ValidatorAlertsPanel from "@components/validators/validator-alerts-panel"
import ValidatorHistoryPanel from "@components/validators/validator-history-panel"
import ValidatorUploadPanel from "@components/validators/validator-upload-panel"
import ValidatorProjectDetail from "@components/validators/validator-project-detail"
import ValidationProgressPanel from "@components/validators/ValidationProgressPanel"
import { getRelationshipsByProject } from "@/lib/mocks/relationships"
import { getPendingBlocks, setValidatorDecision, type ValidationBlock } from "@/lib/mocks/validation-blocks"

export default function ValidatorDashboard() {
  const { logout } = useAuth()
  const [validatorView, setValidatorView] = useState<
    "dashboard" | "alerts" | "history" | "upload" | "project" | "ceques"
  >("dashboard")
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null)
  const [projectContext, setProjectContext] = useState<{
    from?: string
    type?: string
    alertType?: string
  }>({})

  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterAlertLevel, setFilterAlertLevel] = useState("all")
  const [isLoading, setIsLoading] = useState(true)
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)
  const [showValidationPanel, setShowValidationPanel] = useState(false)
  const [showEvidencePanel, setShowEvidencePanel] = useState(false)
  const [showCequesPanel, setShowCequesPanel] = useState(false)
  const [selectedSupplier, setSelectedSupplier] = useState<string | null>(null)
  const [itemValidations, setItemValidations] = useState<ItemValidation[]>(mockItemValidations)
  const [selectedProjectForCeques, setSelectedProjectForCeques] = useState<number | null>(null)
  const [showHistoryExpanded, setShowHistoryExpanded] = useState(false)
  const [pendingBlocks, setPendingBlocks] = useState<ValidationBlock[]>([])

  const projectsPerPage = 10

  useEffect(() => {
    const saved = localStorage.getItem("fractal_item_validations")
    if (saved) {
      try {
        setItemValidations(JSON.parse(saved))
      } catch (e) {
        console.error("Failed to load validations from localStorage", e)
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("fractal_item_validations", JSON.stringify(itemValidations))
  }, [itemValidations])

  useEffect(() => {
    const blocks = getPendingBlocks()
    setPendingBlocks(blocks)
    console.log("[Fractal Validator] Bloques pendientes cargados:", blocks.length)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      const blocks = getPendingBlocks()
      setPendingBlocks(blocks)
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const totalProjects = mockProjects.length
  const validationsPending = mockItemValidations.filter((v) => v.consensusStatus === "pending").length
  const projectsWithAlerts = mockProjects.filter((p) => p.alerta === "rojo" || p.alerta === "amarillo").length
  const validationsApproved = mockItemValidations.filter((v) => v.consensusStatus === "approved").length
  const validationSuccessRate =
    mockItemValidations.length > 0 ? Math.round((validationsApproved / mockItemValidations.length) * 100) : 0
  const lastValidationDate = "18/01/2025 14:32"

  const filteredProjects = useMemo(() => {
    let filtered = mockProjects

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (p) =>
          p.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.ubicacion.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.codigoSIAF.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    // Status filter
    if (filterStatus !== "all") {
      filtered = filtered.filter((p) => p.estado === filterStatus)
    }

    // Alert level filter
    if (filterAlertLevel !== "all") {
      filtered = filtered.filter((p) => p.alerta === filterAlertLevel)
    }

    return filtered
  }, [searchQuery, filterStatus, filterAlertLevel])

  const paginatedProjects = useMemo(() => {
    const start = (currentPage - 1) * projectsPerPage
    return filteredProjects.slice(start, start + projectsPerPage)
  }, [filteredProjects, currentPage])

  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage)

  const getAlertColor = (alerta: string) => {
    switch (alerta) {
      case "rojo":
        return "bg-red-100 text-red-700 border-red-300"
      case "amarillo":
        return "bg-yellow-100 text-yellow-700 border-yellow-300"
      case "verde":
        return "bg-green-100 text-green-700 border-green-300"
      default:
        return "bg-gray-100 text-gray-700 border-gray-300"
    }
  }

  const getAlertText = (alerta: string) => {
    switch (alerta) {
      case "rojo":
        return "CRÍTICO"
      case "amarillo":
        return "ALERTA"
      case "verde":
        return "NORMAL"
      default:
        return "N/A"
    }
  }

  const getValidationStatus = (projectId: number) => {
    const validations = mockValidations.filter((v) => v.proyectoId === projectId)
    if (validations.length === 0) return { text: "Sin validar", color: "bg-gray-100 text-gray-700" }

    const allApproved = validations.every((v) => v.estado === "aprobada")
    const anyRejected = validations.some((v) => v.estado === "rechazada")
    const anyPending = validations.some((v) => v.estado === "pendiente" || v.estado === "en_revision")

    if (allApproved) return { text: "Aprobado", color: "bg-green-100 text-green-700" }
    if (anyRejected) return { text: "Rechazado", color: "bg-red-100 text-red-700" }
    if (anyPending) return { text: "En revisión", color: "bg-yellow-100 text-yellow-700" }

    return { text: "Pendiente", color: "bg-gray-100 text-gray-700" }
  }

  const alertsByType = {
    overpricing: mockProjects.filter((p) => p.alerta === "rojo").length,
    delay: mockProjects.filter((p) => p.alerta === "amarillo" && p.avance < 50).length,
    documentation: mockProjects.filter((p) => p.alerta === "amarillo" && p.avance >= 50).length,
  }

  const toggleCategory = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories)
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId)
    } else {
      newExpanded.add(categoryId)
    }
    setExpandedCategories(newExpanded)
  }

  const handleValidate = (
    itemId: string,
    status: "approved" | "observed" | "rejected",
    comment: string,
    sufijos: Record<string, string>,
  ) => {
    const newValidator = {
      id: `val-${Date.now()}`,
      name: "Ing. Juan Pérez (Tú)",
      date: new Date().toISOString().split("T")[0],
      status,
      comment,
      sufijos,
    }

    setItemValidations((prev) => {
      const existing = prev.find((v) => v.itemId === itemId)
      if (existing) {
        const updatedValidators = [...existing.validators, newValidator]
        const consensusStatus = calculateConsensus(updatedValidators)
        return prev.map((v) =>
          v.itemId === itemId
            ? { ...v, validators: updatedValidators, consensusStatus, currentValidators: updatedValidators.length }
            : v,
        )
      } else {
        const consensusStatus = calculateConsensus([newValidator])
        return [
          ...prev,
          {
            itemId,
            validators: [newValidator],
            consensusStatus,
            requiredValidators: 3,
            currentValidators: 1,
          },
        ]
      }
    })
  }

  const handleViewEvidence = (item: Item) => {
    setSelectedItem(item)
    setShowEvidencePanel(true)
  }

  const handleViewSupplier = (supplierName: string) => {
    setSelectedSupplier(supplierName)
    setShowCequesPanel(true)
  }

  const getCategoryIcon = (categoryId: string) => {
    switch (categoryId) {
      case "cat-1":
        return <Package className="h-4 w-4" />
      case "cat-2":
        return <Wrench className="h-4 w-4" />
      case "cat-3":
        return <Users className="h-4 w-4" />
      case "cat-4":
        return <Briefcase className="h-4 w-4" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  useEffect(() => {
    setIsLoading(false)
  }, [])

  const handleNavigateToAlerts = () => {
    setValidatorView("alerts")
  }

  const handleNavigateToHistory = () => {
    setValidatorView("history")
  }

  const handleNavigateToUpload = () => {
    setValidatorView("upload")
  }

  const handleNavigateToProject = (projectId: number, context?: { from: string; type: string; alertType: string }) => {
    setSelectedProjectId(projectId)
    setProjectContext(context || {})
    setValidatorView("project")
  }

  const handleBackToDashboard = () => {
    setValidatorView("dashboard")
    setSelectedProjectId(null)
    setProjectContext({})
  }

  const handleViewProjectCeques = (projectId: number) => {
    setSelectedProjectForCeques(projectId)
    setShowCequesPanel(true)
  }

  const handleValidatorDecision = (blockHash: string, decision: "aprobado" | "rechazado", comentario?: string) => {
    const validatorRole = "MEF" // This would come from auth context in production
    const updatedBlock = setValidatorDecision(blockHash, validatorRole, decision, comentario)

    if (updatedBlock) {
      console.log("[Fractal Validator] Decisión registrada:", {
        hash: blockHash,
        decision,
        newStatus: updatedBlock.status,
      })

      // Refresh pending blocks
      const blocks = getPendingBlocks()
      setPendingBlocks(blocks)

      // Show success toast
      alert(`Validación registrada: ${decision}. Nuevo estado: ${updatedBlock.status}`)
    } else {
      alert("Error: No se pudo registrar la validación")
    }
  }

  if (validatorView === "alerts") {
    return <ValidatorAlertsPanel onBack={handleBackToDashboard} onViewProject={handleNavigateToProject} />
  }

  if (validatorView === "history") {
    return <ValidatorHistoryPanel onBack={handleBackToDashboard} />
  }

  if (validatorView === "upload") {
    return <ValidatorUploadPanel onBack={handleBackToDashboard} />
  }

  if (validatorView === "project" && selectedProjectId) {
    return (
      <ValidatorProjectDetail
        projectId={selectedProjectId}
        onBack={handleBackToDashboard}
        fromAlerts={projectContext.from === "alerts"}
        alertType={projectContext.type}
        alertTypeDescription={projectContext.alertType}
      />
    )
  }

  if (validatorView === "ceques" && selectedProjectForCeques) {
    const relationships = getRelationshipsByProject(selectedProjectForCeques.toString())
    const project = mockProjects.find((p) => p.id === selectedProjectForCeques)

    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-gradient-to-r from-green-600 to-green-700 p-6 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Ceques de Conexión Viva</h2>
              <button
                onClick={() => {
                  setShowCequesPanel(false)
                  setSelectedProjectForCeques(null)
                }}
                className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <span className="text-white text-xl">×</span>
              </button>
            </div>
            <p className="text-green-100 text-sm mt-2">Red de proveedores y proyectos conectados</p>
          </div>

          <div className="p-6">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-2">{project?.nombre}</h3>
              <p className="text-sm text-gray-600">
                Este proyecto tiene {relationships.length} proveedor{relationships.length !== 1 ? "es" : ""} conectado
                {relationships.length !== 1 ? "s" : ""}
              </p>
            </div>

            <div className="space-y-4">
              {relationships.map((rel) => (
                <div
                  key={rel.entityId}
                  className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-bold text-gray-900">{rel.entityName}</h4>
                      <p className="text-sm text-gray-600 capitalize">{rel.entityType}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        rel.status === "active"
                          ? "bg-green-100 text-green-800"
                          : rel.status === "completed"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {rel.status === "active" ? "Activo" : rel.status === "completed" ? "Completado" : "Suspendido"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-600">Monto Total</p>
                      <p className="font-semibold text-gray-900">S/ {rel.totalAmount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Fecha de Contrato</p>
                      <p className="font-semibold text-gray-900">{rel.contractDate}</p>
                    </div>
                  </div>

                  {rel.alertCount > 0 && (
                    <div className="mt-3 flex items-center space-x-2 text-sm">
                      <AlertTriangle className="w-4 h-4 text-yellow-600" />
                      <span className="text-yellow-700 font-semibold">
                        {rel.alertCount} alerta{rel.alertCount > 1 ? "s" : ""} activa{rel.alertCount > 1 ? "s" : ""}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Cargando Dashboard del Validador...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-[#009E52] via-[#00B56A] to-[#00C270] shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-md">
                <Shield className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Fractal Ledger</h1>
                <p className="text-green-100 text-sm font-medium">Sistema Nacional de Transparencia Pública</p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="hidden md:flex items-center space-x-6 text-white">
                <div className="text-center">
                  <div className="text-2xl font-bold">{totalProjects}</div>
                  <div className="text-xs text-green-100">Proyectos</div>
                </div>
                <div className="h-10 w-px bg-green-300" />
                <div className="text-center">
                  <div className="text-2xl font-bold">{validationsPending}</div>
                  <div className="text-xs text-green-100">Pendientes</div>
                </div>
                <div className="h-10 w-px bg-green-300" />
                <div className="text-center">
                  <div className="text-2xl font-bold">{projectsWithAlerts}</div>
                  <div className="text-xs text-green-100">Alertas</div>
                </div>
                <div className="h-10 w-px bg-green-300" />
                <div className="text-center">
                  <div className="text-2xl font-bold">{validationSuccessRate}%</div>
                  <div className="text-xs text-green-100">Aprobación</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-white font-semibold">Validador Profesional</div>
                <div className="flex items-center space-x-2 text-sm text-green-100 mt-1">
                  <CheckCircle className="w-4 h-4 text-green-300" />
                  <span className="font-medium">Identidad Verificada</span>
                </div>
              </div>
              <button
                onClick={logout}
                className="bg-white/20 text-white px-4 py-2 rounded-xl hover:bg-white/30 transition-colors text-sm font-semibold backdrop-blur-sm"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
          {/* Left: Project validation table (70%) */}
          <div className="lg:col-span-7 space-y-6">
            {pendingBlocks.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center gap-3"
              >
                <AlertTriangle className="w-6 h-6 text-blue-600 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-blue-900">
                    {pendingBlocks.length} bloque{pendingBlocks.length > 1 ? "s" : ""} pendiente
                    {pendingBlocks.length > 1 ? "s" : ""} de validación
                  </p>
                  <p className="text-sm text-blue-700">
                    Nuevos bloques emitidos por funcionarios públicos requieren tu revisión
                  </p>
                </div>
              </motion.div>
            )}

            <div className="bg-white rounded-2xl shadow-md border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Proyectos para Validación</h2>

                <div className="space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Buscar por nombre, ubicación o código SIAF..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value)
                        setCurrentPage(1)
                      }}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>

                  <div className="flex gap-3">
                    <select
                      value={filterStatus}
                      onChange={(e) => {
                        setFilterStatus(e.target.value)
                        setCurrentPage(1)
                      }}
                      className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option value="all">Todos los estados</option>
                      <option value="en_ejecucion">En Ejecución</option>
                      <option value="en_validacion">En Validación</option>
                      <option value="bloqueado">Bloqueado</option>
                    </select>

                    <select
                      value={filterAlertLevel}
                      onChange={(e) => {
                        setFilterAlertLevel(e.target.value)
                        setCurrentPage(1)
                      }}
                      className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option value="all">Todos los niveles</option>
                      <option value="rojo">Crítico</option>
                      <option value="amarillo">Alerta</option>
                      <option value="verde">Normal</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left p-4 font-semibold text-gray-700">Proyecto</th>
                      <th className="text-left p-4 font-semibold text-gray-700">Entidad</th>
                      <th className="text-left p-4 font-semibold text-gray-700">Presupuesto</th>
                      <th className="text-left p-4 font-semibold text-gray-700">Alerta</th>
                      <th className="text-left p-4 font-semibold text-gray-700">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedProjects.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center">
                          <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                          <p className="text-gray-600 font-medium">No se encontraron proyectos.</p>
                        </td>
                      </tr>
                    ) : (
                      paginatedProjects.map((project) => (
                        <tr key={project.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                          <td className="p-4">
                            <button
                              onClick={() => handleNavigateToProject(project.id)}
                              className="font-semibold text-green-700 hover:text-green-900 hover:underline text-left transition-colors"
                            >
                              {project.nombre}
                            </button>
                            <div className="text-xs text-gray-500 mt-0.5">{project.codigoSIAF}</div>
                          </td>
                          <td className="p-4 text-gray-700">{project.sector}</td>
                          <td className="p-4 font-semibold text-gray-900">{project.presupuesto}</td>
                          <td className="p-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                project.alerta === "rojo"
                                  ? "bg-red-100 text-red-700"
                                  : project.alerta === "amarillo"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-green-100 text-green-700"
                              }`}
                            >
                              {project.alerta === "rojo"
                                ? "CRÍTICO"
                                : project.alerta === "amarillo"
                                  ? "ALERTA"
                                  : "NORMAL"}
                            </span>
                          </td>
                          <td className="p-4">
                            <button
                              onClick={() => handleNavigateToProject(project.id)}
                              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl text-xs font-semibold hover:from-green-700 hover:to-green-800 transition-all duration-300 shadow-sm hover:shadow-md"
                            >
                              <Eye className="w-4 h-4" />
                              Abrir Validación
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between p-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    Mostrando {(currentPage - 1) * projectsPerPage + 1}–
                    {Math.min(currentPage * projectsPerPage, filteredProjects.length)} de {filteredProjects.length}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Anterior
                    </button>
                    <span className="px-4 py-2 text-sm font-medium text-gray-700">
                      {currentPage} / {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                    >
                      Siguiente
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Dynamic panel (30%) */}
          <div className="lg:col-span-3 space-y-6">
            <ValidationProgressPanel />

            <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6">
              <button
                onClick={() => setShowHistoryExpanded(!showHistoryExpanded)}
                className="w-full flex items-center justify-between mb-4"
              >
                <h3 className="text-lg font-bold text-gray-900">Historial de Validaciones</h3>
                {showHistoryExpanded ? (
                  <ChevronUp className="w-5 h-5 text-gray-600" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-600" />
                )}
              </button>

              {showHistoryExpanded && (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">
                    Últimas {mockItemValidations.slice(0, 5).length} validaciones realizadas
                  </p>
                  {mockItemValidations.slice(0, 5).map((validation, idx) => (
                    <div key={idx} className="border-l-4 border-green-500 bg-gray-50 rounded-r-lg p-3">
                      <p className="text-sm font-semibold text-gray-900">Item #{validation.itemId}</p>
                      <p className="text-xs text-gray-600 mt-1">
                        Estado: <span className="font-semibold capitalize">{validation.consensusStatus}</span>
                      </p>
                    </div>
                  ))}
                  <button
                    onClick={handleNavigateToHistory}
                    className="w-full mt-3 bg-gray-100 text-gray-700 py-2 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors"
                  >
                    Ver historial completo
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                Alertas y Observaciones
              </h3>

              <div className="space-y-3">
                <div className="border-l-4 border-red-500 bg-red-50 rounded-r-lg p-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-semibold text-red-700 text-sm">Sobreprecio</span>
                    <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                      {mockProjects.filter((p) => p.alerta === "rojo").length}
                    </span>
                  </div>
                  <p className="text-xs text-red-600">Diferencias &gt;30% respecto al mercado</p>
                </div>

                <div className="border-l-4 border-yellow-500 bg-yellow-50 rounded-r-lg p-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-semibold text-yellow-700 text-sm">Retraso</span>
                    <span className="bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                      {mockProjects.filter((p) => p.alerta === "amarillo" && p.avance < 50).length}
                    </span>
                  </div>
                  <p className="text-xs text-yellow-600">Cronograma atrasado</p>
                </div>

                <div className="border-l-4 border-orange-500 bg-orange-50 rounded-r-lg p-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-semibold text-orange-700 text-sm">Documentación</span>
                    <span className="bg-orange-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                      {mockProjects.filter((p) => p.alerta === "amarillo" && p.avance >= 50).length}
                    </span>
                  </div>
                  <p className="text-xs text-orange-600">Documentos faltantes</p>
                </div>
              </div>

              <button
                onClick={handleNavigateToAlerts}
                className="w-full mt-4 bg-yellow-100 text-yellow-700 py-2 rounded-xl text-sm font-semibold hover:bg-yellow-200 transition-colors"
              >
                Ver Todas las Alertas
              </button>
            </div>

            <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Acciones Rápidas</h3>
              <button
                onClick={handleNavigateToUpload}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-3 px-4 rounded-xl text-sm font-semibold hover:from-green-700 hover:to-green-800 transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Subir Documento de Validación
              </button>
            </div>

            {/* 
            Future integration: Ceques Intelligence Layer
            This module will detect duplicated suppliers (same owner or RUC patterns)
            and flag potential corruption indicators automatically.
            */}
          </div>
        </div>
      </main>

      <footer className="bg-gray-100 border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center space-x-6">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-green-600" />
                <span className="font-medium">Identidad Digital Verificada</span>
              </div>
              <div className="h-4 w-px bg-gray-300" />
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Hash SHA-256 en Blockchain Fractal</span>
              </div>
              <div className="h-4 w-px bg-gray-300" />
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span>Preparado para Django REST API</span>
              </div>
            </div>
            <div className="text-gray-500">Fractal Ledger v1.0 | Sistema Nacional de Transparencia Pública</div>
          </div>
        </div>
      </footer>
    </div>
  )
}
