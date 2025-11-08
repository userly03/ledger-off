"use client"

import type React from "react"

import { useState } from "react"
import { X, TrendingUp, Save } from "lucide-react"

interface ProgressPanelProps {
  isOpen: boolean
  onClose: () => void
  projectId: string
  projectName: string
  currentProgress: number
  onUpdate: (data: { progress: number; date: string; observation: string }) => void
}

export default function ProgressPanel({
  isOpen,
  onClose,
  projectId,
  projectName,
  currentProgress,
  onUpdate,
}: ProgressPanelProps) {
  const [progress, setProgress] = useState(currentProgress)
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [observation, setObservation] = useState("")
  const [isUpdating, setIsUpdating] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsUpdating(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 800))
      onUpdate({ progress, date, observation })

      // Save to localStorage
      const key = `progress_${projectId}`
      localStorage.setItem(key, JSON.stringify({ progress, date, observation, timestamp: Date.now() }))

      setObservation("")
      onClose()
    } catch (error) {
      console.error("Error updating progress:", error)
    } finally {
      setIsUpdating(false)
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
                <TrendingUp className="w-6 h-6" />
                Actualizar Avance
              </h3>
              <p className="text-sm text-gray-600 mt-1">{projectName}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-white rounded-lg"
              disabled={isUpdating}
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
            <div>
              <label htmlFor="progress" className="block text-sm font-semibold text-gray-700 mb-3">
                Porcentaje de Avance
              </label>
              <div className="space-y-3">
                <input
                  type="range"
                  id="progress"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#00A884]"
                  disabled={isUpdating}
                />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">0%</span>
                  <span className="text-3xl font-bold text-[#00A884]">{progress}%</span>
                  <span className="text-sm text-gray-600">100%</span>
                </div>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={(e) => setProgress(Math.min(100, Math.max(0, Number(e.target.value))))}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00A884] focus:border-transparent text-center font-bold text-xl"
                  disabled={isUpdating}
                />
              </div>
            </div>

            <div>
              <label htmlFor="date" className="block text-sm font-semibold text-gray-700 mb-2">
                Fecha de Actualización
              </label>
              <input
                type="date"
                id="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6B21A8] focus:border-transparent"
                required
                disabled={isUpdating}
              />
            </div>

            <div>
              <label htmlFor="observation" className="block text-sm font-semibold text-gray-700 mb-2">
                Observación (Opcional)
              </label>
              <textarea
                id="observation"
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                placeholder="Describe brevemente el estado actual del proyecto, hitos alcanzados o situaciones relevantes..."
                rows={5}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6B21A8] focus:border-transparent resize-none"
                disabled={isUpdating}
              />
            </div>

            <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
              <p className="text-xs text-green-800 leading-relaxed">
                <strong>Hash automático:</strong> Esta actualización generará un hash SHA256 inmutable que quedará
                registrado en el sistema Fractal Ledger con timestamp y será visible para todos los validadores.
              </p>
            </div>
          </form>

          {/* Footer */}
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border-2 border-gray-300 text-gray-700 py-3 px-4 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
                disabled={isUpdating}
              >
                Cancelar
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 bg-[#00A884] text-white py-3 px-4 rounded-xl font-semibold hover:bg-[#008866] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                disabled={isUpdating}
              >
                {isUpdating ? (
                  "Guardando..."
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Guardar Cambios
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
