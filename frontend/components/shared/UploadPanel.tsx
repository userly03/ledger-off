"use client"

import type React from "react"

import { useState } from "react"
import { X, Upload, FileText, Check } from "lucide-react"

interface UploadPanelProps {
  isOpen: boolean
  onClose: () => void
  projectId: string
  onUpload: (data: { name: string; type: string; file: File }) => void
}

export default function UploadPanel({ isOpen, onClose, projectId, onUpload }: UploadPanelProps) {
  const [documentName, setDocumentName] = useState("")
  const [documentType, setDocumentType] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [mockHash, setMockHash] = useState("")

  const generateMockHash = () => {
    const chars = "0123456789abcdef"
    let hash = ""
    for (let i = 0; i < 64; i++) {
      hash += chars[Math.floor(Math.random() * chars.length)]
    }
    return hash
  }

  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file)
    if (file) {
      setMockHash(generateMockHash())
    } else {
      setMockHash("")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!documentName || !documentType || !selectedFile) return

    setIsUploading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 1200))
      onUpload({ name: documentName, type: documentType, file: selectedFile })

      // Save to localStorage
      const key = `documents_${projectId}`
      const existing = JSON.parse(localStorage.getItem(key) || "[]")
      existing.push({
        name: documentName,
        type: documentType,
        fileName: selectedFile.name,
        hash: mockHash,
        timestamp: Date.now(),
      })
      localStorage.setItem(key, JSON.stringify(existing))

      setDocumentName("")
      setDocumentType("")
      setSelectedFile(null)
      setMockHash("")
      onClose()
    } catch (error) {
      console.error("Error uploading document:", error)
    } finally {
      setIsUploading(false)
    }
  }

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-30 z-40" onClick={onClose} />

      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-purple-100">
            <div>
              <h3 className="text-xl font-bold text-[#6B21A8] flex items-center gap-2">
                <Upload className="w-6 h-6" />
                Subir Documento Oficial
              </h3>
              <p className="text-sm text-gray-600 mt-1">Proyecto ID: {projectId}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-white rounded-lg"
              disabled={isUploading}
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
            <div>
              <label htmlFor="documentName" className="block text-sm font-semibold text-gray-700 mb-2">
                Nombre del Documento
              </label>
              <input
                type="text"
                id="documentName"
                value={documentName}
                onChange={(e) => setDocumentName(e.target.value)}
                placeholder="Ej: Informe Técnico Mensual - Enero 2025"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6B21A8] focus:border-transparent"
                required
                disabled={isUploading}
              />
            </div>

            <div>
              <label htmlFor="documentType" className="block text-sm font-semibold text-gray-700 mb-2">
                Tipo de Documento
              </label>
              <select
                id="documentType"
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6B21A8] focus:border-transparent"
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
              <label htmlFor="documentFile" className="block text-sm font-semibold text-gray-700 mb-2">
                Archivo Adjunto
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-[#6B21A8] transition-colors bg-gray-50">
                <input
                  type="file"
                  id="documentFile"
                  onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                  required
                  disabled={isUploading}
                />
                <label htmlFor="documentFile" className="cursor-pointer">
                  {selectedFile ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-center gap-2 text-[#00A884]">
                        <Check className="w-6 h-6" />
                        <FileText className="w-6 h-6" />
                      </div>
                      <p className="font-semibold text-gray-800">{selectedFile.name}</p>
                      <p className="text-xs text-gray-500">{(selectedFile.size / 1024).toFixed(2)} KB</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <Upload className="w-10 h-10 mx-auto text-gray-400" />
                      <p className="text-sm text-gray-600 font-medium">Haz clic para seleccionar un archivo</p>
                      <p className="text-xs text-gray-500">PDF, DOC, DOCX, XLS, XLSX, JPG, PNG (máx. 10MB)</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {mockHash && (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 space-y-2">
                <p className="text-sm font-semibold text-[#6B21A8]">Hash SHA256 generado:</p>
                <p className="font-mono text-xs text-gray-700 break-all bg-white p-2 rounded border border-blue-200">
                  {mockHash}
                </p>
                <p className="text-xs text-gray-600">
                  Este hash garantiza la integridad y autenticidad del documento en el sistema Fractal Ledger.
                </p>
              </div>
            )}
          </form>

          {/* Footer */}
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border-2 border-gray-300 text-gray-700 py-3 px-4 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
                disabled={isUploading}
              >
                Cancelar
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 bg-[#6B21A8] text-white py-3 px-4 rounded-xl font-semibold hover:bg-[#581C87] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                disabled={isUploading || !documentName || !documentType || !selectedFile}
              >
                {isUploading ? (
                  "Subiendo..."
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    Subir Documento
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
