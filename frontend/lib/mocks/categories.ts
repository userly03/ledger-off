export interface Category {
  id: string
  projectId: string
  name: string
  code: string
  totalBudget: number
  totalSpent: number
  itemCount: number
  alertCount: number
  sufijos: Record<string, string>
}

export const mockCategories: Category[] = [
  {
    id: "cat-1",
    projectId: "1",
    name: "Materiales",
    code: "MAT",
    totalBudget: 1500000,
    totalSpent: 1245000,
    itemCount: 342,
    alertCount: 3,
    sufijos: { origen: "canon_minero", prioridad: "alta" },
  },
  {
    id: "cat-2",
    projectId: "1",
    name: "Maquinaria",
    code: "MAQ",
    totalBudget: 800000,
    totalSpent: 650000,
    itemCount: 45,
    alertCount: 1,
    sufijos: { tipo: "alquiler", duracion: "6_meses" },
  },
  {
    id: "cat-3",
    projectId: "1",
    name: "Personal",
    code: "PER",
    totalBudget: 2000000,
    totalSpent: 1800000,
    itemCount: 156,
    alertCount: 0,
    sufijos: { modalidad: "planilla", regimen: "276" },
  },
  {
    id: "cat-4",
    projectId: "1",
    name: "Servicios",
    code: "SER",
    totalBudget: 500000,
    totalSpent: 420000,
    itemCount: 89,
    alertCount: 2,
    sufijos: { tipo: "consultoria", plazo: "3_meses" },
  },
]
