// Diccionario del visor de resultados: nombres de campo y valores en palabras de persona (es | en).
// Formato de cada línea: clave|español|inglés. Lo que no esté aquí se "humaniza" (guiones bajos → espacios).

const LABELS_TXT = `
ok|Resultado|Result
accepted|Aceptado|Accepted
accepted_at|Aceptado el|Accepted on
accesos|Accesos|Accesses
access_ttl_s|Duración del acceso|Access duration
actor_type|Quién lo hizo|Done by
acciones|Acciones|Actions
action|Acción|Action
actions|Acciones|Actions
activa|Activa|Active
active|Activo|Active
active_enter_timestamp|Activo desde|Active since
active_relays|Transmisiones activas|Active streams
activo|Activo|Active
address|Dirección|Address
admin_email|Correo del administrador|Administrator email
after|Después|After
agentes_mcp_api_remota|Asistentes con acceso remoto|Assistants with remote access
agregados|Agregados|Added
alertas_locales|Alertas en este equipo|Alerts on this device
alertas_remotas|Alertas remotas|Remote alerts
alertas_sin_ver|Alertas sin ver|Unseen alerts
all|Todas|All
allow|Permitir|Allow
allow_convert_to_raw|Permite convertir a grabación sin proteger|Allow conversion to unprotected recording
allow_update|Permite actualizar|Allow updating
allowed|Permitido|Allowed
api|Servicio|Service
api_protocol|Versión del protocolo|Protocol version
apply|Aplicar|Apply
archivos|Archivos|Files
asistentes|Asistentes|Assistants
at|Fecha y hora|Date and time
at_list|Fechas y horas|Dates and times
attempts|Intentos|Attempts
attribution|Atribución|Attribution
attribution_enabled|Atribución activada|Attribution enabled
audio|Audio|Audio
auth_type|Tipo de acceso|Access type
authoritative|Confirmado por el servidor|Confirmed by the server
authorize_load|Autoriza carga|Load allowed
authorize_stress|Autoriza prueba de esfuerzo|Stress test allowed
autorizaciones|Autorizaciones|Authorizations
autorizado|Autorizado|Authorized
available|Disponible|Available
background|En segundo plano|In background
base|Base|Base
batch_blocks|Bloques por lote|Blocks per batch
before|Antes|Before
bitrate_kbps|Calidad de video (kbps)|Video bitrate (kbps)
block_events|Eventos por bloque|Events per block
block_seconds|Duración del bloque|Block length
blocks|Bloques|Blocks
boot_id|Inicio del equipo|Device start
bot|Bot|Bot
boundary|Límite|Boundary
brand|Marca|Brand
bytes|Tamaño|Size
bytes_per_day|Consumo por día|Use per day
caja_max|Caja máxima|Largest box
caja_min|Caja mínima|Smallest box
camaras|Cámaras|Cameras
camara|Cámara|Camera
camera|Cámara|Camera
camera_id|Cámara|Camera
cameras|Cámaras|Cameras
cameras_placed|Cámaras ubicadas|Cameras placed
can_encrypt|Puede proteger grabaciones|Can protect recordings
canal|Cámara|Camera
canales|Cámaras|Cameras
canales_activos|Cámaras activas|Active cameras
canales_en_uso|Cámaras en uso|Cameras in use
canales_permitidos|Cámaras permitidas|Cameras allowed
capacity_bytes|Capacidad|Capacity
categoria|Categoría|Category
cells|Celdas|Cells
chain|Cadena|Chain
channel|Cámara|Camera
channel_quota_gb|Espacio por cámara (GB)|Space per camera (GB)
channels|Cámaras|Cameras
channels_in_pool|Cámaras en el espacio compartido|Cameras in shared space
channels_not_watched|Cámaras sin vigilar|Cameras not watched
channels_without_rule|Cámaras sin regla|Cameras without a rule
chat_id|Chat|Chat
checked|Revisado|Checked
cipher_default|Protección por defecto|Default protection
cipher_in_use|Protección en uso|Protection in use
clases|Qué detecta|What it detects
classes|Qué detecta|What it detects
clear_channel_quota|Quitar espacio por cámara|Clear space per camera
clear_quota|Quitar espacio asignado|Clear assigned space
clientes|Clientes|Clients
clock|Reloj|Clock
clock_min_s|Diferencia mínima del reloj|Minimum clock difference
clock_off_minutes|Reloj desajustado (min)|Clock offset (min)
clock_threshold_s|Diferencia permitida del reloj|Allowed clock difference
cloud|Nube|Cloud
cloud_offset_s|Diferencia con la nube|Difference with the cloud
cloud_status|Estado en la nube|Cloud status
code|Código|Code
codigo_vence|El código vence|Code expires
coincide|Coincide|Matches
cols|Columnas|Columns
command|Comando|Command
command_id|Comando|Command
company_id|Empresa|Company
como_usarlo|Cómo usarlo|How to use it
conectado|Conectado|Connected
confidence|Confianza|Confidence
configuracion|Configuración|Settings
configurado|Configurado|Configured
configurado_en|Configurado el|Configured on
configured|Configurado|Configured
confirm|Confirmar|Confirm
confirm_failures|Intentos fallidos de confirmación|Failed confirmations
confirm_locked|Confirmación bloqueada|Confirmation locked
confirmar|Confirmar|Confirm
confirmed|Confirmado|Confirmed
confirmed_at|Confirmado el|Confirmed on
consumo|Consumo|Usage
content|Contenido|Content
cooldown_s|Espera entre avisos|Wait between alerts
count|Cantidad|Count
coverage|Cobertura|Coverage
covered_percent|Cobertura|Coverage
cpu|Procesador|Processor
cpu_max_pct|Uso máximo del procesador|Maximum processor use
created|Creado|Created
created_at|Creado el|Created on
creado|Creado|Created
crear|Crear|Create
create|Crear|Create
crop|Recorte|Crop
ctx|Contexto|Context
current_password|Contraseña actual|Current password
cursor|Posición|Position
data|Datos|Data
days|Días|Days
days_left|Días restantes|Days left
days_offline|Días sin conexión|Days offline
default_path|Carpeta por defecto|Default folder
defaults|Valores por defecto|Defaults
degraded|Funcionamiento reducido|Reduced operation
delay_minutes|Retraso (min)|Delay (min)
deny|Denegar|Deny
desc|Descripción|Description
descripcion|Descripción|Description
description|Descripción|Description
deteccion|Detección|Detection
detail|Detalle|Detail
detalle|Detalle|Detail
detecciones|Detecciones|Detections
detections|Detecciones|Detections
detector|Detector|Detector
destination|Destino|Destination
destinations|Destinos|Destinations
destinos|Destinos|Destinations
device_code|Código del equipo|Device code
device_id|Equipo|Device
devices|Equipos|Devices
dias_de_gracia_restantes|Días de gracia restantes|Grace days left
dias_restantes|Días restantes|Days left
direccion|Dirección|Direction
direction|Dirección|Direction
disk|Disco|Disk
disk_close_pct|Cierre por disco (%)|Close at disk (%)
disk_open_pct|Apertura por disco (%)|Open at disk (%)
disk_write|Escritura en disco|Disk writes
dry_run|Solo simular|Simulation only
duracion|Duración|Duration
duraciones|Duraciones disponibles|Available durations
duration|Duración|Duration
duration_s|Duración|Duration
dwell_seconds|Permanencia|Time in place
email|Correo|Email
en|Inglés|English
en_curso|En curso|In progress
enabled|Activado|Enabled
encendido|Encendido|On
encrypted_destination|Destino protegido|Protected destination
end|Fin|End
end_date|Vence el|Ends on
end_time|Hasta las|Until
enrolled|Registrado|Enrolled
entries|Entradas|Entries
envios|Envíos|Sends
equal_quota|Espacio igual para todas|Equal space for all
error|Problema|Problem
error_conexion|Error de conexión|Connection error
es|Español|Spanish
escrow|Custodia|Custody
escrow_id|Custodia|Custody
estado|Estado|Status
estimated_retention_days|Días de grabación estimados|Estimated days of recording
etiqueta_en|Nombre (inglés)|Name (English)
etiqueta_es|Nombre|Name
event|Evento|Event
eventos|Eventos|Events
events|Eventos|Events
events_waiting|Eventos en espera|Events waiting
expr|Expresión|Expression
explicacion|Explicación|Explanation
external_copy|Copia externa|External copy
fabrica|Fabricante|Manufacturer
failures|Fallos|Failures
faults|Fallas|Faults
fecha|Fecha|Date
file|Archivo|File
format|Formato|Format
first|Primero|First
first_bad_seq|Primer problema|First issue
fov|Ángulo de visión|Field of view
fps|Imágenes por segundo|Frames per second
frames|Imágenes|Frames
free_bytes|Espacio libre|Free space
from_channel|Desde la cámara|From camera
from_format|Formato de origen|Source format
from_ts|Desde|From
from_utc|Desde|From
fstype|Tipo de disco|Disk type
gaps|Huecos|Gaps
gb|Tamaño (GB)|Size (GB)
geojson|Mapa|Map
gop_s|Intervalo de imagen clave|Keyframe interval
gracia|Gracia|Grace
grace_days_remaining|Días de gracia restantes|Grace days left
grace_end_date|La gracia termina el|Grace ends on
grace_start_date|La gracia empezó el|Grace started on
grace_total_days|Días de gracia en total|Total grace days
grabando|Grabando|Recording
grid|Cuadrícula|Grid
grid_layout|Distribución|Layout
group|Grupo|Group
groups|Grupos|Groups
habilitada|Habilitada|Enabled
habilitado|Habilitado|Enabled
hardware_acceleration|Aceleración por equipo|Hardware acceleration
hasta|Hasta|Until
head_hash|Último registro|Latest record
head_seq|Número del último registro|Latest record number
heading|Orientación|Heading
health|Salud|Health
height|Alto|Height
herramientas|Herramientas|Tools
hint|Sugerencia|Hint
historial|Historial|History
hora|Hora|Time
hora_local|Hora local|Local time
horario|Horario|Schedule
http_port|Puerto web|Web port
http_status|Código de respuesta|Response code
id|Identificador|Identifier
identity|Identidad|Identity
idioma|Idioma|Language
inbox|Bandeja|Inbox
incidente|Incidente|Incident
inputSchema|Datos que acepta|Accepted data
input|Entrada|Input
installed|Instalado|Installed
instalada|Versión instalada|Installed version
interval|Intervalo|Interval
interval_hours|Cada cuántas horas|Every how many hours
ip|Dirección IP|IP address
ips|Direcciones IP|IP addresses
issuer|Emisor|Issuer
job_id|Trabajo|Job
jumps_this_run|Saltos de hora detectados|Time jumps detected
kcv|Verificación|Check value
keep_probe|Conservar prueba|Keep test
keep_source|Conservar el original|Keep original
lab_marker|Marca de laboratorio|Lab marker
label|Nombre|Name
lan_only|Solo red local|Local network only
lang|Idioma|Language
last|Último|Last
last_change|Último cambio|Last change
last_error|Último problema|Last problem
last_heartbeat_utc|Última señal|Last signal
last_job|Último trabajo|Last job
last_jump|Último salto de hora|Last time jump
last_ok_s_ago|Último éxito hace|Last success
last_push|Último envío|Last send
last_receipt_at|Último comprobante|Last receipt
last_receipt_seq|Número del último comprobante|Last receipt number
lat|Latitud|Latitude
legacy_zones|Zonas anteriores|Previous zones
legal_text_pending|Texto legal pendiente|Legal text pending
licencia|Licencia|License
license_duration|Duración de la licencia|License length
license_expiration_date|La licencia vence el|License expires on
license_installed|Licencia instalada|License installed
licensed_channels|Cámaras con licencia|Licensed cameras
limit|Límite|Limit
line_edge|Borde de la línea|Line edge
lines|Líneas|Lines
linked|Vinculado|Linked
lng|Longitud|Longitude
loc|Ubicación|Location
locale|Idioma|Language
managed_by|Administrado por|Managed by
master_present|Clave maestra puesta|Master key set
max|Máximo|Maximum
max_channels|Máximo de cámaras|Maximum cameras
max_days|Máximo de días|Maximum days
max_dias|Máximo de días|Maximum days
max_events|Máximo de eventos|Maximum events
max_frames|Máximo de imágenes|Maximum frames
max_mb|Tamaño máximo (MB)|Maximum size (MB)
max_per_channel|Máximo por cámara|Maximum per camera
max_per_minute|Máximo por minuto|Maximum per minute
max_por_canal|Máximo por cámara|Maximum per camera
max_vistas|Máximo de vistas|Maximum views
mcp_enabled|Servidor MCP activado|MCP server enabled
mensaje|Mensaje|Message
message|Mensaje|Message
message_en|Mensaje (inglés)|Message (English)
message_es|Mensaje|Message
message_for_human|Mensaje|Message
messages|Mensajes|Messages
meta|Datos adicionales|Additional data
metadata_recurso|Datos del recurso|Resource data
metrics|Medidas|Measurements
min|Mínimo|Minimum
min_confidence|Confianza mínima|Minimum confidence
min_free_gb|Espacio libre mínimo (GB)|Minimum free space (GB)
min_interval_s|Intervalo mínimo|Minimum interval
min_level|Nivel mínimo|Minimum level
min_retention_days|Días mínimos de grabación|Minimum days of recording
minutes|Minutos|Minutes
minutos|Minutos|Minutes
mode|Modo|Mode
model|Modelo|Model
modo|Modo|Mode
modo_texto|Modo|Mode
module|Módulo|Module
module_id|Módulo|Module
modulos|Módulos|Modules
motivo|Motivo|Reason
mountpoint|Punto de montaje|Mount point
name|Nombre|Name
net|Red|Network
net_rx|Datos recibidos|Data received
new_name|Nombre nuevo|New name
new_password|Contraseña nueva|New password
newest|Más reciente|Newest
next_in_s|Próxima revisión en|Next check in
next_retry_at|Próximo intento|Next attempt
nivel|Nivel|Level
nivel_minimo|Nivel mínimo|Minimum level
nivel_minimo_agentes|Nivel mínimo de los asistentes|Assistants' minimum level
niveles_minimos|Niveles disponibles|Available levels
nombre|Nombre|Name
note|Nota|Note
notes|Notas|Notes
notice|Aviso|Notice
ntp_enabled|Hora automática activada|Automatic time on
ntp_synchronized|Hora sincronizada|Time synchronized
nube_url|Dirección de la nube|Cloud address
nvr_channel|Cámara del NVR|NVR camera
nvr_clock|Reloj del NVR|NVR clock
nvr_clock_enabled|Vigilar el reloj del NVR|Watch the NVR clock
nvr_drift_s|Desfase del NVR|NVR clock drift
nvr_ip|Dirección del NVR|NVR address
nvr_jump_s|Salto de hora del NVR|NVR time jump
nvr_poll_minutes|Revisar el NVR cada (min)|Check the NVR every (min)
objetivos|Objetivos|Targets
offset_alert|Alerta de desfase|Offset alert
offset_at|Desfase medido el|Offset measured on
offset_s|Desfase|Offset
oldest|Más antiguo|Oldest
onvif_port|Puerto ONVIF|ONVIF port
ordenes|Órdenes|Orders
origen|Origen|Source
origin|Origen|Source
output_name|Nombre del archivo|File name
output_path|Carpeta de salida|Output folder
para|Para|For
parent_span_id|Seguimiento|Tracking
password|Contraseña|Password
path|Ubicación|Location
pauses|Pausas|Pauses
pending_blocks|Bloques pendientes|Pending blocks
per_sheet|Por hoja|Per sheet
perfil|Perfil|Profile
perfil_en_uso|Perfil en uso|Profile in use
permanencia_s|Tiempo de permanencia|Time in place
permisos|Permisos|Permissions
permisos_activos|Permisos activos|Active permissions
permisos_api|Permisos de acceso|Access permissions
permitido|Permitido|Allowed
pid|Proceso|Process
points|Puntos|Points
pool_id|Espacio compartido|Shared space
poligono|Zona dibujada|Drawn area
politica|Política|Policy
politicas|Políticas|Policies
poll_minutes|Revisar cada (min)|Check every (min)
port|Puerto|Port
portal|Portal|Portal
presupuesto|Presupuesto|Budget
prioridad|Prioridad|Priority
probe_seconds|Segundos de prueba|Test seconds
probe_timeout|Tiempo máximo de prueba|Test timeout
problems|Problemas|Problems
product_version|Versión del producto|Product version
properties|Propiedades|Properties
protocol|Protocolo|Protocol
pulse_seconds|Latido (segundos)|Heartbeat (seconds)
purge_recordings|Borrar grabaciones|Delete recordings
puede_apagarse|Se puede apagar|Can be turned off
quitados|Quitados|Removed
quota|Espacio asignado|Assigned space
quota_gb|Espacio asignado (GB)|Assigned space (GB)
ram|Memoria|Memory
ram_max_mb|Memoria máxima (MB)|Maximum memory (MB)
range|Rango|Range
range_seconds|Rango de tiempo|Time range
raw|Contenido|Content
raw_destination|Destino sin proteger|Unprotected destination
reason|Motivo|Reason
reasons|Motivos|Reasons
receipts_checked|Comprobantes revisados|Receipts checked
recordings|Grabaciones|Recordings
recurso|Recurso|Resource
redirect_uris|Direcciones de retorno|Return addresses
redundancy|Redundancia|Redundancy
refresh_ttl_s|Duración de la renovación|Renewal duration
regla|Regla|Rule
reglas|Reglas|Rules
reglas_sin_enganchar|Reglas sin enlazar|Unlinked rules
register_nvr|Registrar el NVR|Register the NVR
registered|Registrado|Registered
registro|Registro|Registry
repetir_cada_min|Repetir cada (min)|Repeat every (min)
repetir_max|Repeticiones máximas|Maximum repeats
request_id|Solicitud|Request
request_ip|Dirección de origen|Source address
request_method|Método|Method
request_path|Ruta|Path
requested_lines|Líneas pedidas|Lines requested
required|Obligatorio|Required
reserve_bytes|Espacio reservado|Reserved space
responde|Responde|Responds
restarts_24h|Reinicios en 24 h|Restarts in 24 h
resumen|Resumen|Summary
retention_days|Días de grabación|Days of recording
revoke_all|Revocar todo|Revoke all
rows|Filas|Rows
rtsp_port|Puerto de video|Video port
rule|Regla|Rule
run_id|Ejecución|Run
runtime|En ejecución|Running
scenarios|Escenarios|Scenarios
scene|Escena|Scene
schedule|Horario|Schedule
scope|Alcance|Scope
scopes|Alcances|Scopes
seconds|Segundos|Seconds
seed|Semilla|Seed
segment|Segmento|Segment
segment_s|Duración del segmento|Segment length
segment_seconds|Duración del segmento|Segment length
segments|Segmentos|Segments
seq|Número|Number
serial|Número de serie|Serial number
service|Servicio|Service
servicio_activo|Servicio activo|Service active
settings|Ajustes|Settings
setup|Configuración|Setup
severity|Gravedad|Severity
sha256|Huella|Fingerprint
share_bytes|Parte del espacio|Share of space
siguiente_cursor|Siguiente página|Next page
sighting|Avistamiento|Sighting
silent_minutes|Minutos en silencio|Silent minutes
since|Desde|Since
sincronizada|Sincronizada|Synchronized
site|Sitio|Site
sites|Sitios|Sites
size|Tamaño|Size
solo_lectura|Solo lectura|Read only
source|Origen|Source
space|Espacio|Space
span_id|Seguimiento|Tracking
stage|Etapa|Stage
stamp|Sello|Stamp
staging_quota|Espacio temporal|Temporary space
start|Inicio|Start
start_channel|Cámara inicial|First camera
start_date|Desde el|From
start_record|Iniciar grabación|Start recording
start_time|Desde las|From
state|Estado|Status
status|Estado|Status
step|Paso|Step
step_s|Paso (segundos)|Step (seconds)
storage_mode|Modo de almacenamiento|Storage mode
storage_path|Carpeta de grabaciones|Recordings folder
stored|Guardado|Stored
stored_types|Tipos guardados|Stored types
stream|Transmisión|Stream
stress|Prueba de esfuerzo|Stress test
subnet|Red|Network
subscription_end_date|La suscripción vence el|Subscription ends on
subscription_status|Estado de la suscripción|Subscription status
suscripcion|Suscripción|Subscription
system|Sistema|System
t_dev_utc|Hora del equipo|Device time
target|Objetivo|Target
telegram|Telegram|Telegram
text|Texto|Text
text_en|Texto (inglés)|Text (English)
text_es|Texto|Text
threshold|Umbral|Threshold
threshold_s|Umbral|Threshold
time|Hora|Time
time_base|Hora de referencia|Reference time
time_from|Desde las|From
time_local|Hora local|Local time
time_to|Hasta las|Until
timeout|Tiempo máximo|Timeout
timesyncd_active|Servicio de hora activo|Time service active
timesyncd_installed|Servicio de hora instalado|Time service installed
timezone|Zona horaria|Time zone
tile_attribution|Créditos del mapa|Map credits
tile_url|Fuente del mapa|Map source
tipo|Tipo|Type
tipos|Tipos|Types
title|Título|Title
to|Hasta|To
to_channel|Hacia la cámara|To camera
to_format|Formato de destino|Target format
to_ts|Hasta|To
to_utc|Hasta|To
token|Acceso|Access
tools|Herramientas|Tools
tope_por_minuto|Tope por minuto|Limit per minute
total|Total|Total
total_bytes|Capacidad total|Total capacity
trabajo|Trabajo|Job
trace_id|Seguimiento|Tracking
trial|Prueba gratis|Free trial
ts|Fecha y hora|Date and time
ttl_s|Duración|Duration
tunel_activo|Conexión remota activa|Remote connection active
tunel_se_puede_apagar|La conexión remota se puede apagar|Remote connection can be turned off
type|Tipo|Type
types|Tipos|Types
ultima|Última vez|Last time
ultimo_error|Último problema|Last problem
ultimo_error_en|Último problema el|Last problem on
ultimo_ok|Último éxito|Last success
ultimo_uso|Último uso|Last use
umbral|Sensibilidad|Sensitivity
umbral_s|Umbral|Threshold
umbrales_sugeridos_s|Umbrales sugeridos|Suggested thresholds
uncovered_seconds|Tiempo sin cubrir|Uncovered time
update_available|Actualización disponible|Update available
updated_at|Actualizado el|Updated on
uptime|Tiempo encendido|Uptime
url|Dirección web|Web address
url_base|Dirección de descargas|Downloads address
usable_for_video_bytes|Espacio útil para video|Space usable for video
used_bytes|Espacio usado|Space used
user|Usuario|User
user_id|Usuario|User
utc|Hora universal|Universal time
utc_now|Hora universal ahora|Universal time now
uuid|Identificador|Identifier
valid|Válido|Valid
verificado|Verificado|Verified
verificar|Verificar|Verify
verified|Verificado|Verified
version|Versión|Version
videos_abiertos|Videos abiertos|Videos opened
vigentes|Vigentes|Current
volume|Disco|Disk
wait|Esperar|Wait
warning|Aviso|Warning
warning_codes|Avisos|Warnings
warnings|Avisos|Warnings
watchdog|Vigilancia|Watchdog
width|Ancho|Width
with_channels|Con cámaras|With cameras
with_code|Con código|With code
words_shown|Palabras mostradas|Words shown
zona|Zona|Zone
zona_horaria|Zona horaria|Time zone
zona_karenvision|Zona de KarenVision|KarenVision zone
zona_sistema|Zona del sistema|System zone
zone_id|Zona|Zone
zonas|Zonas|Zones
zones|Zonas|Zones
desfase|Diferencia con la hora universal|Offset from universal time
instalada_en|Instalado el|Installed on
correo|Correo|Email
correos_pendientes|Correos pendientes|Pending emails
intentos|Intentos|Attempts
last_used|Último uso|Last used
found|Encontrados|Found
level|Nivel|Level
next|Siguiente|Next
items|Elementos|Items
result|Resultado|Result
results|Resultados|Results
summary|Resumen|Summary
metric|Medida|Measurement
value|Valor|Value
unit|Unidad|Unit
rtsp_url|Dirección de video|Video address
codec|Códec|Codec
resolution|Resolución|Resolution
bitrate|Calidad de video|Video bitrate
manufacturer|Fabricante|Manufacturer
firmware|Programa interno|Firmware
online|En línea|Online
offline|Sin conexión|Offline
recording|Grabando|Recording
last_seen|Visto por última vez|Last seen
uptime_s|Tiempo encendido|Uptime
load|Carga|Load
temp|Temperatura|Temperature
temperature|Temperatura|Temperature
used|Usado|Used
free|Libre|Free
percent|Porcentaje|Percentage
percentage|Porcentaje|Percentage
usage|Uso|Usage
pid_file|Archivo de proceso|Process file
enable|Activar|Enable
disable|Desactivar|Disable
users|Usuarios|Users
roles|Roles|Roles
role|Rol|Role
request_kind|Tipo de solicitud|Request type
status_code|Código de respuesta|Response code
duration_ms|Duración|Duration
client_ip|Dirección de origen|Source address
user_agent|Programa usado|Program used
sender_type|Quién lo pidió|Requested by
agent_engine|Asistente|Assistant
query|Consulta|Query
method|Método|Method
requested|Pedido|Requested
clase|Clase|Class
desde|Desde|From
details|Detalles|Details
dias|Días|Days
fin|Fin|End
inicio|Inicio|Start
more|Hay más|There is more
offset|Posición|Position
sort|Orden|Order
full|Completo|Full
image|Imagen|Image
inline|En línea|Inline
confirmar_n|Confirmación|Confirmation
confirmar_m|Confirmación|Confirmation
layout|Distribución|Layout
msg|Mensaje|Message
open_now|Abiertas ahora|Open now
phone|Teléfono|Phone
country|País|Country
pais|País|Country
city|Ciudad|City
address_line|Dirección|Address
`;

