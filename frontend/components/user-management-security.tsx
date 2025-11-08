"use client"

import { useState } from "react"

export default function UserManagementSecurity() {
  const [activeTab, setActiveTab] = useState("usuarios")
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [verificationStep, setVerificationStep] = useState("document")

  // Datos del sistema de usuarios
  const securityData = {
    usuarios: [
      {
        id: "user-001",
        dni: "45678912",
        nombre: "María García López",
        email: "maria.garcia@mef.gob.pe",
        rol: "funcionario_mef",
        nivel_acceso: "alto",
        estado: "verificado",
        fecha_registro: "15/01/2024",
        ultimo_acceso: "Hoy, 08:30",
        intentos_fallidos: 0,
        validaciones_realizadas: 47,
        certificacion_digital: true,
        huella_digital: true,
        dispositivo_autorizado: true,
      },
      {
        id: "user-002",
        dni: "87654321",
        nombre: "Carlos Rodríguez",
        email: "carlos.rodriguez@colegioingenieros.org",
        rol: "validador_tecnico",
        nivel_acceso: "medio",
        estado: "verificado",
        fecha_registro: "20/02/2024",
        ultimo_acceso: "Ayer, 16:45",
        intentos_fallidos: 2,
        validaciones_realizadas: 23,
        certificacion_digital: true,
        huella_digital: false,
        dispositivo_autorizado: true,
      },
      {
        id: "user-003",
        dni: "12345678",
        nombre: "Ana Mendoza",
        email: "ana.mendoza@gmail.com",
        rol: "ciudadano",
        nivel_acceso: "bajo",
        estado: "pendiente_verificacion",
        fecha_registro: "01/03/2024",
        ultimo_acceso: "Nunca",
        intentos_fallidos: 0,
        validaciones_realizadas: 0,
        certificacion_digital: false,
        huella_digital: false,
        dispositivo_autorizado: false,
      },
      {
        id: "user-004",
        dni: "23456789",
        nombre: "Roberto Silva",
        email: "roberto.silva@contraloria.gob.pe",
        rol: "funcionario_contraloria",
        nivel_acceso: "alto",
        estado: "bloqueado",
        fecha_registro: "10/01/2024",
        ultimo_acceso: "05/03/2024",
        intentos_fallidos: 5,
        validaciones_realizadas: 12,
        certificacion_digital: true,
        huella_digital: true,
        dispositivo_autorizado: false,
      },
    ],

    rolesSistema: {
      funcionario_mef: {
        nombre: "Funcionario MEF",
        permisos: ["crear_proyectos", "validar_presupuestos", "ver_todos_proyectos"],
        nivel_seguridad: "alto",
        requiere_certificado: true,
        max_proyectos_simultaneos: 10,
      },
      funcionario_contraloria: {
        nombre: "Funcionario Contraloría",
        permisos: ["auditar_proyectos", "bloquear_proyectos", "ver_todos_proyectos"],
        nivel_seguridad: "alto",
        requiere_certificado: true,
        max_proyectos_simultaneos: 15,
      },
      validador_tecnico: {
        nombre: "Validador Técnico",
        permisos: ["validar_especificaciones", "reportar_irregularidades"],
        nivel_seguridad: "medio",
        requiere_certificado: true,
        max_proyectos_simultaneos: 5,
      },
      ciudadano: {
        nombre: "Ciudadano",
        permisos: ["ver_proyectos_publicos", "reportar_irregularidades", "consultar_precios"],
        nivel_seguridad: "bajo",
        requiere_certificado: false,
        max_proyectos_simultaneos: 0,
      },
    },

    verificacionesIdentidad: {
      metodos: [
        { id: "reniec", nombre: "Verificación RENIEC", confiabilidad: 99, costo: "Gratuito", tiempo: "Inmediato" },
        { id: "certificado_digital", nombre: "Certificado Digital", confiabilidad: 98, costo: "S/ 50", tiempo: "24h" },
        { id: "huella_digital", nombre: "Huella Digital", confiabilidad: 99.9, costo: "S/ 30", tiempo: "2h" },
        {
          id: "reconocimiento_facial",
          nombre: "Reconocimiento Facial",
          confiabilidad: 97,
          costo: "S/ 20",
          tiempo: "1h",
        },
      ],
      procesos: [
        { paso: 1, nombre: "Documento de Identidad", descripcion: "Verificación del DNI en RENIEC" },
        { paso: 2, nombre: "Certificado Digital", descripcion: "Firma digital y certificado" },
        { paso: 3, nombre: "Biometría", descripcion: "Huella dactilar y reconocimiento facial" },
        { paso: 4, nombre: "Entrevista Virtual", descripcion: "Verificación por video llamada" },
      ],
    },

    eventosSeguridad: [
      {
        fecha: "Hoy, 08:15",
        evento: "Intento de acceso fallido",
        usuario: "user-004",
        ip: "201.240.100.45",
        severidad: "alta",
      },
      {
        fecha: "Hoy, 07:30",
        evento: "Nuevo usuario verificado",
        usuario: "user-002",
        ip: "190.234.100.12",
        severidad: "baja",
      },
      {
        fecha: "Ayer, 22:45",
        evento: "Cambio de contraseña",
        usuario: "user-001",
        ip: "192.168.1.100",
        severidad: "media",
      },
      {
        fecha: "Ayer, 18:20",
        evento: "Intento de creación múltiple",
        usuario: "No identificado",
        ip: "201.240.100.46",
        severidad: "alta",
      },
    ],

    politicasSeguridad: {
      contraseña: {
        longitud_minima: 12,
        requiere_mayusculas: true,
        requiere_numeros: true,
        requiere_simbolos: true,
        expiracion_dias: 90,
        historico_bloqueo: 5,
      },
      autenticacion: {
        two_factor_obligatorio: true,
        max_intentos_fallidos: 3,
        tiempo_bloqueo_minutos: 30,
        sesion_expiracion_horas: 8,
      },
      dispositivos: {
        max_dispositivos: 3,
        requiere_autorizacion: true,
        geolocalizacion_activa: true,
      },
    },
  }

  const StatusBadge = ({ estado }: { estado: string }) => {
    const styles: Record<string, string> = {
      verificado: "bg-green-100 text-green-800 border-green-300",
      pendiente_verificacion: "bg-yellow-100 text-yellow-800 border-yellow-300",
      bloqueado: "bg-red-100 text-red-800 border-red-300",
      suspendido: "bg-orange-100 text-orange-800 border-orange-300",
    }

    const labels: Record<string, string> = {
      verificado: "Verificado",
      pendiente_verificacion: "Pendiente",
      bloqueado: "Bloqueado",
      suspendido: "Suspendido",
    }

    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${styles[estado]}`}>{labels[estado]}</span>
    )
  }

  const SecurityLevelBadge = ({ nivel }: { nivel: string }) => {
    const styles: Record<string, string> = {
      alto: "bg-red-100 text-red-800",
      medio: "bg-yellow-100 text-yellow-800",
      bajo: "bg-green-100 text-green-800",
    }

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[nivel]}`}>{nivel.toUpperCase()}</span>
    )
  }

  const SeverityIndicator = ({ severidad }: { severidad: string }) => (
    <div
      className={`w-3 h-3 rounded-full ${
        severidad === "alta" ? "bg-red-500" : severidad === "media" ? "bg-yellow-500" : "bg-green-500"
      }`}
    ></div>
  )

  const VerificationStep = ({
    paso,
    actual,
    completado,
    nombre,
    descripcion,
  }: {
    paso: number
    actual: boolean
    completado: boolean
    nombre: string
    descripcion: string
  }) => (
    <div
      className={`p-4 rounded-xl border-2 ${
        actual
          ? "border-blue-500 bg-blue-50"
          : completado
            ? "border-green-500 bg-green-50"
            : "border-gray-300 bg-gray-50"
      }`}
    >
      <div className="flex items-center space-x-3">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center ${
            actual ? "bg-blue-500 text-white" : completado ? "bg-green-500 text-white" : "bg-gray-300 text-gray-600"
          }`}
        >
          {completado ? "✓" : paso}
        </div>
        <div>
          <div className="font-semibold text-gray-800">{nombre}</div>
          <div className="text-sm text-gray-600">{descripcion}</div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Gestión de Usuarios y Seguridad</h1>
            <p className="text-gray-600">Administración de identidades digitales y controles de seguridad</p>
          </div>

          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{securityData.usuarios.length}</div>
              <div className="text-sm text-gray-600">Usuarios totales</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {securityData.usuarios.filter((u) => u.estado === "verificado").length}
              </div>
              <div className="text-sm text-gray-600">Usuarios verificados</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600">
                {securityData.eventosSeguridad.filter((e) => e.severidad === "alta").length}
              </div>
              <div className="text-sm text-gray-600">Alertas hoy</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Navegación lateral */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-semibold text-gray-800 mb-4">Administración</h3>
            <nav className="space-y-2">
              {[
                { id: "usuarios", label: "Gestión de Usuarios", icon: "👥" },
                { id: "verificacion", label: "Verificación Identidad", icon: "🆔" },
                { id: "roles", label: "Roles y Permisos", icon: "🎭" },
                { id: "seguridad", label: "Eventos de Seguridad", icon: "🔐" },
                { id: "politicas", label: "Políticas", icon: "📋" },
                { id: "dispositivos", label: "Dispositivos", icon: "📱" },
              ].map((item) => (
                <button
                  key={item.id}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    activeTab === item.id
                      ? "bg-blue-100 text-blue-700 font-semibold"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <span className="mr-2">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Acciones rápidas */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-semibold text-gray-800 mb-4">Acciones Rápidas</h3>
            <div className="space-y-2">
              <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
                Nuevo Usuario
              </button>
              <button className="w-full bg-green-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors">
                Verificación Masiva
              </button>
              <button className="w-full bg-red-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors">
                Reporte Seguridad
              </button>
            </div>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="lg:col-span-3">
          {/* PESTAÑA: Gestión de Usuarios */}
          {activeTab === "usuarios" && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">Gestión de Usuarios del Sistema</h3>
                <div className="flex space-x-3">
                  <input
                    type="text"
                    placeholder="Buscar usuario..."
                    className="p-2 border border-gray-300 rounded-lg"
                  />
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700">
                    Filtrar
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {securityData.usuarios.map((usuario) => (
                  <div
                    key={usuario.id}
                    className="border border-gray-200 rounded-xl p-4 hover:border-blue-300 transition-colors cursor-pointer"
                    onClick={() => setSelectedUser(usuario)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center text-white font-bold">
                          {usuario.nombre
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-800">{usuario.nombre}</h4>
                          <p className="text-sm text-gray-600">{usuario.email}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                              DNI: {usuario.dni}
                            </span>
                            <SecurityLevelBadge nivel={usuario.nivel_acceso} />
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <StatusBadge estado={usuario.estado} />
                        <div className="text-sm text-gray-600 mt-1">{usuario.ultimo_acceso}</div>
                        <div className="text-xs text-gray-500">{usuario.validaciones_realizadas} validaciones</div>
                      </div>
                    </div>

                    {/* Métodos de verificación */}
                    <div className="flex space-x-3 mt-3">
                      <div
                        className={`text-xs px-2 py-1 rounded ${
                          usuario.certificacion_digital ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        📄 Certificado Digital
                      </div>
                      <div
                        className={`text-xs px-2 py-1 rounded ${
                          usuario.huella_digital ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        👆 Huella Digital
                      </div>
                      <div
                        className={`text-xs px-2 py-1 rounded ${
                          usuario.dispositivo_autorizado ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        📱 Dispositivo
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PESTAÑA: Verificación de Identidad */}
          {activeTab === "verificacion" && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-6">Verificación de Identidad Digital</h3>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Proceso de verificación */}
                <div>
                  <h4 className="font-semibold text-gray-800 mb-4">Proceso de Verificación</h4>
                  <div className="space-y-3">
                    {securityData.verificacionesIdentidad.procesos.map((proceso, index) => (
                      <VerificationStep
                        key={proceso.paso}
                        paso={proceso.paso}
                        actual={verificationStep === `step-${proceso.paso}`}
                        completado={index < 2}
                        nombre={proceso.nombre}
                        descripcion={proceso.descripcion}
                      />
                    ))}
                  </div>
                </div>

                {/* Métodos disponibles */}
                <div>
                  <h4 className="font-semibold text-gray-800 mb-4">Métodos de Verificación</h4>
                  <div className="space-y-3">
                    {securityData.verificacionesIdentidad.metodos.map((metodo) => (
                      <div key={metodo.id} className="border border-gray-200 rounded-xl p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div className="font-semibold text-gray-800">{metodo.nombre}</div>
                          <div className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            {metodo.confiabilidad}% confiable
                          </div>
                        </div>
                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Costo: {metodo.costo}</span>
                          <span>Tiempo: {metodo.tiempo}</span>
                        </div>
                        <button className="w-full bg-green-600 text-white py-2 rounded-lg text-sm font-semibold mt-3 hover:bg-green-700">
                          Solicitar Verificación
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Verificación actual simulada */}
              <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                <h4 className="font-semibold text-yellow-800 mb-2">Verificación en Proceso</h4>
                <p className="text-yellow-700 text-sm mb-3">
                  Usuario: Ana Mendoza (DNI: 12345678) - Pendiente de verificación de identidad
                </p>
                <div className="flex space-x-3">
                  <button className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700">
                    Aprobar Verificación
                  </button>
                  <button className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-700">
                    Rechazar
                  </button>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700">
                    Solicitar Más Información
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PESTAÑA: Roles y Permisos */}
          {activeTab === "roles" && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-6">Roles y Permisos del Sistema</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.entries(securityData.rolesSistema).map(([key, rol]) => (
                  <div key={key} className="border border-gray-200 rounded-xl p-4">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-semibold text-gray-800">{rol.nombre}</h4>
                      <SecurityLevelBadge nivel={rol.nivel_seguridad} />
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="text-sm text-gray-600">Permisos:</div>
                      <div className="flex flex-wrap gap-1">
                        {rol.permisos.map((permiso, index) => (
                          <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                            {permiso}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-gray-600">Certificado:</span>
                        <span
                          className={`ml-1 font-semibold ${
                            rol.requiere_certificado ? "text-green-600" : "text-gray-600"
                          }`}
                        >
                          {rol.requiere_certificado ? "Requerido" : "No requerido"}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Máx. proyectos:</span>
                        <span className="ml-1 font-semibold">{rol.max_proyectos_simultaneos}</span>
                      </div>
                    </div>

                    <button className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold mt-3 hover:bg-blue-700">
                      Editar Rol
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PESTAÑA: Eventos de Seguridad */}
          {activeTab === "seguridad" && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-6">Monitor de Seguridad</h3>

              <div className="space-y-4">
                {securityData.eventosSeguridad.map((evento, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <SeverityIndicator severidad={evento.severidad} />
                      <div>
                        <div className="font-semibold text-sm">{evento.evento}</div>
                        <div className="text-xs text-gray-600">
                          Usuario: {evento.usuario} • IP: {evento.ip}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">{evento.fecha}</div>
                      <div className="text-xs text-gray-500">Severidad: {evento.severidad}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-red-50 p-4 rounded-xl text-center">
                  <div className="text-2xl font-bold text-red-600">3</div>
                  <div className="text-sm text-red-600">Intentos bloqueados hoy</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-xl text-center">
                  <div className="text-2xl font-bold text-yellow-600">12</div>
                  <div className="text-sm text-yellow-600">Contraseñas cambiadas</div>
                </div>
                <div className="bg-green-50 p-4 rounded-xl text-center">
                  <div className="text-2xl font-bold text-green-600">98%</div>
                  <div className="text-sm text-green-600">Usuarios verificados</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Detalle de Usuario */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-xl font-bold text-gray-800">Detalle de Usuario</h3>
                <button onClick={() => setSelectedUser(null)} className="text-gray-500 hover:text-gray-700">
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">Información Personal</h4>
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm text-gray-600">Nombre completo</div>
                      <div className="font-semibold">{selectedUser.nombre}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">DNI</div>
                      <div className="font-semibold">{selectedUser.dni}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Email</div>
                      <div className="font-semibold">{selectedUser.email}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Fecha registro</div>
                      <div className="font-semibold">{selectedUser.fecha_registro}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">Estado y Seguridad</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Estado</span>
                      <StatusBadge estado={selectedUser.estado} />
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Nivel acceso</span>
                      <SecurityLevelBadge nivel={selectedUser.nivel_acceso} />
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Intentos fallidos</span>
                      <span className="font-semibold">{selectedUser.intentos_fallidos}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Último acceso</span>
                      <span className="font-semibold">{selectedUser.ultimo_acceso}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="font-semibold text-gray-800 mb-3">Métodos de Verificación</h4>
                <div className="grid grid-cols-3 gap-3">
                  <div
                    className={`text-center p-3 rounded-lg ${
                      selectedUser.certificacion_digital ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <div className="text-lg">📄</div>
                    <div className="text-sm font-semibold">Certificado Digital</div>
                    <div className="text-xs">{selectedUser.certificacion_digital ? "Verificado" : "Pendiente"}</div>
                  </div>
                  <div
                    className={`text-center p-3 rounded-lg ${
                      selectedUser.huella_digital ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <div className="text-lg">👆</div>
                    <div className="text-sm font-semibold">Huella Digital</div>
                    <div className="text-xs">{selectedUser.huella_digital ? "Registrada" : "No registrada"}</div>
                  </div>
                  <div
                    className={`text-center p-3 rounded-lg ${
                      selectedUser.dispositivo_autorizado ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <div className="text-lg">📱</div>
                    <div className="text-sm font-semibold">Dispositivo</div>
                    <div className="text-xs">
                      {selectedUser.dispositivo_autorizado ? "Autorizado" : "No autorizado"}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700">
                  Editar Usuario
                </button>
                <button className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700">
                  {selectedUser.estado === "bloqueado" ? "Desbloquear" : "Bloquear"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
