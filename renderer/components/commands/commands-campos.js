// Formularios claros: para cada acción dice qué se pide, con qué palabras y con qué control (lista, calendario, interruptor…).
// Lo que sigue siendo técnico va a «Avanzado» (adv) o se oculta (hide) sin borrar la función. Textos de interfaz con trato de «usted».
// Formato de texto: [español, inglés]. Un campo sin entrada aquí conserva lo que ya traía.

const o = (value, es, en) => ({ value, label: es, label_en: en });
const DUR = (...vals) => vals.map(([v, es, en]) => o(v, es, en));
const CLAVE = { type: "password", l: ["Clave maestra", "Master key"], h: ["La clave del dueño del equipo. No se guarda.", "The system owner's key. It is not saved."] };
const CAM = { l: ["Cámara", "Camera"], h: ["Elija la cámara de la lista.", "Choose the camera from the list."] };
const CAM_OPT = { l: ["Cámara", "Camera"], h: ["Si no elige ninguna, se usan todas.", "If you pick none, all cameras are used."], all: ["Todas las cámaras", "All cameras"] };
const DESDE = { l: ["Desde", "From"], h: ["Día y hora de inicio.", "Start date and time."] };
const HASTA = { l: ["Hasta", "To"], h: ["Día y hora de fin.", "End date and time."] };
const LIMITE = (def = 50, max = 200) => ({ type: "stepper", min: 1, max, step: def >= 50 ? 10 : 5, default: def, l: ["Cuántos resultados mostrar", "How many results to show"], h: ["Número máximo de filas en el resultado.", "Maximum number of rows in the result."] });
const MARCA = { type: "select", options: [o("dahua", "Dahua", "Dahua"), o("hikvision", "Hikvision", "Hikvision")], l: ["Marca de la cámara", "Camera brand"], h: ["Fabricante que aparece en la etiqueta de la cámara.", "Manufacturer shown on the camera label."] };
const HORA_BASE = { type: "select", adv: true, options: [o("equipment", "Reloj del equipo (recomendado)", "System clock (recommended)"), o("camera", "Reloj de la cámara", "Camera clock")], default: "equipment", l: ["Reloj que se usa para la hora", "Clock used for the time"], h: ["Use el de la cámara solo si su hora está desfasada y usted conoce la hora que marca.", "Use the camera's only if its clock is off and you know the time it shows."] };
const PCT = (l, h) => ({ type: "percent", l, h });
const FRANJA_INTERVALO = DUR(["1s", "Cada 1 segundo", "Every 1 second"], ["2s", "Cada 2 segundos", "Every 2 seconds"], ["5s", "Cada 5 segundos", "Every 5 seconds"], ["10s", "Cada 10 segundos", "Every 10 seconds"], ["30s", "Cada 30 segundos", "Every 30 seconds"], ["1m", "Cada minuto", "Every minute"], ["5m", "Cada 5 minutos", "Every 5 minutes"]);
const CLASES = [o("person", "Personas", "People"), o("car", "Autos", "Cars"), o("truck", "Camiones", "Trucks"), o("bus", "Autobuses", "Buses"), o("motorcycle", "Motocicletas", "Motorcycles"), o("bicycle", "Bicicletas", "Bicycles"), o("dog", "Perros", "Dogs"), o("cat", "Gatos", "Cats")];
const CANALES_VARIOS = { type: "cams-multi", l: ["Cámaras", "Cameras"], h: ["Marque las cámaras. Si no marca ninguna, se usan todas.", "Tick the cameras. If you tick none, all are used."] };
const DIAS_SEMANA = [o("mon", "Lunes", "Monday"), o("tue", "Martes", "Tuesday"), o("wed", "Miércoles", "Wednesday"), o("thu", "Jueves", "Thursday"), o("fri", "Viernes", "Friday"), o("sat", "Sábado", "Saturday"), o("sun", "Domingo", "Sunday")];
const FUENTE = (source, l, h, extra = {}) => ({ type: "source", source, l, h, ...extra });
const CASO = FUENTE("caso", ["Seguimiento", "Tracking case"], ["Elija el seguimiento (la persona o el caso que se está siguiendo).", "Choose the tracking case (the person being followed)."], { req: true, numeric: true });
const TEXTO_NOMBRE = (es, en, ph, h) => ({ l: [es, en], ph, h });
const ETIQ = (src) => ({ type: "source", source: src });