export const LABELS = {};
for (const line of LABELS_TXT.split("\n")) {
  const p = line.trim().split("|");
  if (p.length === 3) LABELS[p[0]] = [p[1], p[2]];
}

// Valores frecuentes (estados, orígenes, motivos…) en palabras de persona.
const VALUES_TXT = `
trial|Prueba gratis|Free trial
grace|Período de gracia|Grace period
gracia|Período de gracia|Grace period
production|Producción|Production
lab|Laboratorio|Lab
laboratorio|Laboratorio|Lab
demo|Demostración|Demo
active|Activo|Active
activa|Activa|Active
activas|Activas|Active
activo|Activo|Active
inactive|Inactivo|Inactive
inactiva|Inactiva|Inactive
enabled|Activado|Enabled
disabled|Desactivado|Disabled
disabled_by_user|Desactivado por el usuario|Turned off by the user
apagado|Apagado|Off
apagado_prueba|Apagado durante la prueba|Off during the test
encendido|Encendido|On
running|En marcha|Running
stopped|Detenido|Stopped
idle|En reposo|Idle
paused|En pausa|Paused
ok|Correcto|OK
error|Con problema|Problem
warning|Aviso|Warning
critical|Crítico|Critical
info|Informativo|Information
success|Correcto|Successful
failed|Falló|Failed
failure|Falló|Failed
pending|Pendiente|Pending
pendiente|Pendiente|Pending
done|Terminado|Done
completed|Completado|Completed
expired|Vencido|Expired
vencido|Vencido|Expired
valid|Válido|Valid
invalid|No válido|Invalid
unknown|Desconocido|Unknown
none|Ninguno|None
ninguno|Ninguno|None
all|Todos|All
todos|Todos|All
auto|Automático|Automatic
manual|Manual|Manual
normal|Normal|Normal
completo|Completo|Full
administracion|Administración|Administration
lectura|Solo lectura|Read only
not_configured|Sin configurar|Not configured
not_installed|No instalado|Not installed
not_enabled|No activado|Not enabled
configured|Configurado|Configured
shared_pool|Espacio compartido|Shared space
per_channel|Un espacio por cámara|One space per camera
none_redundancy|Sin copia|No copy
history|Historial|History
events|Eventos|Events
console|Consola|Console
cli|Línea de comandos|Command line
system_timezone.kv|Zona horaria del equipo|Device time zone
aes256gcm|Protección estándar|Standard protection
camera_unreachable|La cámara no responde|Camera not responding
crash|Cierre inesperado|Unexpected stop
model_error|Error del modelo de detección|Detection model error
model_missing|Falta el modelo de detección|Detection model missing
restart|Reinicio|Restart
service_stopped|Servicio detenido|Service stopped
unclean_shutdown|Apagado inesperado|Unexpected shutdown
correo_no_configurado|El correo no está configurado|Email is not configured
alarma_camara|Alarma de cámara|Camera alarm
core|Principal|Core
flexible|Flexible|Flexible
validando|Validando los datos|Validating data
cpu|Procesador|Processor
ram|Memoria|Memory
disk|Disco|Disk
net|Red|Network
person|Persona|Person
people|Personas|People
car|Auto|Car
cars|Autos|Cars
truck|Camión|Truck
bus|Autobús|Bus
motorcycle|Motocicleta|Motorcycle
motorcycles|Motocicletas|Motorcycles
bicycle|Bicicleta|Bicycle
bicycles|Bicicletas|Bicycles
cat|Gato|Cat
cats|Gatos|Cats
dog|Perro|Dog
dogs|Perros|Dogs
other_animals|Otros animales|Other animals
backpack|Mochila|Backpack
handbag|Bolso|Handbag
suitcase|Maleta|Suitcase
animal|Animal|Animal
paquete|Paquete|Package
persona|Persona|Person
vehiculo|Vehículo|Vehicle
alarma|Alarma|Alarm
es|Español|Spanish
en|Inglés|English
GET|Consulta|Query
POST|Acción|Action
PUT|Cambio|Change
DELETE|Eliminación|Removal
`;
export const VALUES = {};
for (const line of VALUES_TXT.split("\n")) {
  const p = line.trim().split("|");
  if (p.length === 3) VALUES[p[0]] = [p[1], p[2]];
}

