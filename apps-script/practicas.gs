/* =====================================================================
   LECTOR DE ALERTAS DE EMPLEO → Supabase (tabla `ofertas`)
   ---------------------------------------------------------------------
   Corre en Google Apps Script dentro de TU cuenta de Gmail (ver README,
   sección "Buscador de prácticas"). Cada 2 horas:
     1. Busca los correos de alertas de empleo (LinkedIn, Computrabajo,
        Bumeran, Indeed, Laborum, …) que aún no procesó.
     2. Extrae cada aviso (título, empresa, ubicación, enlace).
     3. Le pone puntaje según tu perfil y descarta lo que no encaja.
     4. Envía los que sí encajan a Supabase y etiqueta el correo como
        procesado (etiqueta "Prácticas/procesado").
   No guarda contraseñas: Google ejecuta el script con tu permiso, y a
   Supabase solo puede AGREGAR ofertas usando un token propio.
   ===================================================================== */

/* ---------- Configuración que puedes editar ---------- */
const CONFIG = {
  // Plataformas: dominio del remitente → nombre. `patron` = enlace de un aviso (si se conoce).
  plataformas: [
    { dominio: "linkedin.com", nombre: "LinkedIn", patron: /linkedin\.com\/(?:comm\/)?jobs\/view\/(\d+)/i, soloPatron: true },
    { dominio: "computrabajo.com", nombre: "Computrabajo", patron: /computrabajo\.com\/ofertas-de-trabajo\/[^?#"]*?([0-9A-F]{24,})/i },
    { dominio: "bumeran.com.pe", nombre: "Bumeran", patron: /bumeran\.com\.pe\/empleos\/[^?#"]*?-(\d{6,})\.html/i },
    { dominio: "indeed.com", nombre: "Indeed", patron: /indeed\.com\/[^"]*?[?&](?:jk|vjk)=([0-9a-f]{10,})/i },
    { dominio: "laborum.pe", nombre: "Laborum", patron: null },
    { dominio: "konzerta.com", nombre: "Konzerta", patron: null },
    { dominio: "glassdoor.com", nombre: "Glassdoor", patron: /glassdoor\.[a-z.]+\/[^"]*?jobListingId=(\d+)/i },
    { dominio: "trabajando.pe", nombre: "Trabajando", patron: null },
    { dominio: "empleosperu.gob.pe", nombre: "Empleos Perú", patron: null },
    { dominio: "servir.gob.pe", nombre: "Talento Perú (SERVIR)", patron: null },
    { dominio: "getonbrd.com", nombre: "Get on Board", patron: null },
    { dominio: "jooble.org", nombre: "Jooble", patron: null },
    { dominio: "talent.com", nombre: "Talent.com", patron: null },
    { dominio: "universia.net", nombre: "Universia", patron: null }
  ],
  diasAtras: 7,           // revisa correos de los últimos N días
  puntajeMinimo: 3,       // los avisos con menos puntos se descartan
  etiqueta: "Prácticas/procesado"
};

/* ---------- Perfil: palabras que suman o restan ----------
   Cada regla: [expresión, puntos, grupo]. Los grupos deciden si el aviso encaja:
   - "carrera": tu carrera directamente → siempre encaja.
   - "salud" + ("afin" o "rol"): sector salud que pide una carrera afín o un rol técnico. */
const REGLAS = [
  // Tu carrera
  [/biom[eé]dic|bioingenier|biomedical|ingenier[ií]a cl[ií]nica|clinical engineer|electromedic|equipos? m[eé]dicos?|dispositivos? m[eé]dicos?|medical (device|equipment)|tecnolog[ií]a biom/i, 5, "carrera"],
  // Sector salud
  [/cl[ií]nica|hospital|salud|health|m[eé]dic[oa]s?\b|pharma|farmac|laborator|diagn[oó]stic|essalud|minsa|oftalm|odontol|dental|imagenolog|radiolog|rayos x|resonancia|tom[oó]graf|ec[oó]graf|quir[oó]fan|quir[uú]rgic|biotecnolog|sanitari|droguer[ií]a|digemid|esteriliz|ventilador|monitor de signos|medical|medtech|med tech|healthcare|life sciences|pharmaceutical|patient|johnson ?& ?johnson|\bj&j\b|philips|siemens healthineers|ge health|medtronic|baxter|abbott|roche|bayer|pfizer|novartis|sanofi|astrazeneca|b\.? ?braun|mindray|dr[aä]ger|stryker|olympus|fresenius|boston scientific|becton|zeiss|sysmex|beckman|biom[eé]rieux|edwards lifesciences|hamilton medical|nihon kohden/i, 2, "salud"],
  // Carreras afines
  [/electr[oó]nic|mecatr[oó]nic|el[eé]ctric|mec[aá]nic|industrial|telecomunicac|automatizaci|instrumentaci|f[ií]sic[oa] (m[eé]dic|aplic)|ingenier[ií]a de sistemas|ingenier[ií]a qu[ií]mica|ciencias e ingenier|electronics?\b|electrical|mechatronics?|mechanical|industrial engineer|instrumentation/i, 2, "afin"],
  // Roles técnicos que encajan con tu perfil
  [/mantenimiento|soporte t[eé]cnico|servicio t[eé]cnico|field service|ingenier[oa] de (servicio|campo|aplicaciones)|especialista de producto|product specialist|aplicaciones cl[ií]nicas|calibraci|metrolog|validaci[oó]n|aseguramiento de (la )?calidad|control de calidad|asuntos regulatorios|regulatory|buenas pr[aá]cticas|\bbpm\b|gesti[oó]n de (equipos|tecnolog)|ventas t[eé]cnicas|venta de equipos|instalaci[oó]n de equipos|service engineer|field engineer|maintenance|quality (engineer|assurance|control)|manufacturing engineer|process engineer|development engineer|r&d|lab(oratory)? engineer|systems engineer|validation|clinical (specialist|engineer|application)|applications? specialist|technical support|calibration|biomedical technician/i, 2, "rol"],
  // Prácticas / estudiante
  [/practicante|(?<!buenas )pr[aá]cticas?|pre[\s-]?profesional|trainee|intern\b|internship|pasant[ií]a|estudiante|[uú]ltimos? ciclos?/i, 3, "practica"],
  // Puestos de ingeniero para quien recién empieza
  [/\bjunior\b|\bjr\.?\b|reci[eé]n egresad|sin experiencia|0 ?a ?1 a[nñ]o|1 a[nñ]o de experiencia|entry[\s-]level|\bassociate\b|graduate\b/i, 2, "junior"],
  // Proyectos e investigación
  [/proyecto|investigaci[oó]n|innovaci[oó]n|research|startup|i\+d/i, 1, "proyecto"],
  // Restan: experiencia o cargos que no aplican
  [/\bsenior\b|\bsr\.?\b|\bjefe|jefatura|gerente|manager|director|\blead\b|supervisor|coordinador|\bprincipal\b|\bstaff engineer|head of/i, -4, "neg"],
  [/([3-9]|\d{2})\+? a[nñ]os de experiencia|experiencia (m[ií]nima )?de ([3-9]|\d{2}) a[nñ]os|([3-9]|\d{2})\+? years/i, -4, "neg"],
  [/colegiad|habilitad[oa] (por|en) el colegio|titulad[oa]|enfermer|m[eé]dico cirujano|obstetr|odont[oó]log|psic[oó]log|nutricionista|qu[ií]mico farmac[eé]utico|tecn[oó]log[oa] m[eé]dic|t[eé]cnic[oa] en enfermer|visitador m[eé]dico|cajer|vendedor de tienda|delivery|conductor|almacener/i, -5, "neg"]
];

// Tipo de oferta (el primero que coincide)
const TIPOS = [
  ["publico", /minsa|essalud|ministerio|gobierno|municipal|diresa|\bdiris\b|servir|instituto nacional|hospital nacional|\binen\b|\bino\b|\binsn\b|sector p[uú]blico|convocatoria cas/i],
  ["farma", /farmac|pharma|bayer|pfizer|novartis|sanofi|astrazeneca|laboratorios?\b(?! cl[ií]nico)|droguer[ií]a|digemid|\bbpm\b|buenas pr[aá]cticas de manufactura/i],
  ["equipos", /equipos? m[eé]dicos?|dispositivos? m[eé]dicos?|electromedic|medical (device|equipment)|servicio t[eé]cnico|field service|product specialist|especialista de producto|siemens healthineers|philips|ge health|mindray|medtronic|dr[aä]ger|stryker|olympus|fresenius|baxter|b\.? ?braun|abbott|roche diagnostics|venta de equipos|medtech|med tech|johnson ?& ?johnson|boston scientific|becton|zeiss|edwards lifesciences|hamilton medical|nihon kohden|sysmex|beckman/i],
  ["clinica", /cl[ií]nica|hospital|centro de salud|policl[ií]nico|laboratorio cl[ií]nico|centro m[eé]dico|salud/i],
  ["proyectos", /proyecto|investigaci[oó]n|innovaci[oó]n|research|startup|universidad/i]
];

/* ---------- Categoría ----------
   preprofesional: estudiantes · profesional: egresados/bachilleres · ingeniero: puestos de ingeniero */
function categorizar(texto) {
  if (/pre[\s-]?profesional/i.test(texto)) return "preprofesional";
  if (/practicante profesional|pr[aá]cticas? profesional|egresad|bachiller|reci[eé]n graduad|trainee|graduate program/i.test(texto)) return "profesional";
  if (/practicante|(?<!buenas )pr[aá]cticas?\b|pasant[ií]a|\bintern\b|internship|estudiante|[uú]ltimos? ciclos?/i.test(texto)) return "preprofesional";
  return "ingeniero";
}

/* ---------- Puntaje ---------- */
function evaluar(texto) {
  let puntaje = 0;
  const motivos = [], grupos = {};
  REGLAS.forEach(([re, pts, grupo]) => {
    const m = texto.match(re);
    if (!m) return;
    puntaje += pts;
    grupos[grupo] = true;
    motivos.push((pts > 0 ? "+" : "") + pts + " " + m[0].toLowerCase());
  });
  const encaja = grupos.carrera || (grupos.salud && (grupos.afin || grupos.rol));
  const tipo = (TIPOS.find(([, re]) => re.test(texto)) || ["otro"])[0];
  return { puntaje, motivos, encaja: !!encaja && puntaje >= CONFIG.puntajeMinimo, tipo, categoria: categorizar(texto) };
}

/* ---------- Lectura de un correo ---------- */
const BASURA = /darse de baja|desuscrib|unsubscribe|cancelar (la )?suscrip|preferencias de|configuraci[oó]n de|privacidad|privacy|centro de ayuda|help center|t[eé]rminos y|terms of|ver (todas|todos|m[aá]s)|see (all|more)|view (all|more)|descarga la|download|app store|google play|mi perfil|tu perfil|mi cuenta|iniciar sesi|sign in|(editar|administrar|gestionar) (tus |la |las )?alertas?|manage (your )?(alerts|preferences|settings)|©|copyright|pol[ií]tica de|cookies|^postular|^apply|^ver empleo|^ver oferta|^view job|^ver detalle|^(revisa|ver) las vacantes|aviso legal|^contact(ar|o|anos|en)?$|^condiciones|^inicio$|^home$|^jobs?$|^empleos?$/i;

function decodificar(s) {
  return String(s || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ").replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/\s+/g, " ").trim();
}

const normalizar = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

function huella(s) {
  // FNV-1a de 32 bits ×2 → 16 caracteres hex; suficiente para evitar repetidos
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = Math.imul(h2 ^ c, 2246822519) >>> 0;
  }
  return ("0000000" + h1.toString(16)).slice(-8) + ("0000000" + h2.toString(16)).slice(-8);
}

/** Extrae los avisos de un correo HTML de una plataforma. */
function extraerAvisos(html, plataforma, fecha) {
  const avisos = {};
  const re = /<a\b[^>]*?href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html))) {
    const url = decodificar(m[1]).replace(/ /g, "");
    const titulo = decodificar(m[2]);
    if (!/^https:\/\//i.test(url)) continue;
    const pm = plataforma.patron ? url.match(plataforma.patron) : null;
    if (plataforma.soloPatron && !pm) continue;
    if (titulo.length < 6 || titulo.length > 160 || BASURA.test(titulo)) continue;

    // Texto que sigue al enlace (hasta el próximo enlace): suele traer "Empresa · Ubicación"
    let fin = html.slice(re.lastIndex).search(/<a\b/i);
    if (fin < 0 || fin > 1200) fin = 1200;
    const despues = decodificar(html.slice(re.lastIndex, re.lastIndex + fin)).slice(0, 220);
    const partes = despues.split(/\s[·•|–-]\s|\s{2,}/).map((x) => x.trim()).filter((x) => x && x.length < 80 && !BASURA.test(x));
    const empresa = partes[0] || "";
    const ubicacion = partes[1] || "";

    const clave = pm ? plataforma.nombre + ":" + pm[1] : normalizar(titulo) + "|" + normalizar(empresa);
    if (avisos[clave]) continue;
    avisos[clave] = { titulo, empresa, ubicacion, url: pm ? limpiarUrl(url, plataforma, pm) : url, contexto: despues };
  }

  return Object.values(avisos).map((a) => {
    const ev = evaluar([a.titulo, a.empresa, a.ubicacion, a.contexto].join(" · "));
    return {
      // Misma huella para el mismo aviso aunque llegue de otra plataforma
      id: huella(normalizar(a.titulo) + "|" + normalizar(a.empresa || plataforma.nombre)),
      fuente: plataforma.nombre,
      titulo: a.titulo,
      empresa: a.empresa || null,
      ubicacion: a.ubicacion || null,
      url: a.url,
      tipo: ev.tipo,
      categoria: ev.categoria,
      puntaje: ev.puntaje,
      motivos: ev.motivos,
      fecha_aviso: fecha ? new Date(fecha).toISOString() : null,
      encaja: ev.encaja
    };
  });
}

function limpiarUrl(url, plataforma, pm) {
  if (plataforma.nombre === "LinkedIn") return "https://www.linkedin.com/jobs/view/" + pm[1] + "/";
  if (plataforma.nombre === "Indeed") return "https://pe.indeed.com/viewjob?jk=" + pm[1];
  return url.split("?")[0];
}

/* ---------- Gmail + Supabase (solo dentro de Apps Script) ---------- */
function consultaGmail() {
  const dominios = CONFIG.plataformas.map((p) => p.dominio).join(" OR ");
  return `from:(${dominios}) newer_than:${CONFIG.diasAtras}d -label:"${CONFIG.etiqueta}"`;
}

function plataformaDe(remitente) {
  const r = String(remitente).toLowerCase();
  return CONFIG.plataformas.find((p) => r.includes(p.dominio));
}

function leerCorreos(maxHilos) {
  const hilos = GmailApp.search(consultaGmail(), 0, maxHilos || 50);
  const ofertas = [];
  hilos.forEach((hilo) => hilo.getMessages().forEach((msg) => {
    const plataforma = plataformaDe(msg.getFrom());
    if (plataforma) ofertas.push(...extraerAvisos(msg.getBody(), plataforma, msg.getDate()));
  }));
  // Quita repetidos (mismo aviso en varios correos/plataformas)
  const unicas = {};
  ofertas.forEach((o) => { if (!unicas[o.id] || o.puntaje > unicas[o.id].puntaje) unicas[o.id] = o; });
  return { hilos, ofertas: Object.values(unicas) };
}

/** Función principal: la ejecuta el activador cada 2 horas. */
function revisarAlertas() {
  const props = PropertiesService.getScriptProperties();
  const url = props.getProperty("SUPABASE_URL"), key = props.getProperty("SUPABASE_ANON_KEY"), token = props.getProperty("INGEST_TOKEN");
  if (!url || !key || !token) throw new Error("Faltan SUPABASE_URL, SUPABASE_ANON_KEY o INGEST_TOKEN en Propiedades del script.");

  const { hilos, ofertas } = leerCorreos(50);
  const enviar = ofertas.filter((o) => o.encaja).map(({ encaja, ...o }) => o);

  const res = UrlFetchApp.fetch(url.replace(/\/+$/, "") + "/rest/v1/rpc/ingest_ofertas", {
    method: "post",
    contentType: "application/json",
    headers: { apikey: key, Authorization: "Bearer " + key },
    payload: JSON.stringify({ p_token: token, p_ofertas: enviar }),
    muteHttpExceptions: true
  });
  if (res.getResponseCode() >= 300) throw new Error("Supabase respondió " + res.getResponseCode() + ": " + res.getContentText());

  // Solo después de guardar, se marcan los correos como procesados
  const etiqueta = GmailApp.getUserLabelByName(CONFIG.etiqueta) || GmailApp.createLabel(CONFIG.etiqueta);
  hilos.forEach((h) => h.addLabel(etiqueta));
  console.log(`Correos: ${hilos.length} · avisos leídos: ${ofertas.length} · enviados: ${enviar.length} · nuevos en la base: ${res.getContentText()}`);
}

/** Prueba sin guardar nada: muestra en el registro qué encontraría. */
function probar() {
  const { hilos, ofertas } = leerCorreos(20);
  console.log("Consulta: " + consultaGmail() + " → " + hilos.length + " hilos");
  ofertas.sort((a, b) => b.puntaje - a.puntaje).forEach((o) =>
    console.log(`${o.encaja ? "✔" : "✘"} [${o.puntaje}] ${o.titulo} — ${o.empresa || "?"} (${o.fuente}, ${o.categoria}, ${o.tipo}) ${o.motivos.join(", ")}`));
}

/** Ejecútala una vez: crea el activador que corre cada 2 horas. */
function instalar() {
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === "revisarAlertas").forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("revisarAlertas").timeBased().everyHours(2).create();
  console.log("Listo: revisarAlertas() correrá cada 2 horas.");
}

// Para pruebas fuera de Apps Script (Node.js)
if (typeof module !== "undefined") module.exports = { evaluar, categorizar, extraerAvisos, huella, normalizar, CONFIG };