// ── Acciones: descripción (d) y campos (f). adv = va plegado en «Avanzado»; hide = no se muestra.
export const CAMPOS = {
  // Cámaras
  "camera.add": { d: ["Registra una cámara nueva y comprueba que la conexión funcione.", "Adds a new camera and checks that the connection works."], f: {
    channel: { type: "stepper", min: 1, max: 999, adv: true, l: ["Número de canal", "Channel number"], h: ["Déjelo vacío y el equipo usa el siguiente número libre.", "Leave empty and the system uses the next free number."] },
    brand: MARCA,
    ip: { l: ["Dirección de la cámara", "Camera address"], ph: ["Ej.: 192.168.1.100", "E.g.: 192.168.1.100"], h: ["La dirección de red de la cámara. Si no la conoce, use «Buscar cámaras en la red».", "The camera's network address. If you don't know it, use “Find cameras on the network”."] },
    user: { l: ["Usuario de la cámara", "Camera user"], h: ["El usuario de la propia cámara (suele ser «admin»).", "The camera's own user (usually “admin”)."] },
    password: { l: ["Contraseña de la cámara", "Camera password"], h: ["La contraseña de la propia cámara, no la del equipo.", "The camera's own password, not the system's."] },
    rtsp_port: { type: "stepper", min: 1, max: 65535, adv: true, l: ["Puerto de video", "Video port"], h: ["Normalmente no hace falta cambiarlo.", "Normally no need to change it."] },
    probe_seconds: { type: "stepper", min: 1, max: 60, adv: true, unit: ["segundos", "seconds"], l: ["Duración de la prueba", "Test length"], h: ["Cuánto tiempo se prueba la conexión antes de agregarla.", "How long the connection is tested before adding."] } } },
  "camera.list": { d: ["Muestra todas las cámaras registradas.", "Shows all registered cameras."] },
  "camera.update": { d: ["Cambia los datos de una cámara que ya está registrada. Solo llene lo que quiera cambiar.", "Changes the details of a registered camera. Only fill in what you want to change."], f: {
    channel: { l: ["Cámara a modificar", "Camera to edit"] },
    brand: { type: "select", options: [o("", "Sin cambios", "No change"), o("dahua", "Dahua", "Dahua"), o("hikvision", "Hikvision", "Hikvision")], l: ["Marca", "Brand"], h: ["Déjelo en «Sin cambios» si no cambia.", "Leave “No change” if it stays the same."] },
    ip: { l: ["Nueva dirección", "New address"], ph: ["Ej.: 192.168.1.100", "E.g.: 192.168.1.100"], h: ["Solo si la cámara cambió de dirección.", "Only if the camera changed address."] },
    user: { l: ["Nuevo usuario", "New user"], h: ["Solo si cambió el usuario de la cámara.", "Only if the camera's user changed."] },
    password: { l: ["Nueva contraseña", "New password"], h: ["Solo si cambió la contraseña de la cámara.", "Only if the camera's password changed."] },
    rtsp_port: { type: "stepper", min: 1, max: 65535, adv: true, l: ["Puerto de video", "Video port"], h: ["Normalmente no hace falta cambiarlo.", "Normally no need to change it."] } } },
  "camera.remove": { d: ["Quita una cámara del sistema. Sus grabaciones no se borran.", "Removes a camera from the system. Its recordings are not deleted."], f: { channel: { l: ["Cámara a eliminar", "Camera to remove"] } } },
  "camera.add.async.post": { d: ["Agrega una cámara sin esperar: el equipo la prepara en segundo plano.", "Adds a camera without waiting: the system prepares it in the background."], f: {
    channel: { type: "stepper", min: 1, max: 999, adv: true, l: ["Número de canal", "Channel number"], h: ["Déjelo vacío y el equipo usa el siguiente número libre.", "Leave empty and the system uses the next free number."] },
    brand: MARCA, ip: { l: ["Dirección de la cámara", "Camera address"], ph: ["Ej.: 192.168.1.100", "E.g.: 192.168.1.100"], h: ["La dirección de red de la cámara.", "The camera's network address."] },
    user: { l: ["Usuario de la cámara", "Camera user"], h: ["El usuario de la propia cámara (suele ser «admin»).", "The camera's own user (usually “admin”)."] },
    password: { l: ["Contraseña de la cámara", "Camera password"], h: ["La contraseña de la propia cámara, no la del equipo.", "The camera's own password, not the system's."] },
    name: { l: ["Nombre de la cámara", "Camera name"], ph: ["Ej.: Entrada principal", "E.g.: Main entrance"], h: ["Como quiere verla en la lista.", "How you want it to appear in the list."] },
    rtsp_port: { type: "stepper", min: 1, max: 65535, adv: true, l: ["Puerto de video", "Video port"] },
    segment_seconds: { type: "stepper", min: 10, max: 3600, step: 10, adv: true, unit: ["segundos", "seconds"], l: ["Duración de cada archivo de video", "Length of each video file"] },
    probe_seconds: { type: "stepper", min: 1, max: 60, adv: true, unit: ["segundos", "seconds"], l: ["Duración de la prueba", "Test length"] },
    probe_timeout: { type: "stepper", min: 1, max: 120, adv: true, unit: ["segundos", "seconds"], l: ["Espera máxima de la prueba", "Maximum test wait"] },
    keep_probe: { l: ["Conservar la grabación de prueba", "Keep the test recording"] } } },
  "camera.add.jobs.job_id": { d: ["Muestra cómo va una cámara que se está agregando en segundo plano.", "Shows the progress of a camera being added in the background."], f: {
    job_id: FUENTE("trabajo_camara", ["Cámara que se está agregando", "Camera being added"], ["Aparecen las que usted agregó en esta sesión.", "Shows the ones you added in this session."], { req: true }) } },
  "camera.bulk_add.post": { d: ["Agrega varias cámaras de la misma marca de una sola vez.", "Adds several cameras of the same brand at once."], f: {
    brand: MARCA, user: { l: ["Usuario de las cámaras", "Cameras' user"], h: ["Debe ser el mismo en todas.", "It must be the same on all of them."] },
    password: { l: ["Contraseña de las cámaras", "Cameras' password"], h: ["Debe ser la misma en todas.", "It must be the same on all of them."] },
    rtsp_port: { type: "stepper", min: 1, max: 65535, adv: true, l: ["Puerto de video", "Video port"] },
    ips: { type: "textarea", rows: 4, l: ["Direcciones de las cámaras", "Camera addresses"], ph: ["192.168.1.101\n192.168.1.102", "192.168.1.101\n192.168.1.102"], h: ["Una por línea (o separadas por comas).", "One per line (or separated by commas)."] },
    start_channel: { type: "stepper", min: 1, max: 999, l: ["Primer número de canal", "First channel number"], h: ["Las cámaras se numeran desde aquí. Vacío = automático.", "Cameras are numbered from here. Empty = automatic."] },
    segment_seconds: { type: "stepper", min: 10, max: 3600, step: 10, adv: true, unit: ["segundos", "seconds"], l: ["Duración de cada archivo de video", "Length of each video file"] },
    storage_path: { type: "folder", l: ["Carpeta donde guardar las grabaciones", "Folder for the recordings"], h: ["Pulse «Elegir carpeta». Vacío = la carpeta habitual.", "Press “Choose folder”. Empty = the usual folder."] },
    quota: { type: "size", defaultUnit: "GB", l: ["Espacio máximo por cámara", "Maximum space per camera"], h: ["Cuánto disco puede ocupar cada cámara. Vacío = sin límite.", "How much disk each camera may use. Empty = no limit."] },
    segment: { adv: true, l: ["Segmentación", "Segmentation"], h: ["Solo si el soporte técnico se lo indica.", "Only if technical support tells you to."] },
    start_record: { l: ["Empezar a grabar al agregar", "Start recording when added"] } } },
  "camera.nvr.add.post": { d: ["Agrega al sistema una cámara que está conectada a un grabador (NVR) de otra marca.", "Adds a camera connected to a third-party recorder (NVR)."], f: {
    channel: { type: "stepper", min: 1, max: 999, adv: true, l: ["Número de canal en este equipo", "Channel number in this system"], h: ["Vacío = el siguiente libre.", "Empty = the next free one."] },
    brand: { ...MARCA, l: ["Marca del grabador (NVR)", "Recorder (NVR) brand"] },
    nvr_ip: { l: ["Dirección del grabador (NVR)", "Recorder (NVR) address"], ph: ["Ej.: 192.168.1.50", "E.g.: 192.168.1.50"], h: ["La dirección de red del grabador.", "The recorder's network address."] },
    nvr_channel: { type: "stepper", min: 1, max: 128, l: ["Cámara dentro del grabador", "Camera inside the recorder"], h: ["Número de la cámara en el grabador (1 es la primera).", "Camera number in the recorder (1 is the first)."] },
    user: { l: ["Usuario del grabador", "Recorder user"], h: ["Suele ser «admin».", "Usually “admin”."] },
    password: { l: ["Contraseña del grabador", "Recorder password"], h: ["La del propio grabador, no la de este equipo.", "The recorder's own, not this system's."] },
    rtsp_port: { type: "stepper", min: 1, max: 65535, adv: true, l: ["Puerto de video", "Video port"] },
    name: { l: ["Nombre de la cámara", "Camera name"], ph: ["Ej.: Pasillo", "E.g.: Hallway"], h: ["Como quiere verla en la lista.", "How you want it to appear in the list."] },
    probe_seconds: { type: "stepper", min: 1, max: 60, adv: true, unit: ["segundos", "seconds"], l: ["Duración de la prueba", "Test length"] },
    probe_timeout: { type: "stepper", min: 1, max: 120, adv: true, unit: ["segundos", "seconds"], l: ["Espera máxima de la prueba", "Maximum test wait"] },
    keep_probe: { l: ["Conservar la grabación de prueba", "Keep the test recording"] } } },
  "camera.nvr.list.post": { d: ["Consulta qué cámaras tiene un grabador (NVR) para elegir cuáles agregar.", "Asks a recorder (NVR) which cameras it has so you can pick which to add."], f: {
    brand: { ...MARCA, l: ["Marca del grabador (NVR)", "Recorder (NVR) brand"] },
    nvr_ip: { l: ["Dirección del grabador (NVR)", "Recorder (NVR) address"], ph: ["Ej.: 192.168.1.50", "E.g.: 192.168.1.50"] },
    user: { l: ["Usuario del grabador", "Recorder user"] }, password: { l: ["Contraseña del grabador", "Recorder password"], h: ["La del propio grabador.", "The recorder's own."] },
    rtsp_port: { type: "stepper", min: 1, max: 65535, adv: true, l: ["Puerto de video", "Video port"] },
    max_channels: { type: "stepper", min: 1, max: 128, unit: ["cámaras", "cameras"], l: ["Cuántas cámaras revisar", "How many cameras to check"], h: ["Se revisan desde la primera hasta este número.", "Checks from the first up to this number."] } } },
  "camera.nvr.verify.post": { d: ["Comprueba que se pueda ver una cámara del grabador antes de agregarla.", "Checks that a recorder camera can be viewed before adding it."], f: {
    brand: { ...MARCA, l: ["Marca del grabador (NVR)", "Recorder (NVR) brand"] },
    nvr_ip: { l: ["Dirección del grabador (NVR)", "Recorder (NVR) address"], ph: ["Ej.: 192.168.1.50", "E.g.: 192.168.1.50"] },
    nvr_channel: { type: "stepper", min: 1, max: 128, l: ["Cámara dentro del grabador", "Camera inside the recorder"], h: ["Número de la cámara en el grabador.", "Camera number in the recorder."] },
    user: { l: ["Usuario del grabador", "Recorder user"] }, password: { l: ["Contraseña del grabador", "Recorder password"], h: ["La del propio grabador.", "The recorder's own."] },
    rtsp_port: { type: "stepper", min: 1, max: 65535, adv: true, l: ["Puerto de video", "Video port"] } } },
  "camera.recording_status": { d: ["Dice si cada cámara está grabando ahora.", "Tells whether each camera is recording now."], f: { channel: CAM_OPT } },
  "camera.scan.post": { d: ["Busca cámaras conectadas a su red.", "Looks for cameras on your network."], f: {
    user: { l: ["Usuario de las cámaras", "Cameras' user"], h: ["Opcional: sirve para reconocer el modelo.", "Optional: helps identify the model."] },
    password: { l: ["Contraseña de las cámaras", "Cameras' password"], h: ["Opcional: sirve para reconocer el modelo.", "Optional: helps identify the model."] },
    subnet: { l: ["Red a explorar", "Network to scan"], ph: ["Ej.: 192.168.1.0/24", "E.g.: 192.168.1.0/24"], h: ["Vacío = la red de este equipo.", "Empty = this system's network."] },
    manufacturer: { type: "select", options: [o("", "Todas las marcas", "All brands"), o("dahua", "Dahua", "Dahua"), o("hikvision", "Hikvision", "Hikvision")], l: ["Marca a buscar", "Brand to look for"] },
    timeout: { type: "stepper", min: 1, max: 60, adv: true, unit: ["segundos", "seconds"], l: ["Espera máxima", "Maximum wait"] } } },
  "camera.time": { d: ["Muestra la hora que marca cada cámara.", "Shows the time each camera displays."], f: { channel: CAM_OPT } },
  "camera.time.sync.post": { d: ["Pone la hora de la cámara igual a la del equipo.", "Sets the camera's clock to the system's."], f: { channel: CAM, confirm: { l: ["Sí, quiero cambiar la hora de esta cámara", "Yes, change this camera's time"] } } },

  // Almacenamiento
  "storage.path.get": { d: ["Dice en qué carpeta se guardan las grabaciones de una cámara.", "Tells which folder a camera's recordings are saved in."], f: { channel: CAM } },
  "storage.path.set": { d: ["Elige la carpeta donde se guardarán las grabaciones de una cámara.", "Chooses the folder where a camera's recordings will be saved."], f: { channel: CAM, path: { l: ["Carpeta de grabación", "Recording folder"], h: ["Pulse «Elegir carpeta» y seleccione un disco o carpeta con espacio.", "Press “Choose folder” and select a disk or folder with space."] } } },
  "storage.path.change": { d: ["Cambia la carpeta donde se guardan las grabaciones de una cámara.", "Changes the folder where a camera's recordings are saved."], f: { channel: CAM, path: { l: ["Nueva carpeta de grabación", "New recording folder"], h: ["Pulse «Elegir carpeta» y seleccione la nueva ubicación.", "Press “Choose folder” and select the new location."] } } },
  "storage.usage": { d: ["Muestra cuánto espacio ocupa cada cámara.", "Shows how much space each camera uses."], f: { channel: CAM_OPT } },
  "cmd.storage.days_kept": { d: ["Muestra cuántos días de grabación hay guardados.", "Shows how many days of recording are kept."], f: { channel: CAM_OPT } },
  "storage.realtime.active": { f: { channel: CAM_OPT } },
  "storage.realtime.history": { f: { channel: CAM_OPT } },
  "service.status": { d: ["Muestra si el servicio de grabación está funcionando.", "Shows whether the recording service is running."], f: {
    all: { l: ["Ver todas las cámaras", "See all cameras"] }, channel: { ...CAM_OPT, l: ["Solo esta cámara", "Only this camera"], showIf: { key: "all", value: "false" } } } },
  "service.control": { d: ["Inicia, detiene o reinicia la grabación.", "Starts, stops or restarts recording."], f: {
    action: { type: "select", options: [o("start", "Iniciar la grabación", "Start recording"), o("stop", "Detener la grabación", "Stop recording"), o("restart", "Reiniciar la grabación", "Restart recording")], l: ["¿Qué desea hacer?", "What do you want to do?"] },
    all: { l: ["Aplicar a todas las cámaras", "Apply to all cameras"] } } },
  "channel.status": { d: ["Muestra el estado completo de una cámara o de todas.", "Shows the full status of one camera or all."], f: { channel: CAM_OPT } },
  "channel.detach.post": { d: ["Quita una cámara del equipo. Las grabaciones ya guardadas se conservan.", "Detaches a camera from the system. Saved recordings are kept."], f: { channel: { ...CAM, l: ["Cámara a quitar", "Camera to detach"] } } },
  "timeline.show": { d: ["Muestra qué grabaciones hay disponibles.", "Shows which recordings are available."], f: { channel: CAM_OPT } },
  "timeline.build": { d: ["Vuelve a armar el historial de una cámara a partir de sus archivos.", "Rebuilds a camera's history from its files."], f: { channel: CAM } },
  "timeline.clear": { d: ["Borra el historial de una cámara (no borra los videos).", "Clears a camera's history (videos are not deleted)."], f: { channel: CAM } },
  "cmd.timeline.summary": { d: ["Resume qué se grabó en un día.", "Summarizes what was recorded on a day."], f: { channel: CAM, day: { type: "date", l: ["Día", "Day"], h: ["Si no elige un día, se usa hoy.", "If you don't pick a day, today is used."] } } },
  "timeline.assign.post": { d: ["Pasa el historial de un canal a otro.", "Moves one channel's history to another."], f: {
    from_channel: { type: "stepper", min: 1, max: 999, l: ["Número de canal de origen", "Source channel number"], h: ["El canal cuyo historial se traspasa.", "The channel whose history is moved."] },
    to_channel: { type: "stepper", min: 1, max: 999, l: ["Número de canal de destino", "Destination channel number"], h: ["El canal que recibirá el historial.", "The channel that will receive the history."] } } },
  "audit.event": { d: ["Busca lo que ha pasado en el sistema entre dos momentos.", "Searches what happened in the system between two moments."], f: {
    from: { type: "datetime", l: ["Desde", "From"], h: ["Día y hora de inicio.", "Start date and time."] }, to: { type: "datetime", l: ["Hasta", "To"], h: ["Día y hora de fin.", "End date and time."] },
    channel: CAM_OPT, name: { adv: true, l: ["Tipo de evento", "Event type"], ph: ["Ej.: CameraAdded", "E.g.: CameraAdded"], h: ["Solo si busca un tipo concreto de evento.", "Only if you look for one specific type."] },
    module: { adv: true, l: ["Parte del sistema", "Part of the system"], ph: ["Ej.: camera", "E.g.: camera"] }, limit: LIMITE(20, 200) } },
  "audit.clean.events.post": { d: ["Borra eventos viejos del historial de auditoría.", "Deletes old events from the audit history."], f: {
    all: { l: ["Limpiar todos los eventos", "Clear all events"] }, channel: { ...CAM_OPT, l: ["Solo de esta cámara", "Only for this camera"], showIf: { key: "all", value: "false" } } } },
  "audit.trace.id.post": { d: ["Muestra todo lo que ocurrió alrededor de un evento.", "Shows everything that happened around an event."], f: {
    trace_id: { adv: true, l: ["Código del evento", "Event code"], ph: ["Cópielo de «Buscar eventos del sistema»", "Copy it from “Search system events”"], h: ["Es un código largo que aparece en cada evento.", "A long code shown on every event."] }, limit: LIMITE(10, 100) } },
  "quota.overwrite.set": { d: ["Cuando el disco de una cámara se llena, el sistema borra lo más antiguo para seguir grabando.", "When a camera's disk fills up, the system deletes the oldest recordings to keep recording."], f: { channel: CAM,
    threshold: { type: "percent", l: ["Empezar a borrar cuando el disco llegue a", "Start deleting when the disk reaches"], h: ["Porcentaje de uso que activa el borrado automático.", "Usage percentage that starts automatic deletion."] },
    target: { type: "percent", l: ["Dejar de borrar al bajar a", "Stop deleting when it drops to"], h: ["Debe ser menor que el valor anterior.", "Must be lower than the previous value."] }, mode: { type: "select", options: [o("fifo", "Borrar primero lo más antiguo", "Delete the oldest first")], l: ["Qué borrar cuando se llene", "What to delete when full"] } } },
  "quota.overwrite.change": { d: ["Cambia cuándo el sistema empieza y deja de borrar lo más antiguo.", "Changes when the system starts and stops deleting the oldest recordings."], f: { channel: CAM,
    threshold: { type: "percent", l: ["Empezar a borrar cuando el disco llegue a", "Start deleting when the disk reaches"], h: ["Porcentaje de uso que activa el borrado automático.", "Usage percentage that starts automatic deletion."] },
    target: { type: "percent", l: ["Dejar de borrar al bajar a", "Stop deleting when it drops to"], h: ["Debe ser menor que el valor anterior.", "Must be lower than the previous value."] }, mode: { type: "select", options: [o("fifo", "Borrar primero lo más antiguo", "Delete the oldest first")], l: ["Qué borrar cuando se llene", "What to delete when full"] } } },
  "quota.set": { d: ["Define cuánto disco puede usar una cámara.", "Sets how much disk a camera may use."], f: { channel: CAM, size: { l: ["Espacio máximo", "Maximum space"], h: ["Escriba la cantidad y elija GB o TB.", "Enter the amount and choose GB or TB."] } } },
  "quota.change": { d: ["Cambia cuánto disco puede usar una cámara.", "Changes how much disk a camera may use."], f: { channel: CAM, size: { l: ["Nuevo espacio máximo", "New maximum space"], h: ["Escriba la cantidad y elija GB o TB.", "Enter the amount and choose GB or TB."] } } },
  "quota.overwrite.mabul.post": { adv: true, f: { channel: CAM, threshold: { type: "percent", l: ["Activar al llegar a", "Start at"], h: ["Porcentaje de uso del disco que activa el borrado automático.", "Disk-use percentage that starts automatic deletion."] }, mode: { type: "select", options: [o("fifo", "Borrar primero lo más antiguo", "Delete the oldest first")], adv: true, l: ["Qué borrar cuando se llene", "What to delete when full"] } } },
  "api.logs": { d: ["Muestra los últimos mensajes del servidor.", "Shows the latest server messages."], f: { lines: { type: "stepper", min: 10, max: 500, step: 10, l: ["Cuántas líneas mostrar", "How many lines to show"] } } },

  // Administración de asistentes (técnico: sin lista en el equipo)
  "admin.clients.create.post": { adv: true, d: ["Crea un acceso para un asistente de la interfaz.", "Creates an access for an interface assistant."], f: {
    label: { l: ["Nombre del asistente", "Assistant name"], ph: ["Ej.: Recepción", "E.g.: Front desk"], h: ["Cómo quiere reconocerlo en la lista.", "How you want to recognize it in the list."] },
    code: { l: ["Código de acceso", "Access code"], h: ["El código que usará esa persona para entrar.", "The code that person will use to sign in."] } } },
  "admin.clients.client_id.commands.assign.post": { adv: true, d: ["Da o quita una acción a un asistente.", "Gives or removes an action for an assistant."], f: {
    client_id: { adv: false, l: ["Identificador del asistente", "Assistant ID"], h: ["El que se mostró al crearlo.", "The one shown when it was created."] },
    command_id: FUENTE("comando_cliente", ["Acción", "Action"], ["Elija la acción de la lista.", "Pick the action from the list."], { req: true }),
    enabled: { l: ["Permitida", "Allowed"] } } },
  "admin.clients.client_id.commands.assign_all.post": { adv: true, d: ["Da a un asistente todas las acciones de un módulo.", "Gives an assistant every action of a module."], f: {
    client_id: { l: ["Identificador del asistente", "Assistant ID"], h: ["El que se mostró al crearlo.", "The one shown when it was created."] },
    module_id: FUENTE("modulo_cliente", ["Módulo", "Module"], ["Elija el módulo de la lista.", "Pick the module from the list."], { req: true }) } },
  "admin.clients.client_id.modules.assign.post": { adv: true, d: ["Da o quita un módulo a un asistente.", "Gives or removes a module for an assistant."], f: {
    client_id: { l: ["Identificador del asistente", "Assistant ID"], h: ["El que se mostró al crearlo.", "The one shown when it was created."] },
    module_id: FUENTE("modulo_cliente", ["Módulo", "Module"], ["Elija el módulo de la lista.", "Pick the module from the list."], { req: true }),
    enabled: { l: ["Permitido", "Allowed"] } } },

  // Agentes
  "agentes.autorizacion.aprobar.post": { d: ["Aprueba un permiso temporal con el código que llegó a su correo.", "Approves a temporary permission with the code sent to your email."], f: {
    code: { l: ["Código recibido por correo", "Code received by email"], ph: ["Ej.: 123456", "E.g.: 123456"], h: ["Lo recibe el dueño en su correo cuando un agente pide permiso.", "The owner receives it by email when an agent asks for permission."] } } },
  "agentes.autorizacion.confirmar.post": { d: ["Confirma un permiso que un agente pidió.", "Confirms a permission an agent requested."], f: {
    id: FUENTE("autorizacion", ["Solicitud", "Request"], ["Elija la solicitud de la lista.", "Pick the request from the list."], { req: true }),
    code: { l: ["Código recibido por correo", "Code received by email"], ph: ["Ej.: 123456", "E.g.: 123456"], h: ["Lo recibe el dueño en su correo.", "The owner receives it by email."] } } },
  "agentes.autorizacion.list": { d: ["Muestra los permisos que se han pedido o dado a agentes.", "Shows the permissions requested by or given to agents."] },
  "agentes.autorizacion.revoke.post": { d: ["Retira un permiso que se había dado a un agente.", "Withdraws a permission given to an agent."], f: {
    id: FUENTE("autorizacion", ["Permiso a retirar", "Permission to withdraw"], ["Elija el permiso de la lista.", "Pick the permission from the list."], { req: true }) } },
  "agentes.autorizacion.solicitar.post": { d: ["Pide un permiso temporal para que un agente haga ciertas acciones.", "Requests a temporary permission so an agent can perform some actions."], f: {
    actions: { type: "multi", csv: false, options: [o("schedules", "Cambiar horarios de grabación", "Change recording schedules"), o("pauses", "Pausar la grabación", "Pause recording"), o("stop", "Detener o quitar la grabación de una cámara", "Stop or remove a camera's recording"), o("quotas", "Cambiar el espacio de una cámara", "Change a camera's space"), o("cameras", "Cambiar o quitar cámaras, o su hora", "Change or remove cameras, or their time"), o("timezone", "Cambiar la zona horaria del equipo", "Change the system time zone"), o("alarms", "Cambiar la alarma «cámara sin grabar»", "Change the “camera not recording” alarm"), o("tracking", "Crear, exportar o borrar un seguimiento", "Create, export or delete a tracking case")], l: ["¿Qué podrá hacer el agente?", "What may the agent do?"], h: ["Marque lo que autoriza.", "Tick what you authorize."] },
    channels: CANALES_VARIOS,
    minutes: { type: "select", numeric: true, options: [o(10, "10 minutos", "10 minutes"), o(30, "30 minutos", "30 minutes"), o(60, "1 hora", "1 hour")], default: 30, l: ["Cuánto tiempo", "For how long"], h: ["El permiso se acaba solo pasado este tiempo.", "The permission ends by itself after this time."] },
    reason: { type: "textarea", l: ["Motivo", "Reason"], ph: ["Ej.: Mantenimiento de la cámara del almacén", "E.g.: Maintenance of the warehouse camera"], h: ["Para que quede registrado por qué se pidió.", "So it is recorded why it was requested."] },
    duration: { hide: true } } },
  "agentes.avanzado.confirmar.post": { d: ["Confirma el acceso avanzado de un agente.", "Confirms an agent's advanced access."], f: {
    id: FUENTE("autorizacion", ["Solicitud", "Request"], ["Elija la solicitud de la lista.", "Pick the request from the list."], { req: true }),
    code: { l: ["Código recibido por correo", "Code received by email"], ph: ["Ej.: 123456", "E.g.: 123456"] } } },
  "agentes.avanzado.solicitar.post": { d: ["Pide un acceso avanzado y permanente para un agente.", "Requests advanced, lasting access for an agent."], f: {
    name: { l: ["Nombre del agente", "Agent name"], ph: ["Ej.: Asistente de reportes", "E.g.: Reporting assistant"] },
    allow: { type: "textarea", rows: 3, csvList: true, l: ["Acciones permitidas", "Allowed actions"], ph: ["Una por línea", "One per line"], h: ["Una acción por línea, tal como aparecen en el catálogo de acceso avanzado.", "One action per line, as listed in the advanced access catalog."] },
    deny: { adv: true, type: "textarea", rows: 2, csvList: true, l: ["Acciones prohibidas", "Forbidden actions"], h: ["Una por línea (opcional).", "One per line (optional)."] },
    channels: CANALES_VARIOS, lan_only: { l: ["Solo desde la red local", "Only from the local network"] },
    max_per_minute: { type: "stepper", min: 1, max: 600, l: ["Máximo de peticiones por minuto", "Maximum requests per minute"], h: ["Evita que el agente sature el equipo.", "Prevents the agent from overloading the system."] } } },
  "agentes.avanzado.update.post": { d: ["Cambia el acceso avanzado de un agente.", "Changes an agent's advanced access."], f: {
    password: CLAVE, name: FUENTE("agente", ["Agente", "Agent"], ["Elija el agente de la lista.", "Pick the agent from the list."], { req: true }),
    allow: { type: "textarea", rows: 3, csvList: true, l: ["Acciones permitidas", "Allowed actions"], h: ["Una por línea. Vacío = sin cambios.", "One per line. Empty = no change."] },
    deny: { adv: true, type: "textarea", rows: 2, csvList: true, l: ["Acciones prohibidas", "Forbidden actions"], h: ["Una por línea. Vacío = sin cambios.", "One per line. Empty = no change."] },
    channels: CANALES_VARIOS, lan_only: { l: ["Solo desde la red local", "Only from the local network"] },
    max_per_minute: { type: "stepper", min: 1, max: 600, l: ["Máximo de peticiones por minuto", "Maximum requests per minute"] },
    allow_update: { l: ["Puede actualizar su propio acceso", "May update its own access"] } } },
  "agentes.list": { d: ["Muestra los agentes que tienen acceso.", "Shows the agents that have access."] },

  // Clips y eventos
  "cmd.clip.export.post": { d: ["Guarda un tramo de video como un clip.", "Saves a stretch of video as a clip."], f: {
    channel: CAM, from_ts: { ...DESDE, h: ["Día y hora en que empieza el clip.", "Date and time the clip starts."] }, to_ts: { ...HASTA, h: ["Día y hora en que termina el clip.", "Date and time the clip ends."] },
    max_minutes: { type: "stepper", min: 1, max: 240, adv: true, unit: ["minutos", "minutes"], l: ["Duración máxima del clip", "Maximum clip length"] },
    out: { type: "folder", adv: true, l: ["Carpeta de destino", "Destination folder"], h: ["Vacío = la carpeta habitual de clips.", "Empty = the usual clips folder."] } } },
  "cmd.events.get": { d: ["Muestra los detalles de un evento.", "Shows the details of an event."], f: { id: FUENTE("evento", ["Evento", "Event"], ["Elija el evento de la lista.", "Pick the event from the list."], { req: true, numeric: true }) } },
  "cmd.events.list": { d: ["Muestra los eventos guardados (personas, vehículos, animales).", "Shows the saved events (people, vehicles, animals)."], f: {
    type: { type: "select", options: [o("", "Todos los tipos", "All types"), o("people", "Personas", "People"), o("dogs", "Perros", "Dogs"), o("cats", "Gatos", "Cats"), o("other_animals", "Otros animales", "Other animals"), o("cars", "Autos", "Cars"), o("motorcycles", "Motocicletas", "Motorcycles"), o("bicycles", "Bicicletas", "Bicycles")], l: ["Tipo de evento", "Event type"] },
    channel: CAM_OPT, from_ts: DESDE, to_ts: HASTA, limit: LIMITE(50, 200) } },
  "cmd.events.types.set.post": { d: ["Elige qué tipos de evento se guardan.", "Chooses which event types are saved."], f: {
    enable: { type: "multi", numeric: false, options: [o("people", "Personas", "People"), o("dogs", "Perros", "Dogs"), o("cats", "Gatos", "Cats"), o("other_animals", "Otros animales", "Other animals"), o("cars", "Autos", "Cars"), o("motorcycles", "Motocicletas", "Motorcycles"), o("bicycles", "Bicicletas", "Bicycles")], l: ["Guardar estos eventos", "Save these events"], h: ["Marque los que quiera guardar.", "Tick the ones you want to save."] },
    disable: { type: "multi", options: [o("people", "Personas", "People"), o("dogs", "Perros", "Dogs"), o("cats", "Gatos", "Cats"), o("other_animals", "Otros animales", "Other animals"), o("cars", "Autos", "Cars"), o("motorcycles", "Motocicletas", "Motorcycles"), o("bicycles", "Bicicletas", "Bicycles")], l: ["Dejar de guardar estos eventos", "Stop saving these events"], h: ["Marque los que quiera dejar de guardar.", "Tick the ones you want to stop saving."] },
    password: CLAVE } },
  "cmd.health.alarms.config.set.post": { d: ["Cambia cuándo y cómo avisa el sistema si algo falla.", "Changes when and how the system warns you if something fails."], f: {
    enabled: { type: "select", options: [o("", "Sin cambios", "No change"), o("true", "Activadas", "On"), o("false", "Desactivadas", "Off")], l: ["Alarmas de salud", "Health alarms"] },
    umbral_s: { type: "select", numeric: true, options: [o("", "Sin cambios", "No change"), o(60, "1 minuto", "1 minute"), o(300, "5 minutos", "5 minutes"), o(900, "15 minutos", "15 minutes")], l: ["Avisar si una cámara lleva sin video…", "Warn if a camera has had no video for…"] },
    telegram: { type: "select", options: [o("", "Sin cambios", "No change"), o("true", "Sí", "Yes"), o("false", "No", "No")], l: ["Avisar por Telegram", "Warn through Telegram"] },
    correo: { type: "select", options: [o("", "Sin cambios", "No change"), o("true", "Sí", "Yes"), o("false", "No", "No")], l: ["Avisar por correo", "Warn by email"] },
    repetir_cada_min: { type: "stepper", min: 0, max: 1440, step: 5, unit: ["minutos", "minutes"], l: ["Repetir el aviso cada", "Repeat the warning every"], h: ["0 = no repetir.", "0 = do not repeat."] },
    repetir_max: { type: "stepper", min: 0, max: 20, unit: ["veces", "times"], l: ["Máximo de repeticiones", "Maximum repeats"] },
    channel: { ...CAM, l: ["Cámara (para un ajuste propio)", "Camera (for its own setting)"], req: false, h: ["Solo si quiere un ajuste distinto para una cámara.", "Only if you want a different setting for one camera."] },
    desde: { adv: true, l: ["Desde", "From"] }, hasta: { adv: true, l: ["Hasta", "To"] },
    kind: { adv: true, l: ["Tipo de ajuste", "Setting type"] },
    disk_open: { adv: true, type: "percent", l: ["Disco con espacio: volver a la normalidad al bajar de", "Disk OK again below"] },
    disk_close: { adv: true, type: "percent", l: ["Disco casi lleno: avisar al pasar de", "Disk nearly full: warn above"] } } },
  "cmd.mcp.oauth.client.create.post": { adv: true, d: ["Autoriza una aplicación externa para conectarse.", "Authorizes an external application to connect."], f: {
    name: { l: ["Nombre de la aplicación", "Application name"], ph: ["Ej.: Mi asistente", "E.g.: My assistant"] },
    redirect: { l: ["Dirección de retorno", "Return address"], h: ["La dirección que le indica la aplicación.", "The address the application gives you."] },
    confidential: { type: "select", options: [o("", "Sin cambios", "No change"), o("true", "Sí", "Yes"), o("false", "No", "No")], l: ["Con secreto propio", "Has its own secret"] },
    permitir: { type: "select", options: [o("", "No", "No"), o("true", "Sí, permitir esta dirección", "Yes, allow this address")], l: ["Permitir una dirección que no está en la lista", "Allow an address not on the list"] } } },
  "cmd.mcp.oauth.log": { d: ["Muestra el registro de autorizaciones.", "Shows the authorization log."], f: { n: { type: "stepper", min: 5, max: 500, step: 5, l: ["Cuántas líneas mostrar", "How many lines to show"] } } },
  "cmd.mcp.oauth.redirect.add.post": { adv: true, f: { pattern: { l: ["Dirección a permitir", "Address to allow"], ph: ["Ej.: https://mi-servicio.com/respuesta", "E.g.: https://my-service.com/callback"] } } },
  "cmd.mcp.oauth.redirect.remove.post": { f: { pattern: FUENTE("retorno_mcp", ["Dirección a quitar", "Address to remove"], ["Elija una de las que usted agregó.", "Pick one you added."], { req: true }) } },
  "cmd.mcp.oauth.revoke.post": { d: ["Retira el permiso de una aplicación externa.", "Withdraws an external application's permission."], f: { id: FUENTE("permiso_mcp", ["Permiso a retirar", "Permission to withdraw"], ["Elija el permiso de la lista.", "Pick the permission from the list."], { req: true }) } },
  "cmd.mcp.policy.set.post": { f: { enabled: { type: "select", options: [o("true", "Activar", "Turn on"), o("false", "Desactivar", "Turn off")], l: ["Servidor MCP", "MCP server"], h: ["Permite o impide que las aplicaciones autorizadas se conecten.", "Allows or blocks authorized applications from connecting."] } } },
  "cmd.recording.pause.post": { d: ["Detiene la grabación por un tiempo o hasta una fecha.", "Stops recording for a while or until a date."], f: {
    channel: { ...CAM, req: false, h: ["Elija una cámara, o marque «Todas».", "Choose a camera, or tick “All”."] }, all: { l: ["Pausar todas las cámaras", "Pause all cameras"] },
    from_ts: { type: "datetime", future: true, req: false, adv: true, l: ["Desde (si la pausa es programada)", "From (if the pause is scheduled)"] },
    until: { type: "datetime", future: true, l: ["Hasta", "Until"], h: ["Día y hora en que vuelve a grabar. Puede usar «Durante» en su lugar.", "When it records again. You can use “For” instead."] },
    for_: { type: "select", options: [o("", "—", "—"), o("15m", "15 minutos", "15 minutes"), o("30m", "30 minutos", "30 minutes"), o("1h", "1 hora", "1 hour"), o("2h", "2 horas", "2 hours"), o("4h", "4 horas", "4 hours"), o("8h", "8 horas", "8 hours"), o("24h", "1 día", "1 day")], l: ["Durante", "For"], h: ["Alternativa a «Hasta».", "Alternative to “Until”."] } } },
  "cmd.recording.pauses": { d: ["Muestra las pausas de grabación activas.", "Shows the active recording pauses."], f: { all_history: { l: ["Incluir las pausas anteriores", "Include past pauses"] } } },
  "cmd.recording.resume.post": { d: ["Vuelve a grabar después de una pausa.", "Resumes recording after a pause."], f: {
    id: FUENTE("pausa", ["Pausa a terminar", "Pause to end"], ["Elija una pausa, o una cámara, o «Todas».", "Choose a pause, a camera, or “All”."], { numeric: true }),
    channel: { ...CAM_OPT, l: ["O la cámara a reanudar", "Or the camera to resume"] }, all: { l: ["Reanudar todas las cámaras", "Resume all cameras"] } } },
  "cmd.telegram.bot.disable.post": { f: { password: CLAVE } },
  "telegram.config.remove.post": { f: { password: CLAVE } },
  "telegram.config.set.post": { d: ["Cambia los datos del bot de Telegram que envía los avisos.", "Changes the details of the Telegram bot that sends notices."], f: {
    password: CLAVE,
    chat_id: { l: ["Chat que recibe los avisos", "Chat that receives notices"], ph: ["Ej.: 123456789", "E.g.: 123456789"], h: ["El número del chat o grupo de Telegram que recibirá los avisos.", "The number of the Telegram chat or group that will receive notices."] },
    token: { type: "password", l: ["Clave del bot de Telegram", "Telegram bot key"], h: ["La que le dio Telegram al crear el bot.", "The one Telegram gave you when creating the bot."] },
    nivel_minimo: { adv: true, type: "select", options: [o("", "Sin cambios", "No change"), o("dueno", "Solo el dueño", "Owner only"), o("tecnico", "Dueño y técnicos", "Owner and technicians")], l: ["Quién puede usarlo", "Who can use it"] },
    tope_por_minuto: { type: "stepper", min: 1, max: 120, unit: ["mensajes por minuto", "messages per minute"], l: ["Máximo de mensajes por minuto", "Maximum messages per minute"] },
    max_mb: { l: ["Tamaño máximo de cada archivo enviado", "Maximum size of each file sent"], h: ["Telegram no admite archivos muy grandes.", "Telegram does not accept very large files."] },
    verificar: { l: ["Comprobar la conexión al guardar", "Check the connection when saving"] } } },
  "telegram.envios.envio_id": { d: ["Muestra los detalles de un envío por Telegram.", "Shows the details of a Telegram delivery."], f: { envio_id: FUENTE("envio", ["Envío", "Delivery"], ["Elija el envío de la lista.", "Pick the delivery from the list."], { req: true }) } },
  "telegram.send_clip.post": { d: ["Envía por Telegram un clip de una cámara.", "Sends a camera clip through Telegram."], f: { channel: CAM, from_ts: { ...DESDE, h: ["Día y hora en que empieza el clip.", "Date and time the clip starts."] }, to_ts: { ...HASTA, h: ["Día y hora en que termina el clip.", "Date and time the clip ends."] } } },

  // Detección
  "deteccion.destino.borrar.post": { d: ["Borra un destino de avisos.", "Deletes a notification destination."], f: { nombre: FUENTE("destino_aviso", ["Destino a borrar", "Destination to delete"], ["Elija el destino de la lista.", "Pick the destination from the list."], { req: true }) } },
  "deteccion.destino.correo.post": { d: ["Agrega un correo al que llegarán los avisos de detección.", "Adds an email address that will receive detection notices."], f: {
    nombre: { l: ["Nombre del destino", "Destination name"], ph: ["Ej.: Correo del encargado", "E.g.: Manager's email"], h: ["Un nombre corto para reconocerlo en las reglas.", "A short name to recognize it in rules."] },
    para: { l: ["Correo que recibirá los avisos", "Email that will receive notices"], ph: ["Ej.: nombre@empresa.com", "E.g.: name@company.com"] } } },
  "deteccion.evento": { d: ["Muestra los detalles de un evento detectado.", "Shows the details of a detected event."], f: { id: FUENTE("evento_det", ["Evento detectado", "Detected event"], ["Elija el evento de la lista.", "Pick the event from the list."], { req: true, numeric: true }) } },
  "deteccion.eventos": { d: ["Muestra lo que el detector ha visto.", "Shows what the detector has seen."], f: {
    canal: CAM_OPT, clase: { type: "select", options: [o("", "Todo lo detectado", "Everything detected"), ...CLASES], l: ["Qué se detectó", "What was detected"] },
    desde: DESDE, hasta: HASTA, limit: LIMITE(50, 200), cursor: { hide: true } } },
  "deteccion.gaps": { d: ["Muestra los momentos en que el detector no pudo mirar una cámara.", "Shows the moments when the detector could not watch a camera."], f: {
    canal: CAM_OPT, desde: DESDE, hasta: HASTA, reason: { adv: true, l: ["Motivo del hueco", "Reason for the gap"] }, limit: LIMITE(200, 500) } },
  "deteccion.gaps.summary": { f: { desde: DESDE, hasta: HASTA } },
  "deteccion.indice": { d: ["Muestra las personas que el sistema ha ido indexando.", "Shows the people the system has indexed."], f: { canal: CAM_OPT, desde: DESDE, hasta: HASTA, limit: LIMITE(50, 200), cursor: { hide: true } } },
  "deteccion.objetivo.borrar.post": { f: { nombre: FUENTE("objetivo", ["Objetivo a borrar", "Target to delete"], ["Elija el objetivo de la lista.", "Pick the target from the list."], { req: true }) } },
  "deteccion.objetivo.guardar.post": { d: ["Crea o cambia lo que el detector debe buscar (personas, vehículos…).", "Creates or changes what the detector should look for (people, vehicles…)."], f: {
    nombre: { l: ["Nombre del objetivo", "Target name"], ph: ["Ej.: vehículos pesados", "E.g.: heavy vehicles"], h: ["Si ya existe un objetivo con ese nombre, se cambia.", "If a target with that name exists, it is changed."] },
    clases: { type: "multi", l: ["Qué debe buscar", "What to look for"], options: CLASES, h: ["Marque todo lo que cuente.", "Tick everything that counts."] },
    umbral: { type: "stepper", min: 0.1, max: 0.95, step: 0.05, default: 0.5, adv: true, l: ["Seguridad mínima de la detección", "Minimum detection certainty"], h: ["Más alto = menos falsas alarmas, pero se pueden perder detecciones. 0.5 es un buen punto de partida.", "Higher = fewer false alarms but some detections may be missed. 0.5 is a good start."] },
    caja_min: { type: "stepper", min: 0, max: 1, step: 0.05, default: 0, adv: true, l: ["Tamaño mínimo en la imagen", "Minimum size in the image"], h: ["De 0 a 1: la fracción del alto de la imagen. 0 = cualquier tamaño.", "From 0 to 1: the fraction of image height. 0 = any size."] },
    caja_max: { type: "stepper", min: 0, max: 1, step: 0.05, default: 1, adv: true, l: ["Tamaño máximo en la imagen", "Maximum size in the image"], h: ["De 0 a 1. 1 = cualquier tamaño.", "From 0 to 1. 1 = any size."] },
    confirmar_n: { type: "stepper", min: 1, max: 10, default: 2, adv: true, l: ["Veces que debe verse para confirmar", "Times it must be seen to confirm"] },
    confirmar_m: { type: "stepper", min: 1, max: 10, default: 3, adv: true, l: ["…de este número de imágenes seguidas", "…out of this many consecutive images"] },
    prioridad: { type: "stepper", min: 0, max: 100, default: 0, adv: true, l: ["Prioridad", "Priority"], h: ["Si dos objetivos coinciden, gana el de número mayor.", "If two targets match, the higher number wins."] },
    crear: { default: true, l: ["Es un objetivo nuevo (desmárquelo para cambiar uno que ya existe)", "It is a new target (untick to change an existing one)"] } } },
  "deteccion.regla.borrar.post": { f: { id: FUENTE("regla", ["Regla a borrar", "Rule to delete"], ["Elija la regla de la lista.", "Pick the rule from the list."], { req: true, numeric: true }) } },
  "deteccion.regla.estado.post": { d: ["Activa o pausa una regla de detección.", "Turns a detection rule on or pauses it."], f: {
    id: FUENTE("regla", ["Regla", "Rule"], ["Elija la regla de la lista.", "Pick the rule from the list."], { req: true, numeric: true }), activa: { l: ["Regla activa", "Rule active"], default: true } } },
  "deteccion.regla.guardar.post": { d: ["Crea una regla o cambia una que ya existe: qué buscar, dónde y qué hacer.", "Creates a rule or changes an existing one: what to look for, where and what to do."], f: {
    id: FUENTE("regla", ["Regla a cambiar", "Rule to change"], ["Déjelo vacío para crear una regla nueva.", "Leave empty to create a new rule."], { numeric: true, noneLabel: ["— Crear una regla nueva —", "— Create a new rule —"] }),
    nombre: { l: ["Nombre de la regla", "Rule name"], ph: ["Ej.: Persona en el patio de noche", "E.g.: Person in the yard at night"] },
    objetivos: { type: "multi", source: "objetivo", l: ["Qué buscar", "What to look for"], h: ["Marque lo que la regla debe vigilar.", "Tick what the rule should watch."] },
    canales: CANALES_VARIOS,
    zona: FUENTE("zona_det", ["Zona", "Zone"], ["Opcional: limita la regla a una zona dibujada.", "Optional: limits the rule to a drawn zone."]),
    horario: { adv: true, l: ["Horario", "Schedule"] },
    permanencia_s: { type: "stepper", min: 0, max: 3600, step: 5, unit: ["segundos", "seconds"], l: ["Tiempo mínimo en la zona", "Minimum time in the zone"], h: ["La regla salta solo si se queda al menos este tiempo. 0 = apenas aparezca.", "The rule fires only if it stays at least this long. 0 = as soon as it appears."] },
    cooldown_s: { type: "stepper", min: 0, max: 3600, step: 10, unit: ["segundos", "seconds"], l: ["Espera entre avisos", "Wait between notices"], h: ["Evita recibir muchos avisos seguidos por lo mismo.", "Avoids many repeated notices for the same thing."] },
    acciones: { adv: true, l: ["Acciones", "Actions"] } } },
  "deteccion.regla.probar.post": { adv: true, d: ["Prueba una regla con datos de ejemplo, sin avisar a nadie.", "Tests a rule with sample data without notifying anyone."], f: {
    id: FUENTE("regla", ["Regla a probar", "Rule to test"], ["Elija la regla de la lista.", "Pick the rule from the list."], { numeric: true }),
    regla: { l: ["Regla (formato técnico)", "Rule (technical format)"] }, detecciones: { l: ["Detecciones de ejemplo (formato técnico)", "Sample detections (technical format)"] },
    hora_local: { type: "time", l: ["Hora del día a simular", "Time of day to simulate"] }, canal: CAM_OPT } },
  "deteccion.reglas": { f: { canal: CAM_OPT } },
  "deteccion.zona.borrar.post": { f: { nombre: FUENTE("zona_det", ["Zona a borrar", "Zone to delete"], ["Elija la zona de la lista.", "Pick the zone from the list."], { req: true }) } },
  "deteccion.zona.guardar.post": { d: ["Crea o cambia una zona de vigilancia en una cámara.", "Creates or changes a watch zone on a camera."], f: {
    nombre: { l: ["Nombre de la zona", "Zone name"], ph: ["Ej.: patio", "E.g.: yard"], h: ["Si ya existe una zona con ese nombre, se cambia.", "If a zone with that name exists, it is changed."] },
    canal: CAM, poligono: { adv: true, l: ["Contorno de la zona (formato técnico)", "Zone outline (technical format)"], h: ["Es más fácil dibujarla con «Zonas: proponer un borrador».", "It is easier to draw it with “Zones: propose a draft”."] },
    caja_min: { type: "stepper", min: 0.05, max: 1, step: 0.05, adv: true, l: ["Tamaño mínimo en la imagen", "Minimum size in the image"], h: ["De 0.05 a 1: la fracción del alto de la imagen.", "From 0.05 to 1: the fraction of image height."] },
    crear: { default: true, l: ["Es una zona nueva (desmárquelo para cambiar una que ya existe)", "It is a new zone (untick to change an existing one)"] } } },
  "deteccion.zonas": { f: { canal: CAM_OPT } },
};
// Campos de zonas del asistente (se repiten en varias acciones)
const ZONA_ASIST = FUENTE("zona_asistente", ["Zona", "Zone"], ["Elija la zona de la lista.", "Pick the zone from the list."], { req: true });
for (const id of ["detection.zones.confirm.post", "detection.zones.disable.post", "detection.zones.enable.post", "detection.zones.remove.post", "detection.zones.show", "detection.zones.test.post"]) {
  CAMPOS[id] = { f: { zone_id: ZONA_ASIST, channel: { hide: true }, name: { hide: true } } };
}
CAMPOS["detection.zones.show"].f.image = { l: ["Incluir la imagen de la cámara", "Include the camera image"] };
CAMPOS["detection.zones.show"].f.grid = { adv: true, l: ["Cuadrícula de ayuda", "Helper grid"], h: ["Dibuja una cuadrícula sobre la imagen para ubicar puntos.", "Draws a grid over the image to locate points."] };
CAMPOS["detection.zones.test.post"].f.detections = { adv: true, l: ["Detecciones de ejemplo (formato técnico)", "Sample detections (technical format)"] };
CAMPOS["detection.zones.test.post"].f.frames = { adv: true, l: ["Imágenes de ejemplo (formato técnico)", "Sample images (technical format)"] };
CAMPOS["detection.zones.test.post"].f.step_s = { type: "stepper", min: 1, max: 60, adv: true, unit: ["segundos", "seconds"], l: ["Segundos entre cada imagen de ejemplo", "Seconds between sample images"] };
CAMPOS["detection.zones.test.post"].f.time_local = { type: "time", adv: true, l: ["Hora del día a simular", "Time of day to simulate"] };
const PROPOSE = {
  points: { adv: true, l: ["Contorno (puntos de la zona)", "Outline (zone points)"], h: ["Formato técnico; vacío = usar la cuadrícula o las celdas.", "Technical format; empty = use the grid or cells."] },
  cells: { l: ["Celdas de la cuadrícula que cubre la zona", "Grid cells the zone covers"], ph: ["Ej.: B2, B3, C2, C3", "E.g.: B2, B3, C2, C3"], h: ["Mire primero «Zonas: foto actual de la cámara» y anote las celdas.", "First look at “Zones: current camera photo” and note the cells."] },
  grid: { type: "select", options: [o("", "Automática", "Automatic"), o("6x4", "6 × 4", "6 × 4"), o("8x6", "8 × 6", "8 × 6"), o("12x8", "12 × 8", "12 × 8")], l: ["Tamaño de la cuadrícula", "Grid size"] },
  classes: { type: "multi", options: CLASES, l: ["Qué debe vigilar la zona", "What the zone should watch"], h: ["Si no marca nada, se vigila lo habitual.", "If you tick nothing, the usual is watched."] },
  min_confidence: { type: "stepper", min: 0.1, max: 0.95, step: 0.05, adv: true, l: ["Seguridad mínima de la detección", "Minimum detection certainty"], h: ["Más alto = menos falsas alarmas.", "Higher = fewer false alarms."] },
  rule: { type: "select", options: [o("", "La habitual", "The usual"), o("presence", "Avisar si hay alguien dentro", "Warn if someone is inside"), o("dwell", "Avisar si se queda un tiempo", "Warn if someone stays a while"), o("crossing", "Avisar si cruza una línea", "Warn if someone crosses a line")], l: ["Cuándo avisar", "When to warn"] },
  direction: { type: "select", options: [o("", "En cualquier sentido", "Either direction"), o("in", "Solo al entrar", "Only when entering"), o("out", "Solo al salir", "Only when leaving")], l: ["Sentido del cruce", "Crossing direction"], h: ["Solo cuenta para «cruza una línea».", "Only applies to “crosses a line”."] },
  dwell_seconds: { type: "stepper", min: 1, max: 3600, step: 5, unit: ["segundos", "seconds"], l: ["Tiempo que debe quedarse", "Time it must stay"], h: ["Solo cuenta para «se queda un tiempo».", "Only applies to “stays a while”."] },
  line_edge: { type: "select", numeric: true, options: [o("", "—", "—"), o(0, "Borde superior", "Top edge"), o(1, "Borde derecho", "Right edge"), o(2, "Borde inferior", "Bottom edge"), o(3, "Borde izquierdo", "Left edge")], adv: true, l: ["Lado que funciona como línea", "Side used as the line"] },
  schedule: { adv: true, l: ["Horario (formato técnico)", "Schedule (technical format)"] }, actions: { adv: true, l: ["Acciones (formato técnico)", "Actions (technical format)"] },
  min_interval_s: { type: "stepper", min: 0, max: 3600, step: 10, adv: true, unit: ["segundos", "seconds"], l: ["Espera entre avisos", "Wait between notices"] },
};
CAMPOS["detection.zones.propose.post"] = { d: ["Prepara un borrador de zona para revisarlo antes de activarlo.", "Prepares a draft zone to review before turning it on."], f: { ...PROPOSE,
  channel: CAM, name: { l: ["Nombre de la zona", "Zone name"], ph: ["Ej.: entrada", "E.g.: entrance"] } } };
