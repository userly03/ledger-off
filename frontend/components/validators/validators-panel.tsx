"use client"

import { useState } from "react"

export default function ValidatorsPanel() {
  const [activeTab, setActiveTab] = useState("pendientes")
  const [selectedValidation, setSelectedValidation] = useState<string | null>(null)

  // Datos de validadores y sus validaciones pendientes
  const validadoresData = {
    usuario: {
      nombre: "Ing. María García",
      rol: "colegio_ingenieros",
      nivel: "avanzado",
      certificacion: "Auditor Fractal Certificado",
      proyectosValidados: 47,
      eficiencia: 98,
      alertasDetectadas: 12,
    },

    validacionesPendientes: [
      {
        id: "VAL-2024-001",
        proyecto: "Hospital Lima Norte",
        tipo: "obra_publica",
        monto: "S/ 500,000,000",
        fechaAsignacion: "20 Mar 2024",
        plazo: "72 horas",
        prioridad: "alta" as const,
        estado: "pendiente_revision",
        itemsPendientes: [
          { tipo: "especificacion_tecnica", estado: "pendiente", alerta: "normal" as const },
          { tipo: "analisis_precios", estado: "revision", alerta: "alerta" as const },
          { tipo: "cronograma", estado: "aprobado", alerta: "normal" as const },
        ],
        validadoresRequeridos: [
          { rol: "mef", usuario: "director_presupuesto", estado: "validado" as const },
          { rol: "contraloria", usuario: "auditor_asignado", estado: "validado" as const },
          { rol: "colegio_ingenieros", usuario: "ing_maria_garcia", estado: "pendiente" as const },
          { rol: "comite_ciudadano", usuario: "presidente_comite", estado: "pendiente" as const },
        ],
      },
      {
        id: "VAL-2024-002",
        proyecto: "Carretera Interoceánica - Tramo Cusco",
        tipo: "obra_publica",
        monto: "S/ 1,200,000,000",
        fechaAsignacion: "18 Mar 2024",
        plazo: "48 horas",
        prioridad: "critica" as const,
        estado: "revision_urgente",
        itemsPendientes: [
          { tipo: "especificacion_tecnica", estado: "revision", alerta: "alerta" as const },
          { tipo: "analisis_precios", estado: "pendiente", alerta: "critica" as const },
          { tipo: "cronograma", estado: "revision", alerta: "alerta" as const },
        ],
        validadoresRequeridos: [
          { rol: "mef", usuario: "director_presupuesto", estado: "pendiente" as const },
          { rol: "contraloria", usuario: "auditor_asignado", estado: "revision" as const },
          { rol: "colegio_ingenieros", usuario: "ing_maria_garcia", estado: "pendiente" as const },
          { rol: "comite_ciudadano", usuario: "presidente_comite", estado: "pendiente" as const },
        ],
      },
    ],

    validacionesCompletadas: [
      {
        id: "VAL-2024-045",
        proyecto: "Colegio San Juan - Arequipa",
        tipo: "obra_publica",
        monto: "S/ 80,000,000",
        fechaValidacion: "15 Mar 2024",
        resultado: "aprobado",
        ahorroDetectado: "S/ 2,500,000",
        tiempoResolucion: "24 horas",
      },
    ],

    // Estadísticas de red de validadores
    redValidadores: {
      total: "15,842",
      porRol: [
        { rol: "estatales", cantidad: "4,256", porcentaje: 27 },
        { rol: "tecnicos", cantidad: "6,189", porcentaje: 39 },
        { rol: "ciudadanos", cantidad: "5,397", porcentaje: 34 },
      ],
      eficienciaPromedio: 94,
      validacionesMes: "45,782",
    },
  }

  const PriorityBadge = ({ prioridad }: { prioridad: "critica" | "alta" | "normal" }) => (
    <span
      className={`px-2 py-1 rounded-full text-xs font-semibold ${
        prioridad === "critica"
          ? "bg-red-100 text-red-800 border border-red-300"
          : prioridad === "alta"
            ? "bg-orange-100 text-orange-800 border border-orange-300"
            : "bg-blue-100 text-blue-800 border border-blue-300"
      }`}
    >
      {prioridad.toUpperCase()}
    </span>
  )

  const EstadoValidador = ({ estado }: { estado: string }) => (
    <span
      className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
        estado === "validado"
          ? "bg-green-100 text-green-800"
          : estado === "revision"
            ? "bg-yellow-100 text-yellow-800"
            : estado === "pendiente"
              ? "bg-gray-100 text-gray-800"
              : "bg-blue-100 text-blue-800"
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full mr-1 ${
          estado === "validado"
            ? "bg-green-500"
            : estado === "revision"
              ? "bg-yellow-500"
              : estado === "pendiente"
                ? "bg-gray-500"
                : "bg-blue-500"
        }`}
      ></span>
      {estado}
    </span>
  )

  const AlertaItem = ({ tipo }: { tipo: string }) => (
    <span
      className={`w-3 h-3 rounded-full ${
        tipo === "critica" ? "bg-red-500" : tipo === "alerta" ? "bg-yellow-500" : "bg-green-500"
      }`}
    ></span>
  )

  const selectedValidationData = validadoresData.validacionesPendientes.find((v) => v.id === selectedValidation)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4">
      {/* Header del Validador */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="flex justify-between items-start">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-green-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xl">MG</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">{validadoresData.usuario.nombre}</h1>
              <div className="flex items-center space-x-4 mt-1">
                <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold capitalize">
                  {validadoresData.usuario.rol.replace("_", " ")}
                </span>
                <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                  {validadoresData.usuario.certificacion}
                </span>
              </div>
            </div>
          </div>

          {/* Stats del validador */}
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{validadoresData.usuario.proyectosValidados}</div>
              <div className="text-sm text-gray-600">Proyectos validados</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{validadoresData.usuario.eficiencia}%</div>
              <div className="text-sm text-gray-600">Eficiencia</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">{validadoresData.usuario.alertasDetectadas}</div>
              <div className="text-sm text-gray-600">Alertas detectadas</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Columna principal - Validaciones */}
        <div className="lg:col-span-3 space-y-6">
          {/* Navegación */}
          <div className="bg-white rounded-2xl shadow-lg">
            <div className="flex border-b">
              {["pendientes", "completadas", "estadisticas"].map((tab) => (
                <button
                  key={tab}
                  className={`flex-1 py-4 px-6 font-semibold capitalize ${
                    activeTab === tab ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-600 hover:text-blue-500"
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Validaciones Pendientes */}
            {activeTab === "pendientes" && (
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold">Validaciones Pendientes</h3>
                  <div className="text-sm text-gray-600">
                    {validadoresData.validacionesPendientes.length} asignaciones activas
                  </div>
                </div>

                <div className="space-y-4">
                  {validadoresData.validacionesPendientes.map((validacion) => (
                    <div
                      key={validacion.id}
                      className="border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer bg-white"
                      onClick={() => setSelectedValidation(validacion.id)}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold text-lg text-gray-800">{validacion.proyecto}</h4>
                          <p className="text-gray-600">
                            {validacion.monto} • Asignado: {validacion.fechaAsignacion}
                          </p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <PriorityBadge prioridad={validacion.prioridad} />
                          <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                            {validacion.plazo}
                          </span>
                        </div>
                      </div>

                      {/* Progreso W-de-N */}
                      <div className="mb-4">
                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                          <span>Validación W-de-N</span>
                          <span>
                            {validacion.validadoresRequeridos.filter((v) => v.estado === "validado").length} de{" "}
                            {validacion.validadoresRequeridos.length}
                          </span>
                        </div>
                        <div className="flex space-x-1">
                          {validacion.validadoresRequeridos.map((validador, index) => (
                            <div
                              key={index}
                              className={`flex-1 h-2 rounded-full ${
                                validador.estado === "validado"
                                  ? "bg-green-500"
                                  : validador.estado === "revision"
                                    ? "bg-yellow-500"
                                    : "bg-gray-300"
                              }`}
                              title={`${validador.rol}: ${validador.estado}`}
                            ></div>
                          ))}
                        </div>
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                          {validacion.validadoresRequeridos.map((validador, index) => (
                            <span key={index} className="capitalize">
                              {validador.rol.split("_")[0]}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Items de validación */}
                      <div className="grid grid-cols-3 gap-4">
                        {validacion.itemsPendientes.map((item, index) => (
                          <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                            <AlertaItem tipo={item.alerta} />
                            <span className="text-sm capitalize flex-1">{item.tipo.replace("_", " ")}</span>
                            <EstadoValidador estado={item.estado} />
                          </div>
                        ))}
                      </div>

                      {/* Acciones rápidas */}
                      <div className="flex space-x-3 mt-4">
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors flex-1">
                          Iniciar Validación
                        </button>
                        <button className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-700 transition-colors flex-1">
                          Solicitar Información
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Validaciones Completadas */}
            {activeTab === "completadas" && (
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-6">Historial de Validaciones</h3>
                <div className="space-y-4">
                  {validadoresData.validacionesCompletadas.map((validacion) => (
                    <div key={validacion.id} className="border border-gray-200 rounded-xl p-5 bg-white">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-gray-800">{validacion.proyecto}</h4>
                          <p className="text-gray-600">
                            {validacion.monto} • {validacion.fechaValidacion}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            validacion.resultado === "aprobado"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {validacion.resultado.toUpperCase()}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-4 mt-3 text-center">
                        <div className="bg-green-50 p-3 rounded-lg">
                          <div className="text-lg font-bold text-green-700">{validacion.ahorroDetectado}</div>
                          <div className="text-sm text-green-600">Ahorro detectado</div>
                        </div>
                        <div className="bg-blue-50 p-3 rounded-lg">
                          <div className="text-lg font-bold text-blue-700">{validacion.tiempoResolucion}</div>
                          <div className="text-sm text-blue-600">Tiempo resolución</div>
                        </div>
                        <div className="bg-purple-50 p-3 rounded-lg">
                          <div className="text-lg font-bold text-purple-700">98%</div>
                          <div className="text-sm text-purple-600">Calidad validación</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Estadísticas */}
            {activeTab === "estadisticas" && (
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-6">Estadísticas de Rendimiento</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="bg-blue-50 p-6 rounded-xl text-center">
                    <div className="text-3xl font-bold text-blue-700">{validadoresData.usuario.proyectosValidados}</div>
                    <div className="text-sm text-blue-600 mt-2">Total Proyectos Validados</div>
                  </div>
                  <div className="bg-green-50 p-6 rounded-xl text-center">
                    <div className="text-3xl font-bold text-green-700">{validadoresData.usuario.eficiencia}%</div>
                    <div className="text-sm text-green-600 mt-2">Eficiencia Promedio</div>
                  </div>
                  <div className="bg-orange-50 p-6 rounded-xl text-center">
                    <div className="text-3xl font-bold text-orange-700">
                      {validadoresData.usuario.alertasDetectadas}
                    </div>
                    <div className="text-sm text-orange-600 mt-2">Alertas Detectadas</div>
                  </div>
                  <div className="bg-purple-50 p-6 rounded-xl text-center">
                    <div className="text-3xl font-bold text-purple-700">24h</div>
                    <div className="text-sm text-purple-600 mt-2">Tiempo Promedio Respuesta</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Columna lateral - Detalles y Red */}
        <div className="space-y-6">
          {/* Detalle de Validación Seleccionada */}
          {selectedValidationData && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Detalle de Validación</h3>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-600">Proyecto</div>
                  <div className="font-semibold">{selectedValidationData.proyecto}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">ID Validación</div>
                  <div className="font-semibold text-blue-600">{selectedValidationData.id}</div>
                </div>

                {/* Validadores W-de-N */}
                <div>
                  <div className="text-sm text-gray-600 mb-2">Validadores Requeridos</div>
                  <div className="space-y-2">
                    {selectedValidationData.validadoresRequeridos.map((validador, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <div className="capitalize text-sm">{validador.rol.replace("_", " ")}</div>
                        <EstadoValidador estado={validador.estado} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Acciones específicas */}
                <div className="space-y-2">
                  <button className="w-full bg-green-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors">
                    Aprobar Validación
                  </button>
                  <button className="w-full bg-red-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors">
                    Rechazar con Observaciones
                  </button>
                  <button className="w-full bg-yellow-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-yellow-700 transition-colors">
                    Solicitar Modificaciones
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Red de Validadores Nacional */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Red Nacional de Validadores</h3>
            <div className="space-y-4">
              <div className="text-center p-4 bg-blue-50 rounded-xl">
                <div className="text-2xl font-bold text-blue-700">{validadoresData.redValidadores.total}</div>
                <div className="text-sm text-blue-600">Validadores activos</div>
              </div>

              {/* Distribución por rol */}
              {validadoresData.redValidadores.porRol.map((rol, index) => (
                <div key={index}>
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span className="capitalize">{rol.rol}</span>
                    <span>
                      {rol.cantidad} ({rol.porcentaje}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="h-2 rounded-full bg-blue-500" style={{ width: `${rol.porcentaje}%` }}></div>
                  </div>
                </div>
              ))}

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="text-lg font-bold text-green-700">
                    {validadoresData.redValidadores.eficienciaPromedio}%
                  </div>
                  <div className="text-sm text-green-600">Eficiencia promedio</div>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg">
                  <div className="text-lg font-bold text-purple-700">
                    {validadoresData.redValidadores.validacionesMes}
                  </div>
                  <div className="text-sm text-purple-600">Validaciones/mes</div>
                </div>
              </div>
            </div>
          </div>

          {/* Herramientas de Validación */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Herramientas</h3>
            <div className="grid grid-cols-1 gap-3">
              <button className="bg-blue-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
                Consultar Precios Referencia
              </button>
              <button className="bg-green-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors">
                Analizar Especificaciones
              </button>
              <button className="bg-purple-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-purple-700 transition-colors">
                Ver Historial Proveedor
              </button>
              <button className="bg-orange-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-orange-700 transition-colors">
                Reportar Irregularidad
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
