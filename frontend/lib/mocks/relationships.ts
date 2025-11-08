export interface Relationship {
  entityId: string
  entityName: string
  entityType: "supplier" | "contractor" | "official" | "worker"
  projectId: string
  projectName: string
  totalAmount: number
  contractDate: string
  status: "active" | "completed" | "suspended"
  alertCount: number
}

export const mockRelationships: Relationship[] = [
  // Constructora Los Andes SAC
  {
    entityId: "sup-1",
    entityName: "Constructora Los Andes SAC",
    entityType: "supplier",
    projectId: "1",
    projectName: "Hospital Regional Cusco",
    totalAmount: 2500000,
    contractDate: "2024-01-15",
    status: "active",
    alertCount: 2,
  },
  {
    entityId: "sup-1",
    entityName: "Constructora Los Andes SAC",
    entityType: "supplier",
    projectId: "3",
    projectName: "Colegio Secundario Lima Norte",
    totalAmount: 1800000,
    contractDate: "2023-11-20",
    status: "active",
    alertCount: 0,
  },
  {
    entityId: "sup-1",
    entityName: "Constructora Los Andes SAC",
    entityType: "supplier",
    projectId: "7",
    projectName: "Puente Vehicular Tacna",
    totalAmount: 3200000,
    contractDate: "2023-08-10",
    status: "completed",
    alertCount: 1,
  },

  // Materiales del Sur EIRL
  {
    entityId: "sup-2",
    entityName: "Materiales del Sur EIRL",
    entityType: "supplier",
    projectId: "1",
    projectName: "Hospital Regional Cusco",
    totalAmount: 850000,
    contractDate: "2024-02-01",
    status: "active",
    alertCount: 1,
  },
  {
    entityId: "sup-2",
    entityName: "Materiales del Sur EIRL",
    entityType: "supplier",
    projectId: "2",
    projectName: "Carretera Arequipa-Puno",
    totalAmount: 1200000,
    contractDate: "2024-01-10",
    status: "active",
    alertCount: 3,
  },
  {
    entityId: "sup-2",
    entityName: "Materiales del Sur EIRL",
    entityType: "supplier",
    projectId: "5",
    projectName: "Mejoramiento de Mercado Municipal Piura",
    totalAmount: 650000,
    contractDate: "2023-12-05",
    status: "active",
    alertCount: 0,
  },

  // Maquinarias Cusco SA
  {
    entityId: "sup-3",
    entityName: "Maquinarias Cusco SA",
    entityType: "supplier",
    projectId: "2",
    projectName: "Carretera Arequipa-Puno",
    totalAmount: 950000,
    contractDate: "2024-01-20",
    status: "active",
    alertCount: 0,
  },
  {
    entityId: "sup-3",
    entityName: "Maquinarias Cusco SA",
    entityType: "supplier",
    projectId: "6",
    projectName: "Parque Recreacional Iquitos",
    totalAmount: 420000,
    contractDate: "2023-10-15",
    status: "completed",
    alertCount: 0,
  },

  // Servicios Técnicos Perú
  {
    entityId: "sup-4",
    entityName: "Servicios Técnicos Perú",
    entityType: "supplier",
    projectId: "1",
    projectName: "Hospital Regional Cusco",
    totalAmount: 380000,
    contractDate: "2024-01-25",
    status: "active",
    alertCount: 0,
  },
  {
    entityId: "sup-4",
    entityName: "Servicios Técnicos Perú",
    entityType: "supplier",
    projectId: "4",
    projectName: "Sistema de Agua Potable Ayacucho",
    totalAmount: 520000,
    contractDate: "2023-12-12",
    status: "active",
    alertCount: 1,
  },
  {
    entityId: "sup-4",
    entityName: "Servicios Técnicos Perú",
    entityType: "supplier",
    projectId: "8",
    projectName: "Planta de Tratamiento Huancayo",
    totalAmount: 680000,
    contractDate: "2023-09-20",
    status: "completed",
    alertCount: 0,
  },
]

export function getRelationshipsByEntity(entityId: string): Relationship[] {
  return mockRelationships.filter((r) => r.entityId === entityId)
}

export function getRelationshipsByProject(projectId: string): Relationship[] {
  return mockRelationships.filter((r) => r.projectId === projectId)
}