CAMPOS["detection.zones.adjust.post"] = { d: ["Cambia un borrador de zona que ya preparó.", "Changes a draft zone you already prepared."], f: { ...PROPOSE,
  zone_id: FUENTE("zona_asistente", ["Borrador a ajustar", "Draft to adjust"], ["Elija el borrador de la lista.", "Pick the draft from the list."], { req: true }), channel: { hide: true }, name: { hide: true },
  new_name: { l: ["Nombre nuevo (opcional)", "New name (optional)"], ph: ["Ej.: entrada principal", "E.g.: main entrance"] } } };
CAMPOS["detection.zones.list"] = { f: { channel: CAM_OPT, state: { type: "select", options: [o("", "Todas", "All"), o("draft", "Borradores", "Drafts"), o("active", "Activas", "Active"), o("disabled", "Apagadas", "Off")], l: ["Mostrar", "Show"] } } };
CAMPOS["detection.zones.guide"] = { f: { lang: { type: "select", options: [o("es", "Español", "Spanish"), o("en", "Inglés", "English")], default: "es", l: ["Idioma de la guía", "Guide language"] } } };
CAMPOS["detection.zones.snapshot"] = { d: ["Muestra una foto actual de la cámara para ubicar la zona.", "Shows a current photo of the camera to locate the zone."], f: { channel: CAM, grid: PROPOSE.grid, zones: { l: ["Dibujar las zonas ya creadas", "Draw the zones already created"] } } };
CAMPOS["detection.zones.assets.name"] = { adv: true, f: { name: { l: ["Nombre del archivo", "File name"] } } };

