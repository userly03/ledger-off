"use client"

import type React from "react"

import { useState } from "react"
import { X, Upload, FileText } from "lucide-react"

interface DocumentUploadModalProps {
  isOpen: boolean
  onClose: () => void
  projectId: string
  onUpload: (data: { name: string; type: string; file: File }) => void
}

export default function DocumentUploadModal({ isOpen, onClose, projectId, onUpload }: DocumentUploadModalProps) {
  const [documentName, setDocumentName] = useState("")
  const [documentType, setDocumentType] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!documentName || !documentType || !selectedFile) return

    setIsUploading(true)
    try {
      // Simulate API call
      console.log(`[v0] Uploading document: POST /api/funcionario/proyectos/${projectId}/documentos/`)
      await new Promise((resolve) => setTimeout(resolve, 1500))

      onUpload({ name: documentName, type: documentType, file: selectedFile })
      setDocumentName("")
      setDocumentType("")
      setSelectedFile(null)
      onClose()
    } catch (error) {
      console.error("Error uploading document:", error)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-[#4C1D95]">Subir Documento Oficial</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isUploading}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="documentName" className="block text-sm font-semibold text-[#374151] mb-2">
              Nombre del Documento
            </label>
            <input
              type="text"
              id="documentName"
              value={documentName}
              onChange={(e) => setDocumentName(e.target.value)}
              placeholder="Ej: Informe Técnico Mensual - Enero 2024"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4C1D95]"
              required
              disabled={isUploading}
            />
          </div>

          <div>
            <label htmlFor="documentType" className="block text-sm font-semibold text-[#374151] mb-2">
              Tipo de Documento
            </label>
            <select
              id="documentType"
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4C1D95]"
              required
              disabled={isUploading}
            >
              <option value="">Seleccionar tipo...</option>
              <option value="informe">Informe</option>
              <option value="acta">Acta</option>
              <option value="reporte_fotografico">Reporte Fotográfico</option>
              <option value="contrato">Contrato</option>
              <option value="otro">Otro</option>
            </select>
          </div>

          <div>
            <label htmlFor="documentFile" className="block text-sm font-semibold text-[#374151] mb-2">
              Archivo Adjunto
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#4C1D95] transition-colors">
              <input
                type="file"
                id="documentFile"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="hidden"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                required
                disabled={isUploading}
              />
              <label htmlFor="documentFile" className="cursor-pointer">
                {selectedFile ? (
                  <div className="flex items-center justify-center gap-2 text-[#10B981]">
                    <FileText className="w-6 h-6" />
                    <span className="font-medium">{selectedFile.name}</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="w-8 h-8 mx-auto text-gray-400" />
                    <p className="text-sm text-gray-600">
                      Haz clic para seleccionar un archivo
                      <br />
                      <span className="text-xs text-gray-500">PDF, DOC, DOCX, XLS, XLSX, JPG, PNG (máx. 10MB)</span>
                    </p>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-[#4C1D95]">
              <strong>Documento sellado digitalmente:</strong> El archivo será protegido con un hash SHA256 inmutable
              que garantiza su autenticidad y trazabilidad en el sistema Fractal Ledger.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 text-[#374151] py-2 px-4 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              disabled={isUploading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 bg-[#4C1D95] text-white py-2 px-4 rounded-lg font-semibold hover:bg-[#3B1575] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isUploading || !documentName || !documentType || !selectedFile}
            >
              {isUploading ? "Subiendo..." : "Subir Documento"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
