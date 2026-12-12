/* =====================================================================
   Módulo: Prácticas (buscador de convocatorias)
   Datos: tabla `ofertas` de Supabase (o localStorage en modo local).
   Configuración (interruptor y categorías): Store "practicas" → tabla modules;
   el lector de alertas la respeta al guardar (ver supabase/ofertas.sql).
   ===================================================================== */
(function () {
  const CATEGORIAS = {
    preprofesional: { n: "Practicante preprofesional", d: "Para estudiantes de últimos ciclos",
      busquedas: ["practicante ingeniería biomédica", "practicante pre profesional equipos médicos", "practicante ingeniería clínica", "practicante electrónica hospital", "practicante mantenimiento clínica"] },
    profesional: { n: "Practicante profesional", d: "Para egresados y bachilleres",
      busquedas: ["practicante profesional ingeniería biomédica", "prácticas profesionales equipos médicos", "trainee ingeniería biomédica", "practicante profesional ingeniería electrónica salud"] },
    ingeniero: { n: "Ingeniero biomédico", d: "Puestos de ingeniero junior",
      busquedas: ["ingeniero biomédico", "ingeniero biomédico junior", "ingeniero clínico", "ingeniero de servicio equipos médicos", "especialista de producto equipos médicos"] }
  };
  const TIPOS = {
    clinica: "Clínicas y hospitales",
    farma: "Farmacéuticas",
    equipos: "Equipos médicos",
    publico: "Sector público",
    proyectos: "Proyectos",
    otro: "Otras"
  };
  const ESTADOS = {
    nueva: { n: "Nueva", c: "var(--accent)" },
    guardada: { n: "Guardada", c: "#3a86ff" },
    postule: { n: "Postulé", c: "#8338ec" },
    entrevista: { n: "Entrevista", c: "#2a9d8f" },
    descartada: { n: "Descartada", c: "#6c757d" }
  };
  const FILTROS_ESTADO = {
    disponibles: (e) => e === "nueva" || e === "guardada",   // aún no postulaste
    postuladas: (e) => e === "postule" || e === "entrevista",
    descartada: (e) => e === "descartada",
    todas: () => true
  };

  let ofertas = [], meta = null, loaded = false, editing = null;
  const vistasAhora = new Set();   // vistas en esta sesión: ya no cuentan en el menú, pero conservan la etiqueta NUEVA
  const filtro = { cat: "all", tipo: "all", estado: "disponibles", q: "", orden: "puntaje" };

  /* ---------- Configuración (interruptor + categorías) ---------- */
  const cfg = () => {
    const c = Store.get("practicas", { activo: true, categorias: {} });
    c.categorias ||= {};
    Object.keys(CATEGORIAS).forEach((k) => { if (typeof c.categorias[k] !== "boolean") c.categorias[k] = true; });
    if (typeof c.activo !== "boolean") c.activo = true;
    return c;
  };
  const catDe = (o) => (CATEGORIAS[o.categoria] ? o.categoria : "preprofesional");
  const catOn = (k) => cfg().categorias[k] !== false;
  const enUso = (o) => catOn(catDe(o));   // la oferta pertenece a una categoría encendida

  /* ---------- Datos ---------- */
  const local = () => Store.mode === "local";
  const DB = {
    async list() {
      if (local()) return structuredClone(Store.get("ofertas", []));
      const { data, error } = await Store.sb.from("ofertas").select("*").order("creada", { ascending: false }).limit(1000);
      if (error) throw error;
      return data;
    },
    async meta() {
      if (local()) return null;
      const { data } = await Store.sb.from("ofertas_meta").select("valor,actualizada").eq("clave", "ultima_revision").maybeSingle();
      return data;
    },
    async upsert(o) {
      o.actualizada = new Date().toISOString();
      if (local()) {
        const list = Store.get("ofertas", []), i = list.findIndex((x) => x.id === o.id);
        if (i >= 0) list[i] = o; else list.unshift(o);
        return Store.save("ofertas");
      }
      const { error } = await Store.sb.from("ofertas").upsert(o);
      if (error) throw error;
    },
    async patch(ids, cambios) {
      if (!ids.length) return;
      cambios.actualizada = new Date().toISOString();
      if (local()) {
        Store.get("ofertas", []).forEach((x) => ids.includes(x.id) && Object.assign(x, cambios));
        return Store.save("ofertas");
      }
      const { error } = await Store.sb.from("ofertas").update(cambios).in("id", ids);
      if (error) throw error;
    },
    async remove(id) {
      if (local()) { Store.cache.ofertas = Store.get("ofertas", []).filter((x) => x.id !== id); return Store.save("ofertas"); }
      const { error } = await Store.sb.from("ofertas").delete().eq("id", id);
      if (error) throw error;
    }
  };

  async function load() {
    try {
      [ofertas, meta] = await Promise.all([DB.list(), DB.meta()]);
      loaded = true;
    } catch (e) {
      console.error(e);
      $("#jobList").innerHTML = `<div class="alert err">No se pudieron leer las ofertas: ${esc(e.message)}. ¿Ya ejecutaste <span class="mono">supabase/ofertas.sql</span>?</div>`;
      return false;
    }
    badge();
    return true;
  }

  function badge() {
    const n = cfg().activo ? ofertas.filter((o) => !o.vista && !vistasAhora.has(o.id) && enUso(o)).length : 0;
    const b = $("#jobBadge");
    b.textContent = n; b.hidden = !n;
  }

  /* ---------- Vista ---------- */
  const fecha = (s) => { if (!s) return ""; const d = new Date(s); return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`; };
  const hace = (s) => {
    const min = Math.round((Date.now() - new Date(s)) / 6e4);
    return min < 60 ? `hace ${min} min` : min < 1440 ? `hace ${Math.round(min / 60)} h` : `hace ${Math.round(min / 1440)} días`;
  };

  function visibles() {
    const q = filtro.q.trim().toLowerCase();
    const porEstado = FILTROS_ESTADO[filtro.estado] || ((e) => e === filtro.estado);
    return ofertas.filter((o) => enUso(o) &&
      (filtro.cat === "all" || catDe(o) === filtro.cat) &&
      (filtro.tipo === "all" || o.tipo === filtro.tipo) &&
      porEstado(o.estado) &&
      (!q || [o.titulo, o.empresa, o.ubicacion, o.fuente, o.notas].join(" ").toLowerCase().includes(q))
    ).sort((a, b) => filtro.orden === "puntaje"
      ? (b.puntaje ?? -99) - (a.puntaje ?? -99) || b.creada.localeCompare(a.creada)
      : filtro.orden === "limite"
      ? (a.fecha_limite || "9999").localeCompare(b.fecha_limite || "9999")
      : b.creada.localeCompare(a.creada));
  }

  function renderSwitch() {
    const c = cfg();
    $("#jobActivo").checked = c.activo;
    $("#jobActivoLbl").textContent = c.activo ? "Búsqueda encendida" : "Búsqueda apagada";
    $("#jobPaused").hidden = c.activo;
    $("#view-practicas").classList.toggle("paused", !c.activo);
  }

  function renderCategorias() {
    if (filtro.cat !== "all" && !catOn(filtro.cat)) filtro.cat = "all";
    $("#jobCats").innerHTML = Object.entries(CATEGORIAS).map(([k, c]) => {
      const on = catOn(k);
      const n = ofertas.filter((o) => catDe(o) === k && FILTROS_ESTADO.disponibles(o.estado)).length;
      return `<div class="jcat ${on ? "" : "off"} ${filtro.cat === k ? "sel" : ""}">
        <button class="jcat-main" data-cat="${k}" ${on ? "" : "disabled"} title="${on ? "Ver solo esta categoría" : "Categoría apagada"}">
          <b>${c.n}</b><span>${c.d}</span><em>${on ? `${n} disponible${n === 1 ? "" : "s"}` : "Apagada"}</em>
        </button>
        <label class="switch" title="${on ? "Apagar" : "Encender"} esta categoría">
          <input type="checkbox" data-cat-toggle="${k}" ${on ? "checked" : ""}><span class="slider"></span>
        </label>
      </div>`;
    }).join("");
  }

  function renderKpis() {
    const c = (f) => ofertas.filter((o) => enUso(o) && (filtro.cat === "all" || catDe(o) === filtro.cat) && f(o.estado)).length;
    $("#jobKpis").innerHTML = [["Nuevas", c((e) => e === "nueva")], ["Por postular", c(FILTROS_ESTADO.disponibles)],
      ["Postuladas", c((e) => e === "postule")], ["Entrevistas", c((e) => e === "entrevista")]]
      .map(([l, v]) => `<div class="card kpi"><div class="l">${l}</div><div class="v">${v}</div></div>`).join("");
  }

  function renderFiltros() {
    const base = ofertas.filter((o) => enUso(o) && (filtro.cat === "all" || catDe(o) === filtro.cat) && FILTROS_ESTADO.disponibles(o.estado));
    const cuenta = (t) => base.filter((o) => t === "all" || o.tipo === t).length;
    $("#jobTipos").innerHTML = [["all", "Todos los tipos"], ...Object.entries(TIPOS)].map(([k, n]) =>
      `<button class="jfilter ${filtro.tipo === k ? "on" : ""}" data-tipo="${k}">${n} <span>${cuenta(k)}</span></button>`).join("");
  }

  function renderLista() {
    const list = visibles();
    const hoy = ymd(new Date());
    const ningunaCat = !Object.keys(CATEGORIAS).some(catOn);
    $("#jobList").innerHTML = list.map((o) => {
      const venc = o.fecha_limite && o.fecha_limite < hoy;
      const postulada = o.estado === "postule" || o.estado === "entrevista";
      return `<article class="job ${o.estado}" data-id="${esc(o.id)}">
        <div class="job-main">
          <div class="job-top">
            ${!o.vista ? `<span class="jnew">NUEVA</span>` : ""}
            <span class="jtipo">${CATEGORIAS[catDe(o)].n}</span>
            <span class="jtipo">${TIPOS[o.tipo] || "Otras"}</span>
            ${o.puntaje != null ? `<span class="jscore" title="${esc((o.motivos || []).join(" · "))}">${o.puntaje} pts</span>` : `<span class="jscore manual">manual</span>`}
          </div>
          <a class="job-title" href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.titulo)}</a>
          <div class="job-meta">${[o.empresa, o.ubicacion, o.fuente, fecha(o.fecha_aviso || o.creada)].filter(Boolean).map(esc).join(" · ")}</div>
          ${o.fecha_limite ? `<div class="job-limit ${venc ? "late" : ""}">Fecha límite: ${fecha(o.fecha_limite + "T12:00")}${venc ? " (vencida)" : ""}</div>` : ""}
          ${o.notas ? `<div class="job-notes">${esc(o.notas)}</div>` : ""}
        </div>
        <div class="job-side">
          ${o.estado === "descartada" ? "" : postulada
            ? `<button class="btn sm job-apply undo" title="Vuelve a mostrarla entre las disponibles">↺ No he postulado</button>`
            : `<button class="btn sm primary job-apply" title="Deja de aparecer entre las disponibles">✓ Ya postulé</button>`}
          <select class="job-estado" aria-label="Estado" style="border-color:${ESTADOS[o.estado]?.c}">
            ${Object.entries(ESTADOS).map(([k, v]) => `<option value="${k}" ${o.estado === k ? "selected" : ""}>${v.n}</option>`).join("")}
          </select>
          <button class="btn sm ghost job-edit">Detalles</button>
        </div>
      </article>`;
    }).join("") || `<div class="card"><p class="note" style="margin:0">${ningunaCat
      ? "Todas las categorías están apagadas. Enciende al menos una para ver ofertas."
      : ofertas.length
      ? (filtro.estado === "disponibles" ? "No hay ofertas por postular con estos filtros. Las que marcaste como postuladas están en el filtro \"Postuladas\"." : "No hay ofertas con estos filtros.")
      : "Aún no hay ofertas. Cuando el lector de alertas encuentre convocatorias para tu perfil aparecerán aquí; también puedes agregarlas a mano."}</p></div>`;
  }

  function renderInfo() {
    $("#jobLast").textContent = local()
      ? "Modo local: el lector de correos solo funciona con Supabase."
      : !cfg().activo ? "Búsqueda apagada: el lector no guarda ofertas nuevas."
      : meta ? `Última revisión del lector: ${hace(meta.actualizada)} (${meta.valor?.nuevas ?? 0} nuevas).`
      : "El lector de correos aún no ha enviado datos.";
    const enc = encodeURIComponent;
    $("#jobSearches").innerHTML = Object.entries(CATEGORIAS).filter(([k]) => catOn(k)).map(([, c]) =>
      `<li class="jsearch-cat">${c.n}</li>` + c.busquedas.map((b) => `<li>${esc(b)}
        <a href="https://www.linkedin.com/jobs/search/?keywords=${enc(b)}&location=${enc("Lima, Perú")}" target="_blank" rel="noopener">LinkedIn</a>
        <a href="https://pe.indeed.com/jobs?q=${enc(b)}&l=Lima" target="_blank" rel="noopener">Indeed</a></li>`).join("")).join("");
  }

  function paint() { renderSwitch(); renderCategorias(); renderKpis(); renderFiltros(); renderLista(); renderInfo(); badge(); }

  async function render() {
    if (!loaded && !(await load())) return;
    paint();
    // Al abrir la sección, las ofertas cuentan como vistas (la etiqueta NUEVA queda hasta recargar)
    const nuevas = ofertas.filter((o) => !o.vista && !vistasAhora.has(o.id) && enUso(o)).map((o) => o.id);
    if (nuevas.length) {
      try { await DB.patch(nuevas, { vista: true }); } catch (e) { console.error(e); return; }
      nuevas.forEach((id) => vistasAhora.add(id));
      badge();
    }
  }

  /* ---------- Calendario: la fecha límite crea una actividad ---------- */
  function syncCalendario(o) {
    const id = "job-" + o.id, events = Store.get("events", []);
    const i = events.findIndex((e) => e.id === id);
    if (!o.fecha_limite || o.estado === "descartada") { if (i >= 0) { events.splice(i, 1); Store.save("events"); } return; }
    const ev = { id, title: "Postular: " + o.titulo + (o.empresa ? " — " + o.empresa : ""), date: o.fecha_limite, time: "", cat: "job", course: "",
      notes: o.url, done: ["postule", "entrevista"].includes(o.estado) };
    if (i >= 0) events[i] = { ...events[i], ...ev }; else events.push(ev);
    Store.save("events");
  }

  async function cambiarEstado(o, estado) {
    const antes = o.estado;
    o.estado = estado; o.vista = true;
    try { await DB.patch([o.id], { estado, vista: true }); syncCalendario(o); }
    catch (err) { o.estado = antes; alert("No se pudo actualizar: " + err.message); }
    paint();
  }

  /* ---------- Edición ---------- */
  function abrir(id) {
    const o = id ? ofertas.find((x) => x.id === id) : null;
    editing = o ? { ...o } : null;
    const f = $("#jobForm");
    $("#jobCat").innerHTML = Object.entries(CATEGORIAS).map(([k, c]) => `<option value="${k}">${c.n}</option>`).join("");
    $("#jobTipo").innerHTML = Object.entries(TIPOS).map(([k, n]) => `<option value="${k}">${n}</option>`).join("");
    $("#jobEstado").innerHTML = Object.entries(ESTADOS).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join("");
    const v = o ? { ...o, categoria: catDe(o) }
      : { titulo: "", empresa: "", ubicacion: "Lima", url: "", categoria: filtro.cat === "all" ? "preprofesional" : filtro.cat, tipo: "otro", estado: "guardada", fecha_limite: "", notas: "" };
    ["titulo", "empresa", "ubicacion", "url", "categoria", "tipo", "estado", "fecha_limite", "notas"].forEach((k) => (f.elements[k].value = v[k] || ""));
    $("#jobDlgTitle").textContent = o ? "Detalles de la oferta" : "Agregar oferta";
    $("#jobMotivos").textContent = o?.motivos?.length ? "Puntaje: " + o.motivos.join(" · ") : "";
    $("#delJob").hidden = !o;
    $("#jobDlg").showModal();
  }

  $("#jobForm").onsubmit = async (e) => {
    const f = e.target, val = (k) => f.elements[k].value.trim() || null;
    const o = editing || { id: "manual-" + uid(), fuente: "manual", puntaje: null, motivos: [], fecha_aviso: new Date().toISOString(),
      creada: new Date().toISOString() };
    Object.assign(o, { titulo: val("titulo"), empresa: val("empresa"), ubicacion: val("ubicacion"), url: val("url"), categoria: f.elements.categoria.value,
      tipo: f.elements.tipo.value, estado: f.elements.estado.value, fecha_limite: val("fecha_limite"), notas: val("notas"), vista: true });
    try {
      await DB.upsert(o);
      const i = ofertas.findIndex((x) => x.id === o.id);
      if (i >= 0) ofertas[i] = o; else ofertas.unshift(o);
      syncCalendario(o);
      paint();
    } catch (err) { alert("No se pudo guardar: " + err.message); }
  };

  $("#delJob").onclick = async () => {
    if (!editing || !confirm(`¿Eliminar "${editing.titulo}"? Si vuelve a llegar en una alerta aparecerá otra vez; para ocultarla siempre, márcala como Descartada.`)) return;
    try {
      await DB.remove(editing.id);
      ofertas = ofertas.filter((x) => x.id !== editing.id);
      syncCalendario({ ...editing, fecha_limite: null });
      $("#jobDlg").close(); paint();
    } catch (err) { alert("No se pudo eliminar: " + err.message); }
  };

  /* ---------- Eventos ---------- */
  $("#jobActivo").onchange = (e) => {
    const c = cfg();
    if (!e.target.checked && !confirm("¿Apagar la búsqueda? El lector dejará de guardar ofertas nuevas hasta que la vuelvas a encender. Las ofertas que ya tienes se conservan.")) {
      e.target.checked = true; return;
    }
    c.activo = e.target.checked;
    Store.save("practicas"); paint();
  };
  $("#jobCats").addEventListener("change", (e) => {
    const k = e.target.dataset.catToggle;
    if (!k) return;
    cfg().categorias[k] = e.target.checked;
    Store.save("practicas"); paint();
  });
  $("#jobCats").addEventListener("click", (e) => {
    const b = e.target.closest(".jcat-main");
    if (!b || b.disabled) return;
    filtro.cat = filtro.cat === b.dataset.cat ? "all" : b.dataset.cat;
    filtro.tipo = "all";
    paint();
  });
  $("#jobList").addEventListener("change", (e) => {
    if (!e.target.matches(".job-estado")) return;
    cambiarEstado(ofertas.find((x) => x.id === e.target.closest(".job").dataset.id), e.target.value);
  });
  $("#jobList").addEventListener("click", (e) => {
    const card = e.target.closest(".job");
    if (!card) return;
    const o = ofertas.find((x) => x.id === card.dataset.id);
    if (e.target.closest(".job-edit")) abrir(o.id);
    else if (e.target.closest(".job-apply")) cambiarEstado(o, o.estado === "postule" || o.estado === "entrevista" ? "guardada" : "postule");
  });
  $("#jobTipos").addEventListener("click", (e) => { const b = e.target.closest("[data-tipo]"); if (b) { filtro.tipo = b.dataset.tipo; paint(); } });
  $("#jobEstadoFiltro").onchange = (e) => { filtro.estado = e.target.value; renderLista(); };
  $("#jobOrden").onchange = (e) => { filtro.orden = e.target.value; renderLista(); };
  $("#jobQ").oninput = (e) => { filtro.q = e.target.value; renderLista(); };
  $("#addJob").onclick = () => abrir(null);
  $("#reloadJobs").onclick = async () => { loaded = false; await render(); };

  // Cuenta de ofertas nuevas en el menú apenas se entra al panel
  Modules.practicas = { render, init: () => load() };
})();
