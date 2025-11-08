"use client"

import { useState } from "react"
import { X, FileText, ImageIcon, Download, Hash, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import SufijosEditor from "@components/SufijosEditor"


interface Evidence {
  id: string
  fileName: string
  fileType: "pdf" | "jpg" | "png" | "doc"
  uploadDate: string
  uploadedBy: string
  hash: string
  sufijos: Record<string, string>
}

interface EvidenceSidePanelProps {
  itemId: string
  itemName: string
  evidences: Evidence[]
  onClose: () => void
  onUpdateSufijos?: (evidenceId: string, sufijos: Record<string, string>) => void
}

export function EvidenceSidePanel({ itemId, itemName, evidences, onClose, onUpdateSufijos }: EvidenceSidePanelProps) {
  const [selectedEvidence, setSelectedEvidence] = useState<Evidence | null>(evidences.length > 0 ? evidences[0] : null)

  const getFileIcon = (type: string) => {
    if (type === "pdf") return <FileText className="h-5 w-5 text-red-500" />
    if (type === "jpg" || type === "png") return <ImageIcon className="h-5 w-5 text-blue-500" />
    return <FileText className="h-5 w-5 text-gray-500" />
  }

  return (
    <div className="fixed inset-y-0 right-0 w-[500px] bg-white shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-4">
        <button
          onClick={onClose}
          className="text-gray-200 hover:text-white text-sm font-medium mb-2 flex items-center gap-1 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al Proyecto
        </button>
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <div className="text-xs font-medium text-purple-200 mb-1">Evidencias</div>
            <h3 className="text-lg font-bold line-clamp-2">{itemName}</h3>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors ml-2">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="text-sm text-purple-100">
          {evidences.length} documento{evidences.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {evidences.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <FileText className="h-16 w-16 mb-4" />
            <p className="text-sm">No hay evidencias cargadas</p>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {/* Evidence Gallery */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3">Documentos</h4>
              <div className="grid grid-cols-2 gap-2">
                {evidences.map((evidence) => (
                  <button
                    key={evidence.id}
                    onClick={() => setSelectedEvidence(evidence)}
                    className={`p-3 border-2 rounded-lg text-left transition-all ${
                      selectedEvidence?.id === evidence.id
                        ? "border-purple-500 bg-purple-50"
                        : "border-gray-200 hover:border-purple-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      {getFileIcon(evidence.fileType)}
                      <span className="text-xs font-medium text-gray-700 truncate">{evidence.fileName}</span>
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(evidence.uploadDate).toLocaleDateString("es-PE")}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Evidence Details */}
            {selectedEvidence && (
              <div className="border border-gray-200 rounded-lg p-4 space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Detalles del Documento</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Archivo:</span>
                      <span className="font-medium text-gray-900">{selectedEvidence.fileName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Tipo:</span>
                      <span className="font-medium text-gray-900 uppercase">{selectedEvidence.fileType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Subido por:</span>
                      <span className="font-medium text-gray-900">{selectedEvidence.uploadedBy}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Fecha:</span>
                      <span className="font-medium text-gray-900">
                        {new Date(selectedEvidence.uploadDate).toLocaleDateString("es-PE")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Hash */}
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Hash className="h-4 w-4 text-gray-500" />
                    <span className="text-xs font-medium text-gray-700">Hash SHA256</span>
                  </div>
                  <div className="font-mono text-xs text-gray-600 break-all">{selectedEvidence.hash}</div>
                  <p className="text-xs text-gray-500 mt-2">Documento sellado digitalmente</p>
                </div>

                {/* Sufijos Editor */}
                <SufijosEditor
                  sufijos={selectedEvidence.sufijos}
                  onUpdate={(newSufijos) => {
                    if (onUpdateSufijos) {
                      onUpdateSufijos(selectedEvidence.id, newSufijos)
                    }
                  }}
                />

                {/* Actions */}
                <div className="flex gap-2">
                  <Button size="sm" className="flex-1 bg-transparent" variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Descargar
                  </Button>
                  <Button size="sm" className="flex-1">
                    Ver Documento
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default EvidenceSidePanel