// Privacidad de grabaciones
const DEST = (es, en, h) => FUENTE("destino_grabacion", [es, en], h || ["Elija dónde se guarda.", "Pick where it is saved."]);
const ENC_CANAL = { channel: { ...CAM, req: false, h: ["Elija una cámara, o marque «Todas las cámaras».", "Choose a camera, or tick “All cameras”."] }, all: { l: ["Todas las cámaras", "All cameras"] },
  raw_destination: { ...DEST("Dónde guardar lo normal", "Where to save the normal copy"), req: false, noneLabel: ["— Sin cambios —", "— No change —"] },
  encrypted_destination: { ...DEST("Dónde guardar la copia protegida", "Where to save the protected copy"), req: false, noneLabel: ["— Sin cambios —", "— No change —"] },
  delay_minutes: { type: "stepper", min: 0, max: 10080, step: 5, unit: ["minutos", "minutes"], l: ["Espera antes de proteger la grabación", "Wait before protecting the recording"] },
  staging_quota: { type: "stepper", min: 1, max: 100000, step: 10, unit: ["GB", "GB"], l: ["Espacio temporal para trabajar", "Temporary working space"] } };
CAMPOS["encryption.channel"] = { f: { channel: CAM } };
CAMPOS["encryption.channel.post"] = { d: ["Cambia dónde y cuándo se protegen las grabaciones de una cámara.", "Changes where and when a camera's recordings are protected."], f: ENC_CANAL };
CAMPOS["encryption.channel.put"] = { d: ["Reemplaza por completo la protección de una cámara.", "Fully replaces a camera's protection settings."], f: ENC_CANAL };
CAMPOS["encryption.config.post"] = { f: { allow_convert_to_raw: { l: ["Permitir volver al formato normal", "Allow going back to the normal format"] } } };
CAMPOS["encryption.config.put"] = CAMPOS["encryption.config.post"];
CAMPOS["encryption.convert.post"] = { d: ["Cambia grabaciones que ya existen al formato protegido (o al normal).", "Converts existing recordings to the protected format (or back to normal)."], f: {
  channel: CAM, time_from: { type: "datetime", l: ["Desde", "From"], h: ["Día y hora de la primera grabación a convertir.", "Date and time of the first recording to convert."] }, time_to: { type: "datetime", l: ["Hasta", "To"], h: ["Día y hora de la última grabación a convertir.", "Date and time of the last recording to convert."] },
  from_format: { type: "select", options: [o("raw", "Normal", "Normal"), o("encrypted", "Protegido", "Protected")], default: "raw", l: ["Formato actual", "Current format"] },
  to_format: { type: "select", options: [o("encrypted", "Protegido", "Protected"), o("raw", "Normal", "Normal")], default: "encrypted", l: ["Formato al que se cambia", "Format to change to"] },
  destination: { ...DEST("Dónde guardar el resultado", "Where to save the result"), req: false, noneLabel: ["— El mismo lugar —", "— Same place —"] },
  keep_source: { l: ["Conservar también las grabaciones originales", "Also keep the original recordings"] }, dry_run: { l: ["Solo simular (no cambia nada)", "Only simulate (changes nothing)"] } } };
