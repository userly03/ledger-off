export interface PriceData {
  id: string
  material: string
  unit: string
  avgPrice: number
  minPrice: number
  maxPrice: number
  region: string
  lastUpdated: string
  source: string
  trend: "up" | "down" | "stable"
  trendPercentage: number
}

export interface PriceTrend {
  date: string
  price: number
  region: string
}

export const mockPrices: PriceData[] = [
  {
    id: "1",
    material: "Cemento Type I 42.5kg",
    unit: "bolsa",
    avgPrice: 43.5,
    minPrice: 42.0,
    maxPrice: 45.0,
    region: "Lima",
    lastUpdated: "2025-01-20",
    source: "INEI - Precios Promedio",
    trend: "stable",
    trendPercentage: 0.5,
  },
  {
    id: "2",
    material: "Cemento Type I 42.5kg",
    unit: "bolsa",
    avgPrice: 46.8,
    minPrice: 45.0,
    maxPrice: 48.5,
    region: "Cusco",
    lastUpdated: "2025-01-20",
    source: "INEI - Precios Promedio",
    trend: "up",
    trendPercentage: 2.3,
  },
  {
    id: "3",
    material: "Cemento Type I 42.5kg",
    unit: "bolsa",
    avgPrice: 50.2,
    minPrice: 48.0,
    maxPrice: 52.0,
    region: "Iquitos",
    lastUpdated: "2025-01-20",
    source: "INEI - Precios Promedio",
    trend: "up",
    trendPercentage: 3.5,
  },
  {
    id: "4",
    material: 'Fierro corrugado 1/2"',
    unit: "varilla",
    avgPrice: 28.5,
    minPrice: 27.0,
    maxPrice: 30.0,
    region: "Lima",
    lastUpdated: "2025-01-20",
    source: "INEI - Precios Promedio",
    trend: "down",
    trendPercentage: -1.2,
  },
  {
    id: "5",
    material: 'Fierro corrugado 1/2"',
    unit: "varilla",
    avgPrice: 31.2,
    minPrice: 29.5,
    maxPrice: 33.0,
    region: "Arequipa",
    lastUpdated: "2025-01-20",
    source: "INEI - Precios Promedio",
    trend: "stable",
    trendPercentage: 0.3,
  },
  {
    id: "6",
    material: "Ladrillo King Kong 18 huecos",
    unit: "millar",
    avgPrice: 850.0,
    minPrice: 820.0,
    maxPrice: 880.0,
    region: "Lima",
    lastUpdated: "2025-01-20",
    source: "INEI - Precios Promedio",
    trend: "stable",
    trendPercentage: 0.8,
  },
  {
    id: "7",
    material: "Arena gruesa",
    unit: "m³",
    avgPrice: 65.0,
    minPrice: 60.0,
    maxPrice: 70.0,
    region: "Lima",
    lastUpdated: "2025-01-20",
    source: "INEI - Precios Promedio",
    trend: "up",
    trendPercentage: 1.5,
  },
  {
    id: "8",
    material: "Pintura látex interior",
    unit: "galón",
    avgPrice: 48.5,
    minPrice: 45.0,
    maxPrice: 52.0,
    region: "Lima",
    lastUpdated: "2025-01-20",
    source: "INEI - Precios Promedio",
    trend: "stable",
    trendPercentage: 0.2,
  },
]

export const mockPriceTrends: Record<string, PriceTrend[]> = {
  "Cemento Type I 42.5kg": [
    { date: "2024-10", price: 42.0, region: "Lima" },
    { date: "2024-11", price: 42.5, region: "Lima" },
    { date: "2024-12", price: 43.0, region: "Lima" },
    { date: "2025-01", price: 43.5, region: "Lima" },
    { date: "2024-10", price: 45.0, region: "Cusco" },
    { date: "2024-11", price: 45.8, region: "Cusco" },
    { date: "2024-12", price: 46.2, region: "Cusco" },
    { date: "2025-01", price: 46.8, region: "Cusco" },
  ],
  'Fierro corrugado 1/2"': [
    { date: "2024-10", price: 29.5, region: "Lima" },
    { date: "2024-11", price: 29.0, region: "Lima" },
    { date: "2024-12", price: 28.8, region: "Lima" },
    { date: "2025-01", price: 28.5, region: "Lima" },
  ],
}

export function getPricesByMaterial(material: string): PriceData[] {
  return mockPrices.filter((p) => p.material.toLowerCase().includes(material.toLowerCase()))
}

export function getPricesByRegion(region: string): PriceData[] {
  return mockPrices.filter((p) => p.region.toLowerCase() === region.toLowerCase())
}

export function getPriceTrend(material: string): PriceTrend[] {
  return mockPriceTrends[material] || []
}
