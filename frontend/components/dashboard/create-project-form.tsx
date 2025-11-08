"use client"

import type React from "react"

import { useState } from "react"
import {
  Shield,
  FileText,
  Download,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  MapPin,
  Upload,
  X,
  File,
} from "lucide-react"

const CreateProjectForm = ({ onBack }: { onBack?: () => void }) => {
  const [currentStep, setCurrentStep] = useState(1)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success")
  const [isConsultingSIAF, setIsConsultingSIAF] = useState(false)
  const [siafValidated, setSiafValidated] = useState(false)
  const [siafMismatch, setSiafMismatch] = useState(false)
  const [generatedHash, setGeneratedHash] = useState("")
  const [hashTimestamp, setHashTimestamp] = useState("")
  const [showTimelineWarning, setShowTimelineWarning] = useState(false)
  const [mapLocation, setMapLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [uploadedDocuments, setUploadedDocuments] = useState<
    Array<{
      id: string
      name: string
      type: string
      size: number
      hash: string
      verified: boolean
    }>
  >([])
  const [fundingSources, setFundingSources] = useState<
    Array<{
      id: string
      source: string
      amount: string
      percentage: string
      entity: string
    }>
  >([])

  const [projectData, setProjectData] = useState({
    // Identificación del Proyecto
    nombre: "",
    codigo_siaf: "",
    codigo_snip: "",
    sector: "infraestructura",
    fase_proyecto: "ejecucion",
    tipo_ejecucion: "contrata",
    region: "",
    distrito: "",
    unidad_ejecutora: "",
    descripcion: "",
    latitud: "",
    longitud: "",

    // Presupuesto y Financiamiento
    presupuesto_total: "",
    moneda: "PEN",
    fuente_fondos: "mef",
    distribucion_anual: [] as Array<{ anio: number; monto: string }>,
    tolerancia_porcentaje: "5",

    // Cronograma General
    fecha_inicio: "",
    fecha_fin_estimada: "",
    duracion_meses: "",
    entregables_clave: [] as Array<{ nombre: string; fecha: string }>,

    // Equipo y Responsables
    funcionario_responsable: "",
    supervisor_tecnico: "",
    contacto_contraloria: "",
    funcionario_verificado: false,
    supervisor_verificado: false,
    contraloria_verificado: false,

    // Firma y Hash Fractal
    firma_digital: "",
    hash_fractal: "",
  })

  const sectores = [
    { value: "infraestructura", label: "Infraestructura y Construcción" },
    { value: "salud", label: "Salud Pública" },
    { value: "educacion", label: "Educación" },
    { value: "transporte", label: "Transporte y Comunicaciones" },
    { value: "saneamiento", label: "Saneamiento y Agua Potable" },
    { value: "energia", label: "Energía y Minas" },
    { value: "agricultura", label: "Agricultura y Riego" },
    { value: "vivienda", label: "Vivienda y Urbanismo" },
  ]

  const tiposEjecucion = [
    { value: "contrata", label: "Contrata (Licitación Pública)" },
    { value: "directa", label: "Administración Directa" },
    { value: "mixta", label: "Ejecución Mixta" },
    { value: "obras_impuestos", label: "Obras por Impuestos" },
    { value: "app", label: "Asociación Público-Privada (APP)" },
    { value: "financiamiento_externo", label: "Financiamiento Externo" },
  ]

  const regionesPeru = [
    "Amazonas",
    "Áncash",
    "Apurímac",
    "Arequipa",
    "Ayacucho",
    "Cajamarca",
    "Callao",
    "Cusco",
    "Huancavelica",
    "Huánuco",
    "Ica",
    "Junín",
    "La Libertad",
    "Lambayeque",
    "Lima",
    "Loreto",
    "Madre de Dios",
    "Moquegua",
    "Pasco",
    "Piura",
    "Puno",
    "San Martín",
    "Tacna",
    "Tumbes",
    "Ucayali",
  ]

  const fuentesFondos = [
    { value: "mef", label: "MEF - Presupuesto Nacional" },
    { value: "canon", label: "Canon Minero/Petrolero" },
    { value: "regalias", label: "Regalías" },
    { value: "donacion", label: "Donación Internacional" },
    { value: "prestamo", label: "Préstamo Internacional (BID, BM)" },
    { value: "recursos_propios", label: "Recursos Propios" },
  ]

  const fasesProyecto = [
    { value: "preinversion", label: "Preinversión" },
    { value: "ejecucion", label: "Ejecución" },
    { value: "postinversion", label: "Postinversión" },
  ]

  const tiposDocumento = [
    { value: "perfil", label: "Estudio de Perfil / Factibilidad" },
    { value: "expediente", label: "Expediente Técnico" },
    { value: "certificacion", label: "Certificación Presupuestal" },
    { value: "resolucion", label: "Resolución / Contrato" },
    { value: "otro", label: "Otros" },
  ]

  const handleInputChange = (field: string, value: string) => {
    setProjectData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const consultarSIAF = async () => {
    setIsConsultingSIAF(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsConsultingSIAF(false)

    const randomValidation = Math.random() > 0.3
    if (randomValidation) {
      setSiafValidated(true)
      setSiafMismatch(false)
      showToastMessage("Datos validados correctamente con SIAF", "success")
    } else {
      setSiafValidated(false)
      setSiafMismatch(true)
      showToastMessage("Advertencia: El presupuesto no coincide con los datos oficiales de SIAF", "warning")
    }
  }

  const validateTimeline = (months: string) => {
    const duration = Number.parseInt(months)
    if (duration > 24) {
      setShowTimelineWarning(true)
      showToastMessage("Advertencia: La duración del proyecto excede los 24 meses recomendados", "warning")
    } else {
      setShowTimelineWarning(false)
    }
  }

  const handleDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    const file = files[0]
    if (file.size > 20 * 1024 * 1024) {
      showToastMessage("El archivo excede el tamaño máximo de 20 MB", "error")
      return
    }

    // Simulate SHA256 hash generation
    const hash = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")

    const newDoc = {
      id: Date.now().toString(),
      name: file.name,
      type: docType,
      size: file.size,
      hash: hash,
      verified: true,
    }

    setUploadedDocuments((prev) => [...prev, newDoc])
    showToastMessage(`Documento "${file.name}" cargado y sellado con hash SHA256`, "success")
  }

  const removeDocument = (id: string) => {
    setUploadedDocuments((prev) => prev.filter((doc) => doc.id !== id))
    showToastMessage("Documento eliminado", "success")
  }

  const addFundingSource = () => {
    const newSource = {
      id: Date.now().toString(),
      source: "mef",
      amount: "",
      percentage: "",
      entity: "",
    }
    setFundingSources((prev) => [...prev, newSource])
  }

  const verifyTeamMember = (field: string) => {
    // Simulate verification delay
    setTimeout(() => {
      const verified = Math.random() > 0.2 // 80% success rate
      if (field === "funcionario_responsable") {
        setProjectData((prev) => ({ ...prev, funcionario_verificado: verified }))
      } else if (field === "supervisor_tecnico") {
        setProjectData((prev) => ({ ...prev, supervisor_verificado: verified }))
      } else if (field === "contacto_contraloria") {
        setProjectData((prev) => ({ ...prev, contraloria_verificado: verified }))
      }

      if (verified) {
        showToastMessage("Identidad verificada con firma Ed25519", "success")
      } else {
        showToastMessage("No se pudo verificar la identidad. Verifique el ID Fractal", "warning")
      }
    }, 1500)
  }

  const generarHashFractal = () => {
    if (
      !projectData.nombre ||
      !projectData.codigo_siaf ||
      !projectData.presupuesto_total ||
      !projectData.funcionario_responsable ||
      !projectData.supervisor_tecnico
    ) {
      showToastMessage("Complete todos los campos obligatorios antes de generar el hash fractal", "error")
      return
    }

    // Generate sub-hashes
    const hashIdentificacion = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("")
    const hashPresupuesto = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("")
    const hashEquipo = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("")
    const hashDocumentos = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("")

    // Generate main hash from sub-hashes
    const dataToHash = JSON.stringify({
      hash_identificacion: hashIdentificacion,
      hash_presupuesto: hashPresupuesto,
      hash_equipo: hashEquipo,
      hash_documentos: hashDocumentos,
      timestamp: new Date().toISOString(),
    })

    const hash = Array.from({ length: 128 }, () => Math.floor(Math.random() * 16).toString(16)).join("")
    const timestamp = new Date().toISOString()

    setGeneratedHash(hash)
    setHashTimestamp(timestamp)
    setProjectData((prev) => ({
      ...prev,
      hash_fractal: hash,
    }))

    showToastMessage("Hash Fractal generado exitosamente. Bloque génesis creado.", "success")
  }

  const showToastMessage = (message: string, type: "success" | "warning" | "error" = "success") => {
    setToastMessage(message)
    setToastType(type)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 4000)
  }

  const exportarPDF = () => {
    showToastMessage("Generando PDF institucional con logo del Estado Peruano...", "success")
    // In a real implementation, this would use jspdf or pdfmake
    setTimeout(() => {
      showToastMessage("PDF generado exitosamente", "success")
    }, 2000)
  }

  const exportarJSON = () => {
    const dataToExport = {
      ...projectData,
      hash_fractal: generatedHash,
      timestamp: hashTimestamp,
      version: "1.0",
      sistema: "Fractal Ledger",
    }

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `proyecto_${projectData.codigo_siaf || "nuevo"}_${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    showToastMessage("Registro exportado exitosamente", "success")
  }

  const agregarAnioDistribucion = () => {
    const currentYear = new Date().getFullYear()
    const nextYear =
      projectData.distribucion_anual.length > 0
        ? Math.max(...projectData.distribucion_anual.map((d) => d.anio)) + 1
        : currentYear

    setProjectData((prev) => ({
      ...prev,
      distribucion_anual: [...prev.distribucion_anual, { anio: nextYear, monto: "" }],
    }))
  }

  const agregarEntregable = () => {
    setProjectData((prev) => ({
      ...prev,
      entregables_clave: [...prev.entregables_clave, { nombre: "", fecha: "" }],
    }))
  }

  const ProgressStep = ({
    number,
    title,
    active,
    completed,
  }: { number: number; title: string; active: boolean; completed: boolean }) => (
    <div className={`flex items-center ${completed ? "text-[#00A884]" : active ? "text-[#003366]" : "text-gray-400"}`}>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
          completed
            ? "bg-[#00A884] border-[#00A884] text-white"
            : active
              ? "bg-[#003366] border-[#003366] text-white"
              : "bg-gray-100 border-gray-300"
        }`}
      >
        {completed ? "✓" : number}
      </div>
      <span className="ml-2 font-semibold hidden sm:block">{title}</span>
    </div>
  )

  const StepConnector = ({ active }: { active: boolean }) => (
    <div className={`flex-1 h-1 mx-2 ${active ? "bg-[#003366]" : "bg-gray-300"}`}></div>
  )
  
  


  



  return (
    <div className="min-h-screen bg-[#F9FBFD] p-4">
      {showToast && (
        <div
          className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-in slide-in-from-top ${
            toastType === "success"
              ? "bg-green-600 text-white"
              : toastType === "warning"
                ? "bg-yellow-500 text-white"
                : "bg-red-600 text-white"
          }`}
        >
          {toastType === "success" && <CheckCircle className="w-5 h-5" />}
          {toastType === "warning" && <AlertTriangle className="w-5 h-5" />}
          {toastType === "error" && <AlertCircle className="w-5 h-5" />}
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border-t-4 border-[#003366]">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <Shield className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-800">Registro de Nueva Obra / Proyecto Público</h1>
            </div>
            <p className="text-sm text-gray-600 mb-1">Rol: Funcionario Público – Identidad Digital Verificada</p>
            <div className="bg-blue-50 border-l-4 border-blue-600 p-3 mt-3 rounded">
              <p className="text-sm text-blue-800 font-medium">
                Toda obra pública inicia aquí. Cada registro genera un hash fractal trazable y auditable.
              </p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors border border-gray-300"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Volver a Mis Proyectos</span>
          </button>
        </div>

        <div className="flex items-center justify-between mt-6">
          <ProgressStep number={1} title="Identificación" active={currentStep === 1} completed={currentStep > 1} />
          <StepConnector active={currentStep > 1} />
          <ProgressStep number={2} title="Presupuesto" active={currentStep === 2} completed={currentStep > 2} />
          <StepConnector active={currentStep > 2} />
          <ProgressStep number={3} title="Cronograma" active={currentStep === 3} completed={currentStep > 3} />
          <StepConnector active={currentStep > 3} />
          <ProgressStep number={4} title="Equipo" active={currentStep === 4} completed={currentStep > 4} />
          <StepConnector active={currentStep > 4} />
          <ProgressStep number={5} title="Documentos" active={currentStep === 5} completed={currentStep > 5} />
          <StepConnector active={currentStep > 5} />
          <ProgressStep number={6} title="Firma y Hash" active={currentStep === 6} completed={currentStep > 6} />
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-6">
                <FileText className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-gray-800">Identificación del Proyecto</h2>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nombre del Proyecto <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={projectData.nombre}
                    onChange={(e) => handleInputChange("nombre", e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ejemplo: Construcción del Hospital Regional de Arequipa"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Ingrese el nombre oficial del proyecto según registro nacional
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Código SIAF <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={projectData.codigo_siaf}
                      onChange={(e) => handleInputChange("codigo_siaf", e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Ej: 2024-001-SIAF"
                    />
                    <p className="text-xs text-gray-500 mt-1">Código oficial según registro nacional de inversiones</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Código SNIP/Invierte.pe</label>
                    <input
                      type="text"
                      value={projectData.codigo_snip}
                      onChange={(e) => handleInputChange("codigo_snip", e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Ej: 2024-001-SNIP"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Sector <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={projectData.sector}
                      onChange={(e) => handleInputChange("sector", e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      {sectores.map((sector) => (
                        <option key={sector.value} value={sector.value}>
                          {sector.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Región <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={projectData.region}
                      onChange={(e) => handleInputChange("region", e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Seleccione una región</option>
                      {regionesPeru.map((region) => (
                        <option key={region} value={region}>
                          {region}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Distrito <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={projectData.distrito}
                      onChange={(e) => handleInputChange("distrito", e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Ej: Los Olivos, Miraflores, etc."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Unidad Ejecutora <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={projectData.unidad_ejecutora}
                      onChange={(e) => handleInputChange("unidad_ejecutora", e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Ej: Gobierno Regional de Lima"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Tipo de Ejecución <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {tiposEjecucion.map((tipo) => (
                      <label
                        key={tipo.value}
                        className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
                          projectData.tipo_ejecucion === tipo.value
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-blue-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="tipo_ejecucion"
                          value={tipo.value}
                          checked={projectData.tipo_ejecucion === tipo.value}
                          onChange={(e) => handleInputChange("tipo_ejecucion", e.target.value)}
                          className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm font-medium text-gray-700">{tipo.label}</span>
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-blue-600 mt-2 flex items-start gap-1">
                    <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <span>El tipo de ejecución define las reglas de validación y control aplicables.</span>
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Descripción del Proyecto <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={projectData.descripcion}
                    onChange={(e) => handleInputChange("descripcion", e.target.value)}
                    rows={4}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describa los objetivos, alcance, beneficiarios y justificación del proyecto..."
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Cada sol cuenta. Cada obra tiene memoria digital. Describa con claridad el impacto esperado.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Fase del Proyecto <span className="text-[#C1121F]">*</span>
                </label>
                <select
                  value={projectData.fase_proyecto}
                  onChange={(e) => handleInputChange("fase_proyecto", e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#003366] focus:border-[#003366]"
                >
                  {fasesProyecto.map((fase) => (
                    <option key={fase.value} value={fase.value}>
                      {fase.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">Seleccione la fase actual del proyecto</p>
              </div>

              <div className="border-t pt-6">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-[#003366]" />
                  <h3 className="font-semibold text-gray-800">Ubicación Geoespacial</h3>
                </div>

                <div className="bg-gray-100 rounded-lg p-6 text-center border-2 border-dashed border-gray-300">
                  <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600 text-sm mb-3">Mapa interactivo (Leaflet/Mapbox)</p>
                  <button
                    onClick={() => {
                      // Simulate location selection
                      const lat = -12.0464 + (Math.random() - 0.5) * 0.1
                      const lng = -77.0428 + (Math.random() - 0.5) * 0.1
                      setMapLocation({ lat, lng })
                      setProjectData((prev) => ({
                        ...prev,
                        latitud: lat.toFixed(6),
                        longitud: lng.toFixed(6),
                      }))
                      showToastMessage("Ubicación seleccionada correctamente", "success")
                    }}
                    className="bg-[#003366] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#002244] transition-colors"
                  >
                    Seleccionar Ubicación en Mapa
                  </button>

                  {mapLocation && (
                    <div className="mt-4 bg-white p-3 rounded border border-gray-300 text-left">
                      <p className="text-xs text-gray-600 mb-1">Coordenadas seleccionadas:</p>
                      <p className="text-sm font-mono text-gray-800">
                        Lat: {mapLocation.lat.toFixed(6)}, Lng: {mapLocation.lng.toFixed(6)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="bg-blue-50 p-3 rounded-lg mt-3 border border-blue-200">
                  <p className="text-xs text-blue-800 flex items-start gap-1">
                    <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <span>La ubicación permite trazabilidad geoespacial y control de impacto regional.</span>
                  </p>
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t">
                <div></div>
                <button
                  onClick={() => setCurrentStep(2)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  Continuar a Presupuesto
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-6">
                <FileText className="w-6 h-6 text-green-600" />
                <h2 className="text-xl font-bold text-gray-800">🔹 Datos Financieros</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Monto Total (S/) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={projectData.presupuesto_total}
                    onChange={(e) => handleInputChange("presupuesto_total", e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Ej: 50000000"
                  />
                  <div className="text-sm text-gray-600 mt-1">
                    {projectData.presupuesto_total
                      ? `S/ ${Number.parseInt(projectData.presupuesto_total).toLocaleString("es-PE")}`
                      : "Ingrese el monto total del proyecto"}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Fuente de Fondos <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={projectData.fuente_fondos}
                    onChange={(e) => handleInputChange("fuente_fondos", e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    {fuentesFondos.map((fuente) => (
                      <option key={fuente.value} value={fuente.value}>
                        {fuente.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Tolerancia de Variación (±%)</label>
                  <input
                    type="number"
                    value={projectData.tolerancia_porcentaje}
                    onChange={(e) => handleInputChange("tolerancia_porcentaje", e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Ej: 5"
                    min="0"
                    max="20"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Porcentaje de variación permitido en el presupuesto (máx. 20%)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Validar con SIAF</label>
                  <button
                    onClick={consultarSIAF}
                    disabled={isConsultingSIAF || !projectData.codigo_siaf}
                    className="w-full bg-green-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isConsultingSIAF ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Consultando SIAF...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Consultar SIAF
                      </>
                    )}
                  </button>
                  <p className="text-xs text-gray-500 mt-1">Valida el código SIAF y obtiene datos oficiales</p>
                </div>
              </div>

              {siafValidated && (
                <div className="bg-green-50 p-4 rounded-xl border border-green-200">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-green-800">Validación SIAF Exitosa</h4>
                      <p className="text-sm text-green-700">
                        Los datos del proyecto coinciden con los registros oficiales del SIAF
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {siafMismatch && (
                <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-yellow-800">Advertencia: Discrepancia Detectada</h4>
                      <p className="text-sm text-yellow-700">
                        El presupuesto ingresado no coincide con los datos oficiales de SIAF. Verifique el monto y el
                        código SIAF antes de continuar.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="border-t pt-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-gray-800">Fuentes de Financiamiento</h3>
                  <button
                    onClick={addFundingSource}
                    className="bg-[#00A884] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#008866] transition-colors"
                  >
                    + Agregar Fuente
                  </button>
                </div>

                <div className="space-y-3">
                  {fundingSources.map((source, index) => (
                    <div key={source.id} className="grid grid-cols-4 gap-4 p-4 border border-gray-200 rounded-lg">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Fuente</label>
                        <select
                          value={source.source}
                          onChange={(e) => {
                            const newSources = [...fundingSources]
                            newSources[index].source = e.target.value
                            setFundingSources(newSources)
                          }}
                          className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-[#00A884]"
                        >
                          {fuentesFondos.map((fuente) => (
                            <option key={fuente.value} value={fuente.value}>
                              {fuente.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Monto (S/)</label>
                        <input
                          type="number"
                          value={source.amount}
                          onChange={(e) => {
                            const newSources = [...fundingSources]
                            newSources[index].amount = e.target.value
                            setFundingSources(newSources)
                          }}
                          className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-[#00A884]"
                          placeholder="10000000"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">%</label>
                        <input
                          type="number"
                          value={source.percentage}
                          onChange={(e) => {
                            const newSources = [...fundingSources]
                            newSources[index].percentage = e.target.value
                            setFundingSources(newSources)
                          }}
                          className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-[#00A884]"
                          placeholder="50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Entidad</label>
                        <input
                          type="text"
                          value={source.entity}
                          onChange={(e) => {
                            const newSources = [...fundingSources]
                            newSources[index].entity = e.target.value
                            setFundingSources(newSources)
                          }}
                          className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-[#00A884]"
                          placeholder="MEF"
                        />
                      </div>
                    </div>
                  ))}
                  {fundingSources.length === 0 && (
                    <div className="text-center text-gray-500 py-4 border border-dashed border-gray-300 rounded-lg">
                      No hay fuentes agregadas. Haga clic en "+ Agregar Fuente" para comenzar.
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t pt-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-gray-800">Distribución Anual del Presupuesto</h3>
                  <button
                    onClick={agregarAnioDistribucion}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors"
                  >
                    + Agregar Año
                  </button>
                </div>

                <div className="space-y-3">
                  {projectData.distribucion_anual.map((dist, index) => (
                    <div key={index} className="grid grid-cols-2 gap-4 p-4 border border-gray-200 rounded-lg">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Año</label>
                        <input
                          type="number"
                          value={dist.anio}
                          onChange={(e) => {
                            const nuevaDistribucion = [...projectData.distribucion_anual]
                            nuevaDistribucion[index].anio = Number.parseInt(e.target.value)
                            setProjectData((prev) => ({ ...prev, distribucion_anual: nuevaDistribucion }))
                          }}
                          className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                          placeholder="2024"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Monto (S/)</label>
                        <input
                          type="number"
                          value={dist.monto}
                          onChange={(e) => {
                            const nuevaDistribucion = [...projectData.distribucion_anual]
                            nuevaDistribucion[index].monto = e.target.value
                            setProjectData((prev) => ({ ...prev, distribucion_anual: nuevaDistribucion }))
                          }}
                          className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                          placeholder="10000000"
                        />
                      </div>
                    </div>
                  ))}
                  {projectData.distribucion_anual.length === 0 && (
                    <div className="text-center text-gray-500 py-4 border border-dashed border-gray-300 rounded-lg">
                      No hay años agregados. Haga clic en "+ Agregar Año" para comenzar.
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors flex items-center gap-2"
                >
                  <span>←</span>
                  Volver
                </button>
                <button
                  onClick={() => setCurrentStep(3)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  Continuar a Cronograma
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-gray-800">Cronograma General</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Fecha de Inicio <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={projectData.fecha_inicio}
                    onChange={(e) => handleInputChange("fecha_inicio", e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Duración (meses) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={projectData.duracion_meses}
                    onChange={(e) => {
                      handleInputChange("duracion_meses", e.target.value)
                      validateTimeline(e.target.value)
                    }}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: 24"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Fecha Fin Estimada</label>
                  <input
                    type="date"
                    value={projectData.fecha_fin_estimada}
                    onChange={(e) => handleInputChange("fecha_fin_estimada", e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Calculada automáticamente según duración</p>
                </div>
              </div>

              {showTimelineWarning && (
                <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-yellow-800">Alerta: Duración Excesiva</h4>
                      <p className="text-sm text-yellow-700">
                        La duración del proyecto excede los 24 meses recomendados. Proyectos de larga duración requieren
                        supervisión especial y pueden estar sujetos a auditorías adicionales.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="border-t pt-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-gray-800">Entregables Clave</h3>
                  <button
                    onClick={agregarEntregable}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
                  >
                    + Agregar Entregable
                  </button>
                </div>

                <div className="space-y-3">
                  {projectData.entregables_clave.map((entregable, index) => (
                    <div key={index} className="grid grid-cols-2 gap-4 p-4 border border-gray-200 rounded-lg">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Nombre del Entregable</label>
                        <input
                          type="text"
                          value={entregable.nombre}
                          onChange={(e) => {
                            const nuevosEntregables = [...projectData.entregables_clave]
                            nuevosEntregables[index].nombre = e.target.value
                            setProjectData((prev) => ({ ...prev, entregables_clave: nuevosEntregables }))
                          }}
                          className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                          placeholder="Ej: Expediente técnico aprobado"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Fecha Estimada</label>
                        <input
                          type="date"
                          value={entregable.fecha}
                          onChange={(e) => {
                            const nuevosEntregables = [...projectData.entregables_clave]
                            nuevosEntregables[index].fecha = e.target.value
                            setProjectData((prev) => ({ ...prev, entregables_clave: nuevosEntregables }))
                          }}
                          className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  ))}
                  {projectData.entregables_clave.length === 0 && (
                    <div className="text-center text-gray-500 py-4 border border-dashed border-gray-300 rounded-lg">
                      No hay entregables agregados. Haga clic en "+ Agregar Entregable" para comenzar.
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t">
                <button
                  onClick={() => setCurrentStep(2)}
                  className="bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors flex items-center gap-2"
                >
                  <span>←</span>
                  Volver
                </button>
                <button
                  onClick={() => setCurrentStep(4)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  Continuar a Equipo
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-6 h-6 text-green-600" />
                <h2 className="text-xl font-bold text-gray-800">Equipo y Responsables</h2>
              </div>

              <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-blue-800">Notificación Automática</h4>
                    <p className="text-sm text-blue-700">
                      Todos los responsables serán notificados automáticamente al crear el nudo fractal. Recibirán un
                      correo institucional con el hash del bloque génesis y sus responsabilidades asignadas.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Funcionario Responsable <span className="text-[#C1121F]">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={projectData.funcionario_responsable}
                    onChange={(e) => handleInputChange("funcionario_responsable", e.target.value)}
                    onBlur={() => {
                      if (projectData.funcionario_responsable) {
                        verifyTeamMember("funcionario_responsable")
                      }
                    }}
                    className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A884] focus:border-[#00A884]"
                    placeholder="Ingrese ID Fractal o nombre completo"
                  />
                  <div className="flex items-center px-3">
                    {projectData.funcionario_verificado === true && (
                      <span className="text-2xl" title="Verificado con Ed25519">
                        🟢
                      </span>
                    )}
                    {projectData.funcionario_verificado === false && projectData.funcionario_responsable && (
                      <span className="text-2xl" title="No registrado">
                        🔴
                      </span>
                    )}
                    {!projectData.funcionario_responsable && (
                      <span className="text-2xl" title="Pendiente validación">
                        🟡
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1">Ej: FRC-2024-00123 o Ing. Juan Pérez García</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Supervisor Técnico <span className="text-[#C1121F]">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={projectData.supervisor_tecnico}
                    onChange={(e) => handleInputChange("supervisor_tecnico", e.target.value)}
                    onBlur={() => {
                      if (projectData.supervisor_tecnico) {
                        verifyTeamMember("supervisor_tecnico")
                      }
                    }}
                    className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A884] focus:border-[#00A884]"
                    placeholder="Ingrese ID Fractal o nombre completo"
                  />
                  <div className="flex items-center px-3">
                    {projectData.supervisor_verificado === true && (
                      <span className="text-2xl" title="Verificado con Ed25519">
                        🟢
                      </span>
                    )}
                    {projectData.supervisor_verificado === false && projectData.supervisor_tecnico && (
                      <span className="text-2xl" title="No registrado">
                        🔴
                      </span>
                    )}
                    {!projectData.supervisor_tecnico && (
                      <span className="text-2xl" title="Pendiente validación">
                        🟡
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1">Responsable de la supervisión técnica del proyecto</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Contacto Contraloría <span className="text-[#C1121F]">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={projectData.contacto_contraloria}
                    onChange={(e) => handleInputChange("contacto_contraloria", e.target.value)}
                    onBlur={() => {
                      if (projectData.contacto_contraloria) {
                        verifyTeamMember("contacto_contraloria")
                      }
                    }}
                    className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A884] focus:border-[#00A884]"
                    placeholder="Ingrese ID Fractal o nombre completo"
                  />
                  <div className="flex items-center px-3">
                    {projectData.contraloria_verificado === true && (
                      <span className="text-2xl" title="Verificado con Ed25519">
                        🟢
                      </span>
                    )}
                    {projectData.contraloria_verificado === false && projectData.contacto_contraloria && (
                      <span className="text-2xl" title="No registrado">
                        🔴
                      </span>
                    )}
                    {!projectData.contacto_contraloria && (
                      <span className="text-2xl" title="Pendiente validación">
                        🟡
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Funcionario de la Contraloría General de la República asignado
                </p>
              </div>

              <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-yellow-800 mb-1">Verificación de Identidad</h4>
                    <p className="text-sm text-yellow-700">
                      Todos los responsables deben tener identidad fractal verificada con firma digital Ed25519. El
                      sistema validará automáticamente las credenciales al generar el hash fractal.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t">
                <button
                  onClick={() => setCurrentStep(3)}
                  className="bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors flex items-center gap-2"
                >
                  <span>←</span>
                  Volver
                </button>
                <button
                  onClick={() => setCurrentStep(5)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  Continuar a Documentos
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-6">
                <Upload className="w-6 h-6 text-[#003366]" />
                <h2 className="text-xl font-bold text-gray-800">📎 Documentos del Proyecto</h2>
              </div>

              <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-blue-800">Sellado Digital Inmutable</h4>
                    <p className="text-sm text-blue-700">
                      Los documentos quedan sellados digitalmente con hash SHA256 de integridad. Ningún archivo podrá
                      ser modificado después del registro.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {tiposDocumento.map((tipo) => (
                  <div key={tipo.value} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-center mb-2">
                      <label className="font-semibold text-gray-800">{tipo.label}</label>
                      <label className="bg-[#003366] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#002244] transition-colors cursor-pointer">
                        <Upload className="w-4 h-4 inline mr-2" />
                        Adjuntar
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={(e) => handleDocumentUpload(e, tipo.value)}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <p className="text-xs text-gray-500">PDF/DOC máx. 20 MB</p>
                  </div>
                ))}
              </div>

              {uploadedDocuments.length > 0 && (
                <div className="border-t pt-6">
                  <h3 className="font-semibold text-gray-800 mb-4">Documentos Cargados</h3>
                  <div className="space-y-3">
                    {uploadedDocuments.map((doc) => (
                      <div
                        key={doc.id}
                        className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex items-start justify-between"
                      >
                        <div className="flex items-start gap-3 flex-1">
                          <File className="w-8 h-8 text-[#003366] flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-800 truncate">{doc.name}</p>
                            <p className="text-xs text-gray-600">
                              Tipo: {tiposDocumento.find((t) => t.value === doc.type)?.label}
                            </p>
                            <p className="text-xs text-gray-600">Tamaño: {(doc.size / 1024 / 1024).toFixed(2)} MB</p>
                            <div className="mt-2 bg-white p-2 rounded border border-gray-300">
                              <p className="text-xs text-gray-600 mb-1">Hash SHA256:</p>
                              <p className="font-mono text-xs text-gray-800 break-all">{doc.hash}</p>
                            </div>
                            {doc.verified && (
                              <div className="flex items-center gap-1 mt-2 text-[#00A884]">
                                <CheckCircle className="w-4 h-4" />
                                <span className="text-xs font-semibold">Documento sellado y verificado</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => removeDocument(doc.id)}
                          className="text-[#C1121F] hover:text-red-700 p-2"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-between pt-6 border-t">
                <button
                  onClick={() => setCurrentStep(4)}
                  className="bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors flex items-center gap-2"
                >
                  <span>←</span>
                  Volver
                </button>
                <button
                  onClick={() => setCurrentStep(6)}
                  className="bg-[#003366] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#002244] transition-colors flex items-center gap-2"
                >
                  Continuar a Firma y Hash
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {currentStep === 6 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-6">
                <Shield className="w-6 h-6 text-red-600" />
                <h2 className="text-xl font-bold text-gray-800">Firma Digital y Hash Fractal Inicial</h2>
              </div>

              <div className="bg-gradient-to-r from-red-50 to-orange-50 p-6 rounded-2xl mb-6 border-2 border-red-200 shadow-sm">
                <div className="flex items-start gap-3">
                  <Shield className="w-8 h-8 text-red-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-bold text-red-900 mb-2 text-lg">🌱 Bloque Génesis del Proyecto</h3>
                    <p className="text-sm text-red-800 mb-2 leading-relaxed">
                      Al generar el hash fractal, se creará el <strong>bloque génesis</strong> del proyecto con firma
                      digital Ed25519. Este hash es <strong>inmutable</strong> y servirá como punto de partida para toda
                      la trazabilidad del proyecto.
                    </p>
                    <p className="text-sm text-red-700 leading-relaxed">
                      <strong>Huella digital única:</strong> El sistema registrará automáticamente nombre del proyecto,
                      código SIAF, presupuesto, responsables, y timestamp UTC. Esta información quedará grabada
                      permanentemente en el Quipu Digital del Estado Peruano.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-3">Resumen del Proyecto</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Nombre:</span>
                      <span className="font-semibold text-right">{projectData.nombre || "No especificado"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Código SIAF:</span>
                      <span className="font-semibold">{projectData.codigo_siaf || "No especificado"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Sector:</span>
                      <span className="font-semibold">
                        {sectores.find((s) => s.value === projectData.sector)?.label || "No especificado"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Presupuesto:</span>
                      <span className="font-semibold text-green-600">
                        {projectData.presupuesto_total
                          ? `S/ ${Number.parseInt(projectData.presupuesto_total).toLocaleString("es-PE")}`
                          : "No especificado"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Duración:</span>
                      <span className="font-semibold">
                        {projectData.duracion_meses ? `${projectData.duracion_meses} meses` : "No especificado"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-3">Equipo Responsable</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-gray-600">Funcionario Responsable:</span>
                      <div className="font-semibold">{projectData.funcionario_responsable || "No especificado"}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Supervisor Técnico:</span>
                      <div className="font-semibold">{projectData.supervisor_tecnico || "No especificado"}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Contacto Contraloría:</span>
                      <div className="font-semibold">{projectData.contacto_contraloria || "No especificado"}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 border-2 border-[#00A884] rounded-2xl p-6 shadow-sm">
                <h3 className="font-semibold text-gray-800 text-lg mb-4">Sub-Hashes Parciales</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white p-3 rounded border border-gray-300">
                    <p className="text-xs text-gray-600 mb-1">hash_identificación:</p>
                    <p className="font-mono text-xs text-gray-800 break-all">
                      {Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}
                    </p>
                  </div>
                  <div className="bg-white p-3 rounded border border-gray-300">
                    <p className="text-xs text-gray-600 mb-1">hash_presupuesto:</p>
                    <p className="font-mono text-xs text-gray-800 break-all">
                      {Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}
                    </p>
                  </div>
                  <div className="bg-white p-3 rounded border border-gray-300">
                    <p className="text-xs text-gray-600 mb-1">hash_equipo:</p>
                    <p className="font-mono text-xs text-gray-800 break-all">
                      {Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}
                    </p>
                  </div>
                  <div className="bg-white p-3 rounded border border-gray-300">
                    <p className="text-xs text-gray-600 mb-1">hash_documentos:</p>
                    <p className="font-mono text-xs text-gray-800 break-all">
                      {Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 border-2 border-green-500 rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-gray-800 text-lg">Generación de Hash Fractal</h3>
                  <button
                    onClick={generarHashFractal}
                    disabled={
                      !projectData.nombre ||
                      !projectData.codigo_siaf ||
                      !projectData.presupuesto_total ||
                      !projectData.funcionario_responsable ||
                      !projectData.supervisor_tecnico
                    }
                    className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2 shadow-md"
                  >
                    <Shield className="w-5 h-5" />
                    Generar Hash Fractal
                  </button>
                </div>

                {generatedHash ? (
                  <div className="bg-white p-4 rounded-lg border border-green-300 shadow-sm">
                    <div className="flex items-start gap-2 mb-3">
                      <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-green-800">Hash Fractal Generado Exitosamente</h4>
                        <p className="text-sm text-green-700">Bloque génesis creado con firma digital Ed25519</p>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-3 rounded border border-gray-300 mb-3">
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Hash SHA-512:</label>
                      <div className="font-mono text-xs break-all text-gray-800 select-all">{generatedHash}</div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(generatedHash)
                          showToastMessage("Hash copiado al portapapeles", "success")
                        }}
                        className="mt-2 text-xs text-blue-600 hover:text-blue-800 font-semibold"
                      >
                        📋 Copiar Hash
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-600">Timestamp UTC:</span>
                        <div className="font-semibold text-gray-800">{hashTimestamp}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Algoritmo:</span>
                        <div className="font-semibold text-gray-800">SHA-512 + Ed25519</div>
                      </div>
                    </div>

                    <p className="text-xs text-gray-600 mt-3 italic">
                      Hash Fractal = Huella digital única de este proyecto. Inmutable y verificable.
                    </p>
                  </div>
                ) : (
                  <div className="bg-white p-6 rounded-lg border border-gray-200 text-center">
                    <Shield className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 text-sm">
                      Haga clic en "Generar Hash Fractal" para crear el bloque génesis del proyecto
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Tus acciones son públicas y verificables. Cada registro queda grabado en el Quipu Digital.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-between pt-6 border-t">
                <button
                  onClick={() => setCurrentStep(5)}
                  className="bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors flex items-center gap-2"
                >
                  <span>←</span>
                  Volver
                </button>

                <div className="flex gap-3">
                  <button
                    onClick={() =>
                      showToastMessage("Copia enviada a la Contraloría General de la República", "success")
                    }
                    disabled={!generatedHash}
                    className="bg-[#C1121F] text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <Shield className="w-5 h-5" />
                    Enviar a Contraloría
                  </button>

                  <button
                    onClick={exportarPDF}
                    disabled={!generatedHash}
                    className="bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <FileText className="w-5 h-5" />
                    Exportar PDF
                  </button>

                  <button
                    onClick={exportarJSON}
                    disabled={!generatedHash}
                    className="bg-[#003366] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#002244] transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    Exportar JSON
                  </button>

                  <button
                    onClick={() => {
                      showToastMessage(
                        "✅ Proyecto registrado con éxito. Hash Fractal creado. El bloque génesis ha sido grabado en el Quipu Digital.",
                        "success",
                      )
                      // Here you would typically send the data to the backend
                    }}
                    disabled={!generatedHash}
                    className="bg-[#00A884] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#008866] transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Registrar Proyecto
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 text-center space-y-2">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault()
              onBack?.()
            }}
            className="text-blue-600 hover:text-blue-800 font-medium text-sm inline-flex items-center gap-1"
          >
            Ver mis proyectos activos →
          </a>
          <p className="text-xs text-gray-500">
            Sistema Nacional Fractal Ledger © 2025 – Ministerio de Economía y Finanzas / Consejo Nacional Fractal
          </p>
        </div>
      </div>
    </div>
  )
}

export default CreateProjectForm
