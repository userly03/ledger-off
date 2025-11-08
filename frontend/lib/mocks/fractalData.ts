import { mockProjects } from "./projects"
import { mockCategories } from "./categories"
import { mockItems } from "./items"
import { mockEvidences } from "./evidences"
import { mockItemValidations, mockValidations } from "./validations"
import { mockRelationships } from "./relationships"
import { mockPrices } from "./prices"

export interface FractalData {
  projects: typeof mockProjects
  categories: typeof mockCategories
  items: typeof mockItems
  evidences: typeof mockEvidences
  itemValidations: typeof mockItemValidations
  validations: typeof mockValidations
  ceques: typeof mockRelationships
  prices: typeof mockPrices
  reports: {
    id: string
    projectId: string
    type: "sobreprecio" | "retraso" | "documentacion" | "calidad" | "otro"
    citizenName: string
    citizenDNI: string
    description: string
    date: string
    status: "pendiente" | "en_revision" | "resuelta" | "rechazada"
    priority: "baja" | "media" | "alta" | "critica"
  }[]
  cuadres: {
    projectId: string
    physicalProgress: number
    financialProgress: number
    difference: number
    status: "ok" | "warning" | "critical"
    lastUpdated: string
  }[]
  auditTrail: {
    id: string
    timestamp: string
    actor: string
    role: "official" | "validator" | "admin" | "citizen"
    action: string
    entityType: "project" | "item" | "evidence" | "validation" | "report"
    entityId: string
    hash: string
    details?: string
  }[]
  lastSync: string
}

export const initialFractalData: FractalData = {
  projects: mockProjects,
  categories: mockCategories,
  items: mockItems,
  evidences: mockEvidences,
  itemValidations: mockItemValidations,
  validations: mockValidations,
  ceques: mockRelationships,
  prices: mockPrices,
  reports: [
    {
      id: "rep-001",
      projectId: "3",
      type: "sobreprecio",
      citizenName: "María González",
      citizenDNI: "45678912",
      description: "Detecté que el precio del cemento está 35% por encima del mercado regional",
      date: "2025-01-18T10:30:00Z",
      status: "en_revision",
      priority: "critica",
    },
    {
      id: "rep-002",
      projectId: "7",
      type: "retraso",
      citizenName: "Carlos Mendoza",
      citizenDNI: "78945612",
      description: "La obra lleva 3 meses de retraso sin justificación oficial",
      date: "2025-01-16T14:20:00Z",
      status: "pendiente",
      priority: "alta",
    },
  ],
  cuadres: [
    {
      projectId: "1",
      physicalProgress: 67,
      financialProgress: 72,
      difference: 5,
      status: "ok",
      lastUpdated: new Date().toISOString(),
    },
    {
      projectId: "2",
      physicalProgress: 45,
      financialProgress: 62,
      difference: 17,
      status: "critical",
      lastUpdated: new Date().toISOString(),
    },
    {
      projectId: "3",
      physicalProgress: 82,
      financialProgress: 90,
      difference: 8,
      status: "warning",
      lastUpdated: new Date().toISOString(),
    },
  ],
  auditTrail: [
    {
      id: "audit-001",
      timestamp: "2025-01-18T15:30:00Z",
      actor: "Funcionario Público - Minedu",
      role: "official",
      action: "Actualización de avance físico",
      entityType: "project",
      entityId: "1",
      hash: "0xa3f5d8e2c1b4f7a9e6d3c8b5a2f1e4d7c0b9a8f6e5d4c3b2a1f0e9d8c7b6a5f4",
      details: "Avance actualizado de 65% a 67%",
    },
    {
      id: "audit-002",
      timestamp: "2025-01-18T14:15:00Z",
      actor: "Validador Profesional - CIP",
      role: "validator",
      action: "Validación de item aprobada",
      entityType: "item",
      entityId: "item-001",
      hash: "0xb7e2c9d4f1a8e5b3c6d9f2a5e8b1c4d7f0a3e6b9c2d5f8a1e4b7c0d3f6a9e2b5",
      details: "Item validado con consenso 2/3",
    },
    {
      id: "audit-003",
      timestamp: "2025-01-18T10:30:00Z",
      actor: "María González",
      role: "citizen",
      action: "Reporte de irregularidad",
      entityType: "report",
      entityId: "rep-001",
      hash: "0xc9d4f1a8e5b3c6d9f2a5e8b1c4d7f0a3e6b9c2d5f8a1e4b7c0d3f6a9e2b5c8d1",
      details: "Sobreprecio detectado en materiales",
    },
  ],
  lastSync: new Date().toISOString(),
}