CAMPOS["encryption.convert.job_id"] = { f: { job_id: FUENTE("trabajo_conversion", ["Conversión", "Conversion"], ["Aparecen las que usted inició en esta sesión.", "Shows the ones you started in this session."], { req: true }) } };
CAMPOS["encryption.convert.job_id.action.post"] = { adv: true, f: { job_id: FUENTE("trabajo_conversion", ["Conversión", "Conversion"], ["Aparecen las que usted inició en esta sesión.", "Shows the ones you started in this session."], { req: true }),
  action: { type: "select", options: [o("pause", "Pausar", "Pause"), o("resume", "Reanudar", "Resume"), o("cancel", "Cancelar", "Cancel")], l: ["¿Qué desea hacer?", "What do you want to do?"] } } };
const DEST_CAMPOS = { name: { l: ["Nombre del destino", "Destination name"], ph: ["Ej.: Disco externo", "E.g.: External disk"], h: ["Un nombre corto para reconocerlo.", "A short name to recognize it."] },
  type: { type: "select", options: [o("", "Sin cambios", "No change"), o("raw", "Grabaciones normales", "Normal recordings"), o("encrypted", "Grabaciones protegidas", "Protected recordings")], l: ["Para qué se usa", "What it is used for"] },
  path: { type: "folder", l: ["Carpeta o disco", "Folder or disk"], h: ["Pulse «Elegir carpeta».", "Press “Choose folder”."] },
  quota_gb: { type: "stepper", min: 1, max: 1000000, step: 10, unit: ["GB", "GB"], l: ["Espacio máximo del destino", "Maximum space of the destination"] },
  channel_quota_gb: { type: "stepper", min: 1, max: 1000000, step: 10, unit: ["GB", "GB"], l: ["Espacio máximo por cámara", "Maximum space per camera"] },
  clear_quota: { l: ["Quitar el límite del destino", "Remove the destination's limit"] }, clear_channel_quota: { l: ["Quitar el límite por cámara", "Remove the per-camera limit"] } };
