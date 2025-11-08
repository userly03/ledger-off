"use client"

import { useState, useEffect, useMemo } from "react"
import { useAuth } from "@/context/AuthContext"
import ProjectDetailView from "@/components/dashboard/project-detail-view"
import Link from "next/link"
import UpdateProgressModal from "@/components/dashboard/update-progress-modal"
import DocumentUploadModal from "@/components/dashboard/document-upload-modal"
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Building2,
  FileText,
  TrendingUp,
  Upload,
  RefreshCw,
  Plus,
  ChevronDown,
  Shield,
} from "lucide-react"
import {
  loadFractalData,
  saveFractalData,
  addAuditEntry,
  triggerManualSync,
  FRACTAL_SYNC_EVENT,
  type FractalData,
} from "@/lib/services/fractalSync"
import type { Project } from "@/types/project"
import { getValidationBlocksByProject } from "@/lib/mocks/validation-blocks"

export default function PublicOfficialDashboard() {
  const { logout, authState } = useAuth()

  const [fractalData, setFractalData] = useState<FractalData>(() => loadFractalData())
  const [lastSyncTime, setLastSyncTime] = useState<string>(new Date().toLocaleString("es-PE"))
  const [isSyncing, setIsSyncing] = useState(false)

  const [activeTab, setActiveTab] = useState("mis-proyectos")
  const [selectedProject, setSelectedProject] = useState<number | null>(null)
  const [showDetailView, setShowDetailView] = useState(false)
  const [showAllAlerts, setShowAllAlerts] = useState(false)

  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const projectsPerPage = 10
  const [progressModalOpen, setProgressModalOpen] = useState(false)
  const [documentModalOpen, setDocumentModalOpen] = useState(false)
  const [selectedProjectForModal, setSelectedProjectForModal] = useState<Project | null>(null)

  const [openDropdown, setOpenDropdown] = useState<number | null>(null)

  const [validationStatusFilter, setValidationStatusFilter] = useState<string>("")
  const [validationTypeFilter, setValidationTypeFilter] = useState<string>("")
  const [documentTypeFilter, setDocumentTypeFilter] = useState<string>("")
  const [documentStatusFilter, setDocumentStatusFilter] = useState<string>("")

  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleSyncUpdate = (event: Event) => {
        const customEvent = event as CustomEvent<FractalData>
        console.log("[v0] Received sync update from validator")
        setFractalData(customEvent.detail)
        setLastSyncTime(new Date().toLocaleString("es-PE"))
      }

      window.addEventListener(FRACTAL_SYNC_EVENT, handleSyncUpdate)
      return () => window.removeEventListener(FRACTAL_SYNC_EVENT, handleSyncUpdate)
    }
  }, [])

  const allProjects = fractalData.projects

  const filteredProjects = useMemo(() => {
    if (!debouncedSearch) return allProjects

    return allProjects.filter(
      (p) =>
        p.nombre.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        p.ubicacion.toLowerCase().includes(debouncedSearch.toLowerCase()),
    )
  }, [allProjects, debouncedSearch])

  const paginatedProjects = useMemo(() => {
    const start = (currentPage - 1) * projectsPerPage
    return filteredProjects.slice(start, start + projectsPerPage)
  }, [filteredProjects, currentPage])

  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
      setCurrentPage(1)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleProjectClick = (projectId: number) => {
    setSelectedProject(projectId)
    setShowDetailView(true)
  }

  const handleBackToDashboard = () => {
    setShowDetailView(false)
    setSelectedProject(null)
  }

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case "en_ejecucion":
        return "bg-green-100 text-[#00A884]"
      case "en_validacion":
        return "bg-yellow-100 text-[#FFC107]"
      case "bloqueado":
        return "bg-red-100 text-[#C1121F]"
      default:
        return "bg-gray-100 text-gray-600"
    }
  }

  const getStatusText = (estado: string) => {
    switch (estado) {
      case "en_ejecucion":
        return "NORMAL"
      case "en_validacion":
        return "ALERTA"
      case "bloqueado":
        return "CRÍTICO"
      default:
        return "Desconocido"
    }
  }

  const handleUpdateProgress = (data: { progress: number; date: string; observation: string }) => {
    console.log("[v0] Progress updated:", data)

    if (selectedProjectForModal) {
      const updatedProjects = fractalData.projects.map((p) =>
        p.id === selectedProjectForModal.id ? { ...p, avance: data.progress } : p,
      )

      const updatedData = { ...fractalData, projects: updatedProjects }
      setFractalData(updatedData)
      saveFractalData(updatedData)

      addAuditEntry({
        userRole: "official",
        userName: authState.userData?.name || "Funcionario Público",
        action: `Actualizó avance del proyecto a ${data.progress}%`,
        entityType: "project",
        entityId: selectedProjectForModal.id.toString(),
        details: data.observation,
      })
    }
  }

  const handleUploadDocument = (data: { name: string; type: string; file: File }) => {
    console.log("[v0] Document uploaded:", data)

    if (selectedProjectForModal) {
      addAuditEntry({
        userRole: "official",
        userName: authState.userData?.name || "Funcionario Público",
        action: `Subió documento: ${data.name}`,
        entityType: "evidence",
        entityId: `doc-${Date.now()}`,
        details: `Tipo: ${data.type}`,
      })
    }
  }

  const handleManualSync = () => {
    setIsSyncing(true)
    const data = triggerManualSync()
    setFractalData(data)
    setLastSyncTime(new Date().toLocaleString("es-PE"))
    setTimeout(() => setIsSyncing(false), 500)
  }

  const alertas = [
    { tipo: "rojo", cantidad: 15, descripcion: "Sobreprecio >30%" },
    { tipo: "amarillo", cantidad: 87, descripcion: "Documentación pendiente" },
    { tipo: "amarillo", cantidad: 141, descripcion: "Retraso 15-30 días" },
  ]

  const hasValidatedBlocks = (projectId: number) => {
    const blocks = getValidationBlocksByProject(projectId)
    return blocks.some((block) => block.status === "validado")
  }

  if (showDetailView) {
    if (!selectedProject) {
      return (
        <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6B21A8] mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Cargando proyecto…</p>
          </div>
        </div>
      )
    }

    return (
      <div>
        <div className="fixed top-4 left-4 z-50">
          <button
            onClick={handleBackToDashboard}
            className="bg-white rounded-xl shadow-lg px-4 py-2 flex items-center space-x-2 hover:bg-gray-50 transition-colors"
          >
            <span className="text-xl">←</span>
            <span className="font-semibold">Volver al Dashboard</span>
          </button>
        </div>
        <ProjectDetailView
          projectId={selectedProject}
          onUpdateProgress={() => {
            const project = allProjects.find((p) => p.id === selectedProject)
            if (project) {
              setSelectedProjectForModal(project)
              setProgressModalOpen(true)
            }
          }}
          onUploadDocument={() => {
            const project = allProjects.find((p) => p.id === selectedProject)
            if (project) {
              setSelectedProjectForModal(project)
              setDocumentModalOpen(true)
            }
          }}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] p-4">
      <header className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-[#6B21A8] rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">FL</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Fractal Ledger</h1>
              <p className="text-sm text-gray-600">
                Sistema Nacional de Transparencia Pública – Quipu Digital del Futuro
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm font-semibold text-[#6B21A8]">
                {authState.userData?.name || "Funcionario Público - Ministerio de Educación"}
              </div>
              <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                <span className="flex items-center space-x-1">
                  <span className="w-2 h-2 bg-[#00A884] rounded-full"></span>
                  <span className="font-semibold text-[#00A884]">Identidad Digital Verificada</span>
                </span>
              </div>
              <div className="text-xs text-gray-400 mt-1">Última sincronización: {lastSyncTime}</div>
            </div>
            <button
              onClick={handleManualSync}
              disabled={isSyncing}
              className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 transition-colors text-sm font-semibold flex items-center gap-2 disabled:opacity-50"
              title="Sincronizar datos"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
              Sincronizar
            </button>
            <button
              onClick={logout}
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm font-semibold"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-md p-4 text-center hover:shadow-lg transition-shadow">
          <div className="text-2xl font-bold text-[#6B21A8]">S/ 1,250M</div>
          <div className="text-xs text-gray-600">Presupuesto Total Gestionado</div>
          <div className="text-xs text-gray-400 mt-1">Monto total de obras bajo tu gestión</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 text-center hover:shadow-lg transition-shadow">
          <div className="text-2xl font-bold text-[#00A884]">24</div>
          <div className="text-xs text-gray-600">Obras Activas</div>
          <div className="text-xs text-gray-400 mt-1">Proyectos en ejecución</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 text-center hover:shadow-lg transition-shadow">
          <div className="text-2xl font-bold text-[#C1121F]">5</div>
          <div className="text-xs text-gray-600">Obras con Alertas</div>
          <div className="text-xs text-gray-400 mt-1">Alertas de validadores</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 text-center hover:shadow-lg transition-shadow">
          <div className="text-2xl font-bold text-[#FFC107]">3</div>
          <div className="text-xs text-gray-600">Validaciones Pendientes</div>
          <div className="text-xs text-gray-400 mt-1">En revisión técnica</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 text-center hover:shadow-lg transition-shadow">
          <div className="text-2xl font-bold text-[#00A884]">82%</div>
          <div className="text-xs text-gray-600">Índice de Cumplimiento</div>
          <div className="text-xs text-gray-400 mt-1">Cumplimiento global</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-2xl shadow-lg">
            <div className="flex border-b">
              {[
                { id: "mis-proyectos", label: "Mis Proyectos" },
                { id: "validaciones", label: "Validaciones" },
                { id: "documentos", label: "Documentos Oficiales" },
                { id: "alertas", label: "Alertas y Observaciones" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  className={`flex-1 py-4 px-6 font-semibold transition-colors ${
                    activeTab === tab.id
                      ? "text-[#6B21A8] border-b-2 border-[#6B21A8]"
                      : "text-gray-600 hover:text-[#6B21A8]"
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {activeTab === "mis-proyectos" && (
                <div>
                  <div className="sticky top-0 z-10 bg-white pb-4 mb-4 border-b border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-[#6B21A8]">Mis Proyectos</h3>
                      <p className="text-sm text-gray-600 italic">
                        Cada proyecto registrado genera un bloque génesis trazable. Tus acciones quedan selladas
                        digitalmente.
                      </p>
                    </div>

                    <div className="flex gap-3">
                      <Link
                        href="/dashboard/proyectos/nuevo"
                        className="bg-[#6B21A8] text-white py-2.5 px-4 rounded-lg text-sm font-semibold hover:bg-[#581C87] transition-colors flex items-center gap-2 shadow-md"
                      >
                        <Plus className="w-4 h-4" />
                        Nueva Obra / Proyecto Público
                      </Link>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Buscar por nombre o ubicación..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    {paginatedProjects.length === 0 ? (
                      <div className="text-center py-12">
                        <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                        <p className="text-lg font-semibold text-gray-600 mb-2">
                          {debouncedSearch
                            ? "No se encontraron proyectos con esos criterios."
                            : "No existen proyectos asignados actualmente."}
                        </p>
                        {debouncedSearch && (
                          <p className="text-sm text-gray-500">Intenta con otros términos de búsqueda.</p>
                        )}
                      </div>
                    ) : (
                      paginatedProjects.map((proyecto) => (
                        <div
                          key={proyecto.id}
                          className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold text-gray-800">{proyecto.nombre}</h4>
                                {hasValidatedBlocks(proyecto.id) && (
                                  <Shield className="w-4 h-4 text-green-600" title="Con validación verificada" />
                                )}
                              </div>
                              <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                                <span className="flex items-center gap-1">
                                  <Building2 className="w-4 h-4" />
                                  {proyecto.ubicacion}
                                </span>
                                <span className="font-semibold text-[#6B21A8]">{proyecto.presupuesto}</span>
                              </div>
                              <div className="flex flex-wrap gap-2 mb-3">
                                {proyecto.validadores.map((org, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-1 bg-purple-100 text-[#6B21A8] text-xs rounded font-medium"
                                  >
                                    {org}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(proyecto.estado)}`}
                            >
                              {getStatusText(proyecto.estado)}
                            </span>
                          </div>

                          <div className="mb-3">
                            <div className="flex justify-between text-sm text-gray-600 mb-1">
                              <span>Avance: {proyecto.avance}%</span>
                              <span className="capitalize">{proyecto.estado.replace("_", " ")}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-[#00A884] h-2 rounded-full transition-all"
                                style={{ width: `${proyecto.avance}%` }}
                              ></div>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => handleProjectClick(proyecto.id)}
                              className="flex-1 bg-[#6B21A8] text-white py-2 px-3 rounded-lg text-sm font-semibold hover:bg-[#581C87] transition-colors flex items-center justify-center gap-1"
                            >
                              <FileText className="w-4 h-4" />
                              Ver Detalle
                            </button>

                            <div className="relative">
                              <button
                                onClick={() => setOpenDropdown(openDropdown === proyecto.id ? null : proyecto.id)}
                                className="bg-gray-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-gray-700 transition-colors flex items-center gap-1"
                              >
                                Acciones
                                <ChevronDown className="w-4 h-4" />
                              </button>

                              {openDropdown === proyecto.id && (
                                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 z-20">
                                  <button
                                    onClick={() => {
                                      setSelectedProjectForModal(proyecto)
                                      setProgressModalOpen(true)
                                      setOpenDropdown(null)
                                    }}
                                    className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm font-medium text-gray-700 border-b border-gray-100"
                                  >
                                    <TrendingUp className="w-4 h-4 text-[#00A884]" />
                                    Actualizar Avance
                                  </button>
                                  <button
                                    onClick={() => {
                                      setSelectedProjectForModal(proyecto)
                                      setDocumentModalOpen(true)
                                      setOpenDropdown(null)
                                    }}
                                    className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm font-medium text-gray-700"
                                  >
                                    <Upload className="w-4 h-4 text-gray-600" />
                                    Subir Documento
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-600">
                        Mostrando {(currentPage - 1) * projectsPerPage + 1}–
                        {Math.min(currentPage * projectsPerPage, filteredProjects.length)} de {filteredProjects.length}{" "}
                        proyectos
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          disabled={currentPage === 1}
                          className="px-3 py-2 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          Anterior
                        </button>
                        <span className="px-4 py-2 text-sm font-medium text-gray-700">
                          Página {currentPage} de {totalPages}
                        </span>
                        <button
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          disabled={currentPage === totalPages}
                          className="px-3 py-2 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                        >
                          Siguiente
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "validaciones" && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-[#6B21A8]">Validaciones</h3>
                    <p className="text-sm text-gray-600 italic">
                      Las validaciones son gestionadas por los validadores asignados. El funcionario solo observa su
                      progreso.
                    </p>
                  </div>

                  <div className="flex gap-4 mb-6">
                    <select
                      value={validationStatusFilter || ""}
                      onChange={(e) => setValidationStatusFilter(e.target.value)}
                      className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
                    >
                      <option value="">Todos los estados</option>
                      <option value="pendiente">Pendiente</option>
                      <option value="revision">En Revisión</option>
                      <option value="aprobada">Aprobada</option>
                      <option value="rechazada">Rechazada</option>
                    </select>
                    <select
                      value={validationTypeFilter || ""}
                      onChange={(e) => setValidationTypeFilter(e.target.value)}
                      className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
                    >
                      <option value="">Todos los tipos</option>
                      <option value="tecnica">Técnica</option>
                      <option value="financiera">Financiera</option>
                      <option value="ciudadana">Ciudadana</option>
                    </select>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-purple-50 border-b-2 border-[#6B21A8]">
                        <tr>
                          <th className="text-left p-3 font-semibold text-gray-700">Proyecto</th>
                          <th className="text-left p-3 font-semibold text-gray-700">Tipo de Validación</th>
                          <th className="text-left p-3 font-semibold text-gray-700">Estado</th>
                          <th className="text-left p-3 font-semibold text-gray-700">Entidad</th>
                          <th className="text-left p-3 font-semibold text-gray-700">Última Actualización</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b hover:bg-gray-50">
                          <td className="p-3">Hospital Lima Norte</td>
                          <td className="p-3">Técnica</td>
                          <td className="p-3">
                            <span className="bg-green-100 text-[#00A884] px-2 py-1 rounded text-xs font-semibold">
                              Aprobada
                            </span>
                          </td>
                          <td className="p-3">Colegio de Ingenieros</td>
                          <td className="p-3 text-gray-600">Hace 2 días</td>
                        </tr>
                        <tr className="border-b hover:bg-gray-50">
                          <td className="p-3">Carretera Interoceánica</td>
                          <td className="p-3">Financiera</td>
                          <td className="p-3">
                            <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-semibold">
                              En Revisión
                            </span>
                          </td>
                          <td className="p-3">MEF</td>
                          <td className="p-3 text-gray-600">Hace 1 hora</td>
                        </tr>
                        <tr className="border-b hover:bg-gray-50">
                          <td className="p-3">Colegio Alto Andino</td>
                          <td className="p-3">Técnica</td>
                          <td className="p-3">
                            <span className="bg-red-100 text-[#C1121F] px-2 py-1 rounded text-xs font-semibold">
                              Rechazada
                            </span>
                          </td>
                          <td className="p-3">Contraloría</td>
                          <td className="p-3 text-gray-600">Hace 3 días</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-6 bg-purple-50 rounded-xl p-4 border border-purple-200">
                    <h4 className="font-semibold text-gray-800 mb-3">Validaciones Completadas por Entidad</h4>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>MEF</span>
                          <span className="font-semibold">18</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-[#6B21A8] h-2 rounded-full" style={{ width: "90%" }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Colegio de Ingenieros</span>
                          <span className="font-semibold">15</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-[#00A884] h-2 rounded-full" style={{ width: "75%" }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Contraloría</span>
                          <span className="font-semibold">12</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-[#FFC107] h-2 rounded-full" style={{ width: "60%" }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "documentos" && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-[#6B21A8]">Documentos Oficiales</h3>
                    <button
                      onClick={() => {
                        const target =
                          allProjects.find((p) => p.id === selectedProject) ??
                          paginatedProjects[0] ??
                          allProjects[0] ??
                          null
                        if (!target) return
                        setSelectedProjectForModal(target)
                        setDocumentModalOpen(true)
                      }}
                      className="bg-[#6B21A8] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#581C87] transition-colors"
                    >
                      Subir Documento Oficial
                    </button>
                  </div>

                  <p className="text-sm text-gray-600 italic mb-4">
                    Cada documento es verificado con su hash fractal de integridad. No puede ser modificado una vez
                    validado.
                  </p>

                  <div className="flex gap-4 mb-6">
                    <select
                      value={documentTypeFilter || ""}
                      onChange={(e) => setDocumentTypeFilter(e.target.value)}
                      className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
                    >
                      <option value="">Todos los tipos</option>
                      <option value="perfil">Perfil</option>
                      <option value="expediente">Expediente Técnico</option>
                      <option value="contrato">Contrato</option>
                      <option value="resolucion">Resolución</option>
                      <option value="informe">Informe</option>
                    </select>
                    <select
                      value={documentStatusFilter || ""}
                      onChange={(e) => setDocumentStatusFilter(e.target.value)}
                      className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
                    >
                      <option value="">Todos los estados</option>
                      <option value="validado">Validado</option>
                      <option value="pendiente">Pendiente</option>
                      <option value="observado">Observado</option>
                    </select>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-purple-50 border-b-2 border-[#6B21A8]">
                        <tr>
                          <th className="text-left p-3 font-semibold text-gray-700">Nombre</th>
                          <th className="text-left p-3 font-semibold text-gray-700">Tipo</th>
                          <th className="text-left p-3 font-semibold text-gray-700">Fecha</th>
                          <th className="text-left p-3 font-semibold text-gray-700">Estado</th>
                          <th className="text-left p-3 font-semibold text-gray-700">Hash</th>
                          <th className="text-left p-3 font-semibold text-gray-700">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b hover:bg-gray-50">
                          <td className="p-3">Expediente_Hospital_LimaNorte.pdf</td>
                          <td className="p-3">Expediente Técnico</td>
                          <td className="p-3 text-gray-600">15/01/2025</td>
                          <td className="p-3">
                            <span className="bg-green-100 text-[#00A884] px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 w-fit">
                              <span>🔒</span>
                              Validado
                            </span>
                          </td>
                          <td className="p-3 font-mono text-xs text-gray-600">a3f5...8d2c</td>
                          <td className="p-3">
                            <button className="text-[#6B21A8] hover:underline text-xs font-semibold">Ver</button>
                          </td>
                        </tr>
                        <tr className="border-b hover:bg-gray-50">
                          <td className="p-3">Contrato_Carretera_Interoceanica.pdf</td>
                          <td className="p-3">Contrato</td>
                          <td className="p-3 text-gray-600">12/01/2025</td>
                          <td className="p-3">
                            <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-semibold">
                              Pendiente
                            </span>
                          </td>
                          <td className="p-3 font-mono text-xs text-gray-600">b7e2...4f1a</td>
                          <td className="p-3">
                            <button className="text-[#6B21A8] hover:underline text-xs font-semibold">Ver</button>
                          </td>
                        </tr>
                        <tr className="border-b hover:bg-gray-50">
                          <td className="p-3">Informe_Colegio_AltoAndino.pdf</td>
                          <td className="p-3">Informe</td>
                          <td className="p-3 text-gray-600">08/01/2025</td>
                          <td className="p-3">
                            <span className="bg-red-100 text-[#C1121F] px-2 py-1 rounded text-xs font-semibold">
                              Observado
                            </span>
                          </td>
                          <td className="p-3 font-mono text-xs text-gray-600">c9d4...6e8b</td>
                          <td className="p-3">
                            <button className="text-[#6B21A8] hover:underline text-xs font-semibold">Ver</button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "alertas" && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-[#6B21A8]">Alertas y Observaciones</h3>
                  </div>

                  <p className="text-sm text-gray-600 italic mb-4">
                    Las alertas son generadas automáticamente por el sistema o por validadores. Cada evento queda
                    registrado en la Auditoría Fractal.
                  </p>

                  <div className="space-y-4">
                    <div className="border-l-4 border-[#C1121F] bg-red-50 rounded-r-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-[#C1121F]">Sobreprecio Detectado - Colegio Alto Andino</h4>
                          <p className="text-sm text-gray-700 mt-1">
                            Diferencia de +35% respecto al precio de mercado en materiales de construcción
                          </p>
                        </div>
                        <span className="bg-[#C1121F] text-white px-3 py-1 rounded-full text-xs font-semibold">
                          CRÍTICO
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-600 mt-3">
                        <span>Tipo: Financiera</span>
                        <span>Emisor: Sistema Automático</span>
                        <span>Fecha: 18/01/2025</span>
                        <span className="bg-red-100 text-[#C1121F] px-2 py-1 rounded text-xs font-semibold">
                          Abierta
                        </span>
                      </div>
                      <button className="mt-3 text-[#6B21A8] hover:underline text-sm font-semibold">
                        Ver detalle completo
                      </button>
                    </div>

                    <div className="border-l-4 border-[#FFC107] bg-yellow-50 rounded-r-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-yellow-800">
                            Retraso en Cronograma - Carretera Interoceánica
                          </h4>
                          <p className="text-sm text-gray-700 mt-1">
                            El proyecto presenta un retraso de 22 días respecto al cronograma aprobado
                          </p>
                        </div>
                        <span className="bg-[#FFC107] text-gray-800 px-3 py-1 rounded-full text-xs font-semibold">
                          ALERTA
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-600 mt-3">
                        <span>Tipo: Plazo</span>
                        <span>Emisor: Validador Técnico</span>
                        <span>Fecha: 16/01/2025</span>
                        <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-semibold">
                          En proceso
                        </span>
                      </div>
                      <button className="mt-3 text-[#6B21A8] hover:underline text-sm font-semibold">
                        Ver detalle completo
                      </button>
                    </div>

                    <div className="border-l-4 border-[#00A884] bg-green-50 rounded-r-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-[#00A884]">
                            Documentación Completada - Hospital Lima Norte
                          </h4>
                          <p className="text-sm text-gray-700 mt-1">
                            Todos los documentos técnicos han sido validados y sellados digitalmente
                          </p>
                        </div>
                        <span className="bg-[#00A884] text-white px-3 py-1 rounded-full text-xs font-semibold">
                          RESUELTA
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-600 mt-3">
                        <span>Tipo: Técnica</span>
                        <span>Emisor: Colegio de Ingenieros</span>
                        <span>Fecha: 14/01/2025</span>
                        <span className="bg-green-100 text-[#00A884] px-2 py-1 rounded text-xs font-semibold">
                          Resuelta
                        </span>
                      </div>
                      <button className="mt-3 text-[#6B21A8] hover:underline text-sm font-semibold">
                        Ver detalle completo
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {selectedProjectForModal && (
        <>
          <UpdateProgressModal
            isOpen={progressModalOpen}
            onClose={() => setProgressModalOpen(false)}
            projectId={String(selectedProjectForModal.id)}
            projectName={selectedProjectForModal.nombre}
            currentProgress={selectedProjectForModal.avance}
            onUpdate={handleUpdateProgress}
          />

          <DocumentUploadModal
            isOpen={documentModalOpen}
            onClose={() => setDocumentModalOpen(false)}
            projectId={String(selectedProjectForModal.id)}
            onUpload={handleUploadDocument}
          />
        </>
      )}
    </div>
  )
}