// Textos de la interfaz del visor (es | en).
export const UI = {
  done: ["Hecho", "Done"],
  ready: ["Listo", "Ready"],
  ready_write: ["Hecho", "Done"],
  warn: ["Hecho, con avisos", "Done, with notices"],
  failed: ["No se pudo completar", "Could not be completed"],
  what_to_do: ["Qué hacer", "What to do"],
  details: ["Ver detalles técnicos", "Show technical details"],
  http_code: ["Código de respuesta", "Response code"],
  raw_json: ["Respuesta completa", "Full response"],
  none: ["No hay información para mostrar.", "There is nothing to show."],
  none_list: ["Todavía no hay elementos.", "There are no items yet."],
  not_available: ["No disponible", "Not available"],
  yes: ["Sí", "Yes"],
  no: ["No", "No"],
  show_more: ["Mostrar más", "Show more"],
  of: ["de", "of"],
  items_one: ["{n} elemento", "{n} item"],
  items_many: ["{n} elementos", "{n} items"],
  more_data: ["Ver más datos", "More details"],
  day_one: ["día", "day"],
  day_many: ["días", "days"],
  left: ["restantes", "left"],
  used_of: ["{a} de {b} usados", "{a} of {b} used"],
  disk_use: ["Uso del espacio", "Space used"],
  days_left: ["Días restantes", "Days left"],
  free: ["libres", "free"],
  back: ["Volver", "Back"],
  check_form: ["Revise los datos", "Please check the data"],
  ok_generic: ["La acción se completó correctamente.", "The action was completed successfully."],
  read_generic: ["Esta es la información solicitada.", "Here is the information you asked for."],
  server_detail: ["Detalle", "Detail"],
  hidden_n: ["Datos adicionales", "Additional data"],
  sort_by: ["Ordenar por esta columna", "Sort by this column"],
  item: ["Elemento", "Item"],
  chars_cut: ["… (recortado)", "… (shortened)"],
};

