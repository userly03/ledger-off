"use client"

import { useState } from "react"
import { X, AlertTriangle } from "lucide-react"
import { motion } from "framer-motion"

interface CorrectionPanelProps {
  record: {
    id: string
    description: string
    supplier: string
    supplierRUC: string
    quantity: number
    unit: string
    unitPrice: number
    hash?: string
  }
  onSubmit: (data: {
    recordId: string
    motivo: string
    updatedFields: {
      supplier?: string
      supplierRUC?: string
      quantity?: number
      unitPrice?: number
    }
  }) => void
  onClose: () => void
}

export default function CorrectionPanel({ record, onSubmit, onClose }: CorrectionPanelProps) {
  const [motivo, setMotivo] = useState("")
  const [supplier, setSupplier] = useState(record.supplier)
  const [supplierRUC, setSupplierRUC] = useState(record.supplierRUC)
  const [quantity, setQuantity] = useState(record.quantity)
  const [unitPrice, setUnitPrice] = useState(record.unitPrice)

  const handleSubmit = () => {
    if (!motivo.trim()) return

    const updatedFields: any = {}
    if (supplier !== record.supplier) updatedFields.supplier = supplier
    if (supplierRUC !== record.supplierRUC) updatedFields.supplierRUC = supplierRUC
    if (quantity !== record.quantity) updatedFields.quantity = quantity
    if (unitPrice !== record.unitPrice) updatedFields.unitPrice = unitPrice

    onSubmit({
      recordId: record.id,
      motivo,
      updatedFields,
    })
  }

  const hasChanges =
    supplier !== record.supplier ||
    supplierRUC !== record.supplierRUC ||
    quantity !== record.quantity ||
    unitPrice !== record.unitPrice

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            Corregir Registro
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-4 p-3 bg-orange-50 border-l-4 border-orange-500 rounded">
          <p className="text-sm text-orange-800">
            Esta corrección generará un nuevo bloque pendiente de validación. El registro original se mantendrá visible
            hasta que la corrección sea aprobada por los validadores.
          </p>
        </div>

        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-700 mb-1">
            <strong>Registro original:</strong> {record.description}
          </p>
          {record.hash && (
            <p className="text-xs text-gray-600 font-mono">
              Hash: {record.hash.substring(0, 8)}...{record.hash.substring(56, 64)}
            </p>
          )}
        </div>

        <div className="space-y-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Motivo de corrección * <span className="text-red-600">*</span>
            </label>
            <textarea
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej: Error en el nombre del proveedor, cantidad incorrecta registrada, etc."
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-600 min-h-[80px]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Proveedor / Entidad</label>
              <input
                type="text"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">RUC</label>
              <input
                type="text"
                value={supplierRUC}
                onChange={(e) => setSupplierRUC(e.target.value)}
                maxLength={11}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad</label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number.parseFloat(e.target.value) || 0)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Precio Unitario (S/)</label>
              <input
                type="number"
                step="0.01"
                value={unitPrice}
                onChange={(e) => setUnitPrice(Number.parseFloat(e.target.value) || 0)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
            </div>
          </div>

          {hasChanges && (
            <div className="p-3 bg-blue-50 border-l-4 border-blue-500 rounded">
              <p className="text-sm text-blue-800 font-medium">Cambios detectados:</p>
              <ul className="text-xs text-blue-700 mt-1 space-y-1">
                {supplier !== record.supplier && (
                  <li>
                    • Proveedor: {record.supplier} → {supplier}
                  </li>
                )}
                {supplierRUC !== record.supplierRUC && (
                  <li>
                    • RUC: {record.supplierRUC} → {supplierRUC}
                  </li>
                )}
                {quantity !== record.quantity && (
                  <li>
                    • Cantidad: {record.quantity} → {quantity}
                  </li>
                )}
                {unitPrice !== record.unitPrice && (
                  <li>
                    • Precio Unitario: S/ {record.unitPrice} → S/ {unitPrice}
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={!motivo.trim() || !hasChanges}
            className="flex-1 bg-orange-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-orange-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Emitir Corrección
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
