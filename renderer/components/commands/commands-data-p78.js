// Archivo generado a partir del catálogo de comandos del servidor: una definición por ruta. No editar a mano.
// Cada comando equivale a una ruta del servidor; el resultado usa el visor genérico.
export const MODULES_P78 = [
 {
  "id": "admin",
  "title": "Administración",
  "icon": "🛡️",
  "commands": [
   {
    "id": "admin.clients.create.post",
    "title": "Crear asistentes",
    "desc": "Ejecuta «Crear asistentes» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/admin/clients/create",
    "fields": [
     {
      "key": "label",
      "label": "Nombre",
      "type": "text",
      "required": true
     },
     {
      "key": "code",
      "label": "Código",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Crear asistentes"
   },
   {
    "id": "admin.clients.client_id.commands.assign.post",
    "title": "Asignar asistentes comandos",
    "desc": "Ejecuta «Asignar asistentes comandos» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/admin/clients/{client_id}/commands/assign",
    "fields": [
     {
      "key": "client_id",
      "label": "Cliente",
      "type": "text",
      "required": true,
      "pathParam": true
     },
     {
      "key": "command_id",
      "label": "Comando",
      "type": "text",
      "required": true
     },
     {
      "key": "enabled",
      "label": "Activado",
      "type": "checkbox",
      "required": false,
      "default": true
     }
    ],
    "actionLabel": "Asignar asistentes comandos"
   },
   {
    "id": "admin.clients.client_id.commands.assign_all.post",
    "title": "Asignar asistentes comandos todo",
    "desc": "Ejecuta «Asignar asistentes comandos todo» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/admin/clients/{client_id}/commands/assign-all",
    "fields": [
     {
      "key": "client_id",
      "label": "Cliente",
      "type": "text",
      "required": true,
      "pathParam": true
     },
     {
      "key": "module_id",
      "label": "Módulo",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Asignar asistentes comandos todo"
   },
   {
    "id": "admin.clients.client_id.modules.assign.post",
    "title": "Asignar asistentes módulos",
    "desc": "Ejecuta «Asignar asistentes módulos» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/admin/clients/{client_id}/modules/assign",
    "fields": [
     {
      "key": "client_id",
      "label": "Cliente",
      "type": "text",
      "required": true,
      "pathParam": true
     },
     {
      "key": "module_id",
      "label": "Módulo",
      "type": "text",
      "required": true
     },
     {
      "key": "enabled",
      "label": "Activado",
      "type": "checkbox",
      "required": false,
      "default": true
     }
    ],
    "actionLabel": "Asignar asistentes módulos"
   }
  ]
 },
 {
  "id": "agentes",
  "title": "Agentes",
  "icon": "🤖",
  "commands": [
   {
    "id": "agentes.autorizacion.aprobar.post",
    "title": "Ejecutar Autorizacion Aprobar",
    "desc": "Ejecuta «Ejecutar Autorizacion Aprobar» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/agentes/autorizacion/aprobar",
    "fields": [
     {
      "key": "code",
      "label": "Código",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Ejecutar Autorizacion Aprobar"
   },
   {
    "id": "agentes.autorizacion.confirmar.post",
    "title": "Confirmar Autorizacion",
    "desc": "Ejecuta «Confirmar Autorizacion» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/agentes/autorizacion/confirmar",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "text",
      "required": true
     },
     {
      "key": "code",
      "label": "Código",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Confirmar Autorizacion"
   },
   {
    "id": "agentes.autorizacion.list",
    "title": "Ver lista de Autorizacion",
    "desc": "Consulta «Ver lista de Autorizacion» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/agentes/autorizacion/list",
    "fields": []
   },
   {
    "id": "agentes.autorizacion.revoke.post",
    "title": "Revocar Autorizacion",
    "desc": "Ejecuta «Revocar Autorizacion» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/agentes/autorizacion/revoke",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Revocar Autorizacion"
   },
   {
    "id": "agentes.autorizacion.solicitar.post",
    "title": "Solicitar Autorizacion",
    "desc": "Ejecuta «Solicitar Autorizacion» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/agentes/autorizacion/solicitar",
    "fields": [
     {
      "key": "actions",
      "label": "Actions",
      "type": "text",
      "required": true
     },
     {
      "key": "channels",
      "label": "Cámaras",
      "type": "text",
      "required": false
     },
     {
      "key": "minutes",
      "label": "Minutos",
      "type": "number",
      "required": false
     },
     {
      "key": "reason",
      "label": "Reason",
      "type": "text",
      "required": false
     },
     {
      "key": "duration",
      "label": "Duración",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Solicitar Autorizacion"
   },
   {
    "id": "agentes.avanzado.confirmar.post",
    "title": "Confirmar avanzado",
    "desc": "Ejecuta «Confirmar avanzado» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/agentes/avanzado/confirmar",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "text",
      "required": true
     },
     {
      "key": "code",
      "label": "Código",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Confirmar avanzado"
   },
   {
    "id": "agentes.avanzado.solicitar.post",
    "title": "Solicitar avanzado",
    "desc": "Ejecuta «Solicitar avanzado» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/agentes/avanzado/solicitar",
    "fields": [
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": true
     },
     {
      "key": "allow",
      "label": "Permitir",
      "type": "text",
      "required": true
     },
     {
      "key": "deny",
      "label": "Denegar",
      "type": "text",
      "required": false
     },
     {
      "key": "channels",
      "label": "Cámaras",
      "type": "text",
      "required": false
     },
     {
      "key": "lan_only",
      "label": "Solo red local",
      "type": "checkbox",
      "required": false,
      "default": false
     },
     {
      "key": "max_per_minute",
      "label": "Máximo por minuto",
      "type": "number",
      "required": false
     }
    ],
    "actionLabel": "Solicitar avanzado"
   },
   {
    "id": "agentes.avanzado.update.post",
    "title": "Actualizar avanzado",
    "desc": "Ejecuta «Actualizar avanzado» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/agentes/avanzado/update",
    "fields": [
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "text",
      "required": true
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": true
     },
     {
      "key": "allow",
      "label": "Permitir",
      "type": "text",
      "required": false
     },
     {
      "key": "deny",
      "label": "Denegar",
      "type": "text",
      "required": false
     },
     {
      "key": "channels",
      "label": "Cámaras",
      "type": "text",
      "required": false
     },
     {
      "key": "lan_only",
      "label": "Solo red local",
      "type": "checkbox",
      "required": false
     },
     {
      "key": "max_per_minute",
      "label": "Máximo por minuto",
      "type": "number",
      "required": false
     },
     {
      "key": "allow_update",
      "label": "Permitir actualizar",
      "type": "checkbox",
      "required": false
     }
    ],
    "actionLabel": "Actualizar avanzado"
   },
   {
    "id": "agentes.list",
    "title": "Ver lista de agentes",
    "desc": "Consulta «Ver lista de agentes» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/agentes/list",
    "fields": []
   }
  ]
 },
 {
  "id": "api",
  "title": "Servidor API",
  "icon": "🛜",
  "commands": [
   {
    "id": "api.disable.post",
    "title": "Desactivar API",
    "desc": "Ejecuta «Desactivar API» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/api/disable",
    "fields": [],
    "actionLabel": "Desactivar API"
   },
   {
    "id": "api.enable.post",
    "title": "Activar API",
    "desc": "Ejecuta «Activar API» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/api/enable",
    "fields": [],
    "actionLabel": "Activar API"
   },
   {
    "id": "api.stop.post",
    "title": "Detener API",
    "desc": "Ejecuta «Detener API» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/api/stop",
    "fields": [],
    "actionLabel": "Detener API"
   }
  ]
 },
 {
  "id": "audit",
  "title": "Auditoría",
  "icon": "📜",
  "commands": [
   {
    "id": "audit.clean.events.post",
    "title": "Limpiar eventos",
    "desc": "Ejecuta «Limpiar eventos» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/audit/clean/events",
    "fields": [
     {
      "key": "all",
      "label": "Todas",
      "type": "checkbox",
      "required": false,
      "default": false
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Limpiar eventos"
   },
   {
    "id": "audit.trace.id.post",
    "title": "Ejecutar traza por número",
    "desc": "Ejecuta «Ejecutar traza por número» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/audit/trace/id",
    "fields": [
     {
      "key": "trace_id",
      "label": "Seguimiento",
      "type": "text",
      "required": true
     },
     {
      "key": "limit",
      "label": "Límite",
      "type": "number",
      "required": false,
      "default": 10
     }
    ],
    "actionLabel": "Ejecutar traza por número"
   }
  ]
 },
 {
  "id": "camera",
  "title": "Cámaras",
  "icon": "📷",
  "commands": [
   {
    "id": "camera.add.async.post",
    "title": "Agregar tareas",
    "desc": "Ejecuta «Agregar tareas» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/camera/add/async",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     },
     {
      "key": "brand",
      "label": "Marca",
      "type": "text",
      "required": true
     },
     {
      "key": "ip",
      "label": "Dirección IP",
      "type": "text",
      "required": true
     },
     {
      "key": "user",
      "label": "Persona",
      "type": "text",
      "required": false,
      "default": "admin"
     },
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "text",
      "required": true
     },
     {
      "key": "rtsp_port",
      "label": "Puerto de video",
      "type": "number",
      "required": false,
      "default": 554
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     },
     {
      "key": "segment_seconds",
      "label": "Segundos por segmento",
      "type": "number",
      "required": false
     },
     {
      "key": "probe_seconds",
      "label": "Segundos de prueba",
      "type": "number",
      "required": false
     },
     {
      "key": "probe_timeout",
      "label": "Espera de la prueba (s)",
      "type": "number",
      "required": false
     },
     {
      "key": "keep_probe",
      "label": "Conservar la prueba",
      "type": "checkbox",
      "required": false
     }
    ],
    "actionLabel": "Agregar tareas"
   },
   {
    "id": "camera.add.jobs.job_id",
    "title": "Agregar trabajos",
    "desc": "Consulta «Agregar trabajos» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/camera/add/jobs/{job_id}",
    "fields": [
     {
      "key": "job_id",
      "label": "Trabajo",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ]
   },
   {
    "id": "camera.bulk_add.post",
    "title": "Agregar varias Add",
    "desc": "Ejecuta «Agregar varias Add» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/camera/bulk-add",
    "fields": [
     {
      "key": "brand",
      "label": "Marca",
      "type": "text",
      "required": true
     },
     {
      "key": "user",
      "label": "Persona",
      "type": "text",
      "required": false,
      "default": "admin"
     },
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "text",
      "required": true
     },
     {
      "key": "rtsp_port",
      "label": "Puerto de video",
      "type": "number",
      "required": false,
      "default": 554
     },
     {
      "key": "ips",
      "label": "Ips",
      "type": "text",
      "required": true
     },
     {
      "key": "start_channel",
      "label": "Cámara inicial",
      "type": "number",
      "required": false
     },
     {
      "key": "segment_seconds",
      "label": "Segundos por segmento",
      "type": "number",
      "required": false
     },
     {
      "key": "storage_path",
      "label": "Storage path",
      "type": "text",
      "required": false
     },
     {
      "key": "quota",
      "label": "Quota",
      "type": "text",
      "required": false
     },
     {
      "key": "segment",
      "label": "Segment",
      "type": "text",
      "required": false
     },
     {
      "key": "start_record",
      "label": "Start record",
      "type": "checkbox",
      "required": false
     }
    ],
    "actionLabel": "Agregar varias Add"
   },
   {
    "id": "camera.nvr.add.post",
    "title": "Agregar NVR",
    "desc": "Ejecuta «Agregar NVR» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/camera/nvr/add",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     },
     {
      "key": "brand",
      "label": "Marca",
      "type": "text",
      "required": true
     },
     {
      "key": "nvr_ip",
      "label": "IP del NVR",
      "type": "text",
      "required": true
     },
     {
      "key": "nvr_channel",
      "label": "Canal del NVR",
      "type": "number",
      "required": true
     },
     {
      "key": "user",
      "label": "Persona",
      "type": "text",
      "required": false,
      "default": "admin"
     },
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "text",
      "required": true
     },
     {
      "key": "rtsp_port",
      "label": "Puerto de video",
      "type": "number",
      "required": false,
      "default": 554
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     },
     {
      "key": "probe_seconds",
      "label": "Segundos de prueba",
      "type": "number",
      "required": false
     },
     {
      "key": "probe_timeout",
      "label": "Espera de la prueba (s)",
      "type": "number",
      "required": false
     },
     {
      "key": "keep_probe",
      "label": "Conservar la prueba",
      "type": "checkbox",
      "required": false
     }
    ],
    "actionLabel": "Agregar NVR"
   },
   {
    "id": "camera.nvr.list.post",
    "title": "Ver lista de NVR",
    "desc": "Ejecuta «Ver lista de NVR» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/camera/nvr/list",
    "fields": [
     {
      "key": "brand",
      "label": "Marca",
      "type": "text",
      "required": true
     },
     {
      "key": "nvr_ip",
      "label": "IP del NVR",
      "type": "text",
      "required": true
     },
     {
      "key": "user",
      "label": "Persona",
      "type": "text",
      "required": false,
      "default": "admin"
     },
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "text",
      "required": true
     },
     {
      "key": "rtsp_port",
      "label": "Puerto de video",
      "type": "number",
      "required": false,
      "default": 554
     },
     {
      "key": "max_channels",
      "label": "Máximo de cámaras",
      "type": "number",
      "required": false,
      "default": 16
     }
    ],
    "actionLabel": "Ver lista de NVR"
   },
   {
    "id": "camera.nvr.verify.post",
    "title": "Verificar NVR",
    "desc": "Ejecuta «Verificar NVR» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/camera/nvr/verify",
    "fields": [
     {
      "key": "brand",
      "label": "Marca",
      "type": "text",
      "required": true
     },
     {
      "key": "nvr_ip",
      "label": "IP del NVR",
      "type": "text",
      "required": true
     },
     {
      "key": "nvr_channel",
      "label": "Canal del NVR",
      "type": "number",
      "required": true
     },
     {
      "key": "user",
      "label": "Persona",
      "type": "text",
      "required": false,
      "default": "admin"
     },
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "text",
      "required": true
     },
     {
      "key": "rtsp_port",
      "label": "Puerto de video",
      "type": "number",
      "required": false,
      "default": 554
     }
    ],
    "actionLabel": "Verificar NVR"
   },
   {
    "id": "camera.recording_status",
    "title": "Ver grabación estado",
    "desc": "Consulta «Ver grabación estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/camera/recording-status",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     }
    ]
   },
   {
    "id": "camera.scan.post",
    "title": "Buscar cámara",
    "desc": "Ejecuta «Buscar cámara» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/camera/scan",
    "fields": [
     {
      "key": "user",
      "label": "Persona",
      "type": "text",
      "required": false,
      "default": "admin"
     },
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "text",
      "required": false,
      "default": ""
     },
     {
      "key": "subnet",
      "label": "Subnet",
      "type": "text",
      "required": false
     },
     {
      "key": "manufacturer",
      "label": "Manufacturer",
      "type": "text",
      "required": false
     },
     {
      "key": "timeout",
      "label": "Espera máxima (s)",
      "type": "number",
      "required": false,
      "default": 6
     }
    ],
    "actionLabel": "Buscar cámara"
   },
   {
    "id": "camera.time",
    "title": "Ver hora",
    "desc": "Consulta «Ver hora» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/camera/time",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     }
    ]
   },
   {
    "id": "camera.time.sync.post",
    "title": "Sincronizar hora",
    "desc": "Ejecuta «Sincronizar hora» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/camera/time/sync",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "confirm",
      "label": "Confirmar",
      "type": "checkbox",
      "required": false,
      "default": false
     }
    ],
    "actionLabel": "Sincronizar hora"
   }
  ]
 },
 {
  "id": "channel",
  "title": "Canales",
  "icon": "📺",
  "commands": [
   {
    "id": "channel.detach.post",
    "title": "Ejecutar Detach",
    "desc": "Ejecuta «Ejecutar Detach» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/channel/detach",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     }
    ],
    "actionLabel": "Ejecutar Detach"
   }
  ]
 },
 {
  "id": "cloud",
  "title": "Nube",
  "icon": "☁️",
  "commands": [
   {
    "id": "cloud.enroll.post",
    "title": "Registrar nube",
    "desc": "Ejecuta «Registrar nube» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/cloud/enroll",
    "fields": [],
    "actionLabel": "Registrar nube"
   },
   {
    "id": "cloud.pulse.post",
    "title": "Consultar la nube nube",
    "desc": "Ejecuta «Consultar la nube nube» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/cloud/pulse",
    "fields": [],
    "actionLabel": "Consultar la nube nube"
   },
   {
    "id": "cloud.status",
    "title": "Ver estado",
    "desc": "Consulta «Ver estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/cloud/status",
    "fields": []
   }
  ]
 },
 {
  "id": "clip",
  "title": "Clip",
  "icon": "🧩",
  "commands": [
   {
    "id": "cmd.clip.export.post",
    "title": "Generar clip",
    "desc": "Exporta un clip de una cámara entre dos horas (máximo 5 minutos por defecto).",
    "policy": "both",
    "method": "POST",
    "path": "/cmd/clip/export",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "from_ts",
      "label": "Desde",
      "type": "text",
      "required": true
     },
     {
      "key": "to_ts",
      "label": "Hasta",
      "type": "text",
      "required": true
     },
     {
      "key": "max_minutes",
      "label": "Máximo de minutos",
      "type": "number",
      "required": false
     },
     {
      "key": "out",
      "label": "Archivo de salida",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Generar clip"
   }
  ]
 },
 {
  "id": "events",
  "title": "Eventos",
  "icon": "🗓️",
  "commands": [
   {
    "id": "cmd.events.get",
    "title": "Ver un evento",
    "desc": "Muestra el detalle de un evento por su número.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/events/get",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     }
    ]
   },
   {
    "id": "cmd.events.list",
    "title": "Ver eventos",
    "desc": "Lista los eventos de detección guardados, por tipo, cámara y rango de fechas.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/events/list",
    "fields": [
     {
      "key": "type",
      "label": "Tipo",
      "type": "select",
      "required": false,
      "options": [
       "",
       "all",
       "people",
       "dogs",
       "cats",
       "other_animals",
       "cars",
       "motorcycles",
       "bicycles"
      ]
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     },
     {
      "key": "from_ts",
      "label": "Desde",
      "type": "text",
      "required": false
     },
     {
      "key": "to_ts",
      "label": "Hasta",
      "type": "text",
      "required": false
     },
     {
      "key": "limit",
      "label": "Límite",
      "type": "number",
      "required": false
     }
    ]
   },
   {
    "id": "cmd.events.types",
    "title": "Tipos de evento guardados",
    "desc": "Muestra qué tipos de evento se guardan.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/events/types",
    "fields": []
   },
   {
    "id": "cmd.events.types.set.post",
    "title": "Elegir tipos de evento",
    "desc": "Activa o desactiva qué tipos de evento se guardan. Pide la clave maestra.",
    "policy": "both",
    "method": "POST",
    "path": "/cmd/events/types/set",
    "fields": [
     {
      "key": "enable",
      "label": "Activar",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "disable",
      "label": "Desactivar",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "password",
      "required": true
     }
    ],
    "actionLabel": "Elegir tipos de evento"
   }
  ]
 },
 {
  "id": "health",
  "title": "Salud",
  "icon": "🩺",
  "commands": [
   {
    "id": "cmd.health.alarms.config",
    "title": "Ver alarmas configuración",
    "desc": "Consulta «Ver alarmas configuración» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/health/alarms/config",
    "fields": []
   },
   {
    "id": "cmd.health.alarms.config.set.post",
    "title": "Configurar alarmas configuración",
    "desc": "Ejecuta «Configurar alarmas configuración» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/cmd/health/alarms/config/set",
    "fields": [
     {
      "key": "enabled",
      "label": "Activado",
      "type": "text",
      "required": false
     },
     {
      "key": "umbral_s",
      "label": "Umbral s",
      "type": "text",
      "required": false
     },
     {
      "key": "telegram",
      "label": "Telegram",
      "type": "text",
      "required": false
     },
     {
      "key": "correo",
      "label": "Correo",
      "type": "text",
      "required": false
     },
     {
      "key": "repetir_cada_min",
      "label": "Repetir cada min",
      "type": "text",
      "required": false
     },
     {
      "key": "repetir_max",
      "label": "Repetir max",
      "type": "text",
      "required": false
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "desde",
      "label": "Desde",
      "type": "text",
      "required": false
     },
     {
      "key": "hasta",
      "label": "Hasta",
      "type": "text",
      "required": false
     },
     {
      "key": "kind",
      "label": "Kind",
      "type": "text",
      "required": false
     },
     {
      "key": "disk_open",
      "label": "Disk open",
      "type": "text",
      "required": false
     },
     {
      "key": "disk_close",
      "label": "Disk close",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Configurar alarmas configuración"
   },
   {
    "id": "cmd.health.check.post",
    "title": "Revisar salud ahora",
    "desc": "Corre la revisión de salud al instante.",
    "policy": "both",
    "method": "POST",
    "path": "/cmd/health/check",
    "fields": [],
    "actionLabel": "Revisar salud ahora"
   }
  ]
 },
 {
  "id": "mcp",
  "title": "Servidor MCP",
  "icon": "🧩",
  "commands": [
   {
    "id": "cmd.mcp.bridge.pair.post",
    "title": "Emparejar Bridge",
    "desc": "Ejecuta «Emparejar Bridge» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/cmd/mcp/bridge/pair",
    "fields": [],
    "actionLabel": "Emparejar Bridge"
   },
   {
    "id": "cmd.mcp.bridge.status",
    "title": "Ver Bridge estado",
    "desc": "Consulta «Ver Bridge estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/mcp/bridge/status",
    "fields": []
   },
   {
    "id": "cmd.mcp.oauth.client.create.post",
    "title": "Crear autorización asistente",
    "desc": "Ejecuta «Crear autorización asistente» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/cmd/mcp/oauth/client/create",
    "fields": [
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     },
     {
      "key": "redirect",
      "label": "Dirección de retorno",
      "type": "text",
      "required": false
     },
     {
      "key": "confidential",
      "label": "Con secreto",
      "type": "text",
      "required": false
     },
     {
      "key": "permitir",
      "label": "Permitir dirección fuera de la lista",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Crear autorización asistente"
   },
   {
    "id": "cmd.mcp.oauth.clients",
    "title": "Ver autorización asistentes",
    "desc": "Consulta «Ver autorización asistentes» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/mcp/oauth/clients",
    "fields": []
   },
   {
    "id": "cmd.mcp.oauth.grants",
    "title": "Ver autorización permisos concedidos",
    "desc": "Consulta «Ver autorización permisos concedidos» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/mcp/oauth/grants",
    "fields": []
   },
   {
    "id": "cmd.mcp.oauth.log",
    "title": "Ver autorización registro",
    "desc": "Consulta «Ver autorización registro» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/mcp/oauth/log",
    "fields": [
     {
      "key": "n",
      "label": "Cuántas líneas",
      "type": "text",
      "required": false
     }
    ]
   },
   {
    "id": "cmd.mcp.oauth.redirect.add.post",
    "title": "Agregar autorización dirección de retorno",
    "desc": "Ejecuta «Agregar autorización dirección de retorno» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/cmd/mcp/oauth/redirect/add",
    "fields": [
     {
      "key": "pattern",
      "label": "Dirección",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Agregar autorización dirección de retorno"
   },
   {
    "id": "cmd.mcp.oauth.redirect.list",
    "title": "Ver lista de autorización dirección de retorno",
    "desc": "Consulta «Ver lista de autorización dirección de retorno» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/mcp/oauth/redirect/list",
    "fields": []
   },
   {
    "id": "cmd.mcp.oauth.redirect.remove.post",
    "title": "Quitar autorización dirección de retorno",
    "desc": "Ejecuta «Quitar autorización dirección de retorno» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/cmd/mcp/oauth/redirect/remove",
    "fields": [
     {
      "key": "pattern",
      "label": "Dirección",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Quitar autorización dirección de retorno"
   },
   {
    "id": "cmd.mcp.oauth.revoke.post",
    "title": "Revocar autorización",
    "desc": "Ejecuta «Revocar autorización» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/cmd/mcp/oauth/revoke",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Revocar autorización"
   },
   {
    "id": "cmd.mcp.oauth.scopes",
    "title": "Ver autorización alcances",
    "desc": "Consulta «Ver autorización alcances» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/mcp/oauth/scopes",
    "fields": []
   },
   {
    "id": "cmd.mcp.oauth.status",
    "title": "Ver autorización estado",
    "desc": "Consulta «Ver autorización estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/mcp/oauth/status",
    "fields": []
   },
   {
    "id": "cmd.mcp.policy.set.post",
    "title": "Configurar política",
    "desc": "Ejecuta «Configurar política» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/cmd/mcp/policy/set",
    "fields": [
     {
      "key": "enabled",
      "label": "Activado",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Configurar política"
   },
   {
    "id": "cmd.mcp.status",
    "title": "Ver estado",
    "desc": "Consulta «Ver estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/mcp/status",
    "fields": []
   },
   {
    "id": "cmd.mcp.tools",
    "title": "Ver herramientas",
    "desc": "Consulta «Ver herramientas» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/mcp/tools",
    "fields": []
   }
  ]
 },
 {
  "id": "recording",
  "title": "Pausas de grabación",
  "icon": "⏸️",
  "commands": [
   {
    "id": "cmd.recording.pause.post",
    "title": "Pausar grabación",
    "desc": "Pausa la grabación de una cámara o de todas, por un rato o hasta una hora. Vence sola.",
    "policy": "both",
    "method": "POST",
    "path": "/cmd/recording/pause",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "all",
      "label": "Todas",
      "type": "checkbox",
      "required": false
     },
     {
      "key": "until",
      "label": "Hasta",
      "type": "text",
      "required": false
     },
     {
      "key": "for_",
      "label": "Durante",
      "type": "text",
      "required": false
     },
     {
      "key": "from_ts",
      "label": "Desde",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Pausar grabación"
   },
   {
    "id": "cmd.recording.pauses",
    "title": "Pausas activas",
    "desc": "Lista las pausas de grabación activas (o todo el historial).",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/recording/pauses",
    "fields": [
     {
      "key": "all_history",
      "label": "Todo el historial",
      "type": "checkbox",
      "required": false
     }
    ]
   },
   {
    "id": "cmd.recording.resume.post",
    "title": "Reanudar grabación",
    "desc": "Deshace una pausa de grabación.",
    "policy": "both",
    "method": "POST",
    "path": "/cmd/recording/resume",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "text",
      "required": false
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     },
     {
      "key": "all",
      "label": "Todas",
      "type": "checkbox",
      "required": false
     }
    ],
    "actionLabel": "Reanudar grabación"
   }
  ]
 },
 {
  "id": "storage",
  "title": "Almacenamiento",
  "icon": "💾",
  "commands": [
   {
    "id": "cmd.storage.days_kept",
    "title": "Días guardados",
    "desc": "Muestra cuántos días se guardan por cámara y cuántos caben según el espacio.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/storage/days-kept",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     }
    ]
   },
   {
    "id": "storage.pool.status",
    "title": "Ver almacén estado",
    "desc": "Consulta «Ver almacén estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/storage/pool/status",
    "fields": []
   },
   {
    "id": "storage.realtime.active",
    "title": "Ver tiempo real activos",
    "desc": "Consulta «Ver tiempo real activos» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/storage/realtime/active",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "text",
      "required": false,
      "default": "-all"
     }
    ]
   },
   {
    "id": "storage.realtime.history",
    "title": "Ver tiempo real historial",
    "desc": "Consulta «Ver tiempo real historial» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/storage/realtime/history",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "text",
      "required": false,
      "default": "-all"
     }
    ]
   }
  ]
 },
 {
  "id": "telegram",
  "title": "Telegram",
  "icon": "✈️",
  "commands": [
   {
    "id": "cmd.telegram.bot.disable.post",
    "title": "Apagar el bot",
    "desc": "Desactiva el bot de Telegram. Pide la clave maestra.",
    "policy": "both",
    "method": "POST",
    "path": "/cmd/telegram/bot/disable",
    "fields": [
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "password",
      "required": true
     }
    ],
    "actionLabel": "Apagar el bot"
   },
   {
    "id": "cmd.telegram.notify_technician.post",
    "title": "Avisar al técnico",
    "desc": "Envía un aviso a los técnicos emparejados.",
    "policy": "both",
    "method": "POST",
    "path": "/cmd/telegram/notify-technician",
    "fields": [],
    "actionLabel": "Avisar al técnico"
   },
   {
    "id": "telegram.config.remove.post",
    "title": "Quitar configuración",
    "desc": "Ejecuta «Quitar configuración» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/telegram/config/remove",
    "fields": [
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Quitar configuración"
   },
   {
    "id": "telegram.config.set.post",
    "title": "Configurar configuración",
    "desc": "Ejecuta «Configurar configuración» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/telegram/config/set",
    "fields": [
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "text",
      "required": false
     },
     {
      "key": "chat_id",
      "label": "Chat",
      "type": "text",
      "required": false
     },
     {
      "key": "token",
      "label": "Token del bot",
      "type": "text",
      "required": false
     },
     {
      "key": "nivel_minimo",
      "label": "Nivel mínimo",
      "type": "text",
      "required": false
     },
     {
      "key": "tope_por_minuto",
      "label": "Tope por minuto",
      "type": "number",
      "required": false
     },
     {
      "key": "max_mb",
      "label": "Máximo (MB)",
      "type": "number",
      "required": false
     },
     {
      "key": "verificar",
      "label": "Verificar",
      "type": "checkbox",
      "required": false,
      "default": true
     }
    ],
    "actionLabel": "Configurar configuración"
   },
   {
    "id": "telegram.config.show",
    "title": "Ver configuración",
    "desc": "Consulta «Ver configuración» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/telegram/config/show",
    "fields": []
   },
   {
    "id": "telegram.envios",
    "title": "Ver envíos",
    "desc": "Consulta «Ver envíos» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/telegram/envios",
    "fields": []
   },
   {
    "id": "telegram.envios.envio_id",
    "title": "Ver envíos por número",
    "desc": "Consulta «Ver envíos por número» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/telegram/envios/{envio_id}",
    "fields": [
     {
      "key": "envio_id",
      "label": "Envío",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ]
   },
   {
    "id": "telegram.send_clip.post",
    "title": "Enviar clip",
    "desc": "Ejecuta «Enviar clip» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/telegram/send-clip",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "from_ts",
      "label": "Desde",
      "type": "text",
      "required": true
     },
     {
      "key": "to_ts",
      "label": "Hasta",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Enviar clip"
   },
   {
    "id": "telegram.status",
    "title": "Ver estado",
    "desc": "Consulta «Ver estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/telegram/status",
    "fields": []
   },
   {
    "id": "telegram.test.post",
    "title": "Probar Telegram",
    "desc": "Ejecuta «Probar Telegram» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/telegram/test",
    "fields": [],
    "actionLabel": "Probar Telegram"
   }
  ]
 },
 {
  "id": "timeline",
  "title": "Línea de tiempo",
  "icon": "🕘",
  "commands": [
   {
    "id": "cmd.timeline.summary",
    "title": "Resumen del día",
    "desc": "Resume los tramos grabados y los cortes de una cámara en un día.",
    "policy": "both",
    "method": "GET",
    "path": "/cmd/timeline/summary",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "day",
      "label": "Día",
      "type": "text",
      "required": false
     }
    ]
   },
   {
    "id": "timeline.assign.post",
    "title": "Asignar línea de tiempo",
    "desc": "Ejecuta «Asignar línea de tiempo» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/timeline/assign",
    "fields": [
     {
      "key": "from_channel",
      "label": "Desde la cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "to_channel",
      "label": "Hasta la cámara",
      "type": "number",
      "required": true
     }
    ],
    "actionLabel": "Asignar línea de tiempo"
   }
  ]
 },
 {
  "id": "deteccion",
  "title": "Detección",
  "icon": "🎯",
  "commands": [
   {
    "id": "deteccion.destino.borrar.post",
    "title": "Borrar destino",
    "desc": "Ejecuta «Borrar destino» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/deteccion/destino/borrar",
    "fields": [
     {
      "key": "nombre",
      "label": "Nombre",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Borrar destino"
   },
   {
    "id": "deteccion.destino.correo.post",
    "title": "Ejecutar destino correo",
    "desc": "Ejecuta «Ejecutar destino correo» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/deteccion/destino/correo",
    "fields": [
     {
      "key": "nombre",
      "label": "Nombre",
      "type": "text",
      "required": true
     },
     {
      "key": "para",
      "label": "Para",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Ejecutar destino correo"
   },
   {
    "id": "deteccion.destinos",
    "title": "Ver destinos",
    "desc": "Consulta «Ver destinos» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/deteccion/destinos",
    "fields": []
   },
   {
    "id": "deteccion.estado",
    "title": "Ver estado",
    "desc": "Consulta «Ver estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/deteccion/estado",
    "fields": []
   },
   {
    "id": "deteccion.evento",
    "title": "Ver evento",
    "desc": "Consulta «Ver evento» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/deteccion/evento",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     }
    ]
   },
   {
    "id": "deteccion.eventos",
    "title": "Ver eventos",
    "desc": "Consulta «Ver eventos» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/deteccion/eventos",
    "fields": [
     {
      "key": "canal",
      "label": "Canal",
      "type": "number",
      "required": false
     },
     {
      "key": "clase",
      "label": "Clase",
      "type": "text",
      "required": false
     },
     {
      "key": "desde",
      "label": "Desde",
      "type": "text",
      "required": false
     },
     {
      "key": "hasta",
      "label": "Hasta",
      "type": "text",
      "required": false
     },
     {
      "key": "limit",
      "label": "Límite",
      "type": "number",
      "required": false,
      "default": 50
     },
     {
      "key": "cursor",
      "label": "Siguiente página",
      "type": "number",
      "required": false
     }
    ]
   },
   {
    "id": "deteccion.gaps",
    "title": "Ver Gaps",
    "desc": "Consulta «Ver Gaps» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/deteccion/gaps",
    "fields": [
     {
      "key": "canal",
      "label": "Canal",
      "type": "text",
      "required": false
     },
     {
      "key": "desde",
      "label": "Desde",
      "type": "text",
      "required": false
     },
     {
      "key": "hasta",
      "label": "Hasta",
      "type": "text",
      "required": false
     },
     {
      "key": "reason",
      "label": "Reason",
      "type": "text",
      "required": false
     },
     {
      "key": "limit",
      "label": "Límite",
      "type": "number",
      "required": false,
      "default": 200
     }
    ]
   },
   {
    "id": "deteccion.gaps.summary",
    "title": "Ver Gaps resumen",
    "desc": "Consulta «Ver Gaps resumen» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/deteccion/gaps/summary",
    "fields": [
     {
      "key": "desde",
      "label": "Desde",
      "type": "text",
      "required": false
     },
     {
      "key": "hasta",
      "label": "Hasta",
      "type": "text",
      "required": false
     }
    ]
   },
   {
    "id": "deteccion.indice",
    "title": "Ver Indice",
    "desc": "Consulta «Ver Indice» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/deteccion/indice",
    "fields": [
     {
      "key": "canal",
      "label": "Canal",
      "type": "number",
      "required": false
     },
     {
      "key": "desde",
      "label": "Desde",
      "type": "text",
      "required": false
     },
     {
      "key": "hasta",
      "label": "Hasta",
      "type": "text",
      "required": false
     },
     {
      "key": "limit",
      "label": "Límite",
      "type": "number",
      "required": false,
      "default": 50
     },
     {
      "key": "cursor",
      "label": "Siguiente página",
      "type": "number",
      "required": false
     }
    ]
   },
   {
    "id": "deteccion.objetivo.borrar.post",
    "title": "Borrar objetivo",
    "desc": "Ejecuta «Borrar objetivo» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/deteccion/objetivo/borrar",
    "fields": [
     {
      "key": "nombre",
      "label": "Nombre",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Borrar objetivo"
   },
   {
    "id": "deteccion.objetivo.guardar.post",
    "title": "Guardar objetivo",
    "desc": "Ejecuta «Guardar objetivo» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/deteccion/objetivo/guardar",
    "fields": [
     {
      "key": "nombre",
      "label": "Nombre",
      "type": "text",
      "required": true
     },
     {
      "key": "clases",
      "label": "Clases",
      "type": "json",
      "required": true,
      "hint": "JSON"
     },
     {
      "key": "umbral",
      "label": "Umbral",
      "type": "number",
      "required": false,
      "default": 0.5
     },
     {
      "key": "caja_min",
      "label": "Tamaño mínimo",
      "type": "number",
      "required": false,
      "default": 0.0
     },
     {
      "key": "caja_max",
      "label": "Tamaño máximo",
      "type": "number",
      "required": false,
      "default": 1.0
     },
     {
      "key": "confirmar_n",
      "label": "Confirmar con (N)",
      "type": "number",
      "required": false,
      "default": 2
     },
     {
      "key": "confirmar_m",
      "label": "Confirmar en (M)",
      "type": "number",
      "required": false,
      "default": 3
     },
     {
      "key": "prioridad",
      "label": "Prioridad",
      "type": "number",
      "required": false,
      "default": 0
     },
     {
      "key": "crear",
      "label": "Crear si no existe",
      "type": "checkbox",
      "required": false,
      "default": true
     }
    ],
    "actionLabel": "Guardar objetivo"
   },
   {
    "id": "deteccion.objetivos",
    "title": "Ver objetivos",
    "desc": "Consulta «Ver objetivos» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/deteccion/objetivos",
    "fields": []
   },
   {
    "id": "deteccion.regla.borrar.post",
    "title": "Borrar regla",
    "desc": "Ejecuta «Borrar regla» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/deteccion/regla/borrar",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     }
    ],
    "actionLabel": "Borrar regla"
   },
   {
    "id": "deteccion.regla.estado.post",
    "title": "Ejecutar regla estado",
    "desc": "Ejecuta «Ejecutar regla estado» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/deteccion/regla/estado",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     },
     {
      "key": "activa",
      "label": "Activa",
      "type": "checkbox",
      "required": true
     }
    ],
    "actionLabel": "Ejecutar regla estado"
   },
   {
    "id": "deteccion.regla.guardar.post",
    "title": "Guardar regla",
    "desc": "Ejecuta «Guardar regla» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/deteccion/regla/guardar",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": false
     },
     {
      "key": "nombre",
      "label": "Nombre",
      "type": "text",
      "required": false
     },
     {
      "key": "objetivos",
      "label": "Objetivos",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "canales",
      "label": "Canales",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "zona",
      "label": "Zona",
      "type": "text",
      "required": false
     },
     {
      "key": "horario",
      "label": "Horario",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "permanencia_s",
      "label": "Permanencia (s)",
      "type": "number",
      "required": false
     },
     {
      "key": "cooldown_s",
      "label": "Espera entre avisos (s)",
      "type": "number",
      "required": false
     },
     {
      "key": "acciones",
      "label": "Acciones",
      "type": "json",
      "required": false,
      "hint": "JSON"
     }
    ],
    "actionLabel": "Guardar regla"
   },
   {
    "id": "deteccion.regla.probar.post",
    "title": "Probar regla",
    "desc": "Ejecuta «Probar regla» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/deteccion/regla/probar",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": false
     },
     {
      "key": "regla",
      "label": "Regla",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "detecciones",
      "label": "Detecciones",
      "type": "json",
      "required": true,
      "hint": "JSON"
     },
     {
      "key": "hora_local",
      "label": "Hora local",
      "type": "text",
      "required": false
     },
     {
      "key": "canal",
      "label": "Canal",
      "type": "number",
      "required": false
     }
    ],
    "actionLabel": "Probar regla"
   },
   {
    "id": "deteccion.reglas",
    "title": "Ver reglas",
    "desc": "Consulta «Ver reglas» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/deteccion/reglas",
    "fields": [
     {
      "key": "canal",
      "label": "Canal",
      "type": "number",
      "required": false
     }
    ]
   },
   {
    "id": "deteccion.retry.post",
    "title": "Ejecutar Retry",
    "desc": "Ejecuta «Ejecutar Retry» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/deteccion/retry",
    "fields": [],
    "actionLabel": "Ejecutar Retry"
   },
   {
    "id": "deteccion.zona.borrar.post",
    "title": "Borrar zona",
    "desc": "Ejecuta «Borrar zona» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/deteccion/zona/borrar",
    "fields": [
     {
      "key": "nombre",
      "label": "Nombre",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Borrar zona"
   },
   {
    "id": "deteccion.zona.guardar.post",
    "title": "Guardar zona",
    "desc": "Ejecuta «Guardar zona» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/deteccion/zona/guardar",
    "fields": [
     {
      "key": "nombre",
      "label": "Nombre",
      "type": "text",
      "required": true
     },
     {
      "key": "canal",
      "label": "Canal",
      "type": "number",
      "required": true
     },
     {
      "key": "poligono",
      "label": "Polígono",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "caja_min",
      "label": "Tamaño mínimo",
      "type": "number",
      "required": false
     },
     {
      "key": "crear",
      "label": "Crear si no existe",
      "type": "checkbox",
      "required": false,
      "default": true
     }
    ],
    "actionLabel": "Guardar zona"
   },
   {
    "id": "deteccion.zonas",
    "title": "Ver zonas",
    "desc": "Consulta «Ver zonas» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/deteccion/zonas",
    "fields": [
     {
      "key": "canal",
      "label": "Canal",
      "type": "number",
      "required": false
     }
    ]
   }
  ]
 },
 {
  "id": "detection",
  "title": "Detection",
  "icon": "🧩",
  "commands": [
   {
    "id": "detection.zones.adjust.post",
    "title": "Ejecutar Zones Adjust",
    "desc": "Ejecuta «Ejecutar Zones Adjust» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/detection/zones/adjust",
    "fields": [
     {
      "key": "points",
      "label": "Points",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "cells",
      "label": "Cells",
      "type": "text",
      "required": false
     },
     {
      "key": "grid",
      "label": "Grid",
      "type": "text",
      "required": false
     },
     {
      "key": "classes",
      "label": "Classes",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "min_confidence",
      "label": "Min confidence",
      "type": "number",
      "required": false
     },
     {
      "key": "rule",
      "label": "Rule",
      "type": "text",
      "required": false
     },
     {
      "key": "direction",
      "label": "Direction",
      "type": "text",
      "required": false
     },
     {
      "key": "dwell_seconds",
      "label": "Dwell seconds",
      "type": "number",
      "required": false
     },
     {
      "key": "line_edge",
      "label": "Line edge",
      "type": "number",
      "required": false
     },
     {
      "key": "schedule",
      "label": "Schedule",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "actions",
      "label": "Actions",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "min_interval_s",
      "label": "Min interval s",
      "type": "number",
      "required": false
     },
     {
      "key": "zone_id",
      "label": "Zone id",
      "type": "text",
      "required": false
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     },
     {
      "key": "new_name",
      "label": "New name",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Ejecutar Zones Adjust"
   },
   {
    "id": "detection.zones.assets.name",
    "title": "Ver Zones Assets",
    "desc": "Consulta «Ver Zones Assets» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/detection/zones/assets/{name}",
    "fields": [
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ]
   },
   {
    "id": "detection.zones.confirm.post",
    "title": "Ejecutar Zones Confirm",
    "desc": "Ejecuta «Ejecutar Zones Confirm» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/detection/zones/confirm",
    "fields": [
     {
      "key": "zone_id",
      "label": "Zone id",
      "type": "text",
      "required": false
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Ejecutar Zones Confirm"
   },
   {
    "id": "detection.zones.disable.post",
    "title": "Desactivar Zones",
    "desc": "Ejecuta «Desactivar Zones» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/detection/zones/disable",
    "fields": [
     {
      "key": "zone_id",
      "label": "Zone id",
      "type": "text",
      "required": false
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Desactivar Zones"
   },
   {
    "id": "detection.zones.enable.post",
    "title": "Activar Zones",
    "desc": "Ejecuta «Activar Zones» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/detection/zones/enable",
    "fields": [
     {
      "key": "zone_id",
      "label": "Zone id",
      "type": "text",
      "required": false
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Activar Zones"
   },
   {
    "id": "detection.zones.guide",
    "title": "Ver Zones Guide",
    "desc": "Consulta «Ver Zones Guide» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/detection/zones/guide",
    "fields": [
     {
      "key": "lang",
      "label": "Lang",
      "type": "text",
      "required": false
     }
    ]
   },
   {
    "id": "detection.zones.list",
    "title": "Ver lista de Zones",
    "desc": "Consulta «Ver lista de Zones» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/detection/zones/list",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     },
     {
      "key": "state",
      "label": "Estado",
      "type": "text",
      "required": false
     }
    ]
   },
   {
    "id": "detection.zones.page",
    "title": "Ver Zones Page",
    "desc": "Consulta «Ver Zones Page» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/detection/zones/page",
    "fields": []
   },
   {
    "id": "detection.zones.propose.post",
    "title": "Ejecutar Zones Propose",
    "desc": "Ejecuta «Ejecutar Zones Propose» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/detection/zones/propose",
    "fields": [
     {
      "key": "points",
      "label": "Points",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "cells",
      "label": "Cells",
      "type": "text",
      "required": false
     },
     {
      "key": "grid",
      "label": "Grid",
      "type": "text",
      "required": false
     },
     {
      "key": "classes",
      "label": "Classes",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "min_confidence",
      "label": "Min confidence",
      "type": "number",
      "required": false
     },
     {
      "key": "rule",
      "label": "Rule",
      "type": "text",
      "required": false
     },
     {
      "key": "direction",
      "label": "Direction",
      "type": "text",
      "required": false
     },
     {
      "key": "dwell_seconds",
      "label": "Dwell seconds",
      "type": "number",
      "required": false
     },
     {
      "key": "line_edge",
      "label": "Line edge",
      "type": "number",
      "required": false
     },
     {
      "key": "schedule",
      "label": "Schedule",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "actions",
      "label": "Actions",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "min_interval_s",
      "label": "Min interval s",
      "type": "number",
      "required": false
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Ejecutar Zones Propose"
   },
   {
    "id": "detection.zones.remove.post",
    "title": "Quitar Zones",
    "desc": "Ejecuta «Quitar Zones» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/detection/zones/remove",
    "fields": [
     {
      "key": "zone_id",
      "label": "Zone id",
      "type": "text",
      "required": false
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Quitar Zones"
   },
   {
    "id": "detection.zones.show",
    "title": "Ver Zones",
    "desc": "Consulta «Ver Zones» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/detection/zones/show",
    "fields": [
     {
      "key": "zone_id",
      "label": "Zone id",
      "type": "text",
      "required": false
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     },
     {
      "key": "image",
      "label": "Image",
      "type": "checkbox",
      "required": false,
      "default": false
     },
     {
      "key": "grid",
      "label": "Grid",
      "type": "text",
      "required": false
     }
    ]
   },
   {
    "id": "detection.zones.snapshot",
    "title": "Ver Zones foto",
    "desc": "Consulta «Ver Zones foto» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/detection/zones/snapshot",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "grid",
      "label": "Grid",
      "type": "text",
      "required": false
     },
     {
      "key": "zones",
      "label": "Zones",
      "type": "checkbox",
      "required": false,
      "default": true
     }
    ]
   },
   {
    "id": "detection.zones.test.post",
    "title": "Probar Zones",
    "desc": "Ejecuta «Probar Zones» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/detection/zones/test",
    "fields": [
     {
      "key": "zone_id",
      "label": "Zone id",
      "type": "text",
      "required": false
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     },
     {
      "key": "detections",
      "label": "Detections",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "frames",
      "label": "Frames",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "step_s",
      "label": "Step s",
      "type": "number",
      "required": false,
      "default": 1.0
     },
     {
      "key": "time_local",
      "label": "Time local",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Probar Zones"
   }
  ]
 },
 {
  "id": "encryption",
  "title": "Encryption",
  "icon": "🧩",
  "commands": [
   {
    "id": "encryption.channel",
    "title": "Ver canal",
    "desc": "Consulta «Ver canal» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/encryption/channel",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     }
    ]
   },
   {
    "id": "encryption.channel.post",
    "title": "Ejecutar canal",
    "desc": "Ejecuta «Ejecutar canal» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/encryption/channel",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "text",
      "required": false
     },
     {
      "key": "all",
      "label": "Todas",
      "type": "checkbox",
      "required": false,
      "default": false
     },
     {
      "key": "raw_destination",
      "label": "Raw destination",
      "type": "text",
      "required": false
     },
     {
      "key": "encrypted_destination",
      "label": "Encrypted destination",
      "type": "text",
      "required": false
     },
     {
      "key": "delay_minutes",
      "label": "Delay minutes",
      "type": "number",
      "required": false
     },
     {
      "key": "staging_quota",
      "label": "Staging quota",
      "type": "number",
      "required": false
     }
    ],
    "actionLabel": "Ejecutar canal"
   },
   {
    "id": "encryption.channel.put",
    "title": "Ejecutar canal (acción)",
    "desc": "Ejecuta «Ejecutar canal (acción)» en el NVR.",
    "policy": "both",
    "method": "PUT",
    "path": "/encryption/channel",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "text",
      "required": false
     },
     {
      "key": "all",
      "label": "Todas",
      "type": "checkbox",
      "required": false,
      "default": false
     },
     {
      "key": "raw_destination",
      "label": "Raw destination",
      "type": "text",
      "required": false
     },
     {
      "key": "encrypted_destination",
      "label": "Encrypted destination",
      "type": "text",
      "required": false
     },
     {
      "key": "delay_minutes",
      "label": "Delay minutes",
      "type": "number",
      "required": false
     },
     {
      "key": "staging_quota",
      "label": "Staging quota",
      "type": "number",
      "required": false
     }
    ],
    "actionLabel": "Ejecutar canal (acción)"
   },
   {
    "id": "encryption.config.post",
    "title": "Ejecutar configuración",
    "desc": "Ejecuta «Ejecutar configuración» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/encryption/config",
    "fields": [
     {
      "key": "allow_convert_to_raw",
      "label": "Allow convert to raw",
      "type": "checkbox",
      "required": false
     }
    ],
    "actionLabel": "Ejecutar configuración"
   },
   {
    "id": "encryption.config.put",
    "title": "Ejecutar configuración (acción)",
    "desc": "Ejecuta «Ejecutar configuración (acción)» en el NVR.",
    "policy": "both",
    "method": "PUT",
    "path": "/encryption/config",
    "fields": [
     {
      "key": "allow_convert_to_raw",
      "label": "Allow convert to raw",
      "type": "checkbox",
      "required": false
     }
    ],
    "actionLabel": "Ejecutar configuración (acción)"
   },
   {
    "id": "encryption.convert.post",
    "title": "Ejecutar Convert",
    "desc": "Ejecuta «Ejecutar Convert» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/encryption/convert",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "text",
      "required": true
     },
     {
      "key": "time_from",
      "label": "Time from",
      "type": "text",
      "required": true
     },
     {
      "key": "time_to",
      "label": "Time to",
      "type": "text",
      "required": true
     },
     {
      "key": "from_format",
      "label": "From format",
      "type": "text",
      "required": false,
      "default": "raw"
     },
     {
      "key": "to_format",
      "label": "To format",
      "type": "text",
      "required": false,
      "default": "encrypted"
     },
     {
      "key": "destination",
      "label": "Destination",
      "type": "text",
      "required": false
     },
     {
      "key": "keep_source",
      "label": "Keep source",
      "type": "checkbox",
      "required": false,
      "default": false
     },
     {
      "key": "dry_run",
      "label": "Dry run",
      "type": "checkbox",
      "required": false,
      "default": false
     }
    ],
    "actionLabel": "Ejecutar Convert"
   },
   {
    "id": "encryption.convert.job_id",
    "title": "Ver Convert",
    "desc": "Consulta «Ver Convert» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/encryption/convert/{job_id}",
    "fields": [
     {
      "key": "job_id",
      "label": "Trabajo",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ]
   },
   {
    "id": "encryption.convert.job_id.action.post",
    "title": "Ejecutar Convert por número",
    "desc": "Ejecuta «Ejecutar Convert por número» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/encryption/convert/{job_id}/{action}",
    "fields": [
     {
      "key": "job_id",
      "label": "Trabajo",
      "type": "text",
      "required": true,
      "pathParam": true
     },
     {
      "key": "action",
      "label": "Action",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ],
    "actionLabel": "Ejecutar Convert por número"
   },
   {
    "id": "encryption.destinations",
    "title": "Ver Destinations",
    "desc": "Consulta «Ver Destinations» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/encryption/destinations",
    "fields": []
   },
   {
    "id": "encryption.destinations.post",
    "title": "Ejecutar Destinations",
    "desc": "Ejecuta «Ejecutar Destinations» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/encryption/destinations",
    "fields": [
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": true
     },
     {
      "key": "type",
      "label": "Tipo",
      "type": "text",
      "required": false
     },
     {
      "key": "path",
      "label": "Ruta",
      "type": "text",
      "required": false
     },
     {
      "key": "quota_gb",
      "label": "Quota gb",
      "type": "number",
      "required": false
     },
     {
      "key": "channel_quota_gb",
      "label": "Channel quota gb",
      "type": "number",
      "required": false
     },
     {
      "key": "clear_quota",
      "label": "Clear quota",
      "type": "checkbox",
      "required": false,
      "default": false
     },
     {
      "key": "clear_channel_quota",
      "label": "Clear channel quota",
      "type": "checkbox",
      "required": false,
      "default": false
     }
    ],
    "actionLabel": "Ejecutar Destinations"
   },
   {
    "id": "encryption.destinations.set.post",
    "title": "Configurar Destinations",
    "desc": "Ejecuta «Configurar Destinations» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/encryption/destinations/set",
    "fields": [
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": true
     },
     {
      "key": "type",
      "label": "Tipo",
      "type": "text",
      "required": false
     },
     {
      "key": "path",
      "label": "Ruta",
      "type": "text",
      "required": false
     },
     {
      "key": "quota_gb",
      "label": "Quota gb",
      "type": "number",
      "required": false
     },
     {
      "key": "channel_quota_gb",
      "label": "Channel quota gb",
      "type": "number",
      "required": false
     },
     {
      "key": "clear_quota",
      "label": "Clear quota",
      "type": "checkbox",
      "required": false,
      "default": false
     },
     {
      "key": "clear_channel_quota",
      "label": "Clear channel quota",
      "type": "checkbox",
      "required": false,
      "default": false
     }
    ],
    "actionLabel": "Configurar Destinations"
   },
   {
    "id": "encryption.destinations.name.remove.post",
    "title": "Quitar Destinations",
    "desc": "Ejecuta «Quitar Destinations» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/encryption/destinations/{name}/remove",
    "fields": [
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ],
    "actionLabel": "Quitar Destinations"
   },
   {
    "id": "encryption.events",
    "title": "Ver eventos",
    "desc": "Consulta «Ver eventos» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/encryption/events",
    "fields": [
     {
      "key": "job_id",
      "label": "Trabajo",
      "type": "text",
      "required": false
     },
     {
      "key": "max_seconds",
      "label": "Max seconds",
      "type": "number",
      "required": false,
      "default": 3600
     }
    ]
   },
   {
    "id": "encryption.key.status",
    "title": "Ver Key estado",
    "desc": "Consulta «Ver Key estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/encryption/key/status",
    "fields": []
   },
   {
    "id": "encryption.notice",
    "title": "Ver Notice",
    "desc": "Consulta «Ver Notice» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/encryption/notice",
    "fields": [
     {
      "key": "lang",
      "label": "Lang",
      "type": "text",
      "required": false,
      "default": "es"
     }
    ]
   },
   {
    "id": "encryption.notice.accept.post",
    "title": "Ejecutar Notice Accept",
    "desc": "Ejecuta «Ejecutar Notice Accept» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/encryption/notice/accept",
    "fields": [
     {
      "key": "lang",
      "label": "Lang",
      "type": "text",
      "required": false,
      "default": "es",
      "queryParam": true
     }
    ],
    "actionLabel": "Ejecutar Notice Accept"
   },
   {
    "id": "encryption.progress",
    "title": "Ver Progress",
    "desc": "Consulta «Ver Progress» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/encryption/progress",
    "fields": [
     {
      "key": "job_id",
      "label": "Trabajo",
      "type": "text",
      "required": false
     }
    ]
   },
   {
    "id": "encryption.setup.status",
    "title": "Ver Setup estado",
    "desc": "Consulta «Ver Setup estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/encryption/setup/status",
    "fields": []
   },
   {
    "id": "encryption.status",
    "title": "Ver estado",
    "desc": "Consulta «Ver estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/encryption/status",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": false
     }
    ]
   },
   {
    "id": "encryption.usage",
    "title": "Ver uso",
    "desc": "Consulta «Ver uso» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/encryption/usage",
    "fields": []
   },
   {
    "id": "encryption.verify.post",
    "title": "Verificar Encryption",
    "desc": "Ejecuta «Verificar Encryption» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/encryption/verify",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "text",
      "required": true
     },
     {
      "key": "time_from",
      "label": "Time from",
      "type": "text",
      "required": true
     },
     {
      "key": "time_to",
      "label": "Time to",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Verificar Encryption"
   }
  ]
 },
 {
  "id": "export",
  "title": "Exportación",
  "icon": "📤",
  "commands": [
   {
    "id": "export.txt.post",
    "title": "Ejecutar texto",
    "desc": "Ejecuta «Ejecutar texto» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/export/txt",
    "fields": [
     {
      "key": "command_id",
      "label": "Comando",
      "type": "text",
      "required": true
     },
     {
      "key": "data",
      "label": "Datos",
      "type": "json",
      "required": true,
      "hint": "JSON"
     },
     {
      "key": "output_name",
      "label": "Nombre de salida",
      "type": "text",
      "required": false
     },
     {
      "key": "meta",
      "label": "Detalles",
      "type": "json",
      "required": false,
      "hint": "JSON"
     }
    ],
    "actionLabel": "Ejecutar texto"
   }
  ]
 },
 {
  "id": "geo",
  "title": "Geo",
  "icon": "🧩",
  "commands": [
   {
    "id": "geo.assets.name",
    "title": "Ver Assets",
    "desc": "Consulta «Ver Assets» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/geo/assets/{name}",
    "fields": [
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ]
   },
   {
    "id": "geo.camera.get",
    "title": "Consultar cámara",
    "desc": "Consulta «Consultar cámara» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/geo/camera/get",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     }
    ]
   },
   {
    "id": "geo.camera.list",
    "title": "Ver lista de cámara",
    "desc": "Consulta «Ver lista de cámara» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/geo/camera/list",
    "fields": []
   },
   {
    "id": "geo.camera.remove.post",
    "title": "Quitar cámara",
    "desc": "Ejecuta «Quitar cámara» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/geo/camera/remove",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     }
    ],
    "actionLabel": "Quitar cámara"
   },
   {
    "id": "geo.camera.set.post",
    "title": "Configurar cámara",
    "desc": "Ejecuta «Configurar cámara» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/geo/camera/set",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "lat",
      "label": "Lat",
      "type": "number",
      "required": true
     },
     {
      "key": "lng",
      "label": "Lng",
      "type": "number",
      "required": true
     },
     {
      "key": "heading",
      "label": "Heading",
      "type": "number",
      "required": false
     },
     {
      "key": "fov",
      "label": "Fov",
      "type": "number",
      "required": false
     },
     {
      "key": "range",
      "label": "Range",
      "type": "number",
      "required": false
     },
     {
      "key": "label",
      "label": "Nombre",
      "type": "text",
      "required": false
     },
     {
      "key": "site",
      "label": "Site",
      "type": "number",
      "required": false
     },
     {
      "key": "height",
      "label": "Alto",
      "type": "number",
      "required": false
     }
    ],
    "actionLabel": "Configurar cámara"
   },
   {
    "id": "geo.config",
    "title": "Ver configuración",
    "desc": "Consulta «Ver configuración» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/geo/config",
    "fields": []
   },
   {
    "id": "geo.coverage.summary",
    "title": "Ver Coverage resumen",
    "desc": "Consulta «Ver Coverage resumen» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/geo/coverage/summary",
    "fields": [
     {
      "key": "site",
      "label": "Site",
      "type": "number",
      "required": false
     }
    ]
   },
   {
    "id": "geo.map",
    "title": "Ver Map",
    "desc": "Consulta «Ver Map» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/geo/map",
    "fields": []
   },
   {
    "id": "geo.map.export",
    "title": "Exportar Map",
    "desc": "Consulta «Exportar Map» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/geo/map/export",
    "fields": [
     {
      "key": "format",
      "label": "Formato",
      "type": "text",
      "required": false,
      "default": "geojson"
     }
    ]
   },
   {
    "id": "geo.map.import.post",
    "title": "Ejecutar Map Import",
    "desc": "Ejecuta «Ejecutar Map Import» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/geo/map/import",
    "fields": [
     {
      "key": "geojson",
      "label": "Geojson",
      "type": "json",
      "required": true,
      "hint": "JSON"
     },
     {
      "key": "apply",
      "label": "Apply",
      "type": "checkbox",
      "required": false,
      "default": false
     }
    ],
    "actionLabel": "Ejecutar Map Import"
   },
   {
    "id": "geo.site.create.post",
    "title": "Crear Site",
    "desc": "Ejecuta «Crear Site» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/geo/site/create",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": false
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     },
     {
      "key": "lat",
      "label": "Lat",
      "type": "number",
      "required": false
     },
     {
      "key": "lng",
      "label": "Lng",
      "type": "number",
      "required": false
     },
     {
      "key": "address",
      "label": "Address",
      "type": "text",
      "required": false
     },
     {
      "key": "boundary",
      "label": "Boundary",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "notes",
      "label": "Notes",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Crear Site"
   },
   {
    "id": "geo.site.get",
    "title": "Consultar Site",
    "desc": "Consulta «Consultar Site» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/geo/site/get",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     }
    ]
   },
   {
    "id": "geo.site.list",
    "title": "Ver lista de Site",
    "desc": "Consulta «Ver lista de Site» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/geo/site/list",
    "fields": []
   },
   {
    "id": "geo.site.remove.post",
    "title": "Quitar Site",
    "desc": "Ejecuta «Quitar Site» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/geo/site/remove",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     }
    ],
    "actionLabel": "Quitar Site"
   },
   {
    "id": "geo.site.update.post",
    "title": "Actualizar Site",
    "desc": "Ejecuta «Actualizar Site» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/geo/site/update",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": false
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     },
     {
      "key": "lat",
      "label": "Lat",
      "type": "number",
      "required": false
     },
     {
      "key": "lng",
      "label": "Lng",
      "type": "number",
      "required": false
     },
     {
      "key": "address",
      "label": "Address",
      "type": "text",
      "required": false
     },
     {
      "key": "boundary",
      "label": "Boundary",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "notes",
      "label": "Notes",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Actualizar Site"
   }
  ]
 },
 {
  "id": "group",
  "title": "Grupos de vista",
  "icon": "🗂️",
  "commands": [
   {
    "id": "group.add_camera.post",
    "title": "Agregar cámara",
    "desc": "Ejecuta «Agregar cámara» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/group/add-camera",
    "fields": [
     {
      "key": "group",
      "label": "Grupo",
      "type": "text",
      "required": true
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     }
    ],
    "actionLabel": "Agregar cámara"
   },
   {
    "id": "group.create.post",
    "title": "Crear grupo",
    "desc": "Ejecuta «Crear grupo» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/group/create",
    "fields": [
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": true
     },
     {
      "key": "title",
      "label": "Título",
      "type": "text",
      "required": true
     },
     {
      "key": "description",
      "label": "Descripción",
      "type": "text",
      "required": false,
      "default": ""
     }
    ],
    "actionLabel": "Crear grupo"
   },
   {
    "id": "group.delete.post",
    "title": "Borrar grupo",
    "desc": "Ejecuta «Borrar grupo» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/group/delete",
    "fields": [
     {
      "key": "group",
      "label": "Grupo",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Borrar grupo"
   },
   {
    "id": "group.grid.clear.post",
    "title": "Limpiar cuadrícula",
    "desc": "Ejecuta «Limpiar cuadrícula» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/group/grid/clear",
    "fields": [
     {
      "key": "group",
      "label": "Grupo",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Limpiar cuadrícula"
   },
   {
    "id": "group.grid.set.post",
    "title": "Configurar cuadrícula",
    "desc": "Ejecuta «Configurar cuadrícula» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/group/grid/set",
    "fields": [
     {
      "key": "group",
      "label": "Grupo",
      "type": "text",
      "required": true
     },
     {
      "key": "layout",
      "label": "Distribución",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Configurar cuadrícula"
   },
   {
    "id": "group.grid.show",
    "title": "Ver cuadrícula",
    "desc": "Consulta «Ver cuadrícula» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/group/grid/show",
    "fields": [
     {
      "key": "group",
      "label": "Grupo",
      "type": "text",
      "required": true
     }
    ]
   },
   {
    "id": "group.list",
    "title": "Ver lista de grupo",
    "desc": "Consulta «Ver lista de grupo» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/group/list",
    "fields": []
   },
   {
    "id": "group.remove_camera.post",
    "title": "Quitar cámara",
    "desc": "Ejecuta «Quitar cámara» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/group/remove-camera",
    "fields": [
     {
      "key": "group",
      "label": "Grupo",
      "type": "text",
      "required": true
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     }
    ],
    "actionLabel": "Quitar cámara"
   },
   {
    "id": "group.reorder.post",
    "title": "Reordenar grupo",
    "desc": "Ejecuta «Reordenar grupo» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/group/reorder",
    "fields": [
     {
      "key": "group",
      "label": "Grupo",
      "type": "text",
      "required": true
     },
     {
      "key": "channels",
      "label": "Cámaras",
      "type": "json",
      "required": false,
      "hint": "JSON"
     }
    ],
    "actionLabel": "Reordenar grupo"
   },
   {
    "id": "group.show",
    "title": "Ver grupo",
    "desc": "Consulta «Ver grupo» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/group/show",
    "fields": [
     {
      "key": "group",
      "label": "Grupo",
      "type": "text",
      "required": true
     }
    ]
   },
   {
    "id": "group.update.post",
    "title": "Actualizar grupo",
    "desc": "Ejecuta «Actualizar grupo» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/group/update",
    "fields": [
     {
      "key": "group",
      "label": "Grupo",
      "type": "text",
      "required": true
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     },
     {
      "key": "title",
      "label": "Título",
      "type": "text",
      "required": false
     },
     {
      "key": "description",
      "label": "Descripción",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Actualizar grupo"
   }
  ]
 },
 {
  "id": "integrity",
  "title": "Integrity",
  "icon": "🧩",
  "commands": [
   {
    "id": "integrity.clock_events",
    "title": "Ver Clock eventos",
    "desc": "Consulta «Ver Clock eventos» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/integrity/clock-events",
    "fields": [
     {
      "key": "limit",
      "label": "Límite",
      "type": "number",
      "required": false,
      "default": 100
     }
    ]
   },
   {
    "id": "integrity.config",
    "title": "Ver configuración",
    "desc": "Consulta «Ver configuración» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/integrity/config",
    "fields": []
   },
   {
    "id": "integrity.status",
    "title": "Ver estado",
    "desc": "Consulta «Ver estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/integrity/status",
    "fields": []
   },
   {
    "id": "integrity.verify",
    "title": "Verificar Integrity",
    "desc": "Consulta «Verificar Integrity» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/integrity/verify",
    "fields": [
     {
      "key": "seq_from",
      "label": "Seq from",
      "type": "number",
      "required": false
     },
     {
      "key": "seq_to",
      "label": "Seq to",
      "type": "number",
      "required": false
     }
    ]
   }
  ]
 },
 {
  "id": "labs",
  "title": "Laboratorios de red",
  "icon": "🧪",
  "commands": [
   {
    "id": "labs.cameras",
    "title": "Ver cámaras",
    "desc": "Consulta «Ver cámaras» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/labs/cameras",
    "fields": []
   },
   {
    "id": "labs.cameras.post",
    "title": "Ejecutar cámaras",
    "desc": "Ejecuta «Ejecutar cámaras» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/labs/cameras",
    "fields": [
     {
      "key": "count",
      "label": "Cantidad",
      "type": "number",
      "required": false,
      "default": 1
     },
     {
      "key": "width",
      "label": "Ancho",
      "type": "number",
      "required": false
     },
     {
      "key": "height",
      "label": "Alto",
      "type": "number",
      "required": false
     },
     {
      "key": "fps",
      "label": "Cuadros por segundo",
      "type": "number",
      "required": false
     },
     {
      "key": "bitrate_kbps",
      "label": "Velocidad (kbps)",
      "type": "number",
      "required": false
     },
     {
      "key": "scene",
      "label": "Escena",
      "type": "text",
      "required": false
     },
     {
      "key": "gop_s",
      "label": "Intervalo de cuadros clave (s)",
      "type": "number",
      "required": false
     },
     {
      "key": "segment_s",
      "label": "Segmento (s)",
      "type": "number",
      "required": false
     },
     {
      "key": "start_channel",
      "label": "Cámara inicial",
      "type": "number",
      "required": false,
      "default": 1
     },
     {
      "key": "register_nvr",
      "label": "Registrar el NVR",
      "type": "checkbox",
      "required": false,
      "default": true
     },
     {
      "key": "authorize_load",
      "label": "Autorizar carga",
      "type": "checkbox",
      "required": false,
      "default": false
     }
    ],
    "actionLabel": "Ejecutar cámaras"
   },
   {
    "id": "labs.cameras.camera_id.delete",
    "title": "Ejecutar cámaras por número",
    "desc": "Ejecuta «Ejecutar cámaras por número» en el NVR.",
    "policy": "both",
    "method": "DELETE",
    "path": "/labs/cameras/{camera_id}",
    "fields": [
     {
      "key": "camera_id",
      "label": "Cámara",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ],
    "actionLabel": "Ejecutar cámaras por número"
   },
   {
    "id": "labs.cameras.camera_id.start.post",
    "title": "Iniciar cámaras",
    "desc": "Ejecuta «Iniciar cámaras» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/labs/cameras/{camera_id}/start",
    "fields": [
     {
      "key": "camera_id",
      "label": "Cámara",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ],
    "actionLabel": "Iniciar cámaras"
   },
   {
    "id": "labs.cameras.camera_id.stop.post",
    "title": "Detener cámaras",
    "desc": "Ejecuta «Detener cámaras» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/labs/cameras/{camera_id}/stop",
    "fields": [
     {
      "key": "camera_id",
      "label": "Cámara",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ],
    "actionLabel": "Detener cámaras"
   },
   {
    "id": "labs.preflight",
    "title": "Ver revisión previa",
    "desc": "Consulta «Ver revisión previa» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/labs/preflight",
    "fields": [
     {
      "key": "count",
      "label": "Cantidad",
      "type": "number",
      "required": true
     },
     {
      "key": "width",
      "label": "Ancho",
      "type": "number",
      "required": false,
      "default": 640
     },
     {
      "key": "height",
      "label": "Alto",
      "type": "number",
      "required": false,
      "default": 360
     },
     {
      "key": "fps",
      "label": "Cuadros por segundo",
      "type": "number",
      "required": false,
      "default": 10
     },
     {
      "key": "bitrate_kbps",
      "label": "Velocidad (kbps)",
      "type": "number",
      "required": false,
      "default": 512
     },
     {
      "key": "duration_s",
      "label": "Duración (s)",
      "type": "number",
      "required": false,
      "default": 60
     }
    ]
   },
   {
    "id": "labs.runs",
    "title": "Ver corridas",
    "desc": "Consulta «Ver corridas» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/labs/runs",
    "fields": []
   },
   {
    "id": "labs.runs.run_id",
    "title": "Ver corridas por número",
    "desc": "Consulta «Ver corridas por número» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/labs/runs/{run_id}",
    "fields": [
     {
      "key": "run_id",
      "label": "Corrida",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ]
   },
   {
    "id": "labs.runs.run_id.cleanup.post",
    "title": "Limpiar corridas",
    "desc": "Ejecuta «Limpiar corridas» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/labs/runs/{run_id}/cleanup",
    "fields": [
     {
      "key": "run_id",
      "label": "Corrida",
      "type": "text",
      "required": true,
      "pathParam": true
     },
     {
      "key": "purge_recordings",
      "label": "Borrar grabaciones",
      "type": "checkbox",
      "required": false,
      "default": false
     }
    ],
    "actionLabel": "Limpiar corridas"
   },
   {
    "id": "labs.runs.run_id.report",
    "title": "Reportar corridas",
    "desc": "Consulta «Reportar corridas» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/labs/runs/{run_id}/report",
    "fields": [
     {
      "key": "run_id",
      "label": "Corrida",
      "type": "text",
      "required": true,
      "pathParam": true
     },
     {
      "key": "format",
      "label": "Formato",
      "type": "text",
      "required": false,
      "default": "json"
     }
    ]
   },
   {
    "id": "labs.runs.run_id.stop.post",
    "title": "Detener corridas",
    "desc": "Ejecuta «Detener corridas» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/labs/runs/{run_id}/stop",
    "fields": [
     {
      "key": "run_id",
      "label": "Corrida",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ],
    "actionLabel": "Detener corridas"
   },
   {
    "id": "labs.scenarios",
    "title": "Ver escenarios",
    "desc": "Consulta «Ver escenarios» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/labs/scenarios",
    "fields": []
   },
   {
    "id": "labs.scenarios.name.run.post",
    "title": "Ejecutar escenarios",
    "desc": "Ejecuta «Ejecutar escenarios» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/labs/scenarios/{name}/run",
    "fields": [
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": true,
      "pathParam": true
     },
     {
      "key": "authorize_load",
      "label": "Autorizar carga",
      "type": "checkbox",
      "required": false,
      "default": false
     },
     {
      "key": "authorize_stress",
      "label": "Autorizar prueba de esfuerzo",
      "type": "checkbox",
      "required": false,
      "default": false
     },
     {
      "key": "run_id",
      "label": "Corrida",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Ejecutar escenarios"
   },
   {
    "id": "labs.scenarios.name.validate",
    "title": "Validar escenarios",
    "desc": "Consulta «Validar escenarios» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/labs/scenarios/{name}/validate",
    "fields": [
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ]
   },
   {
    "id": "labs.status",
    "title": "Ver estado",
    "desc": "Consulta «Ver estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/labs/status",
    "fields": []
   }
  ]
 },
 {
  "id": "licencia",
  "title": "Licencia",
  "icon": "🔑",
  "commands": [
   {
    "id": "licencia.estado",
    "title": "Ver estado",
    "desc": "Consulta «Ver estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/licencia/estado",
    "fields": []
   }
  ]
 },
 {
  "id": "license_sync",
  "title": "Licencia en la nube",
  "icon": "☁️",
  "commands": [
   {
    "id": "license_sync.status",
    "title": "Ver estado",
    "desc": "Consulta «Ver estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/license-sync/status",
    "fields": []
   }
  ]
 },
 {
  "id": "license",
  "title": "Licencia",
  "icon": "🔑",
  "commands": [
   {
    "id": "license.remove.post",
    "title": "Quitar licencia",
    "desc": "Ejecuta «Quitar licencia» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/license/remove",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Quitar licencia"
   },
   {
    "id": "license.show",
    "title": "Ver licencia",
    "desc": "Consulta «Ver licencia» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/license/show",
    "fields": []
   },
   {
    "id": "license.summary",
    "title": "Ver resumen",
    "desc": "Consulta «Ver resumen» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/license/summary",
    "fields": []
   }
  ]
 },
 {
  "id": "link",
  "title": "Enlaces de clips",
  "icon": "🔗",
  "commands": [
   {
    "id": "link.config.show",
    "title": "Ver configuración",
    "desc": "Consulta «Ver configuración» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/link/config/show",
    "fields": []
   },
   {
    "id": "link.sync.post",
    "title": "Sincronizar enlace",
    "desc": "Ejecuta «Sincronizar enlace» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/link/sync",
    "fields": [],
    "actionLabel": "Sincronizar enlace"
   }
  ]
 },
 {
  "id": "live",
  "title": "Vista en vivo",
  "icon": "📡",
  "commands": [
   {
    "id": "live.status",
    "title": "Ver estado",
    "desc": "Consulta «Ver estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/live/status",
    "fields": []
   },
   {
    "id": "live.stream.channel",
    "title": "Ver transmisión",
    "desc": "Consulta «Ver transmisión» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/live/stream/{channel}",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true,
      "pathParam": true
     }
    ]
   },
   {
    "id": "live.token.post",
    "title": "Ejecutar acceso",
    "desc": "Ejecuta «Ejecutar acceso» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/live/token",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     }
    ],
    "actionLabel": "Ejecutar acceso"
   }
  ]
 },
 {
  "id": "nvr",
  "title": "Conector NVR",
  "icon": "🖧",
  "commands": [
   {
    "id": "nvr.compat",
    "title": "Ver Compat",
    "desc": "Consulta «Ver Compat» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/nvr/compat",
    "fields": [
     {
      "key": "brand",
      "label": "Marca",
      "type": "text",
      "required": false
     }
    ]
   },
   {
    "id": "nvr.compat.brand.model",
    "title": "Ver Compat por número",
    "desc": "Consulta «Ver Compat por número» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/nvr/compat/{brand}/{model}",
    "fields": [
     {
      "key": "brand",
      "label": "Marca",
      "type": "text",
      "required": true,
      "pathParam": true
     },
     {
      "key": "model",
      "label": "Model",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ]
   },
   {
    "id": "nvr.models",
    "title": "Ver Models",
    "desc": "Consulta «Ver Models» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/nvr/models",
    "fields": []
   },
   {
    "id": "nvr.models.model",
    "title": "Ver Models por número",
    "desc": "Consulta «Ver Models por número» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/nvr/models/{model}",
    "fields": [
     {
      "key": "model",
      "label": "Model",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ]
   },
   {
    "id": "nvr.module.disable.post",
    "title": "Desactivar módulo",
    "desc": "Ejecuta «Desactivar módulo» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/nvr/module/disable",
    "fields": [],
    "actionLabel": "Desactivar módulo"
   },
   {
    "id": "nvr.module.enable.post",
    "title": "Activar módulo",
    "desc": "Ejecuta «Activar módulo» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/nvr/module/enable",
    "fields": [],
    "actionLabel": "Activar módulo"
   }
  ]
 },
 {
  "id": "performance",
  "title": "Rendimiento",
  "icon": "📈",
  "commands": [
   {
    "id": "performance.add.post",
    "title": "Agregar rendimiento",
    "desc": "Ejecuta «Agregar rendimiento» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/performance/add",
    "fields": [
     {
      "key": "event",
      "label": "Evento",
      "type": "text",
      "required": false
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "text",
      "required": false
     },
     {
      "key": "group",
      "label": "Grupo",
      "type": "number",
      "required": false
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     },
     {
      "key": "cpu",
      "label": "CPU",
      "type": "text",
      "required": false
     },
     {
      "key": "ram",
      "label": "Memoria",
      "type": "text",
      "required": false
     },
     {
      "key": "disk",
      "label": "Disco",
      "type": "text",
      "required": false
     },
     {
      "key": "net",
      "label": "Red",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Agregar rendimiento"
   },
   {
    "id": "performance.list",
    "title": "Ver lista de rendimiento",
    "desc": "Consulta «Ver lista de rendimiento» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/performance/list",
    "fields": [
     {
      "key": "event",
      "label": "Evento",
      "type": "text",
      "required": false
     },
     {
      "key": "group",
      "label": "Grupo",
      "type": "text",
      "required": false
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "text",
      "required": false
     }
    ]
   },
   {
    "id": "performance.snapshot",
    "title": "Ver foto",
    "desc": "Consulta «Ver foto» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/performance/snapshot",
    "fields": [
     {
      "key": "all",
      "label": "Todas",
      "type": "checkbox",
      "required": false,
      "default": false
     },
     {
      "key": "cpu",
      "label": "CPU",
      "type": "checkbox",
      "required": false,
      "default": false
     },
     {
      "key": "ram",
      "label": "Memoria",
      "type": "checkbox",
      "required": false,
      "default": false
     },
     {
      "key": "disk",
      "label": "Disco",
      "type": "checkbox",
      "required": false,
      "default": false
     },
     {
      "key": "net",
      "label": "Red",
      "type": "checkbox",
      "required": false,
      "default": false
     }
    ]
   }
  ]
 },
 {
  "id": "playback",
  "title": "Reproducción",
  "icon": "▶️",
  "commands": [
   {
    "id": "playback.day.post",
    "title": "Ejecutar día",
    "desc": "Ejecuta «Ejecutar día» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/playback/day",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "fecha",
      "label": "Fecha",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Ejecutar día"
   },
   {
    "id": "playback.range.post",
    "title": "Ejecutar rango",
    "desc": "Ejecuta «Ejecutar rango» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/playback/range",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "text",
      "required": true
     },
     {
      "key": "from_ts",
      "label": "Desde",
      "type": "text",
      "required": true
     },
     {
      "key": "to_ts",
      "label": "Hasta",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Ejecutar rango"
   },
   {
    "id": "playback.serve",
    "title": "Servir reproducción",
    "desc": "Consulta «Servir reproducción» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/playback/serve",
    "fields": [
     {
      "key": "path",
      "label": "Ruta",
      "type": "text",
      "required": true
     }
    ]
   }
  ]
 },
 {
  "id": "quota",
  "title": "Cuota",
  "icon": "📊",
  "commands": [
   {
    "id": "quota.overwrite.mabul.post",
    "title": "Ejecutar sobrescritura módulo",
    "desc": "Ejecuta «Ejecutar sobrescritura módulo» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/quota/overwrite/mabul",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "threshold",
      "label": "Umbral",
      "type": "text",
      "required": true
     },
     {
      "key": "mode",
      "label": "Modo",
      "type": "text",
      "required": false,
      "default": "fifo"
     }
    ],
    "actionLabel": "Ejecutar sobrescritura módulo"
   }
  ]
 },
 {
  "id": "record",
  "title": "Grabación",
  "icon": "⏺️",
  "commands": [
   {
    "id": "record.initialize.post",
    "title": "Iniciar grabación",
    "desc": "Ejecuta «Iniciar grabación» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/record/initialize",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "interval",
      "label": "Intervalo",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Iniciar grabación"
   },
   {
    "id": "record.remove.post",
    "title": "Quitar grabación",
    "desc": "Ejecuta «Quitar grabación» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/record/remove",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     }
    ],
    "actionLabel": "Quitar grabación"
   },
   {
    "id": "record.start.post",
    "title": "Iniciar grabación (acción)",
    "desc": "Ejecuta «Iniciar grabación (acción)» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/record/start",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     }
    ],
    "actionLabel": "Iniciar grabación (acción)"
   },
   {
    "id": "record.stop.post",
    "title": "Detener grabación",
    "desc": "Ejecuta «Detener grabación» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/record/stop",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     }
    ],
    "actionLabel": "Detener grabación"
   }
  ]
 },
 {
  "id": "skill",
  "title": "Agentes (skills)",
  "icon": "🤖",
  "commands": [
   {
    "id": "skill",
    "title": "Ver skill",
    "desc": "Consulta «Ver skill» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/skill",
    "fields": []
   },
   {
    "id": "skill.avanzado",
    "title": "Ver avanzado",
    "desc": "Consulta «Ver avanzado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/skill/avanzado",
    "fields": []
   },
   {
    "id": "skill.docs",
    "title": "Ver documentación",
    "desc": "Consulta «Ver documentación» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/skill/docs",
    "fields": []
   },
   {
    "id": "skill.docs.modulo",
    "title": "Ver documentación por número",
    "desc": "Consulta «Ver documentación por número» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/skill/docs/{modulo}",
    "fields": [
     {
      "key": "modulo",
      "label": "Módulo",
      "type": "text",
      "required": true,
      "pathParam": true
     }
    ]
   },
   {
    "id": "skill.endpoints",
    "title": "Ver rutas",
    "desc": "Consulta «Ver rutas» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/skill/endpoints",
    "fields": []
   },
   {
    "id": "skill.guia",
    "title": "Ver guía",
    "desc": "Consulta «Ver guía» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/skill/guia",
    "fields": []
   },
   {
    "id": "skill.live",
    "title": "Ver vista en vivo",
    "desc": "Consulta «Ver vista en vivo» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/skill/live",
    "fields": []
   },
   {
    "id": "skill.modules",
    "title": "Ver módulos",
    "desc": "Consulta «Ver módulos» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/skill/modules",
    "fields": []
   }
  ]
 },
 {
  "id": "subscription",
  "title": "Subscription",
  "icon": "🧩",
  "commands": [
   {
    "id": "subscription.public",
    "title": "Ver Public",
    "desc": "Consulta «Ver Public» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/subscription/public",
    "fields": []
   },
   {
    "id": "subscription.status",
    "title": "Ver estado",
    "desc": "Consulta «Ver estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/subscription/status",
    "fields": []
   }
  ]
 },
 {
  "id": "system",
  "title": "Sistema",
  "icon": "🖥️",
  "commands": [
   {
    "id": "system.status",
    "title": "Ver estado",
    "desc": "Consulta «Ver estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/system/status",
    "fields": []
   },
   {
    "id": "system.time.status",
    "title": "Ver hora estado",
    "desc": "Consulta «Ver hora estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/system/time/status",
    "fields": []
   }
  ]
 },
 {
  "id": "timezone",
  "title": "Zona horaria",
  "icon": "🕒",
  "commands": [
   {
    "id": "timezone.show",
    "title": "Ver zona horaria",
    "desc": "Consulta «Ver zona horaria» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/timezone/show",
    "fields": []
   }
  ]
 },
 {
  "id": "tracking",
  "title": "Tracking",
  "icon": "🧩",
  "commands": [
   {
    "id": "tracking.create.post",
    "title": "Crear Tracking",
    "desc": "Ejecuta «Crear Tracking» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/tracking/create",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "at",
      "label": "At",
      "type": "text",
      "required": true
     },
     {
      "key": "name",
      "label": "Nombre",
      "type": "text",
      "required": false
     },
     {
      "key": "time_base",
      "label": "Time base",
      "type": "text",
      "required": false,
      "default": "equipment"
     }
    ],
    "actionLabel": "Crear Tracking"
   },
   {
    "id": "tracking.delete.post",
    "title": "Borrar Tracking",
    "desc": "Ejecuta «Borrar Tracking» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/tracking/delete",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     }
    ],
    "actionLabel": "Borrar Tracking"
   },
   {
    "id": "tracking.describe.post",
    "title": "Ejecutar Describe",
    "desc": "Ejecuta «Ejecutar Describe» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/tracking/describe",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     },
     {
      "key": "text",
      "label": "Text",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Ejecutar Describe"
   },
   {
    "id": "tracking.export.post",
    "title": "Exportar Tracking",
    "desc": "Ejecuta «Exportar Tracking» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/tracking/export",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     },
     {
      "key": "to",
      "label": "To",
      "type": "text",
      "required": false,
      "default": "clip"
     },
     {
      "key": "before",
      "label": "Before",
      "type": "text",
      "required": false
     },
     {
      "key": "after",
      "label": "After",
      "type": "text",
      "required": false
     },
     {
      "key": "duration",
      "label": "Duración",
      "type": "text",
      "required": false
     }
    ],
    "actionLabel": "Exportar Tracking"
   },
   {
    "id": "tracking.export.file",
    "title": "Exportar File",
    "desc": "Consulta «Exportar File» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/tracking/export/file",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     },
     {
      "key": "offset",
      "label": "Offset",
      "type": "number",
      "required": false,
      "default": 0
     }
    ]
   },
   {
    "id": "tracking.frames.extract.post",
    "title": "Ejecutar Frames Extract",
    "desc": "Ejecuta «Ejecutar Frames Extract» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/tracking/frames/extract",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "at",
      "label": "At",
      "type": "text",
      "required": false
     },
     {
      "key": "at_list",
      "label": "At list",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "from_ts",
      "label": "Desde",
      "type": "text",
      "required": false
     },
     {
      "key": "to_ts",
      "label": "Hasta",
      "type": "text",
      "required": false
     },
     {
      "key": "interval",
      "label": "Intervalo",
      "type": "text",
      "required": false
     },
     {
      "key": "count",
      "label": "Cantidad",
      "type": "number",
      "required": false
     },
     {
      "key": "crop",
      "label": "Crop",
      "type": "text",
      "required": false
     },
     {
      "key": "size",
      "label": "Size",
      "type": "number",
      "required": false
     },
     {
      "key": "format",
      "label": "Formato",
      "type": "text",
      "required": false,
      "default": "jpg"
     },
     {
      "key": "max_frames",
      "label": "Max frames",
      "type": "number",
      "required": false
     },
     {
      "key": "time_base",
      "label": "Time base",
      "type": "text",
      "required": false,
      "default": "equipment"
     },
     {
      "key": "stamp",
      "label": "Stamp",
      "type": "text",
      "required": false
     },
     {
      "key": "cursor",
      "label": "Siguiente página",
      "type": "number",
      "required": false,
      "default": 0
     },
     {
      "key": "limit",
      "label": "Límite",
      "type": "number",
      "required": false
     },
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": false
     }
    ],
    "actionLabel": "Ejecutar Frames Extract"
   },
   {
    "id": "tracking.frames.info.post",
    "title": "Ejecutar Frames información",
    "desc": "Ejecuta «Ejecutar Frames información» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/tracking/frames/info",
    "fields": [
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "at",
      "label": "At",
      "type": "text",
      "required": false
     },
     {
      "key": "at_list",
      "label": "At list",
      "type": "json",
      "required": false,
      "hint": "JSON"
     },
     {
      "key": "from_ts",
      "label": "Desde",
      "type": "text",
      "required": false
     },
     {
      "key": "to_ts",
      "label": "Hasta",
      "type": "text",
      "required": false
     },
     {
      "key": "interval",
      "label": "Intervalo",
      "type": "text",
      "required": false
     },
     {
      "key": "count",
      "label": "Cantidad",
      "type": "number",
      "required": false
     },
     {
      "key": "crop",
      "label": "Crop",
      "type": "text",
      "required": false
     },
     {
      "key": "size",
      "label": "Size",
      "type": "number",
      "required": false
     },
     {
      "key": "format",
      "label": "Formato",
      "type": "text",
      "required": false,
      "default": "jpg"
     },
     {
      "key": "max_frames",
      "label": "Max frames",
      "type": "number",
      "required": false
     },
     {
      "key": "time_base",
      "label": "Time base",
      "type": "text",
      "required": false,
      "default": "equipment"
     }
    ],
    "actionLabel": "Ejecutar Frames información"
   },
   {
    "id": "tracking.frames.sheet.post",
    "title": "Ejecutar Frames Sheet",
    "desc": "Ejecuta «Ejecutar Frames Sheet» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/tracking/frames/sheet",
    "fields": [
     {
      "key": "channels",
      "label": "Cámaras",
      "type": "json",
      "required": true,
      "hint": "JSON"
     },
     {
      "key": "from_ts",
      "label": "Desde",
      "type": "text",
      "required": true
     },
     {
      "key": "to_ts",
      "label": "Hasta",
      "type": "text",
      "required": true
     },
     {
      "key": "interval",
      "label": "Intervalo",
      "type": "text",
      "required": true
     },
     {
      "key": "cols",
      "label": "Cols",
      "type": "number",
      "required": false,
      "default": 6
     },
     {
      "key": "rows",
      "label": "Rows",
      "type": "number",
      "required": false
     },
     {
      "key": "per_sheet",
      "label": "Per sheet",
      "type": "number",
      "required": false
     },
     {
      "key": "label",
      "label": "Nombre",
      "type": "text",
      "required": false,
      "default": "time,channel"
     },
     {
      "key": "format",
      "label": "Formato",
      "type": "text",
      "required": false,
      "default": "jpg"
     },
     {
      "key": "max_frames",
      "label": "Max frames",
      "type": "number",
      "required": false
     },
     {
      "key": "time_base",
      "label": "Time base",
      "type": "text",
      "required": false,
      "default": "equipment"
     },
     {
      "key": "cursor",
      "label": "Siguiente página",
      "type": "number",
      "required": false,
      "default": 0
     },
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": false
     }
    ],
    "actionLabel": "Ejecutar Frames Sheet"
   },
   {
    "id": "tracking.list",
    "title": "Ver lista de Tracking",
    "desc": "Consulta «Ver lista de Tracking» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/tracking/list",
    "fields": []
   },
   {
    "id": "tracking.show",
    "title": "Ver Tracking",
    "desc": "Consulta «Ver Tracking» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/tracking/show",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     },
     {
      "key": "sighting",
      "label": "Sighting",
      "type": "number",
      "required": false
     }
    ]
   },
   {
    "id": "tracking.sighting.add.post",
    "title": "Agregar Sighting",
    "desc": "Ejecuta «Agregar Sighting» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/tracking/sighting/add",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     },
     {
      "key": "channel",
      "label": "Cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "at",
      "label": "At",
      "type": "text",
      "required": true
     },
     {
      "key": "confidence",
      "label": "Confidence",
      "type": "text",
      "required": true
     },
     {
      "key": "reason",
      "label": "Reason",
      "type": "text",
      "required": true
     },
     {
      "key": "time_base",
      "label": "Time base",
      "type": "text",
      "required": false,
      "default": "equipment"
     }
    ],
    "actionLabel": "Agregar Sighting"
   },
   {
    "id": "tracking.sighting.confirm.post",
    "title": "Ejecutar Sighting Confirm",
    "desc": "Ejecuta «Ejecutar Sighting Confirm» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/tracking/sighting/confirm",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     },
     {
      "key": "sighting",
      "label": "Sighting",
      "type": "number",
      "required": true
     }
    ],
    "actionLabel": "Ejecutar Sighting Confirm"
   },
   {
    "id": "tracking.sighting.reject.post",
    "title": "Ejecutar Sighting Reject",
    "desc": "Ejecuta «Ejecutar Sighting Reject» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/tracking/sighting/reject",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     },
     {
      "key": "sighting",
      "label": "Sighting",
      "type": "number",
      "required": true
     }
    ],
    "actionLabel": "Ejecutar Sighting Reject"
   },
   {
    "id": "tracking.storage.check",
    "title": "Revisar almacenamiento",
    "desc": "Consulta «Revisar almacenamiento» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/tracking/storage/check",
    "fields": []
   },
   {
    "id": "tracking.storage.path.move.post",
    "title": "Ejecutar almacenamiento Path Move",
    "desc": "Ejecuta «Ejecutar almacenamiento Path Move» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/tracking/storage/path/move",
    "fields": [
     {
      "key": "path",
      "label": "Ruta",
      "type": "text",
      "required": true
     },
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Ejecutar almacenamiento Path Move"
   },
   {
    "id": "tracking.storage.path.set.post",
    "title": "Configurar almacenamiento Path",
    "desc": "Ejecuta «Configurar almacenamiento Path» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/tracking/storage/path/set",
    "fields": [
     {
      "key": "path",
      "label": "Ruta",
      "type": "text",
      "required": true
     },
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Configurar almacenamiento Path"
   },
   {
    "id": "tracking.storage.quota.set.post",
    "title": "Configurar almacenamiento cuota",
    "desc": "Ejecuta «Configurar almacenamiento cuota» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/tracking/storage/quota/set",
    "fields": [
     {
      "key": "gb",
      "label": "Gb",
      "type": "number",
      "required": true
     },
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Configurar almacenamiento cuota"
   },
   {
    "id": "tracking.storage.show",
    "title": "Ver almacenamiento",
    "desc": "Consulta «Ver almacenamiento» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/tracking/storage/show",
    "fields": []
   },
   {
    "id": "tracking.storage.usage",
    "title": "Ver almacenamiento uso",
    "desc": "Consulta «Ver almacenamiento uso» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/tracking/storage/usage",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": false
     },
     {
      "key": "sort",
      "label": "Sort",
      "type": "text",
      "required": false,
      "default": "size"
     }
    ]
   },
   {
    "id": "tracking.topology.link.post",
    "title": "Ejecutar Topology enlace",
    "desc": "Ejecuta «Ejecutar Topology enlace» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/tracking/topology/link",
    "fields": [
     {
      "key": "from_channel",
      "label": "Desde la cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "to_channel",
      "label": "Hasta la cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "min",
      "label": "Min",
      "type": "text",
      "required": true
     },
     {
      "key": "max",
      "label": "Max",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Ejecutar Topology enlace"
   },
   {
    "id": "tracking.topology.list",
    "title": "Ver lista de Topology",
    "desc": "Consulta «Ver lista de Topology» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/tracking/topology/list",
    "fields": []
   },
   {
    "id": "tracking.window",
    "title": "Ver Window",
    "desc": "Consulta «Ver Window» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/tracking/window",
    "fields": [
     {
      "key": "id",
      "label": "Número",
      "type": "number",
      "required": true
     },
     {
      "key": "from_channel",
      "label": "Desde la cámara",
      "type": "number",
      "required": true
     },
     {
      "key": "to_channel",
      "label": "Hasta la cámara",
      "type": "number",
      "required": true
     }
    ]
   }
  ]
 },
 {
  "id": "update",
  "title": "Actualizaciones",
  "icon": "⬆️",
  "commands": [
   {
    "id": "update.rollback.post",
    "title": "Revertir actualizaciones",
    "desc": "Ejecuta «Revertir actualizaciones» en el NVR.",
    "policy": "both",
    "method": "POST",
    "path": "/update/rollback",
    "fields": [
     {
      "key": "password",
      "label": "Clave maestra",
      "type": "text",
      "required": true
     }
    ],
    "actionLabel": "Revertir actualizaciones"
   },
   {
    "id": "update.status",
    "title": "Ver estado",
    "desc": "Consulta «Ver estado» del NVR.",
    "policy": "both",
    "method": "GET",
    "path": "/update/status",
    "fields": []
   }
  ]
 }
];