// Frases para los errores comunes: [qué pasó, qué hacer] en es | en.
export const HTTP_ERRORS = {
  0: [["No se pudo conectar con el equipo.", "Could not connect to the device."], ["Revise que el equipo esté encendido y en la misma red, y vuelva a intentarlo.", "Check that the device is on and on the same network, then try again."]],
  400: [["Faltan datos o alguno no es válido.", "Some data is missing or not valid."], ["Revise el formulario y complete los campos marcados.", "Review the form and fill in the marked fields."]],
  401: [["Su sesión ya no es válida.", "Your session is no longer valid."], ["Vuelva a ingresar con su clave de acceso.", "Sign in again with your access code."]],
  403: [["No tiene permiso para hacer esto en este equipo.", "You do not have permission to do this on this device."], ["Pida al dueño del equipo que le dé acceso, o use la clave maestra si se la solicita.", "Ask the device owner for access, or use the master key if it is requested."]],
  404: [["No se encontró lo que busca.", "What you are looking for was not found."], ["Revise que la cámara o el elemento elegido todavía exista.", "Check that the chosen camera or item still exists."]],
  405: [["Esta acción no está disponible.", "This action is not available."], ["Pruebe con otra acción del mismo módulo.", "Try another action in the same module."]],
  409: [["No se pudo porque el equipo no está listo para esto.", "This could not be done because the device is not ready for it."], ["Puede que ya esté hecho o que falte un paso previo. Revise el estado y vuelva a intentarlo.", "It may already be done, or a previous step may be missing. Check the status and try again."]],
  422: [["Alguno de los datos no es válido.", "Some of the data is not valid."], ["Corrija los campos del formulario y vuelva a intentarlo.", "Fix the form fields and try again."]],
  423: [["El elemento está bloqueado en este momento.", "The item is locked right now."], ["Espere un momento y vuelva a intentarlo.", "Wait a moment and try again."]],
  429: [["Hay demasiadas solicitudes seguidas.", "There are too many requests in a row."], ["Espere un minuto y vuelva a intentarlo.", "Wait a minute and try again."]],
  500: [["El equipo tuvo un problema al hacerlo.", "The device had a problem doing this."], ["Vuelva a intentarlo; si sigue igual, comuníquese con soporte.", "Try again; if it keeps happening, contact support."]],
  503: [["El servicio no está disponible por ahora.", "The service is not available right now."], ["Espere un momento y vuelva a intentarlo.", "Wait a moment and try again."]],
};

