"use client"

import { useState } from "react"
import { X, CheckCircle, AlertTriangle, XCircle, User, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import SufijosEditor from "@components/SufijosEditor"

import type { Item } from "@/lib/mocks/items"
import type { ItemValidation } from "@/lib/mocks/validations"

interface ValidationPanelProps {
  item: Item
  validation: ItemValidation | null
  onClose: () => void
  onValidate: (
    itemId: string,
    status: "approved" | "observed" | "rejected",
    comment: string,
    sufijos: Record<string, string>,
  ) => void
}

export function ValidationPanel({ item, validation, onClose, onValidate }: ValidationPanelProps) {
  const [validationStatus, setValidationStatus] = useState<"approved" | "observed" | "rejected">("approved")
  const [comment, setComment] = useState("")
  const [sufijos, setSufijos] = useState<Record<string, string>>({})

  const handleConfirm = () => {
    onValidate(item.id, validationStatus, comment, sufijos)
    onClose()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "text-green-600 bg-green-50"
      case "observed":
        return "text-yellow-600 bg-yellow-50"
      case "rejected":
        return "text-red-600 bg-red-50"
      default:
        return "text-gray-600 bg-gray-50"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-4 w-4" />
      case "observed":
        return <AlertTriangle className="h-4 w-4" />
      case "rejected":
        return <XCircle className="h-4 w-4" />
      default:
        return null
    }
  }

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/30 z-40" onClick={onClose} />

      {/* Side Panel */}
      <div className="fixed inset-y-0 right-0 w-[600px] bg-white shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="text-xs font-medium text-green-200 mb-1">Validación de Item</div>
              <h3 className="text-xl font-bold line-clamp-2">{item.itemName}</h3>
            </div>
            <button onClick={onClose} className="text-white/80 hover:text-white transition-colors ml-4">
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="flex items-center gap-4 text-sm text-green-100">
            <span>Proveedor: {item.supplierName}</span>
            <span>•</span>
            <span>Total: S/ {item.totalPrice.toLocaleString()}</span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Item Details */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Detalles del Item</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-500">Cantidad:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {item.qty} {item.unit}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Precio Unitario:</span>
                <span className="ml-2 font-medium text-gray-900">S/ {item.unitPrice.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-gray-500">Precio Total:</span>
                <span className="ml-2 font-medium text-gray-900">S/ {item.totalPrice.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-gray-500">Fecha:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {new Date(item.date).toLocaleDateString("es-PE")}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Nivel de Alerta:</span>
                <span
                  className={`ml-2 px-2 py-0.5 rounded text-xs font-semibold ${
                    item.alertLevel === "high"
                      ? "bg-red-100 text-red-700"
                      : item.alertLevel === "medium"
                        ? "bg-yellow-100 text-yellow-700"
                        : item.alertLevel === "low"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {item.alertLevel === "high"
                    ? "ALTO"
                    : item.alertLevel === "medium"
                      ? "MEDIO"
                      : item.alertLevel === "low"
                        ? "BAJO"
                        : "NINGUNO"}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Evidencias:</span>
                <span className="ml-2 font-medium text-gray-900">{item.evidenceCount} documento(s)</span>
              </div>
            </div>
          </div>

          {/* W-de-N Validation History */}
          {validation && validation.validators.length > 0 && (
            <div className="border border-gray-200 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <User className="h-4 w-4" />
                Historial de Validaciones (W-de-N: {validation.currentValidators} de {validation.requiredValidators})
              </h4>
              <div className="space-y-3">
                {validation.validators.map((validator, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-500" />
                        <span className="font-medium text-sm text-gray-900">{validator.name}</span>
                      </div>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${getStatusColor(validator.status)}`}
                      >
                        {getStatusIcon(validator.status)}
                        {validator.status === "approved"
                          ? "Aprobado"
                          : validator.status === "observed"
                            ? "Observado"
                            : "Rechazado"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Calendar className="h-3 w-3" />
                      {new Date(validator.date).toLocaleDateString("es-PE")}
                    </div>
                    <p className="text-sm text-gray-700">{validator.comment}</p>
                    {Object.keys(validator.sufijos).length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {Object.entries(validator.sufijos).map(([key, value]) => (
                          <span key={key} className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs">
                            {key}: {value}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {validation.consensusStatus && (
                <div
                  className={`mt-3 p-3 rounded-lg ${
                    validation.consensusStatus === "approved"
                      ? "bg-green-50 border border-green-200"
                      : validation.consensusStatus === "observed"
                        ? "bg-yellow-50 border border-yellow-200"
                        : validation.consensusStatus === "rejected"
                          ? "bg-red-50 border border-red-200"
                          : "bg-gray-50 border border-gray-200"
                  }`}
                >
                  <div className="text-sm font-semibold">
                    Consenso:{" "}
                    {validation.consensusStatus === "approved"
                      ? "✅ Aprobado"
                      : validation.consensusStatus === "observed"
                        ? "⚠️ Observado"
                        : validation.consensusStatus === "rejected"
                          ? "❌ Rechazado"
                          : "⏳ Pendiente"}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Validation Form */}
          <div className="border border-gray-200 rounded-lg p-4 space-y-4">
            <h4 className="text-sm font-semibold text-gray-700">Tu Validación</h4>

            {/* Status Selection */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Estado de Validación</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setValidationStatus("approved")}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    validationStatus === "approved"
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-green-300"
                  }`}
                >
                  <CheckCircle
                    className={`h-6 w-6 mx-auto mb-1 ${validationStatus === "approved" ? "text-green-600" : "text-gray-400"}`}
                  />
                  <div className="text-xs font-semibold text-center">Aprobar</div>
                </button>
                <button
                  onClick={() => setValidationStatus("observed")}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    validationStatus === "observed"
                      ? "border-yellow-500 bg-yellow-50"
                      : "border-gray-200 hover:border-yellow-300"
                  }`}
                >
                  <AlertTriangle
                    className={`h-6 w-6 mx-auto mb-1 ${validationStatus === "observed" ? "text-yellow-600" : "text-gray-400"}`}
                  />
                  <div className="text-xs font-semibold text-center">Observar</div>
                </button>
                <button
                  onClick={() => setValidationStatus("rejected")}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    validationStatus === "rejected"
                      ? "border-red-500 bg-red-50"
                      : "border-gray-200 hover:border-red-300"
                  }`}
                >
                  <XCircle
                    className={`h-6 w-6 mx-auto mb-1 ${validationStatus === "rejected" ? "text-red-600" : "text-gray-400"}`}
                  />
                  <div className="text-xs font-semibold text-center">Rechazar</div>
                </button>
              </div>
            </div>

            {/* Comment */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Comentarios y Recomendaciones</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ingresa tus observaciones, recomendaciones o justificación..."
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 min-h-[100px]"
              />
            </div>

            {/* Sufijos Editor */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Metadata (Sufijos)</label>
              <SufijosEditor sufijos={sufijos} onUpdate={setSufijos} />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancelar
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={!comment.trim()}
              className={`flex-1 ${
                validationStatus === "approved"
                  ? "bg-green-600 hover:bg-green-700"
                  : validationStatus === "observed"
                    ? "bg-yellow-600 hover:bg-yellow-700"
                    : "bg-red-600 hover:bg-red-700"
              }`}
            >
              Confirmar Validación
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
