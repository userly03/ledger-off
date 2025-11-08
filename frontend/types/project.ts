export interface Project {
  id: number
  nombre: string
  presupuesto: string
  ubicacion: string
  estado: "validado" | "en_validacion" | "bloqueado" | "en_ejecucion" | "completado"
  alerta: "verde" | "amarillo" | "rojo"
  avance: number
  validadores: string[]
  codigoSIAF?: string
  sector?: string
  fechaInicio?: string
  fechaFin?: string
  responsable?: string
  hashFractal?: string
}

export interface Document {
  id: number
  nombre: string
  tipo: "perfil" | "expediente" | "contrato" | "resolucion" | "informe"
  fecha: string
  estado: "validado" | "pendiente" | "observado"
  hash: string
  proyectoId: number
}

export interface Validation {
  id: number
  proyectoId: number
  proyectoNombre: string
  tipo: "tecnica" | "financiera" | "ciudadana"
  estado: "pendiente" | "en_revision" | "aprobada" | "rechazada"
  entidad: string
  ultimaActualizacion: string
}

export interface Alert {
  id: number
  proyectoId: number
  proyectoNombre: string
  tipo: "financiera" | "plazo" | "tecnica" | "documentacion"
  severidad: "critico" | "alerta" | "resuelta"
  descripcion: string
  emisor: string
  fecha: string
  estado: "abierta" | "en_proceso" | "resuelta"
}
