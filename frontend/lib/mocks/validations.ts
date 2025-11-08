import type { Validation } from "@/types/project"

export interface ItemValidation {
  itemId: string
  validators: {
    id: string
    name: string
    date: string
    status: "approved" | "observed" | "rejected"
    comment: string
    sufijos: Record<string, string>
  }[]
  consensusStatus: "pending" | "approved" | "observed" | "rejected"
  requiredValidators: number
  currentValidators: number
}

// W-de-N validations for items (simulating 3 validators per item)
export const mockItemValidations: ItemValidation[] = [
  {
    itemId: "item-1",
    validators: [
      {
        id: "val-1",
        name: "Ing. Carlos Mendoza",
        date: "2025-01-15",
        status: "approved",
        comment: "Documentación completa y precios dentro del rango de mercado",
        sufijos: { verificado: "si", prioridad: "normal" },
      },
      {
        id: "val-2",
        name: "Ing. María Torres",
        date: "2025-01-16",
        status: "approved",
        comment: "Conforme con especificaciones técnicas",
        sufijos: { verificado: "si" },
      },
    ],
    consensusStatus: "approved",
    requiredValidators: 3,
    currentValidators: 2,
  },
  {
    itemId: "item-2",
    validators: [
      {
        id: "val-1",
        name: "Ing. Carlos Mendoza",
        date: "2025-01-14",
        status: "observed",
        comment: "Precio 15% por encima del promedio de mercado",
        sufijos: { alerta: "sobreprecio", diferencia: "15%" },
      },
      {
        id: "val-2",
        name: "Ing. María Torres",
        date: "2025-01-15",
        status: "approved",
        comment: "Proveedor con buena reputación, precio justificado por calidad",
        sufijos: { verificado: "si" },
      },
      {
        id: "val-3",
        name: "Ing. Roberto Silva",
        date: "2025-01-16",
        status: "observed",
        comment: "Solicitar cotización adicional para comparar",
        sufijos: { accion: "cotizacion_adicional" },
      },
    ],
    consensusStatus: "observed",
    requiredValidators: 3,
    currentValidators: 3,
  },
  {
    itemId: "item-3",
    validators: [
      {
        id: "val-1",
        name: "Ing. Carlos Mendoza",
        date: "2025-01-13",
        status: "rejected",
        comment: "Falta factura y comprobante de pago",
        sufijos: { alerta: "documentacion_incompleta", faltante: "factura,comprobante" },
      },
    ],
    consensusStatus: "pending",
    requiredValidators: 3,
    currentValidators: 1,
  },
]

// Original project-level validations (keep for backward compatibility)
export const mockValidations: Validation[] = [
  {
    id: 1,
    proyectoId: 1,
    proyectoNombre: "Construcción de Hospital Regional Cusco",
    tipo: "tecnica",
    estado: "aprobada",
    entidad: "Colegio de Ingenieros",
    ultimaActualizacion: "2024-03-15",
  },
  {
    id: 2,
    proyectoId: 1,
    proyectoNombre: "Construcción de Hospital Regional Cusco",
    tipo: "financiera",
    estado: "aprobada",
    entidad: "MEF",
    ultimaActualizacion: "2024-03-20",
  },
  {
    id: 3,
    proyectoId: 2,
    proyectoNombre: "Mejoramiento de Carretera Arequipa-Puno",
    tipo: "tecnica",
    estado: "en_revision",
    entidad: "Colegio de Ingenieros",
    ultimaActualizacion: "2024-04-10",
  },
  {
    id: 4,
    proyectoId: 2,
    proyectoNombre: "Mejoramiento de Carretera Arequipa-Puno",
    tipo: "financiera",
    estado: "aprobada",
    entidad: "MEF",
    ultimaActualizacion: "2024-04-05",
  },
  {
    id: 5,
    proyectoId: 3,
    proyectoNombre: "Construcción de Colegio Secundario Lima Norte",
    tipo: "tecnica",
    estado: "pendiente",
    entidad: "Colegio de Ingenieros",
    ultimaActualizacion: "2024-04-20",
  },
  {
    id: 6,
    proyectoId: 3,
    proyectoNombre: "Construcción de Colegio Secundario Lima Norte",
    tipo: "financiera",
    estado: "rechazada",
    entidad: "MEF",
    ultimaActualizacion: "2024-04-18",
  },
]

export function calculateConsensus(
  validators: ItemValidation["validators"],
): "pending" | "approved" | "observed" | "rejected" {
  if (validators.length === 0) return "pending"

  const approved = validators.filter((v) => v.status === "approved").length
  const rejected = validators.filter((v) => v.status === "rejected").length
  const observed = validators.filter((v) => v.status === "observed").length

  // Consensus logic: ≥2 of 3 validators
  if (approved >= 2) return "approved"
  if (rejected >= 2) return "rejected"
  if (observed >= 2 || (approved === 1 && rejected === 1)) return "observed"

  return "pending"
}
