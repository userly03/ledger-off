export interface PurchaseItem {
  id: string
  category: "Materiales" | "Maquinaria" | "Personal" | "Servicios"
  description: string
  quantity: number
  unit: string
  unitPrice: number
  totalPrice: number
  supplier: string
  supplierRUC: string
  date: string
  status: "validado" | "pendiente" | "observado"
  alert: "verde" | "amarillo" | "rojo"
  alertReason?: string
  evidence: {
    id: string
    name: string
    type: "Factura" | "Comprobante" | "Contrato" | "Foto"
    url: string
    hash: string
    uploadDate: string
  }[]
}

export const mockPurchases: Record<number, PurchaseItem[]> = {
  1: [
    // Hospital Regional Cusco
    {
      id: "MAT-001",
      category: "Materiales",
      description: "Cemento Portland Tipo I - 42.5kg",
      quantity: 5000,
      unit: "bolsas",
      unitPrice: 28.5,
      totalPrice: 142500,
      supplier: "Cementos Yura S.A.",
      supplierRUC: "20100128056",
      date: "2024-02-15",
      status: "validado",
      alert: "verde",
      evidence: [
        {
          id: "EV-001",
          name: "Factura_Cemento_Feb2024.pdf",
          type: "Factura",
          url: "/docs/factura-001.pdf",
          hash: "a3f5b2c8d1e4f7a9",
          uploadDate: "2024-02-16",
        },
        {
          id: "EV-002",
          name: "Guia_Remision_Cemento.pdf",
          type: "Comprobante",
          url: "/docs/guia-001.pdf",
          hash: "b4e6c3d9f2a5e8b1",
          uploadDate: "2024-02-16",
        },
      ],
    },
    {
      id: "MAT-002",
      category: "Materiales",
      description: "Acero corrugado Grado 60 - 1/2 pulgada",
      quantity: 150,
      unit: "toneladas",
      unitPrice: 4200,
      totalPrice: 630000,
      supplier: "Aceros Arequipa S.A.",
      supplierRUC: "20370146994",
      date: "2024-03-01",
      status: "pendiente",
      alert: "amarillo",
      alertReason: "Precio +8% sobre referencia de mercado",
      evidence: [
        {
          id: "EV-003",
          name: "Cotizacion_Acero_Mar2024.pdf",
          type: "Comprobante",
          url: "/docs/cotizacion-001.pdf",
          hash: "c5f7d4e1a3b6c9d2",
          uploadDate: "2024-03-02",
        },
      ],
    },
    {
      id: "MAQ-001",
      category: "Maquinaria",
      description: "Excavadora Caterpillar 320D",
      quantity: 2,
      unit: "unidades",
      unitPrice: 15000,
      totalPrice: 30000,
      supplier: "Maquinarias Unidas S.A.C.",
      supplierRUC: "20512345678",
      date: "2024-02-20",
      status: "validado",
      alert: "verde",
      evidence: [
        {
          id: "EV-004",
          name: "Contrato_Alquiler_Excavadora.pdf",
          type: "Contrato",
          url: "/docs/contrato-001.pdf",
          hash: "d6a8e5f2b4c7d1e3",
          uploadDate: "2024-02-21",
        },
        {
          id: "EV-005",
          name: "Foto_Excavadora_Obra.jpg",
          type: "Foto",
          url: "/images/excavadora-001.jpg",
          hash: "e7b9f6a3c5d8e2f4",
          uploadDate: "2024-02-22",
        },
      ],
    },
    {
      id: "PER-001",
      category: "Personal",
      description: "Ingeniero Civil Senior - Supervisor de Obra",
      quantity: 1,
      unit: "persona",
      unitPrice: 8500,
      totalPrice: 8500,
      supplier: "Consultores Asociados S.A.C.",
      supplierRUC: "20601234567",
      date: "2024-01-20",
      status: "validado",
      alert: "verde",
      evidence: [
        {
          id: "EV-006",
          name: "Contrato_Ingeniero_Supervisor.pdf",
          type: "Contrato",
          url: "/docs/contrato-002.pdf",
          hash: "f8c1d7e4a6b9f3e5",
          uploadDate: "2024-01-21",
        },
      ],
    },
    {
      id: "SER-001",
      category: "Servicios",
      description: "Estudio de Impacto Ambiental",
      quantity: 1,
      unit: "servicio",
      unitPrice: 45000,
      totalPrice: 45000,
      supplier: "EcoConsult Perú S.A.",
      supplierRUC: "20701234567",
      date: "2024-01-15",
      status: "validado",
      alert: "verde",
      evidence: [
        {
          id: "EV-007",
          name: "Informe_EIA_Hospital_Cusco.pdf",
          type: "Comprobante",
          url: "/docs/eia-001.pdf",
          hash: "a9d2e8f5b7c1d4e6",
          uploadDate: "2024-01-16",
        },
      ],
    },
  ],
  2: [
    // Carretera Arequipa-Puno
    {
      id: "MAT-003",
      category: "Materiales",
      description: "Asfalto RC-250",
      quantity: 800,
      unit: "toneladas",
      unitPrice: 2800,
      totalPrice: 2240000,
      supplier: "Petro Perú S.A.",
      supplierRUC: "20100128218",
      date: "2024-03-10",
      status: "observado",
      alert: "rojo",
      alertReason: "Precio +35% sobre referencia de mercado - Posible sobreprecio",
      evidence: [
        {
          id: "EV-008",
          name: "Factura_Asfalto_Mar2024.pdf",
          type: "Factura",
          url: "/docs/factura-002.pdf",
          hash: "b1e3f9a6c8d2e5f7",
          uploadDate: "2024-03-11",
        },
      ],
    },
    {
      id: "MAQ-002",
      category: "Maquinaria",
      description: "Pavimentadora Vogele Super 1800-3",
      quantity: 1,
      unit: "unidad",
      unitPrice: 25000,
      totalPrice: 25000,
      supplier: "Maquinarias del Sur S.A.C.",
      supplierRUC: "20512345679",
      date: "2024-03-15",
      status: "validado",
      alert: "verde",
      evidence: [
        {
          id: "EV-009",
          name: "Contrato_Alquiler_Pavimentadora.pdf",
          type: "Contrato",
          url: "/docs/contrato-003.pdf",
          hash: "c2f4a1b7d9e3f6a8",
          uploadDate: "2024-03-16",
        },
      ],
    },
  ],
  3: [
    // Colegio Secundario Lima Norte
    {
      id: "MAT-004",
      category: "Materiales",
      description: "Ladrillo King Kong 18 huecos",
      quantity: 80000,
      unit: "unidades",
      unitPrice: 0.85,
      totalPrice: 68000,
      supplier: "Ladrillos Pirámide S.A.C.",
      supplierRUC: "20801234567",
      date: "2024-02-25",
      status: "validado",
      alert: "verde",
      evidence: [
        {
          id: "EV-010",
          name: "Factura_Ladrillos_Feb2024.pdf",
          type: "Factura",
          url: "/docs/factura-003.pdf",
          hash: "d3a5f2c8e1b4d7f9",
          uploadDate: "2024-02-26",
        },
      ],
    },
    {
      id: "PER-002",
      category: "Personal",
      description: "Maestro de Obra - Construcción Civil",
      quantity: 3,
      unit: "personas",
      unitPrice: 3500,
      totalPrice: 10500,
      supplier: "Constructora Lima Norte S.A.C.",
      supplierRUC: "20901234567",
      date: "2024-02-15",
      status: "validado",
      alert: "verde",
      evidence: [
        {
          id: "EV-011",
          name: "Contratos_Maestros_Obra.pdf",
          type: "Contrato",
          url: "/docs/contrato-004.pdf",
          hash: "e4b6a3f9c2d5e8a1",
          uploadDate: "2024-02-16",
        },
      ],
    },
  ],
}