CAMPOS["encryption.destinations.post"] = { d: ["Agrega un lugar donde guardar grabaciones.", "Adds a place to save recordings."], f: DEST_CAMPOS };
CAMPOS["encryption.destinations.set.post"] = { d: ["Cambia un lugar donde se guardan grabaciones.", "Changes a place where recordings are saved."], f: { ...DEST_CAMPOS, name: FUENTE("destino_grabacion_editable", ["Destino a cambiar", "Destination to change"], ["Elija el destino de la lista.", "Pick the destination from the list."], { req: true }) } };
CAMPOS["encryption.destinations.name.remove.post"] = { f: { name: FUENTE("destino_grabacion_editable", ["Destino a quitar", "Destination to remove"], ["Elija el destino de la lista.", "Pick the destination from the list."], { req: true }) } };
CAMPOS["encryption.events"] = { f: { job_id: FUENTE("trabajo_conversion", ["Conversión", "Conversion"], ["Opcional: solo los eventos de esa conversión.", "Optional: only that conversion's events."]), max_seconds: { type: "stepper", min: 60, max: 86400, step: 60, unit: ["segundos", "seconds"], adv: true, l: ["Ventana de tiempo a mostrar", "Time window to show"] } } };
CAMPOS["encryption.notice"] = { f: { lang: { type: "select", options: [o("es", "Español", "Spanish"), o("en", "Inglés", "English")], default: "es", l: ["Idioma del aviso", "Notice language"] } } };
CAMPOS["encryption.notice.accept.post"] = { f: { lang: { type: "select", options: [o("es", "Español", "Spanish"), o("en", "Inglés", "English")], default: "es", l: ["Idioma del aviso que aceptó", "Language of the notice accepted"] } } };
CAMPOS["encryption.progress"] = { f: { job_id: FUENTE("trabajo_conversion", ["Conversión", "Conversion"], ["Opcional: vacío = todas.", "Optional: empty = all."]) } };
CAMPOS["encryption.status"] = { f: { channel: CAM_OPT } };
CAMPOS["encryption.verify.post"] = { d: ["Comprueba que las grabaciones protegidas se puedan leer.", "Checks that protected recordings can be read."], f: { channel: CAM,
  time_from: { type: "datetime", l: ["Desde", "From"] }, time_to: { type: "datetime", l: ["Hasta", "To"] } } };

// Exportación
CAMPOS["export.txt.post"] = { adv: true, d: ["Guarda el resultado de una acción como archivo de texto.", "Saves an action's result as a text file."], f: {
  command_id: FUENTE("comando_cliente", ["Acción cuyo resultado se guarda", "Action whose result is saved"], ["Elija la acción de la lista.", "Pick the action from the list."], { req: true }),
  data: { l: ["Contenido (formato técnico)", "Content (technical format)"] }, output_name: { l: ["Nombre del archivo", "File name"], ph: ["Ej.: reporte", "E.g.: report"] }, meta: { l: ["Detalles adicionales", "Extra details"] } } };

// Mapa y sitios
CAMPOS["geo.assets.name"] = { adv: true, f: { name: { l: ["Nombre del archivo", "File name"] } } };
CAMPOS["geo.camera.get"] = { f: { channel: CAM } };
CAMPOS["geo.camera.remove.post"] = { f: { channel: CAM } };
CAMPOS["geo.camera.set.post"] = { d: ["Ubica una cámara en el mapa y dice hacia dónde mira.", "Places a camera on the map and says where it points."], f: {
  channel: CAM, lat: { type: "number", min: -90, max: 90, step: "any", l: ["Latitud", "Latitude"], ph: ["Ej.: 18.4861", "E.g.: 18.4861"], h: ["La posición norte–sur. En un mapa en línea, haga clic derecho sobre el punto y copie el primer número.", "North–south position. On an online map, right-click the spot and copy the first number."] },
  lng: { type: "number", min: -180, max: 180, step: "any", l: ["Longitud", "Longitude"], ph: ["Ej.: -69.9312", "E.g.: -69.9312"], h: ["La posición este–oeste (el segundo número).", "East–west position (the second number)."] },
  heading: { type: "stepper", min: 0, max: 359, step: 15, unit: ["grados", "degrees"], l: ["Hacia dónde mira", "Direction it faces"], h: ["0 = norte, 90 = este, 180 = sur, 270 = oeste.", "0 = north, 90 = east, 180 = south, 270 = west."] },
  fov: { type: "stepper", min: 10, max: 360, step: 5, unit: ["grados", "degrees"], l: ["Qué tan abierto ve", "How wide it sees"], h: ["Ángulo de visión de la cámara.", "The camera's viewing angle."] },
  range: { type: "stepper", min: 1, max: 500, step: 5, unit: ["metros", "meters"], l: ["Hasta qué distancia ve", "How far it sees"] },
  label: { l: ["Nombre en el mapa", "Name on the map"], ph: ["Ej.: Entrada norte", "E.g.: North entrance"] },
  site: FUENTE("sitio", ["Sitio al que pertenece", "Site it belongs to"], ["Opcional.", "Optional."], { numeric: true }),
  height: { type: "stepper", min: 0, max: 100, step: 0.5, adv: true, unit: ["metros", "meters"], l: ["Altura de instalación", "Mounting height"] } } };
CAMPOS["geo.coverage.summary"] = { f: { site: FUENTE("sitio", ["Sitio", "Site"], ["Vacío = todos los sitios.", "Empty = all sites."], { numeric: true }) } };
CAMPOS["geo.map.export"] = { f: { format: { type: "select", options: [o("geojson", "Archivo de mapa (GeoJSON)", "Map file (GeoJSON)")], default: "geojson", l: ["Formato del archivo", "File format"] } } };
CAMPOS["geo.map.import.post"] = { adv: true, f: { geojson: { l: ["Mapa a importar (formato técnico)", "Map to import (technical format)"] }, apply: { l: ["Aplicarlo ahora (si no, solo se revisa)", "Apply it now (otherwise only checked)"] } } };
const SITIO = { id: { hide: true }, name: { l: ["Nombre del sitio", "Site name"], ph: ["Ej.: Sucursal centro", "E.g.: Downtown branch"] },
  lat: { type: "number", min: -90, max: 90, step: "any", l: ["Latitud", "Latitude"], ph: ["Ej.: 18.4861", "E.g.: 18.4861"], h: ["En un mapa en línea, haga clic derecho sobre el punto y copie el primer número.", "On an online map, right-click the spot and copy the first number."] },
  lng: { type: "number", min: -180, max: 180, step: "any", l: ["Longitud", "Longitude"], ph: ["Ej.: -69.9312", "E.g.: -69.9312"], h: ["El segundo número que da el mapa.", "The second number the map gives."] },
  address: { l: ["Dirección", "Address"], ph: ["Ej.: Av. Principal 123", "E.g.: 123 Main Ave."] }, boundary: { adv: true, l: ["Contorno del sitio (formato técnico)", "Site outline (technical format)"] },
  notes: { type: "textarea", l: ["Notas", "Notes"], ph: ["Ej.: Entrada por el portón azul", "E.g.: Enter through the blue gate"] } };
CAMPOS["geo.site.create.post"] = { d: ["Crea un sitio (una sucursal o un lugar) para ubicar sus cámaras.", "Creates a site (a branch or place) to locate its cameras."], f: SITIO };
CAMPOS["geo.site.get"] = { f: { id: FUENTE("sitio", ["Sitio", "Site"], ["Elija el sitio de la lista.", "Pick the site from the list."], { req: true, numeric: true }) } };
CAMPOS["geo.site.remove.post"] = { f: { id: FUENTE("sitio", ["Sitio a quitar", "Site to remove"], ["Elija el sitio de la lista.", "Pick the site from the list."], { req: true, numeric: true }) } };
CAMPOS["geo.site.update.post"] = { d: ["Cambia los datos de un sitio. Solo llene lo que quiera cambiar.", "Changes a site's details. Only fill in what you want to change."], f: { ...SITIO,
  id: FUENTE("sitio", ["Sitio a modificar", "Site to edit"], ["Elija el sitio de la lista.", "Pick the site from the list."], { req: true, numeric: true }) } };

// Grupos de vista
const GRUPO = FUENTE("grupo", ["Grupo", "Group"], ["Elija el grupo de la lista.", "Pick the group from the list."], { req: true });
CAMPOS["group.add_camera.post"] = { d: ["Agrega una cámara a un grupo de vista.", "Adds a camera to a view group."], f: { group: GRUPO, channel: { ...CAM, l: ["Cámara a agregar", "Camera to add"] } } };
CAMPOS["group.create.post"] = { d: ["Crea un grupo para ver varias cámaras juntas.", "Creates a group to view several cameras together."], f: {
  name: { hide: true, derive: "title" }, title: { l: ["Nombre del grupo", "Group name"], ph: ["Ej.: Planta baja", "E.g.: Ground floor"], h: ["Como quiere verlo en la lista.", "How you want it to appear in the list."] },
  description: { l: ["Descripción", "Description"], ph: ["Ej.: Cámaras de la entrada y el pasillo", "E.g.: Entrance and hallway cameras"] } } };
CAMPOS["group.delete.post"] = { f: { group: { ...GRUPO, l: ["Grupo a borrar", "Group to delete"] } } };
CAMPOS["group.grid.clear.post"] = { f: { group: GRUPO } };
CAMPOS["group.grid.set.post"] = { d: ["Elige cuántas cámaras se ven a la vez en el grupo.", "Chooses how many cameras are seen at once in the group."], f: { group: GRUPO,
  layout: { type: "select", options: [o("1x1", "1 cámara (pantalla completa)", "1 camera (full screen)"), o("2x2", "4 cámaras (2 × 2)", "4 cameras (2 × 2)"), o("3x3", "9 cámaras (3 × 3)", "9 cameras (3 × 3)"), o("4x4", "16 cámaras (4 × 4)", "16 cameras (4 × 4)")], l: ["Cuadrícula", "Grid"] } } };
CAMPOS["group.grid.show"] = { f: { group: GRUPO } };
CAMPOS["group.remove_camera.post"] = { f: { group: GRUPO, channel: { ...CAM, l: ["Cámara a quitar", "Camera to remove"] } } };
CAMPOS["group.reorder.post"] = { adv: true, d: ["Cambia el orden de las cámaras de un grupo.", "Changes the order of a group's cameras."], f: { group: GRUPO, channels: { l: ["Orden de las cámaras (formato técnico)", "Camera order (technical format)"], h: ["Lista de números de canal en el orden deseado, por ejemplo [2, 1, 3].", "List of channel numbers in the desired order, e.g. [2, 1, 3]."] } } };
CAMPOS["group.show"] = { f: { group: GRUPO } };
CAMPOS["group.update.post"] = { d: ["Cambia el nombre o la descripción de un grupo. Solo llene lo que quiera cambiar.", "Changes a group's name or description. Only fill in what you want to change."], f: {
  group: { ...GRUPO, l: ["Grupo a modificar", "Group to edit"] }, name: { hide: true }, title: { l: ["Nuevo nombre", "New name"], ph: ["Ej.: Planta alta", "E.g.: Upper floor"] }, description: { l: ["Nueva descripción", "New description"] } } };

// Integridad, laboratorios, enlaces
CAMPOS["integrity.clock_events"] = { f: { limit: LIMITE(100, 500) } };
CAMPOS["integrity.verify"] = { f: { seq_from: { type: "stepper", min: 1, max: 100000000, adv: true, l: ["Revisar desde el registro n.º", "Check from record no."], h: ["Vacío = desde el principio.", "Empty = from the start."] },
  seq_to: { type: "stepper", min: 1, max: 100000000, adv: true, l: ["Hasta el registro n.º", "Up to record no."], h: ["Vacío = hasta el final.", "Empty = to the end."] } } };
CAMPOS["labs.cameras.post"] = { adv: true, d: ["Crea cámaras simuladas para probar el equipo.", "Creates simulated cameras to test the system."], f: {
  count: { type: "stepper", min: 1, max: 64, l: ["Cuántas cámaras de prueba", "How many test cameras"] }, width: { type: "stepper", min: 160, max: 3840, step: 80, unit: ["píxeles", "pixels"], l: ["Ancho de la imagen", "Image width"] },
  height: { type: "stepper", min: 90, max: 2160, step: 45, unit: ["píxeles", "pixels"], l: ["Alto de la imagen", "Image height"] }, fps: { type: "stepper", min: 1, max: 60, unit: ["cuadros por segundo", "frames per second"], l: ["Fluidez del video", "Video smoothness"] },
  bitrate_kbps: { type: "stepper", min: 64, max: 20000, step: 64, unit: ["kbps", "kbps"], l: ["Calidad del video (velocidad de datos)", "Video quality (data rate)"] }, scene: { l: ["Escena", "Scene"] },
  gop_s: { type: "stepper", min: 1, max: 10, adv: true, unit: ["segundos", "seconds"], l: ["Intervalo entre cuadros clave", "Interval between key frames"] }, segment_s: { type: "stepper", min: 5, max: 600, step: 5, adv: true, unit: ["segundos", "seconds"], l: ["Duración de cada archivo", "Length of each file"] },
  start_channel: { type: "stepper", min: 1, max: 999, l: ["Primer número de canal", "First channel number"] }, register_nvr: { l: ["Registrarlas en el equipo", "Register them in the system"] }, authorize_load: { l: ["Autorizo que usen recursos del equipo", "I allow them to use system resources"] } } };
