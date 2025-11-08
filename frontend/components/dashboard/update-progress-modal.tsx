"use client"

import type React from "react"
import { useState } from "react"
import { X, TrendingUp } from "lucide-react"

interface UpdateProgressModalProps {
  isOpen: boolean
  onClose: () => void
  projectId: string
  projectName: string
  currentProgress: number
  onUpdate: (data: { progress: number; date: string; observation: string }) => void
}

export default function UpdateProgressModal({
  isOpen,
  onClose,
  projectId,
  projectName,
  currentProgress,
  onUpdate,
}: UpdateProgressModalProps) {
  const [progress, setProgress] = useState(currentProgress)
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [observation, setObservation] = useState("")
  const [isUpdating, setIsUpdating] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setIsUpdating(true)
    try {
      // Simulate API call
      console.log(`[v0] Updating progress: PUT /api/funcionario/proyectos/${projectId}/avance/`)
      await new Promise((resolve) => setTimeout(resolve, 1500))

      onUpdate({ progress, date, observation })
      setObservation("")
      onClose()
    } catch (error) {
      console.error("Error updating progress:", error)
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h3 className="text-xl font-bold text-[#4C1D95]">Actualizar Avance del Proyecto</h3>
            <p className="text-sm text-gray-600 mt-1">{projectName}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isUpdating}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="progress" className="block text-sm font-semibold text-[#374151] mb-2">
              Porcentaje de Avance
            </label>
            <div className="space-y-2">
              <input
                type="range"
                id="progress"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#10B981]"
                disabled={isUpdating}
              />
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">0%</span>
                <span className="text-2xl font-bold text-[#10B981]">{progress}%</span>
                <span className="text-sm text-gray-600">100%</span>
              </div>
              <input
                type="number"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(Math.min(100, Math.max(0, Number(e.target.value))))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10B981] text-center font-semibold text-lg"
                disabled={isUpdating}
              />
            </div>
          </div>

          <div>
            <label htmlFor="date" className="block text-sm font-semibold text-[#374151] mb-2">
              Fecha de Actualización
            </label>
            <input
              type="date"
              id="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4C1D95]"
              required
              disabled={isUpdating}
            />
          </div>

          <div>
            <label htmlFor="observation" className="block text-sm font-semibold text-[#374151] mb-2">
              Observación (Opcional)
            </label>
            <textarea
              id="observation"
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
              placeholder="Describe brevemente el estado actual del proyecto, hitos alcanzados o situaciones relevantes..."
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4C1D95] resize-none"
              disabled={isUpdating}
            />
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-xs text-[#10B981]">
              <strong>Nota:</strong> Esta actualización quedará registrada en el sistema Fractal Ledger con timestamp
              inmutable y será visible para todos los validadores asignados al proyecto.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 text-[#374151] py-2 px-4 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              disabled={isUpdating}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 bg-[#10B981] text-white py-2 px-4 rounded-lg font-semibold hover:bg-[#059669] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              disabled={isUpdating}
            >
              {isUpdating ? (
                "Guardando..."
              ) : (
                <>
                  <TrendingUp className="w-4 h-4" />
                  Guardar Cambios
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
