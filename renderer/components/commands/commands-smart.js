// Convierte los campos técnicos de los comandos en controles que una persona entiende.
// No cambia la API: solo cómo se pide el dato (lista de cámaras, calendario, duración con opciones, unidades claras).
const DUR_ENLACE = [{ value: "1h", label: "1 hora" }, { value: "2h", label: "2 horas" }, { value: "24h", label: "1 día" }, { value: "3d", label: "3 días" }];
const DIAS_OPC = [1, 3, 7, 14, 30, 60, 90, 180, 365];
const RE_FECHA = /^(from|to|since|until|start|end|desde|hasta)(_ts|_time|_at)?$/;
const RE_AVANZADO = /(port|probe|timeout|segment|min_level|max_per_channel|nivel|workers|interval|wait)/;
const RE_DIAS = /^(max_days|days|days_kept|max_dias|dias)$/;

const TITULOS = { "Configurar configuración": "Cambiar ajustes", "Ver configuración": "Ver ajustes", "Sincronizar enlace": "Actualizar enlaces" };
const ETIQUETAS = { "Clave maestra": "Clave del equipo", "Con código": "Pedir un código para abrir el enlace", "Esperar": "Esperar a que termine", "Máximo de días": "Duración máxima (días)",
  "Máximo por cámara": "Máximo de enlaces por cámara", "Nivel mínimo": "Quién puede usarlo", "Dirección": "Dirección del servicio",
  "Zone id": "Zona", "Time base": "Base de tiempo", "At": "En", "At list": "Lista de momentos", "Grid": "Cuadrícula", "Actions": "Acciones", "Action": "Acción", "Reason": "Motivo", "Lang": "Idioma",
  "Lat": "Latitud", "Lng": "Longitud", "Heading": "Orientación", "Fov": "Ángulo de visión", "Range": "Alcance", "Site": "Sitio", "Address": "Dirección", "Boundary": "Límite del sitio", "Notes": "Notas",
  "Geojson": "Mapa (GeoJSON)", "Apply": "Aplicar", "Max frames": "Máximo de imágenes", "Sighting": "Avistamiento", "Points": "Puntos", "Cells": "Celdas", "Classes": "Clases", "Min confidence": "Confianza mínima",
  "Confidence": "Confianza", "Rule": "Regla", "Direction": "Dirección del paso", "Dwell seconds": "Permanencia (s)", "Line edge": "Borde de la línea", "Schedule": "Horario", "Min interval s": "Intervalo mínimo (s)",
  "Raw destination": "Destino sin proteger", "Encrypted destination": "Destino protegido", "Delay minutes": "Retraso (minutos)", "Staging quota": "Espacio temporal", "Allow convert to raw": "Permitir volver al formato original",
  "Before": "Antes", "After": "Después", "To": "Hasta", "To format": "Al formato", "From format": "Desde el formato", "Offset": "Desplazamiento", "Text": "Texto", "Crop": "Recorte", "Size": "Tamaño", "Stamp": "Marca de hora",
  "Cols": "Columnas", "Rows": "Filas", "Per sheet": "Por hoja", "Sort": "Orden", "Gb": "Espacio (GB)", "Min": "Mínimo", "Max": "Máximo", "Max seconds": "Máximo de segundos", "Quota": "Cuota", "Quota gb": "Cuota (GB)",
  "Channel quota gb": "Cuota del canal (GB)", "Clear quota": "Quitar cuota", "Clear channel quota": "Quitar cuota del canal", "Detections": "Detecciones", "Destination": "Destino", "Disk close": "Disco casi lleno", "Disk open": "Disco con espacio",
  "Dry run": "Solo simular", "Frames": "Imágenes", "Image": "Imagen", "Ips": "Direcciones IP", "Keep source": "Conservar el original", "Kind": "Tipo", "Manufacturer": "Fabricante", "Model": "Modelo", "New name": "Nombre nuevo",
  "Segment": "Segmento", "Seq from": "Desde el n.º", "Seq to": "Hasta el n.º", "Start record": "Iniciar grabación", "Step s": "Paso (s)", "Storage path": "Carpeta de almacenamiento", "Subnet": "Subred", "Time from": "Hora desde",
  "Time local": "Hora local", "Time to": "Hora hasta", "Umbral s": "Umbral (s)", "Zones": "Zonas", "Time": "Hora" };

function mejorarCampo(cmd, f) {
  const k = String(f.key || "").toLowerCase();
  if (ETIQUETAS[f.label]) f.label = ETIQUETAS[f.label];
  if (k === "password" && f.type === "text") f.type = "password";
  if (f.type === "password" && !f.hint) f.hint = "La clave del dueño del equipo. No se guarda.";
  if ((f.type === "number" || f.type === "text") && /^(channel|canal)$/.test(k)) f.type = f.required ? "channel-select" : "channel-select-optional";
  else if (f.type === "text" && RE_FECHA.test(k)) { f.type = "datetime"; f.hint = f.hint === "JSON" ? "" : f.hint; }
  else if (k === "duration" && String(cmd.id).startsWith("link.")) { f.type = "select"; f.options = DUR_ENLACE; f.default = f.default || "24h"; }
  else if (k === "id" && String(cmd.id).startsWith("link.")) { f.type = "link-select"; f.label = "Enlace"; f.required = true; }
  else if (f.type === "number" && /_mb$/.test(k)) { f.type = "mb"; f.hint = ""; }
  else if (f.type === "number" && RE_DIAS.test(k)) {
    const enlace = String(cmd.id).startsWith("link.");     // enlaces: la vida máxima es de 1 a 3 días
    const opts = enlace ? [1, 3] : [...DIAS_OPC]; const d = Number(f.default); if (!enlace && d && !opts.includes(d)) opts.push(d);
    f.type = "select"; f.numeric = true; f.options = opts.sort((a, b) => a - b).map((n) => ({ value: n, label: `${n} ${n === 1 ? "día" : "días"}` }));
    if (!f.required) f.options.unshift({ value: "", label: "Sin cambios" });
  }
  if (f.type === "json") { f.hint = "Formato avanzado: solo para quien conoce la estructura."; if (!f.required) f.advanced = true; }
  if (!f.required && RE_AVANZADO.test(k) && f.type !== "checkbox") f.advanced = true;
  if (!f.required && /^(wait)$/.test(k)) f.advanced = true;
}

function descripcionHumana(d) {
  if (/Pulsa el botón/.test(d || "")) return "Pulse el botón para ver la información.";
  let m;
  if ((m = /^Consulta «(.+)» del NVR\.$/.exec(d || ""))) return "Pulse el botón para ver la información.";
  if ((m = /^Ejecuta «(.+)» en el NVR\.$/.exec(d || ""))) return "Completa los datos y pulsa el botón.";
  return d;
}

export function mejorarComandos(modulos) {
  for (const mod of modulos) {
    for (const cmd of mod.commands || []) {
      if (TITULOS[cmd.title]) { cmd.title = TITULOS[cmd.title]; if (cmd.actionLabel) cmd.actionLabel = cmd.title; }
      cmd.desc = descripcionHumana(cmd.desc);
      for (const f of cmd.fields || []) mejorarCampo(cmd, f);
    }
  }
  return modulos;
}