CAMPOS["labs.cameras.camera_id.delete"] = { adv: true, f: { camera_id: FUENTE("cam_prueba", ["Cámara de prueba", "Test camera"], ["Elija la cámara de la lista.", "Pick the camera from the list."], { req: true }) } };
CAMPOS["labs.cameras.camera_id.start.post"] = { adv: true, f: { camera_id: FUENTE("cam_prueba", ["Cámara de prueba", "Test camera"], ["Elija la cámara de la lista.", "Pick the camera from the list."], { req: true }) } };
CAMPOS["labs.cameras.camera_id.stop.post"] = { adv: true, f: { camera_id: FUENTE("cam_prueba", ["Cámara de prueba", "Test camera"], ["Elija la cámara de la lista.", "Pick the camera from the list."], { req: true }) } };
CAMPOS["labs.preflight"] = { adv: true, d: ["Revisa si el equipo aguanta una prueba antes de lanzarla.", "Checks whether the system can handle a test before starting it."], f: {
  count: { type: "stepper", min: 1, max: 64, l: ["Cuántas cámaras de prueba", "How many test cameras"] }, width: { type: "stepper", min: 160, max: 3840, step: 80, unit: ["píxeles", "pixels"], l: ["Ancho de la imagen", "Image width"] },
  height: { type: "stepper", min: 90, max: 2160, step: 45, unit: ["píxeles", "pixels"], l: ["Alto de la imagen", "Image height"] }, fps: { type: "stepper", min: 1, max: 60, unit: ["cuadros por segundo", "frames per second"], l: ["Fluidez del video", "Video smoothness"] },
  bitrate_kbps: { type: "stepper", min: 64, max: 20000, step: 64, unit: ["kbps", "kbps"], l: ["Calidad del video (velocidad de datos)", "Video quality (data rate)"] }, duration_s: { type: "stepper", min: 10, max: 86400, step: 10, unit: ["segundos", "seconds"], l: ["Duración de la prueba", "Test length"] } } };
const CORRIDA = FUENTE("corrida", ["Prueba", "Test run"], ["Elija la prueba de la lista.", "Pick the test run from the list."], { req: true });
CAMPOS["labs.runs.run_id"] = { adv: true, f: { run_id: CORRIDA } };
CAMPOS["labs.runs.run_id.cleanup.post"] = { adv: true, f: { run_id: CORRIDA, purge_recordings: { l: ["Borrar también las grabaciones de la prueba", "Also delete the test's recordings"] } } };
CAMPOS["labs.runs.run_id.report"] = { adv: true, f: { run_id: CORRIDA, format: { type: "select", options: [o("json", "Datos (JSON)", "Data (JSON)"), o("md", "Texto", "Text")], default: "json", l: ["Formato del informe", "Report format"] } } };
CAMPOS["labs.runs.run_id.stop.post"] = { adv: true, f: { run_id: CORRIDA } };
const ESCENARIO = FUENTE("escenario", ["Escenario de prueba", "Test scenario"], ["Elija el escenario de la lista.", "Pick the scenario from the list."], { req: true });
CAMPOS["labs.scenarios.name.run.post"] = { adv: true, f: { name: ESCENARIO, authorize_load: { l: ["Autorizo que usen recursos del equipo", "I allow them to use system resources"] }, authorize_stress: { l: ["Autorizo una prueba de esfuerzo", "I allow a stress test"] }, run_id: { adv: true, l: ["Nombre para esta prueba", "Name for this run"], ph: ["Ej.: prueba-lunes", "E.g.: monday-test"] } } };
CAMPOS["labs.scenarios.name.validate"] = { adv: true, f: { name: ESCENARIO } };
for (const id of ["labs.cameras", "labs.runs", "labs.scenarios", "labs.status"]) CAMPOS[id] = { adv: true };
CAMPOS["license.remove.post"] = { f: { id: { adv: true, l: ["Identificador de la licencia", "License identifier"], h: ["Aparece en «Ver la licencia».", "Shown in “View the license”."] } } };

// Enlaces, vista en vivo, NVR, rendimiento, reproducción, grabación
CAMPOS["live.stream.channel"] = { f: { channel: CAM } };
CAMPOS["live.token.post"] = { adv: true, f: { channel: CAM } };
CAMPOS["nvr.compat"] = { f: { brand: { type: "select", options: [o("", "Todas las marcas", "All brands"), o("dahua", "Dahua", "Dahua"), o("hikvision", "Hikvision", "Hikvision")], l: ["Marca", "Brand"] } } };
CAMPOS["nvr.compat.brand.model"] = { f: { brand: { ...MARCA, l: ["Marca", "Brand"] }, model: FUENTE("modelo_nvr", ["Modelo del grabador (NVR)", "Recorder (NVR) model"], ["Elija el modelo de la lista.", "Pick the model from the list."], { req: true }) } };
CAMPOS["nvr.models.model"] = { f: { model: FUENTE("modelo_nvr", ["Modelo del grabador (NVR)", "Recorder (NVR) model"], ["Elija el modelo de la lista.", "Pick the model from the list."], { req: true }) } };
CAMPOS["performance.add.post"] = { adv: true, d: ["Anota una medición de rendimiento a mano.", "Records a performance measurement by hand."], f: {
  event: { l: ["Qué se está midiendo", "What is being measured"], ph: ["Ej.: prueba de carga", "E.g.: load test"] }, channel: CAM_OPT,
  group: FUENTE("grupo", ["Grupo", "Group"], ["Opcional.", "Optional."]), name: { l: ["Nombre de la medición", "Measurement name"] },
  cpu: { l: ["Uso del procesador (%)", "Processor use (%)"], ph: ["Ej.: 35", "E.g.: 35"] }, ram: { l: ["Uso de memoria (%)", "Memory use (%)"], ph: ["Ej.: 60", "E.g.: 60"] },
  disk: { l: ["Uso de disco (%)", "Disk use (%)"], ph: ["Ej.: 70", "E.g.: 70"] }, net: { l: ["Uso de red (%)", "Network use (%)"], ph: ["Ej.: 20", "E.g.: 20"] } } };
CAMPOS["performance.list"] = { f: { event: { l: ["Qué se midió", "What was measured"], ph: ["Ej.: prueba de carga", "E.g.: load test"] }, group: FUENTE("grupo", ["Grupo", "Group"], ["Opcional.", "Optional."]), channel: CAM_OPT } };
CAMPOS["performance.snapshot"] = { d: ["Muestra cómo va el equipo ahora mismo.", "Shows how the system is doing right now."], f: {
  all: { l: ["Mostrar todo", "Show everything"], default: true }, cpu: { l: ["Procesador", "Processor"], showIf: { key: "all", value: "false" } }, ram: { l: ["Memoria", "Memory"], showIf: { key: "all", value: "false" } },
  disk: { l: ["Disco", "Disk"], showIf: { key: "all", value: "false" } }, net: { l: ["Red", "Network"], showIf: { key: "all", value: "false" } } } };
CAMPOS["playback.day.post"] = { d: ["Reproduce todo un día de una cámara.", "Plays a whole day of a camera."], f: { channel: CAM, fecha: { type: "date", l: ["Día a reproducir", "Day to play"], h: ["Elija el día en el calendario.", "Pick the day on the calendar."] } } };
CAMPOS["playback.range.post"] = { d: ["Reproduce un tramo de una cámara entre dos momentos.", "Plays a stretch of a camera between two moments."], f: { channel: CAM, from_ts: DESDE, to_ts: HASTA } };
CAMPOS["playback.serve"] = { adv: true, f: { path: { l: ["Archivo de la reproducción", "Playback file"], h: ["Dato interno que devuelve «Reproducir un día».", "Internal value returned by “Play a day”."] } } };
CAMPOS["record.initialize.post"] = { d: ["Prepara la grabación de una cámara.", "Prepares a camera's recording."], f: { channel: CAM,
  interval: { type: "select", options: DUR(["1m", "1 minuto", "1 minute"], ["5m", "5 minutos", "5 minutes"], ["10m", "10 minutos", "10 minutes"], ["15m", "15 minutos", "15 minutes"], ["30m", "30 minutos", "30 minutes"], ["1h", "1 hora", "1 hour"]), default: "10m", l: ["Duración de cada archivo de video", "Length of each video file"], h: ["Cada cuánto se corta el video en archivos.", "How often the video is split into files."] } } };
for (const id of ["record.remove.post", "record.start.post", "record.stop.post"]) CAMPOS[id] = { f: { channel: CAM } };
CAMPOS["skill.docs.modulo"] = { f: { modulo: FUENTE("doc_modulo", ["Página del módulo", "Module page"], ["Elija el módulo de la lista.", "Pick the module from the list."], { req: true }) } };
CAMPOS["skill.endpoints"] = { adv: true };
CAMPOS["update.rollback.post"] = { f: { password: CLAVE } };

// ── Seguimiento: quién es la persona, dónde y cuándo se la vio
const HORA_VISTA = { type: "datetime", l: ["Día y hora", "Date and time"], h: ["El momento exacto que se ve en el video.", "The exact moment seen in the video."] };
CAMPOS["tracking.create.post"] = { d: ["Empieza a seguir a una persona: elija la cámara donde se la ve, el momento y póngale un nombre al caso.", "Starts following a person: choose the camera where they appear, the moment, and name the case."], f: {
  channel: { ...CAM, l: ["Cámara donde se ve a la persona", "Camera where the person appears"], h: ["La cámara que grabó a la persona.", "The camera that recorded the person."] },
  at: { type: "datetime", l: ["¿Cuándo se la vio?", "When was the person seen?"], h: ["Elija el día y la hora exacta en que aparece en el video.", "Pick the exact day and time they appear in the video."] },
  name: { required: true, l: ["Nombre del seguimiento", "Case name"], ph: ["Ej.: Hombre de chaqueta roja en la entrada", "E.g.: Man in a red jacket at the entrance"], h: ["Una frase corta para reconocer este caso en la lista.", "A short phrase to recognize this case in the list."] },
  time_base: HORA_BASE } };
CAMPOS["tracking.delete.post"] = { d: ["Borra un seguimiento y todo lo guardado en él. Las grabaciones originales no se tocan.", "Deletes a tracking case and everything saved in it. Original recordings are not touched."], f: { id: { ...CASO, l: ["Seguimiento a borrar", "Case to delete"] } } };
CAMPOS["tracking.describe.post"] = { d: ["Escriba cómo es la persona que se sigue, para que cualquiera que revise el caso la reconozca.", "Write what the followed person looks like so anyone reviewing the case can recognize them."], f: {
  id: CASO, text: { type: "textarea", max: 2000, l: ["Descripción de la persona", "Description of the person"], ph: ["Ej.: Hombre alto, chaqueta roja, gorra negra y mochila azul", "E.g.: Tall man, red jacket, black cap and blue backpack"], h: ["Ropa, estatura, objetos que lleva… Todo lo que ayude a reconocerla.", "Clothing, height, items carried… anything that helps recognize them."] } } };
CAMPOS["tracking.export.post"] = { d: ["Une los avistamientos confirmados en un solo video. Puede guardarlo, compartirlo con un enlace o enviarlo.", "Joins the confirmed sightings into a single video. You can keep it, share it by link or send it."], f: {
  id: CASO,
  to: { type: "select", options: [o("clip", "Guardar el video en el seguimiento", "Save the video in the case"), o("link", "Crear un enlace para compartirlo", "Create a link to share it"), o("telegram", "Enviarlo por Telegram", "Send it through Telegram"), o("email", "Enviarlo por correo", "Send it by email")], default: "clip", l: ["¿Qué desea hacer con el video?", "What do you want to do with the video?"] },
  before: { type: "stepper", min: 0, max: 300, step: 5, default: 5, suffix: "s", unit: ["segundos", "seconds"], l: ["Segundos antes de cada aparición", "Seconds before each appearance"], h: ["Cuánto video previo se incluye.", "How much earlier video is included."] },
  after: { type: "stepper", min: 0, max: 300, step: 5, default: 10, suffix: "s", unit: ["segundos", "seconds"], l: ["Segundos después de cada aparición", "Seconds after each appearance"], h: ["Cuánto video posterior se incluye.", "How much later video is included."] },
  duration: { type: "select", showIf: { key: "to", value: "link" }, options: DUR(["1h", "1 hora", "1 hour"], ["2h", "2 horas", "2 hours"], ["24h", "1 día", "1 day"], ["3d", "3 días", "3 days"]), default: "24h", l: ["Tiempo que funciona el enlace", "How long the link works"] } } };
