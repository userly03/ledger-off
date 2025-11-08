"use client"

import { useMemo } from "react"
import { CheckCircle, AlertTriangle, XCircle, TrendingUp } from "lucide-react"
import { getValidationStats } from "@/lib/mocks/validation-blocks"

export default function ValidationProgressPanel() {
  const stats = useMemo(() => {
    return getValidationStats()
  }, [])

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-green-700 flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Progreso de Validaciones
        </h3>
        <span className="text-sm text-gray-600">{stats.total} bloques totales</span>
      </div>

      {/* Horizontal progress bar */}
      <div className="mb-6">
        <div className="flex h-8 rounded-xl overflow-hidden shadow-inner">
          {stats.validadoPercent > 0 && (
            <div
              className="bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center text-white text-xs font-bold transition-all duration-500"
              style={{ width: `${stats.validadoPercent}%` }}
              title={`${stats.validado} validados (${stats.validadoPercent}%)`}
            >
              {stats.validadoPercent}%
            </div>
          )}
          {stats.observadoPercent > 0 && (
            <div
              className="bg-gradient-to-r from-yellow-500 to-yellow-600 flex items-center justify-center text-white text-xs font-bold transition-all duration-500"
              style={{ width: `${stats.observadoPercent}%` }}
              title={`${stats.observado} observados (${stats.observadoPercent}%)`}
            >
              {stats.observadoPercent}%
            </div>
          )}
          {stats.rechazadoPercent > 0 && (
            <div
              className="bg-gradient-to-r from-red-500 to-red-600 flex items-center justify-center text-white text-xs font-bold transition-all duration-500"
              style={{ width: `${stats.rechazadoPercent}%` }}
              title={`${stats.rechazado} rechazados (${stats.rechazadoPercent}%)`}
            >
              {stats.rechazadoPercent}%
            </div>
          )}
          {stats.pendientePercent > 0 && (
            <div
              className="bg-gradient-to-r from-gray-400 to-gray-500 flex items-center justify-center text-white text-xs font-bold transition-all duration-500"
              style={{ width: `${stats.pendientePercent}%` }}
              title={`${stats.pendiente} pendientes (${stats.pendientePercent}%)`}
            >
              {stats.pendientePercent}%
            </div>
          )}
        </div>
      </div>

      {/* Stats breakdown */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-xl border border-green-200 transition-all duration-300 hover:shadow-md">
          <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <CheckCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm text-green-700 font-semibold">Validados</p>
            <p className="text-xl font-bold text-green-900">{stats.validado}</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-xl border border-yellow-200 transition-all duration-300 hover:shadow-md">
          <div className="w-10 h-10 bg-yellow-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm text-yellow-700 font-semibold">Observados</p>
            <p className="text-xl font-bold text-yellow-900">{stats.observado}</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 p-3 bg-red-50 rounded-xl border border-red-200 transition-all duration-300 hover:shadow-md">
          <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <XCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm text-red-700 font-semibold">Rechazados</p>
            <p className="text-xl font-bold text-red-900">{stats.rechazado}</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl border border-gray-200 transition-all duration-300 hover:shadow-md">
          <div className="w-10 h-10 bg-gray-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm text-gray-700 font-semibold">Pendientes</p>
            <p className="text-xl font-bold text-gray-900">{stats.pendiente}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