// Códigos de error del servidor → [qué pasó, qué hacer].
export const CODE_ERRORS = {
  module_not_enabled: [["Este módulo está apagado en el equipo.", "This module is turned off on the device."], ["Pida al dueño del equipo que lo active.", "Ask the device owner to turn it on."]],
  module_off: [["Este módulo está apagado en el equipo.", "This module is turned off on the device."], ["Pida al dueño del equipo que lo active.", "Ask the device owner to turn it on."]],
  modulo_apagado: [["Este módulo está apagado en el equipo.", "This module is turned off on the device."], ["Pida al dueño del equipo que lo active.", "Ask the device owner to turn it on."]],
  lab_disabled: [["Esta función de laboratorio está apagada.", "This lab feature is turned off."], ["La activa el dueño del equipo con su clave maestra.", "The device owner turns it on with the master key."]],
  indice_apagado: [["El índice de personas está apagado.", "The people index is turned off."], ["Lo activa el dueño del equipo desde el módulo de detección.", "The device owner turns it on from the detection module."]],
  policy_denied: [["Esta acción está bloqueada por la política del equipo.", "This action is blocked by the device policy."], ["Pida al dueño del equipo que la permita.", "Ask the device owner to allow it."]],
  forbidden: [["Esta acción no está disponible en este equipo.", "This action is not available on this device."], ["Es solo para equipos de laboratorio.", "It is only for lab devices."]],
  validation_error: [["Faltan datos o alguno no es válido.", "Some data is missing or not valid."], ["Complete el formulario con los datos que se piden.", "Fill in the form with the requested data."]],
  master_key_required: [["Esta acción necesita la clave maestra.", "This action needs the master key."], ["Escríbala cuando se la pidan.", "Enter it when asked."]],
  master_key_wrong: [["La clave maestra no es correcta.", "The master key is not correct."], ["Inténtelo de nuevo.", "Try again."]],
  not_found: [["No se encontró lo que busca.", "What you are looking for was not found."], ["Revise que todavía exista.", "Check that it still exists."]],
  already_exists: [["Eso ya existe.", "That already exists."], ["No hace falta repetirlo.", "There is no need to repeat it."]],
  no_api: [["No hay conexión con el equipo.", "There is no connection to the device."], ["Vuelva a ingresar con su clave de acceso.", "Sign in again with your access code."]],
  not_configured: [["Esta función todavía no está configurada.", "This feature is not set up yet."], ["Configúrela primero desde su módulo.", "Set it up first from its module."]],
  timeout: [["El equipo tardó demasiado en responder.", "The device took too long to respond."], ["Vuelva a intentarlo en unos segundos.", "Try again in a few seconds."]],
};
