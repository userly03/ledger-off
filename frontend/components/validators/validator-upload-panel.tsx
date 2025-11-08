"use client"
import { useState, useEffect } from "react"
import type React from "react"

import { ChevronLeft, Upload, FileText, CheckCircle, AlertCircle } from "lucide-react"
import { uploadFile } from "@/app/api/upload"
import { mockProjects } from "@/lib/mocks/projects"

interface ValidatorUploadPanelProps {
  onBack: () => void
  projectId?: string
}

export default function ValidatorUploadPanel({ onBack, projectId }: ValidatorUploadPanelProps) {
  const [selectedProject, setSelectedProject] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [documentType, setDocumentType] = useState("informe_tecnico")
  const [comments, setComments] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [fileError, setFileError] = useState("")

  useEffect(() => {
    if (projectId) {
      setSelectedProject(projectId)
    }
  }, [projectId])

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      setSelectedFile(null)
      setFileError("")
      return
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      setFileError("El archivo excede el tamaño máximo de 10MB")
      setSelectedFile(null)
      return
    }

    // Validate file type
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "image/jpeg",
      "image/png",
    ]

    if (!allowedTypes.includes(file.type)) {
      setFileError("Tipo de archivo no permitido. Use PDF, DOC, DOCX, XLS, XLSX, JPG o PNG")
      setSelectedFile(null)
      return
    }

    setSelectedFile(file)
    setFileError("")
  }

  const handleUpload = async () => {
    if (!selectedFile || !selectedProject) {
      setFileError("Por favor seleccione un proyecto y un archivo")
      return
    }

    setIsUploading(true)
    setUploadSuccess(false)
    setUploadProgress(0)
    setFileError("")

    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + 10
      })
    }, 200)

    try {
      const response = await uploadFile(selectedFile, documentType, comments)
      clearInterval(progressInterval)
      setUploadProgress(100)

      if (response.success) {
        setUploadSuccess(true)
        // Reset form after 2 seconds
        setTimeout(() => {
          setSelectedFile(null)
          setComments("")
          setUploadProgress(0)
          setUploadSuccess(false)
        }, 2000)
      } else {
        setFileError(response.error || "Error al subir el archivo")
        setUploadProgress(0)
      }
    } catch (error) {
      clearInterval(progressInterval)
      setFileError("Error al subir el archivo. Por favor intente nuevamente.")
      setUploadProgress(0)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-600 to-green-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <ChevronLeft className="w-6 h-6 text-white" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-white">Subir Documento de Validación</h1>
                <p className="text-green-100 text-sm">Cargar evidencias y documentos técnicos</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Project Selection */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Proyecto <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
              disabled={!!projectId}
            >
              <option value="">Seleccione un proyecto</option>
              {mockProjects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.nombre} - {project.codigoSIAF}
                </option>
              ))}
            </select>
          </div>

          {/* Document Type */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Tipo de Documento <span className="text-red-500">*</span>
            </label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="informe_tecnico">Informe Técnico</option>
              <option value="certificado_calidad">Certificado de Calidad</option>
              <option value="acta_conformidad">Acta de Conformidad</option>
              <option value="evidencia_fotografica">Evidencia Fotográfica</option>
              <option value="planos">Planos y Especificaciones</option>
              <option value="otro">Otro</option>
            </select>
          </div>

          {/* File Upload */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Archivo <span className="text-red-500">*</span>
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-green-500 transition-colors">
              <input
                type="file"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <Upload className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                <p className="text-sm font-medium text-gray-700 mb-1">Haga clic para seleccionar un archivo</p>
                <p className="text-xs text-gray-500">PDF, DOC, DOCX, XLS, XLSX, JPG, PNG (máx. 10MB)</p>
              </label>
            </div>

            {selectedFile && (
              <div className="mt-3 flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                <FileText className="w-5 h-5 text-green-600" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-green-900">{selectedFile.name}</p>
                  <p className="text-xs text-green-600">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
            )}

            {fileError && (
              <div className="mt-3 flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-200">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <p className="text-sm text-red-700">{fileError}</p>
              </div>
            )}
          </div>

          {/* Comments */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Comentarios y Observaciones</label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={4}
              placeholder="Agregue cualquier comentario relevante sobre el documento..."
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
            />
          </div>

          {/* Upload Progress */}
          {isUploading && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Subiendo archivo...</span>
                <span className="text-sm font-bold text-green-600">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-green-600 h-full transition-all duration-300 ease-out"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Success Message */}
          {uploadSuccess && (
            <div className="mb-6 flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <div>
                <p className="text-sm font-semibold text-green-900">Archivo subido exitosamente</p>
                <p className="text-xs text-green-600">El documento ha sido registrado en el sistema</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleUpload}
              disabled={!selectedFile || !selectedProject || isUploading}
              className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Upload className="w-5 h-5" />
              {isUploading ? "Subiendo..." : "Subir Documento"}
            </button>
            <button
              onClick={onBack}
              className="px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
          </div>

          {/* Info Box */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs text-blue-700">
              <strong>Nota:</strong> Todos los documentos son sellados con hash SHA-256 y registrados en la blockchain
              fractal para garantizar su integridad y trazabilidad.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