export interface SupplierCeque {
  supplierName: string
  supplierRUC: string
  projects: {
    projectId: number
    projectName: string
    totalAmount: number
    status: string
  }[]
}

export const mockSupplierCeques: Record<string, SupplierCeque> = {
  "20100128056": {
    supplierName: "Cementos Yura S.A.",
    supplierRUC: "20100128056",
    projects: [
      {
        projectId: 1,
        projectName: "Hospital Regional Cusco",
        totalAmount: 142500,
        status: "validado",
      },
      {
        projectId: 5,
        projectName: "Mejoramiento de Mercado Municipal Piura",
        totalAmount: 85000,
        status: "validado",
      },
      {
        projectId: 8,
        projectName: "Electrificación Rural Huancavelica",
        totalAmount: 120000,
        status: "pendiente",
      },
    ],
  },
  "20370146994": {
    supplierName: "Aceros Arequipa S.A.",
    supplierRUC: "20370146994",
    projects: [
      {
        projectId: 1,
        projectName: "Hospital Regional Cusco",
        totalAmount: 630000,
        status: "pendiente",
      },
      {
        projectId: 2,
        projectName: "Mejoramiento de Carretera Arequipa-Puno",
        totalAmount: 1200000,
        status: "validado",
      },
      {
        projectId: 6,
        projectName: "Puente Vehicular Iquitos",
        totalAmount: 850000,
        status: "validado",
      },
    ],
  },
  "20100128218": {
    supplierName: "Petro Perú S.A.",
    supplierRUC: "20100128218",
    projects: [
      {
        projectId: 2,
        projectName: "Mejoramiento de Carretera Arequipa-Puno",
        totalAmount: 2240000,
        status: "observado",
      },
      {
        projectId: 14,
        projectName: "Terminal Terrestre Tumbes",
        totalAmount: 450000,
        status: "validado",
      },
    ],
  },
}
