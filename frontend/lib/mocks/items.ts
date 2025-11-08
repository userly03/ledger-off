export interface Item {
  id: string
  projectId: string
  categoryId: string
  itemName: string
  unit: string
  qty: number
  unitPrice: number
  totalPrice: number
  supplierId: string
  supplierName: string
  date: string
  alertLevel: "none" | "low" | "medium" | "high"
  status: "pending" | "approved" | "observed" | "rejected"
  validationStatus: "pending" | "validated" | "rejected"
  sufijos: Record<string, string>
  evidenceCount: number
}

// Generate 1000+ items for stress testing
export const mockItems: Item[] = []

const categories = ["cat-1", "cat-2", "cat-3", "cat-4"]
const categoryNames = ["Materiales", "Maquinaria", "Personal", "Servicios"]
const materials = [
  "Cemento Portland Tipo I 42.5kg",
  'Fierro corrugado 1/2"',
  "Arena gruesa m³",
  'Piedra chancada 3/4" m³',
  "Ladrillo King Kong 18 huecos",
  'Tubería PVC 2" x 3m',
  "Cable eléctrico 2.5mm²",
  "Pintura látex blanco galón",
]
const machinery = [
  "Excavadora CAT 320",
  "Mezcladora concreto 11p³",
  "Vibrador concreto 2.4HP",
  "Andamio metálico 1.5x2m",
  "Compactadora plancha 5.5HP",
]
const personnel = [
  "Ingeniero residente",
  "Maestro de obra",
  "Operario construcción",
  "Oficial construcción",
  "Peón construcción",
  "Topógrafo",
  "Almacenero",
]
const services = [
  "Consultoría estructural",
  "Estudio de suelos",
  "Supervisión de obra",
  "Ensayos de laboratorio",
  "Transporte de materiales",
]

const suppliers = [
  { id: "sup-1", name: "Constructora Los Andes SAC" },
  { id: "sup-2", name: "Materiales del Sur EIRL" },
  { id: "sup-3", name: "Maquinarias Cusco SA" },
  { id: "sup-4", name: "Servicios Técnicos Perú" },
  { id: "sup-5", name: "Distribuidora Nacional" },
  { id: "sup-6", name: "Ingenieros Asociados" },
  { id: "sup-7", name: "Proveedora Industrial" },
  { id: "sup-8", name: "Consultores del Pacífico" },
]

const alertLevels: ("none" | "low" | "medium" | "high")[] = [
  "none",
  "none",
  "none",
  "none",
  "none",
  "low",
  "low",
  "medium",
  "high",
]
const statuses: ("pending" | "approved" | "observed" | "rejected")[] = [
  "approved",
  "approved",
  "approved",
  "approved",
  "pending",
  "pending",
  "observed",
  "rejected",
]
const validationStatuses: ("pending" | "validated" | "rejected")[] = [
  "validated",
  "validated",
  "validated",
  "pending",
  "pending",
  "rejected",
]

// Generate 1200 items
for (let i = 0; i < 1200; i++) {
  const catIndex = i % 4
  const categoryId = categories[catIndex]
  const categoryName = categoryNames[catIndex]

  let itemName = ""
  let unit = ""
  let basePrice = 0

  if (catIndex === 0) {
    // Materiales
    const matIndex = i % materials.length
    itemName = materials[matIndex]
    unit = itemName.includes("m³") ? "m³" : itemName.includes("galón") ? "gal" : "und"
    basePrice = Math.random() * 100 + 20
  } else if (catIndex === 1) {
    // Maquinaria
    const machIndex = i % machinery.length
    itemName = machinery[machIndex]
    unit = "día"
    basePrice = Math.random() * 500 + 200
  } else if (catIndex === 2) {
    // Personal
    const persIndex = i % personnel.length
    itemName = personnel[persIndex]
    unit = "mes"
    basePrice = Math.random() * 3000 + 1500
  } else {
    // Servicios
    const servIndex = i % services.length
    itemName = services[servIndex]
    unit = "servicio"
    basePrice = Math.random() * 5000 + 1000
  }

  const qty = Math.floor(Math.random() * 100) + 1
  const priceVariation = (Math.random() - 0.5) * 0.4 // ±20% variation
  const unitPrice = Math.round(basePrice * (1 + priceVariation) * 100) / 100
  const totalPrice = Math.round(qty * unitPrice * 100) / 100

  const supplier = suppliers[i % suppliers.length]
  const alertLevel = alertLevels[i % alertLevels.length]
  const status = statuses[i % statuses.length]
  const validationStatus = validationStatuses[i % validationStatuses.length]

  const sufijos: Record<string, string> = {}
  if (Math.random() > 0.7) sufijos.urgencia = "72h"
  if (Math.random() > 0.8) sufijos.origen = "canon_minero"
  if (Math.random() > 0.6) sufijos.fase = `fase_${Math.floor(Math.random() * 3) + 1}`

  mockItems.push({
    id: `item-${i + 1}`,
    projectId: "1",
    categoryId,
    itemName,
    unit,
    qty,
    unitPrice,
    totalPrice,
    supplierId: supplier.id,
    supplierName: supplier.name,
    date: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1)
      .toISOString()
      .split("T")[0],
    alertLevel,
    status,
    validationStatus,
    sufijos,
    evidenceCount: Math.floor(Math.random() * 5),
  })
}