CAMPOS["tracking.export.file"] = { adv: true, d: ["Trae el video exportado por partes (sirve para otras aplicaciones).", "Fetches the exported video in parts (used by other applications)."], f: { id: CASO, offset: { hide: true, fixed: 0 } } };
const FRAMES_COMUN = {
  channel: { ...CAM, l: ["Cámara", "Camera"] },
  at: { type: "datetime", l: ["Momento exacto", "Exact moment"], h: ["Para una sola imagen. Si quiere varias, use «Desde» y «Hasta».", "For a single image. For several, use “From” and “To”."] },
  at_list: { hide: true }, from_ts: { ...DESDE, h: ["Inicio del tramo del que se sacan imágenes.", "Start of the stretch images are taken from."] }, to_ts: { ...HASTA, h: ["Fin del tramo (hasta 24 horas).", "End of the stretch (up to 24 hours)."] },
  interval: { type: "select", options: [o("", "—", "—"), ...FRANJA_INTERVALO], adv: false, l: ["Sacar una imagen…", "Take an image…"], h: ["Cada cuánto tiempo se saca una imagen entre «Desde» y «Hasta».", "How often an image is taken between “From” and “To”."] },
  count: { type: "stepper", min: 1, max: 600, l: ["O sacar esta cantidad de imágenes repartidas", "Or take this many images spread evenly"], h: ["Alternativa a «Sacar una imagen…».", "Alternative to “Take an image…”."] },
  crop: { adv: true, l: ["Recortar la imagen", "Crop the image"], ph: ["Ej.: 100,50,640,360", "E.g.: 100,50,640,360"], h: ["Cuatro números separados por comas: izquierda, arriba, ancho y alto en píxeles.", "Four numbers separated by commas: left, top, width and height in pixels."] },
  size: { type: "select", numeric: true, options: [o("", "Tamaño original", "Original size"), o(640, "Pequeña (640 px de ancho)", "Small (640 px wide)"), o(1280, "Mediana (1280 px de ancho)", "Medium (1280 px wide)"), o(1920, "Grande (1920 px de ancho)", "Large (1920 px wide)")], l: ["Tamaño de las imágenes", "Image size"] },
  format: { type: "select", options: [o("jpg", "JPG (ocupa menos)", "JPG (smaller)"), o("png", "PNG (más nitidez)", "PNG (sharper)")], default: "jpg", l: ["Tipo de imagen", "Image type"] },
  max_frames: { type: "stepper", min: 1, max: 600, adv: true, l: ["Máximo de imágenes", "Maximum images"], h: ["Límite de seguridad.", "Safety limit."] },
  time_base: HORA_BASE,
};
CAMPOS["tracking.frames.extract.post"] = { d: ["Saca imágenes sueltas del video de una cámara, de un momento o de un tramo.", "Takes still images from a camera's video, at one moment or over a stretch."], f: { ...FRAMES_COMUN,
  stamp: { type: "multi", csv: true, options: [o("time", "La hora", "The time"), o("channel", "El número de cámara", "The camera number")], l: ["Escribir sobre la imagen", "Write on the image"], h: ["Marque lo que quiera que aparezca impreso.", "Tick what you want printed on it."] },
  cursor: { hide: true }, limit: { hide: true },
  id: { ...CASO, req: false, l: ["Guardar en el seguimiento", "Save in the case"], h: ["Opcional: las imágenes quedan guardadas en ese seguimiento.", "Optional: the images are kept in that case."] } } };
CAMPOS["tracking.frames.info.post"] = { d: ["Dice cuántas imágenes saldrían y cuánto pesarían, sin sacarlas.", "Says how many images there would be and their size, without taking them."], f: FRAMES_COMUN };
CAMPOS["tracking.frames.sheet.post"] = { d: ["Arma una hoja con una imagen de cada cámara cada cierto tiempo, para revisar de un vistazo.", "Builds a sheet with an image from each camera at regular intervals, for a quick review."], f: {
  channels: { ...CANALES_VARIOS, l: ["Cámaras a incluir", "Cameras to include"], h: ["Marque las cámaras que quiere ver en la hoja.", "Tick the cameras you want on the sheet."], req: true },
  from_ts: DESDE, to_ts: HASTA, interval: { ...FRAMES_COMUN.interval, req: true, options: FRANJA_INTERVALO, default: "10s", l: ["Sacar una imagen…", "Take an image…"] },
  cols: { type: "stepper", min: 1, max: 12, default: 6, adv: true, l: ["Columnas de la hoja", "Sheet columns"] }, rows: { type: "stepper", min: 1, max: 12, adv: true, l: ["Filas de la hoja", "Sheet rows"] }, per_sheet: { type: "stepper", min: 1, max: 144, adv: true, l: ["Imágenes por hoja", "Images per sheet"] },
  label: { type: "multi", csv: true, defaults: ["time", "channel"], options: [o("time", "La hora", "The time"), o("channel", "El número de cámara", "The camera number")], l: ["Escribir bajo cada imagen", "Write under each image"] },
  format: FRAMES_COMUN.format, max_frames: FRAMES_COMUN.max_frames, time_base: HORA_BASE, cursor: { hide: true },
  id: { ...CASO, req: false, l: ["Guardar en el seguimiento", "Save in the case"], h: ["Opcional.", "Optional."] } } };
CAMPOS["tracking.show"] = { d: ["Muestra los datos de un seguimiento y sus avistamientos.", "Shows a case's details and its sightings."], f: {
  id: CASO, sighting: FUENTE("avistamiento", ["Ver la imagen de un avistamiento", "See a sighting's image"], ["Opcional: elija un avistamiento para ver su imagen.", "Optional: pick a sighting to see its image."], { numeric: true, dependsOn: "id" }) } };
CAMPOS["tracking.sighting.add.post"] = { d: ["Anote un lugar y un momento donde cree haber visto otra vez a la persona.", "Note a place and moment where you think the person was seen again."], f: {
  id: CASO, channel: { ...CAM, l: ["Cámara donde se la vio", "Camera where they were seen"] },
  at: { type: "datetime", l: ["¿Cuándo se la vio?", "When was the person seen?"], h: ["Día y hora exacta en el video.", "Exact day and time in the video."] },
  confidence: { type: "select", options: [o("probable", "Probable: casi seguro que es la misma persona", "Probable: almost sure it is the same person"), o("possible", "Posible: podría ser la misma persona", "Possible: it might be the same person")], default: "probable", l: ["¿Qué tan seguro está?", "How sure are you?"] },
  reason: { type: "textarea", max: 500, l: ["¿Por qué cree que es la misma persona?", "Why do you think it is the same person?"], ph: ["Ej.: Misma chaqueta roja y mochila azul", "E.g.: Same red jacket and blue backpack"], h: ["Queda anotado junto al avistamiento.", "It is recorded with the sighting."] },
  time_base: HORA_BASE } };
const AVIS = FUENTE("avistamiento", ["Avistamiento", "Sighting"], ["Elija uno de la lista (primero elija el seguimiento).", "Pick one from the list (choose the case first)."], { req: true, numeric: true, dependsOn: "id" });
CAMPOS["tracking.sighting.confirm.post"] = { d: ["Confirma que un avistamiento sí es la persona seguida.", "Confirms that a sighting is indeed the followed person."], f: { id: CASO, sighting: AVIS } };
CAMPOS["tracking.sighting.reject.post"] = { d: ["Descarta un avistamiento que resultó ser otra persona.", "Dismisses a sighting that turned out to be someone else."], f: { id: CASO, sighting: AVIS } };
CAMPOS["tracking.storage.path.move.post"] = { d: ["Mueve la carpeta donde se guardan los seguimientos.", "Moves the folder where tracking cases are kept."], f: { path: { type: "folder", l: ["Nueva carpeta", "New folder"], h: ["Pulse «Elegir carpeta».", "Press “Choose folder”."] }, password: CLAVE } };
CAMPOS["tracking.storage.path.set.post"] = { d: ["Elige la carpeta donde se guardarán los seguimientos.", "Chooses the folder where tracking cases will be kept."], f: { path: { type: "folder", l: ["Carpeta de los seguimientos", "Tracking folder"], h: ["Pulse «Elegir carpeta».", "Press “Choose folder”."] }, password: CLAVE } };
CAMPOS["tracking.storage.quota.set.post"] = { d: ["Fija cuánto disco pueden ocupar los seguimientos.", "Sets how much disk tracking cases may use."], f: { gb: { type: "stepper", min: 1, max: 1000000, step: 10, default: 50, unit: ["GB", "GB"], l: ["Espacio máximo para seguimientos", "Maximum space for tracking cases"] }, password: CLAVE } };
CAMPOS["tracking.storage.usage"] = { d: ["Muestra cuánto espacio ocupa cada seguimiento.", "Shows how much space each case uses."], f: {
  id: { ...CASO, req: false, l: ["Solo este seguimiento", "Only this case"], h: ["Vacío = todos.", "Empty = all."], noneLabel: ["— Todos —", "— All —"] },
  sort: { type: "select", options: [o("size", "Los que más ocupan primero", "Largest first"), o("date", "Los más recientes primero", "Newest first")], default: "size", l: ["Ordenar", "Sort"] } } };
CAMPOS["tracking.topology.link.post"] = { d: ["Indique cuánto tarda una persona en caminar de una cámara a otra vecina; sirve para buscarla más rápido.", "Say how long a person takes to walk from one camera to a neighboring one; it speeds up the search."], f: {
  from_channel: { ...CAM, type: "channel-select", req: true, l: ["Cámara de salida", "Starting camera"], h: ["La cámara por donde la persona pasa primero.", "The camera the person passes first."] },
  to_channel: { ...CAM, type: "channel-select", req: true, l: ["Cámara de llegada", "Arrival camera"], h: ["La cámara vecina a la que llega después.", "The neighboring camera they reach next."] },
  min: { type: "select", options: DUR(["5s", "5 segundos", "5 seconds"], ["15s", "15 segundos", "15 seconds"], ["30s", "30 segundos", "30 seconds"], ["1m", "1 minuto", "1 minute"], ["2m", "2 minutos", "2 minutes"], ["5m", "5 minutos", "5 minutes"]), default: "30s", l: ["Lo más rápido que tardaría", "Fastest it would take"] },
  max: { type: "select", options: DUR(["30s", "30 segundos", "30 seconds"], ["1m", "1 minuto", "1 minute"], ["3m", "3 minutos", "3 minutes"], ["5m", "5 minutos", "5 minutes"], ["10m", "10 minutos", "10 minutes"], ["30m", "30 minutos", "30 minutes"]), default: "3m", l: ["Lo más lento que tardaría", "Slowest it would take"] } } };
CAMPOS["tracking.window"] = { d: ["Dice en qué momento buscar en una cámara anterior, a partir de dónde se vio a la persona.", "Says when to look on an earlier camera, based on where the person was seen."], f: {
  id: CASO, from_channel: { ...CAM, type: "channel-select", req: true, l: ["Cámara donde buscar", "Camera to search"], h: ["La cámara por donde pudo pasar antes.", "The camera the person may have passed before."] },
  to_channel: { ...CAM, type: "channel-select", req: true, l: ["Cámara donde ya se la vio", "Camera where they were seen"], h: ["La cámara donde ya hay un avistamiento.", "The camera where there is already a sighting."] } } };

CAMPOS["link.config.set.post"] = { f: { max_days: { type: "stepper", min: 1, max: 3, default: 3, unit: ["días", "days"], l: ["Duración máxima de un enlace (días)", "Maximum life of a link (days)"], h: ["De 1 a 3 días, prórrogas incluidas.", "From 1 to 3 days, extensions included."] } } };

// ── Cómo se aplican las entradas anteriores a cada campo
const GLOBAL = {
  password: { l: ["Clave maestra", "Master key"], h: ["La clave del dueño del equipo. No se guarda.", "The system owner's key. It is not saved."] },
};

function pares(f, base, v) { if (v) { f[base] = v[0]; f[base + "_en"] = v[1]; } }

export function aplicarSpec(f, s) {
  if (!s) return;
  const { l, h, ph, unit, all, noneLabel, req, hide, adv, ...rest } = s;
  pares(f, "label", l); pares(f, "hint", h); pares(f, "ph", ph); pares(f, "unit", unit); pares(f, "allLabel", all); pares(f, "noneLabel", noneLabel);
  if (l && !h && s.type !== undefined) { /* el texto de ayuda anterior ya no corresponde al control nuevo */ f.hint = f.hint_en = ""; }
  if (req !== undefined) f.required = req;
  if (hide) { f.hidden = true; if (rest.fixed === undefined && f.required && !rest.derive) f.required = false; }
  if (adv !== undefined) f.advanced = adv;
  Object.assign(f, rest);
  if (rest.type && rest.type !== "channel-select" && rest.type !== "channel-select-optional") delete f.options_orig;
  if (f.type === "select" || f.type === "multi") {
    if (rest.options) f.options = rest.options;
  }
}

export function aplicarCamposClaros(modulos) {
  for (const mod of modulos) {
    for (const cmd of mod.commands || []) {
      const c = CAMPOS[cmd.id];
      if (c?.d) { cmd.desc = c.d[0]; cmd.desc_en = c.d[1]; }
      else if (/^(Completa los datos|Elija los datos)/.test(cmd.desc || "")) { cmd.desc = "Elija los datos y pulse el botón."; cmd.desc_en = "Choose the details and press the button."; }
      else if (/^Puls[ae] el botón/.test(cmd.desc || "")) { cmd.desc = "Pulse el botón para ver la información."; cmd.desc_en = "Press the button to see the information."; }
      if (c?.adv) cmd.advancedCmd = true;
      for (const f of cmd.fields || []) {
        let spec = c?.f?.[f.key];
        if (!spec && GLOBAL[f.key] && f.type === "password") spec = GLOBAL[f.key];
        const keepRequired = f.required;
        // un campo que cambia de tipo deja atrás las opciones y la ayuda del tipo anterior
        if (spec && spec.type && spec.type !== f.type) { delete f.options; delete f.numeric; if (f.type === "datetime" || f.type === "number" || f.type === "text" || f.type === "json") f.hint = ""; }
        if (spec && spec.type === "channel-select-optional" || (spec && !spec.type && /channel-select/.test(f.type))) { /* mantiene la lista de cámaras */ }
        aplicarSpec(f, spec);
        if (spec && spec.adv === undefined) f.advanced = false;   // lo que se redefinió aquí es visible, salvo que se marque adv
        if (spec && spec.l && /channel-select/.test(f.type) && (spec.all)) f.allLabel = spec.all[0];
        if (f.required === undefined) f.required = !!keepRequired;
        if (f.hint && !f.hint_en) f.hint_en = f.type === "json" ? "Advanced format: only for those who know the structure." : f.hint;
      }
    }
  }
  return modulos;
}
