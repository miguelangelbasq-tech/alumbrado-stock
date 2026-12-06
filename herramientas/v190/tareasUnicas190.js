(function () {
  "use strict";
  // v190 · Una sola tarea de cada cosa (Ángel 06/12: «tengo 2 acometidas… no tendría que tener 2 tareas que son de acometida y
  //  diferentes puntajes. Deja uno solo… cuando hago nuevas tareas es complicado… crear rápido la tarea y sea exacto los puntos»).
  //  · Tareas retiradas: las viejas de la v001 que el diccionario v108 ya reemplazó (acometida, tablero, fundaciones, galpón,
  //    vínculo+luminaria, BPN, limpieza y pintura, verificación, inspección, cierre y documentación) + las que el equipo unifica
  //    con «🔁 Tareas repetidas» (configEquipo/baremo.retiradas[] para las de la app, tareasPropias[].bajaUnida para las propias).
  //    No se ofrecen para trabajo nuevo (Llenar orden, la tabla de puntos, la sugerida, «Darla hoy», el asistente); las órdenes
  //    que ya las tienen siguen andando igual (se ven, se cierran, sus puntos y su avance no cambian).
  //  · «🔁 Tareas repetidas»: busca las parecidas entre TODAS las activas (también las propias) y deja una sola con «Sí».
  //  · Elegir en 3 toques en Llenar orden (Rubro → Qué → Cuál) y «⭐ Las que más usás».
  //  · «¿Ya existe?» y «📋 Como esta, pero…» en la calculadora de tareas (v159), «🎤 Tarea nueva» con el asistente.
  //  · Puntos según el tiempo medido (v157): solo propone; con «Sí» va por el camino del auditor v154 (aplicarValor).
  //  Nada se escribe solo: todo con «Sí». Apagado con window.__v190No (todo como la v189).
  if (window.__v190No) return;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const num = (x) => { const n = Number(x); return isFinite(n) ? n : 0; };
  const r2 = (x) => Math.round(num(x) * 100) / 100;
  const fN = (n) => r2(n).toLocaleString("es-AR", { maximumFractionDigits: 2 });
  const arr = (x) => (Array.isArray(x) ? x : []);
  const intentar = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  const poner = (el, h) => { if (!el) return; h = h == null ? "" : String(h); if (el.__h190 === h && (h === "" ? !el.firstChild : !!el.firstChild)) return; el.innerHTML = h; el.__h190 = h; };
  const RETF = "Tareas retiradas (órdenes de antes)";
  window.__v190RetF = RETF;

  // ------------------------------------------------------------------ las de la app (vieja → las que la reemplazan)
  //  medicion_pat NO: es la única que mueve el ítem 81 (lo que se cobra); las dos de la v165 solo marcan el avance de obra.
  //  fusibles_borneras y conexionado_tablerito tampoco: son dos trabajos distintos de la misma caja (poner las piezas / conectar
  //  los cables) y el segundo mueve el itemizado. Lo decide Ángel con «🔁 Tareas repetidas» si quiere.
  const RET_APP = {
    acometida: ["acometida_aerea", "acometida_subterranea"],
    tablero: ["armado_tablero", "colocacion_tablero"],
    fundaciones: ["excavacion", "hormigonado"],
    galpon_prep: ["armado_luminaria", "armado_vinculo", "armado_tablerito", "prueba_artefactos"],
    vinculo_luminaria: ["montaje_vinculo", "montaje_luminaria"],
    bpn: ["conexionado_tablerito"],
    limpieza_pintura: ["limpieza_obra", "pintura_columna"],
    verificacion: ["prueba_encendido"],
    inspeccion_pruebas: ["inspeccion"],
    cierre_documentacion: ["plano_conforme", "certificado_instalacion", "carpeta_epec"],
  };
  const cat = () => intentar(() => (typeof ACTIVIDADES_CATALOGO != "undefined" ? ACTIVIDADES_CATALOGO : []), []) || [];
  const nube = () => window.__baremoNube || {};
  const BI = () => window.__baremoInterno || null;
  const propias = () => intentar(() => BI().S(), []) || [];
  const baremo = () => intentar(() => BI().h(), {}) || {};
  const entrada = (k) => cat().find((x) => x.id === k) || null;
  const labelDe = (k) => { const a = entrada(k); return a ? a.label : String(k); };
  const existe = (k) => !!entrada(k);
  const ots = () => intentar(() => (typeof ordenesTrabajo != "undefined" ? ordenesTrabajo : window.ordenesTrabajo || []), []) || [];
  const unDe = (k) => intentar(() => (baremo()[k] || {}).un, "") || intentar(() => unidadDeTarea(k), "") || "unidad";
  const ptsDe = (k) => num(intentar(() => (baremo()[k] || {}).pts, 0));
  const faseDe = (k) => intentar(() => metaDeTarea(k).fase, "") || "Otras tareas";
  const yoMail = () => intentar(() => window.__fbUser.email, "") || "";
  const yoNombre = () => intentar(() => PERMISOS.yo().nombre, "") || yoMail();
  const puede = () => intentar(() => window.__tareaNueva2.puede(), false);

  let M = null, firmaM = "";
  function firmaRet() {
    const n = nube();
    return [arr(n.retiradas).length, (arr(n.retiradas).slice(-1)[0] || {}).ts || 0, propias().map((p) => p.id + (p.bajaUnida ? "u" : "") + (p.t159 && p.t159.baja ? "b" : "")).join(","), cat().length].join("|");
  }
  function mapa() {
    const f = firmaRet();
    if (M && f === firmaM) return M;
    const m = {};
    Object.keys(RET_APP).forEach((k) => { if (existe(k) && RET_APP[k].every(existe)) m[k] = { id: k, en: RET_APP[k].slice(), fuente: "app", motivo: "La app la reemplazó por tareas más claras (v190)" }; });
    arr(nube().retiradas).slice().sort((a, b) => num(a.ts) - num(b.ts)).forEach((r) => {
      if (!r || !r.id) return;
      if (r.estado === "activa") delete m[r.id];
      else m[r.id] = { id: r.id, en: arr(r.en), fuente: "equipo", motivo: r.motivo || "", ts: r.ts, porNombre: r.porNombre || r.por || "" };
    });
    propias().forEach((p) => {
      if (p.bajaUnida) m[p.id] = { id: p.id, en: [p.bajaUnida.en].filter(Boolean), fuente: "equipo", propia: true, motivo: p.bajaUnida.motivo || "", ts: p.bajaUnida.ts, porNombre: p.bajaUnida.porNombre || "" };
      else if (p.t159 && p.t159.baja) m[p.id] = { id: p.id, en: [], fuente: "baja", propia: true, motivo: p.t159.bajaMotivo || "" };
    });
    M = m; firmaM = f;
    return m;
  }
  const retirada = (k) => mapa()[k] || null;
  const activas = () => cat().filter((a) => a && a.id && !retirada(a.id));
  function enTxt(r) {
    const l = arr(r && r.en).filter(existe).map((k) => "«" + labelDe(k) + "»");
    return l.length ? l.slice(0, -1).join(", ") + (l.length > 1 ? " o " : "") + l[l.length - 1] : "";
  }
  window.__v190Fase = (k, fase) => (retirada(k) ? RETF : fase);

  // DICC_VIEJAS: la sugerida, «Solo lo de esta obra», el cartel de pendientes y el asistente ya saltean las de esa lista
  const agregadas = {};
  function syncViejas() {
    const V = window.DICC_VIEJAS; if (!Array.isArray(V)) return;
    const m = mapa();
    Object.keys(m).forEach((k) => { if (V.indexOf(k) < 0) { V.push(k); agregadas[k] = 1; } });
    Object.keys(agregadas).forEach((k) => { if (!m[k]) { const i = V.indexOf(k); i >= 0 && V.splice(i, 1); delete agregadas[k]; } });
  }

  // ------------------------------------------------------------------ palabras (para repetidas y «¿Ya existe?»)
  const VACIAS = ["de", "del", "la", "el", "los", "las", "y", "e", "en", "a", "al", "con", "para", "por", "sin", "o", "u", "su", "sus", "un", "una", "se", "lo", "que"];
  const nk = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const raiz = (w) => (w.length > 5 && /ones$/.test(w) ? w.slice(0, -2) : w.length > 3 && /s$/.test(w) && !/ss$/.test(w) ? w.slice(0, -1) : w);
  function palabras(s, conParen) {
    let t = nk(s);
    if (!conParen) t = t.replace(/\([^)]*\)/g, " ");
    return t.replace(/[^a-z0-9ñ]+/g, " ").split(" ").filter((w) => w && w.length > 1 && VACIAS.indexOf(w) < 0).map(raiz);
  }
  const famUn = (u) => { const x = nk(u).replace(/\s+/g, ""); return /^(m|mts?|metros?|ml)$/.test(x) ? "m" : /^(m2|m²|metroscuadrados?)$/.test(x) ? "m2" : "u"; };
  function lev(a, b) {
    if (a === b) return 0; if (!a.length) return b.length; if (!b.length) return a.length;
    let p = []; for (let j = 0; j <= b.length; j++) p[j] = j;
    for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
    return p[b.length];
  }
  const usos = (k) => ots().filter((o) => o && o.estado !== "Anulada" && arr(o.actividades).indexOf(k) >= 0).length;
  const info = (k) => ({ k, label: labelDe(k), un: unDe(k), pts: ptsDe(k), propia: /^propia_/.test(k), usos: usos(k), fase: faseDe(k) });
  const claveP = (a, b) => [a, b].sort().join("|");
  const noRep = () => arr(nube().noRepetidas);

  // pares parecidos entre las activas: mismas palabras (sin tildes, plurales ni «de/la/…»), una contenida en la otra, o casi igual
  function repetidas() {
    const l = activas().map((a) => ({ k: a.id, W: palabras(a.label), U: famUn(unDe(a.id)) })).filter((x) => x.W.length);
    const nr = noRep(), pares = [];
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const A = l[i], B = l[j];
      if (A.U !== B.U || nr.indexOf(claveP(A.k, B.k)) >= 0) continue;
      const sa = {}, sb = {}; A.W.forEach((w) => { sa[w] = 1; }); B.W.forEach((w) => { sb[w] = 1; });
      const ka = Object.keys(sa), kb = Object.keys(sb), inter = ka.filter((w) => sb[w]).length, uni = ka.length + kb.length - inter;
      const contenida = inter > 0 && (inter === ka.length || inter === kb.length) && A.W[0] === B.W[0];   // «Acometida» ⊂ «Acometida aérea…» (misma primera palabra)
      const jac = uni ? inter / uni : 0, d = lev(A.W.join(" "), B.W.join(" "));
      if (contenida || jac >= 0.6 || (d <= 2 && Math.min(A.W.join(" ").length, B.W.join(" ").length) >= 5)) pares.push([A.k, B.k]);
    }
    const padre = {}; const raizU = (x) => (padre[x] === undefined || padre[x] === x ? x : (padre[x] = raizU(padre[x])));
    pares.forEach((p) => { padre[p[0]] = raizU(p[0]); padre[p[1]] = raizU(p[1]); padre[raizU(p[1])] = raizU(p[0]); });
    const g = {};
    pares.forEach((p) => { const r = raizU(p[0]); (g[r] = g[r] || { ks: {}, pares: [] }); g[r].ks[p[0]] = 1; g[r].ks[p[1]] = 1; g[r].pares.push(p); });
    return Object.keys(g).map((r) => ({ tareas: Object.keys(g[r].ks).map(info).sort((a, b) => b.usos - a.usos), pares: g[r].pares }));
  }
  const vecinos = (grupo, k) => { const s = {}; grupo.pares.forEach((p) => { if (p[0] === k) s[p[1]] = 1; if (p[1] === k) s[p[0]] = 1; }); return Object.keys(s); };

  // las más parecidas a un nombre que se está escribiendo (para «¿Ya existe?» y el asistente)
  function parecidasExistentes(nombre, n) {
    const q = palabras(nombre).filter((w) => w.length >= 3);
    if (!q.length) return [];
    const qs = nk(nombre).replace(/[^a-z0-9ñ ]+/g, " ").replace(/\s+/g, " ").trim();
    return activas().map((a) => {
      const L = palabras(a.label, true); let m = 0, ex = 0;
      q.forEach((w) => { if (L.indexOf(w) >= 0) { m++; ex++; } else if (L.some((lw) => lw.indexOf(w) === 0 || (w.length >= 4 && lw.length >= 4 && w.indexOf(lw) === 0))) m++; });
      const sc = m / q.length + (nk(a.label).indexOf(qs) === 0 ? 0.1 : 0);
      return { k: a.id, tarea: a.label, un: unDe(a.id), pts: ptsDe(a.id), score: Math.round(sc * 100) / 100, igual: ex === q.length, usos: 0 };
    }).filter((x) => x.score >= 0.5).sort((a, b) => b.score - a.score || (b.igual ? 1 : 0) - (a.igual ? 1 : 0)).slice(0, n || 3).map((x) => Object.assign(x, { usos: usos(x.k) }));
  }

  // una tarea vieja que nombran (el asistente, «Darla hoy»…): a qué pasa
  function viejaDe(txt, perm) {
    const q = nk(txt).trim(), m = mapa(); perm = arr(perm);
    const k = Object.keys(m).find((id) => perm.indexOf(id) < 0 && (id === String(txt).trim() || nk(labelDe(id)).trim() === q));
    if (!k) return null;
    const r = m[k], en = arr(r.en).filter(existe);
    if (en.length === 1) return { t: entrada(en[0]), aproximada: true, cambio: "«" + labelDe(k) + "» ya no se usa para órdenes nuevas: va «" + labelDe(en[0]) + "»." };
    if (!en.length) return { err: "«" + labelDe(k) + "» está dada de baja: no se usa para órdenes nuevas.", parecidas: [] };
    return { err: "«" + labelDe(k) + "» ya no se usa para órdenes nuevas: ahora es " + enTxt(r) + ". Preguntale cuál.", parecidas: en.map(labelDe) };
  }

  // ------------------------------------------------------------------ guardar (por el camino del baremo: guardia v174 + set merge)
  async function guardarB(extra) {
    const B = BI(); if (!B) throw new Error("sin baremo");
    await B.guardar(extra);
    try { const n = (window.__baremoNube = window.__baremoNube || {}); Object.keys(extra).forEach((k) => { n[k] = extra[k]; }); n.tareasPropias = B.S(); } catch (e) { }
    M = null; refrescar(true);
    try { B.aplicar(); } catch (e) { }
  }
  const histMas = (l) => arr(nube().hist).concat(l).slice(-300);
  const auditar = (det, x) => { try { window.fbAuditar && window.fbAuditar("tarea_unificar", String(det).slice(0, 480), x || {}); } catch (e) { } };
  const errTxt = (er) => (er && (er.code === "permission-denied" || /permission/i.test(er.message || "")) ? "🔒 Tu usuario no puede cambiar el baremo." : window.__psErr ? window.__psErr(er) : "⚠ No se pudo guardar (revisá la conexión).");

  function planUnificar(keep, quitar) {
    if (!existe(keep) || retirada(keep)) return { err: "La tarea que queda no está activa." };
    const q = arr(quitar).filter((k) => k !== keep && existe(k) && !retirada(k));
    if (!q.length) return { err: "No hay ninguna para dejar de usar." };
    return { keep, keepLabel: labelDe(keep), quitar: q.map(info), filas: q.map((k) => ({ c: labelDe(k), a: "se ofrece", d: "ya no (queda «" + labelDe(keep) + "»)" })) };
  }
  async function unificar(P, motivo, op) {
    op = op || {};
    if (!puede()) return { ok: false, txt: "Tu usuario no puede cambiar las tareas (hace falta «editar» en Producción: Administración u Oficina)." };
    motivo = String(motivo || "").trim(); if (motivo.length < 3) return { ok: false, txt: "Falta el motivo." };
    const R = planUnificar(P.keep, P.quitar.map((x) => (typeof x == "string" ? x : x.k))); if (R.err) return { ok: false, txt: R.err };
    const ts = Date.now(), por = yoMail(), porNombre = yoNombre(), hist = [], ret = arr(nube().retiradas).slice(), cambiadas = [];
    R.quitar.forEach((x) => {
      hist.push({ ts, por, porNombre, k: x.k, tarea: x.label, antes: x.pts, despues: x.pts, motivo: motivo.slice(0, 300), tipo: "unificar", en: R.keep, enLabel: R.keepLabel, porAsistente: !!op.porAsistente });
      const p = propias().find((y) => y.id === x.k);
      if (p) { cambiadas.push([p, p.bajaUnida]); p.bajaUnida = { en: R.keep, enLabel: R.keepLabel, ts, por, porNombre, motivo: motivo.slice(0, 300) }; }
      else ret.push({ id: x.k, en: [R.keep], estado: "retirada", ts, por, porNombre, motivo: motivo.slice(0, 300) });
    });
    try { await guardarB({ retiradas: ret, hist: histMas(hist) }); }
    catch (er) { cambiadas.forEach((c) => { c[1] ? (c[0].bajaUnida = c[1]) : delete c[0].bajaUnida; }); M = null; return { ok: false, txt: errTxt(er) }; }
    auditar("Queda «" + R.keepLabel + "»; dejan de usarse: " + R.quitar.map((x) => "«" + x.label + "»").join(", ") + " · " + motivo, { ref: R.keep, motivo, quedan: R.keep, retiradas: R.quitar.map((x) => x.k), porAsistente: !!op.porAsistente });
    return { ok: true, txt: "✅ Queda «" + R.keepLabel + "». " + R.quitar.map((x) => "«" + x.label + "»").join(", ") + " ya no se ofrece" + (R.quitar.length > 1 ? "n" : "") + " para órdenes nuevas (las órdenes que la" + (R.quitar.length > 1 ? "s" : "") + " tienen siguen andando)." };
  }
  // las que unificó el equipo (se pueden volver a activar); las de la app no
  const unificadas = () => { const m = mapa(); return Object.keys(m).filter((k) => m[k].fuente === "equipo").map((k) => Object.assign({}, m[k], { label: labelDe(k), enLabel: enTxt(m[k]) })); };
  async function reactivar(k, motivo, op) {
    op = op || {};
    if (!puede()) return { ok: false, txt: "Tu usuario no puede cambiar las tareas." };
    motivo = String(motivo || "").trim(); if (motivo.length < 3) return { ok: false, txt: "Falta el motivo." };
    const r = retirada(k); if (!r || r.fuente !== "equipo") return { ok: false, txt: "Esa tarea no está unificada por el equipo." };
    const ts = Date.now(), por = yoMail(), porNombre = yoNombre(), p = propias().find((y) => y.id === k), ret = arr(nube().retiradas).slice();
    let antes = null;
    if (p) { antes = p.bajaUnida; p.bajaUnidaHist = arr(p.bajaUnidaHist).concat([p.bajaUnida]).slice(-10); delete p.bajaUnida; }
    else ret.push({ id: k, estado: "activa", ts, por, porNombre, motivo: motivo.slice(0, 300) });
    const h = { ts, por, porNombre, k, tarea: labelDe(k), antes: ptsDe(k), despues: ptsDe(k), motivo: motivo.slice(0, 300), tipo: "reactivar", porAsistente: !!op.porAsistente };
    try { await guardarB({ retiradas: ret, hist: histMas([h]) }); }
    catch (er) { if (p) { p.bajaUnida = antes; p.bajaUnidaHist = arr(p.bajaUnidaHist).slice(0, -1); } M = null; return { ok: false, txt: errTxt(er) }; }
    auditar("↶ Volvió a activar «" + labelDe(k) + "» · " + motivo, { ref: k, motivo, reactivar: true });
    return { ok: true, txt: "✅ «" + labelDe(k) + "» vuelve a ofrecerse para órdenes nuevas." };
  }
  async function noSonLaMisma(ks) {
    if (!puede()) return { ok: false, txt: "Tu usuario no puede cambiar las tareas." };
    const l = noRep().slice(); arr(ks).forEach((a, i) => arr(ks).slice(i + 1).forEach((b) => { const c = claveP(a, b); l.indexOf(c) < 0 && l.push(c); }));
    try { await guardarB({ noRepetidas: l }); } catch (er) { return { ok: false, txt: errTxt(er) }; }
    return { ok: true, txt: "Listo: no se vuelven a mostrar como repetidas." };
  }

  // ------------------------------------------------------------------ Llenar orden: esconder las retiradas y elegir en 3 toques
  const PK = { rubro: "", que: "", msg: "", t: 0, top: null, topTs: 0 };
  function decorarOt() {
    const e = $("otActividades"); if (!e || !e.children.length) return;
    e.querySelectorAll(".ot-tarea").forEach((t) => {
      const c = t.querySelector(".ot-act-check"); if (!c) return;
      const r = retirada(c.value), vieja = !!r && c.checked;
      t.classList.toggle("v190-ret", !!r && !c.checked);
      t.classList.toggle("v190-vieja", vieja);
      let h = t.querySelector(".v190-hint");
      if (vieja) {
        const tx = r.en.length ? "⚠ Tarea vieja: cambiala por " + enTxt(r) + " (esta sigue andando en las órdenes de antes)." : "⚠ Tarea dada de baja: sigue andando en las órdenes de antes.";
        if (!h) { h = document.createElement("div"); h.className = "v190-hint"; h.setAttribute("role", "status"); const s = t.querySelector(".ot-tarea-sub"); (s ? s.parentNode : t).appendChild(h); }
        h.textContent !== tx && (h.textContent = tx);
      } else if (h) h.remove();
    });
    e.querySelectorAll(".ot-fase").forEach((f) => {
      const ts = f.querySelectorAll(".ot-tarea"), vis = [].filter.call(ts, (t) => !t.classList.contains("v190-ret"));
      f.classList.toggle("v190-fvac", ts.length > 0 && !vis.length);
    });
  }
  const checks = () => [].slice.call(document.querySelectorAll("#otActividades .ot-act-check"));
  const chkDe = (k) => checks().find((c) => c.value === k) || null;
  const NOMBRE = ["acometida", "tablero", "tablerito", "columna", "luminaria", "artefacto", "vinculo", "pozo", "zanja", "zanjeo", "cable", "pat", "jabalina", "tierra", "poste", "apoyo", "base", "fundacion", "vereda", "cruce", "empalme", "termica", "falla", "reclamo", "inspeccion", "plano", "certificado", "carpeta", "medicion", "prensacable", "morseto", "epec", "fusible", "basura", "material", "arboleda", "encendido", "replanteo", "obra", "prueba", "poda", "corte", "contrabase", "brazo"];
  const MUESTRA = { vinculo: "Vínculo", medicion: "Medición", inspeccion: "Inspección", fundacion: "Fundación", termica: "Térmica", pat: "PAT", epec: "EPEC", prueba: "Prueba", obra: "Obra" };
  function queDe(label) {
    const W = palabras(label);
    const k = W.find((w) => NOMBRE.indexOf(w) >= 0) || W[0] || "otra";
    return { k, txt: MUESTRA[k] || k.charAt(0).toUpperCase() + k.slice(1) };
  }
  function topUsadas() {
    if (PK.top && Date.now() - PK.topTs < 60000) return PK.top;
    const desde = new Date(Date.now() - 60 * 864e5), d0 = desde.getFullYear() + "-" + String(desde.getMonth() + 1).padStart(2, "0") + "-" + String(desde.getDate()).padStart(2, "0"), c = {};
    ots().forEach((o) => { if (!o || o.estado === "Anulada" || String(o.fecha || "") < d0) return; arr(o.actividades).forEach((k) => { c[k] = (c[k] || 0) + 1; }); });
    PK.top = Object.keys(c).filter((k) => existe(k) && !retirada(k)).sort((a, b) => c[b] - c[a] || labelDe(a).localeCompare(labelDe(b), "es")).slice(0, 10).map((k) => ({ k, n: c[k] }));
    PK.topTs = Date.now();
    return PK.top;
  }
  function pickerDatos() {
    const vis = {}; checks().forEach((c) => { vis[c.value] = c.checked; });
    const l = activas().filter((a) => a.id in vis);
    const fases = intentar(() => FASES_TAREA.slice(), []), g = {};
    l.forEach((a) => { const f = faseDe(a.id); (g[f] = g[f] || []).push(a); });
    const orden = fases.filter((f) => g[f]).concat(Object.keys(g).filter((f) => fases.indexOf(f) < 0));
    return { vis, g, orden };
  }
  function varHtml(k, on, extra) {
    return `<button type="button" class="v190-pk-v${on ? " on" : ""}" data-v190pkv="${esc(k)}" aria-pressed="${on ? "true" : "false"}">${on ? "✓ " : ""}${esc(labelDe(k))}<small>${fN(ptsDe(k))} pts por ${esc(unDe(k))}${extra || ""}</small></button>`;
  }
  function pickerHtml() {
    const D = pickerDatos(); if (!D.orden.length) return "";
    const top = topUsadas().filter((x) => x.k in D.vis);
    let h = `<div class="v190-pk-cab"><b>🧭 Elegir la tarea en 3 toques</b><span>Rubro → qué → cuál</span><button type="button" class="v190-pk-lista" data-v190pk="lista">Ver lista completa ↓</button></div>`;
    h += `<div class="v190-pk-fila" role="group" aria-label="Rubro"><span class="v190-pk-p">1 · Rubro</span>${top.length ? `<button type="button" class="v190-pk-c${PK.rubro === "__top" ? " on" : ""}" data-v190pkr="__top">⭐ Las que más usás</button>` : ""}${D.orden.map((f) => `<button type="button" class="v190-pk-c${PK.rubro === f ? " on" : ""}" data-v190pkr="${esc(f)}">${esc(f)} <span class="v190-pk-n">${D.g[f].length}</span></button>`).join("")}</div>`;
    if (PK.rubro === "__top" && top.length) {
      h += `<div class="v190-pk-fila v190-pk-vs" role="group" aria-label="Las que más usás"><span class="v190-pk-p">2 · Cuál</span>${top.map((x) => varHtml(x.k, D.vis[x.k], " · " + x.n + (x.n === 1 ? " orden" : " órdenes") + " en 60 días")).join("")}</div>`;
    } else if (PK.rubro && D.g[PK.rubro]) {
      const Q = {}, ordQ = [];
      D.g[PK.rubro].forEach((a) => { const q = queDe(a.label); if (!Q[q.k]) { Q[q.k] = { txt: q.txt, l: [] }; ordQ.push(q.k); } Q[q.k].l.push(a.id); });
      h += `<div class="v190-pk-fila" role="group" aria-label="Qué"><span class="v190-pk-p">2 · Qué</span>${ordQ.map((q) => { const on = Q[q].l.some((k) => D.vis[k]); return `<button type="button" class="v190-pk-c v190-pk-q${PK.que === q ? " on" : ""}${on ? " tiene" : ""}" data-v190pkq="${esc(q)}">${on ? "✓ " : ""}${esc(Q[q].txt)}${Q[q].l.length > 1 ? ` <span class="v190-pk-n">${Q[q].l.length}</span>` : ""}</button>`; }).join("")}</div>`;
      if (PK.que && Q[PK.que]) h += `<div class="v190-pk-fila v190-pk-vs" role="group" aria-label="Cuál"><span class="v190-pk-p">3 · Cuál</span>${Q[PK.que].l.map((k) => varHtml(k, D.vis[k])).join("")}</div>`;
    }
    h += `<div class="v190-pk-msg" role="status" aria-live="polite">${esc(PK.msg)}</div>`;
    return h;
  }
  function asegurarPicker() {
    const e = $("otActividades"); if (!e || !e.children.length || !e.parentNode) return;
    let pk = $("v190Pk");
    if (!pk) { pk = document.createElement("div"); pk.id = "v190Pk"; pk.className = "v190-pk"; e.parentNode.insertBefore(pk, e); }
    else if (pk.nextElementSibling !== e) e.parentNode.insertBefore(pk, e);
    poner(pk, pickerHtml());
  }
  function tildar(k) {
    const c = chkDe(k); if (!c) return;
    c.click();
    PK.msg = (c.checked ? "✓ Tildaste «" : "Sacaste «") + labelDe(k) + "»" + (c.checked ? ": la cantidad y quién, en la lista de abajo." : ".");
    try { decorarOt(); } catch (e) { }
    asegurarPicker();
  }

  // ------------------------------------------------------------------ Producción › Cuánto vale cada tarea
  function hintBar(k) {
    const r = retirada(k); if (!r) return "";
    return `<div class="bar-sub v190-ahora">${r.en.length ? "→ ahora: " + esc(enTxt(r).replace(/[«»]/g, "")) : "dada de baja"}</div>`;
  }
  function celdaBar(k) {
    if (retirada(k) || !puede()) return "";
    return `<button type="button" class="btn-ghost v190-cop" data-v190cop="${esc(k)}" title="Crear una tarea nueva como esta, cambiando lo que haga falta" aria-label="Como esta, pero…">📋</button>`;
  }
  let verRet = false;
  function filaRet(n) {
    return `<tr class="bar-fase v190-retf"><td colspan="6"><button type="button" class="v190-retb" data-v190="verret" aria-expanded="${verRet ? "true" : "false"}">${verRet ? "▾" : "▸"} ${esc(RETF)} · ${n}</button><span class="v190-reth">No se ofrecen para órdenes nuevas. Las órdenes que ya las tienen siguen andando con sus puntos (se ven, no se cambian acá).</span></td></tr>`;
  }
  function pintarTablaRet() { const t = $("tablaBaremo"); t && t.classList.toggle("v190-ver", verRet); }

  // puntos según el tiempo medido (v157): ≥ 3 buenas, HH reales contra las de la tarea; > 1,5× o < 0,67× → proponer (a confirmar)
  const AJ_MAX = 1.5, AJ_MIN = 0.67;
  function ajustes() {
    const med = intentar(() => window.__sugerida.medidos(), {}) || {}, out = [];
    Object.keys(med).forEach((k) => {
      const x = med[k] || {}; if (!(num(x.porHH) > 0) || num(x.n) < 3 || !existe(k) || retirada(k)) return;
      const d = intentar(() => window.__DICC_ID[k], null) || {}, p = propias().find((y) => y.id === k) || {};
      const hh = num(d.hh) || num(p.hh); if (!(hh > 0)) return;
      const f = d.f || p.f || {}, D = num(d.dif) || num(intentar(() => window.__diccDif(f), 1)) || 1;
      const real = 1 / num(x.porHH), r = real / hh, pts = ptsDe(k);
      if (r <= AJ_MAX && r >= AJ_MIN) return;
      const nuevo = r2(real * D); if (!(nuevo > 0) || Math.abs(nuevo - pts) < 0.01) return;
      out.push({ k, label: labelDe(k), un: unDe(k), pts, nuevo, hh: r2(hh), real: r2(real), D, n: num(x.n), demas: r < AJ_MIN, txt: x.txtN || x.n + " mediciones" });
    });
    return out.sort((a, b) => Math.abs(b.real / b.hh - 1) - Math.abs(a.real / a.hh - 1));
  }
  function ajusteHtml(a, botones) {
    return `<div class="v190-aj"><div><b>${esc(a.label)}</b> paga de ${a.demas ? "más" : "menos"}: <b>${fN(a.pts)} → ${fN(a.nuevo)} pts</b> por ${esc(a.un)}<small>Se calculó con ${fN(a.hh)} HH por ${esc(a.un)}; medido: ${fN(a.real)} HH (${esc(a.txt)}) × D ${fN(a.D)} = ${fN(a.nuevo)}. Solo para adelante · a confirmar.</small></div>${botones ? `<button type="button" class="btn-ghost" data-v190aj="${esc(a.k)}">¿Ajustar?</button>` : ""}</div>`;
  }
  function ajustesHtml(botones) {
    const l = ajustes(); if (!l.length) return "";
    return `<div class="v190-ajs"><div class="v190-st">⏱ Puntos según el tiempo medido (${l.length})</div>${l.slice(0, 6).map((a) => ajusteHtml(a, botones)).join("")}</div>`;
  }

  function topHtml() {
    if (!puede()) return "";
    let nr = 0; try { nr = repetidas().length; } catch (e) { }
    return `<div class="v190-top"><button type="button" class="btn-primary v190-voz" data-v190="voz">🎤 Tarea nueva</button><button type="button" class="btn-ghost v190-repb" data-v190="rep">🔁 Tareas repetidas${nr ? ` <span class="v190-n">${nr}</span>` : ""}</button></div>${ajustesHtml(true)}`;
  }

  // ------------------------------------------------------------------ hojas
  function hoja(id, titulo, sub, cuerpo) {
    cerrarHoja(id);
    const n = document.createElement("div");
    n.id = id; n.className = "v7-ov v7-arriba v190-ov"; n.setAttribute("role", "dialog"); n.setAttribute("aria-modal", "true"); n.setAttribute("aria-label", titulo);
    n.innerHTML = `<div class="v7-caja"><div class="v7-cab"><div><h3>${esc(titulo)}</h3>${sub ? `<small>${esc(sub)}</small>` : ""}</div><button type="button" class="v7-x" data-v190="x" aria-label="Cerrar">✕</button></div><div class="v190-hb">${cuerpo}</div><div class="v190-msg" role="status" aria-live="polite"></div></div>`;
    document.body.appendChild(n);
    n.addEventListener("click", (e) => { if (e.target === n) cerrarHoja(id); });
    return n;
  }
  function cerrarHoja(id) { const n = $(id || "v190Ov"); n && n.remove(); }
  function msg(id, t, mal) { const n = $(id); const m = n && n.querySelector(".v190-msg"); if (m) { m.style.color = mal ? "var(--danger)" : "var(--text-soft)"; m.textContent = t; } }
  const ST = { grupos: [], conf: null };
  function repHtml() {
    const G = (ST.grupos = repetidas()), U = unificadas();
    let h = G.length ? "" : `<div class="v190-vacio">✓ No hay tareas repetidas entre las que se ofrecen.</div>`;
    G.forEach((g, i) => {
      h += `<div class="v190-g"><div class="v190-gl">${g.tareas.map((t) => `<div class="v190-gt"><div><b>${esc(t.label)}</b>${t.propia ? ' <span class="v190-et">propia</span>' : ""}<small>${fN(t.pts)} pts por ${esc(t.un)} · ${t.usos ? "usada en " + t.usos + (t.usos === 1 ? " orden" : " órdenes") : "sin órdenes"} · ${esc(t.fase)}</small></div><div class="v190-gb"><button type="button" class="btn-primary" data-v190keep="${i}" data-k="${esc(t.k)}">Quedarme con esta</button><button type="button" class="btn-ghost" data-v190cop="${esc(t.k)}">📋 Como esta, pero…</button></div></div>`).join("")}</div><button type="button" class="btn-ghost v190-nr" data-v190nr="${i}">No son la misma</button></div>`;
    });
    if (U.length) h += `<div class="v190-st">Ya unificadas (${U.length})</div>${U.map((u) => `<div class="v190-gt"><div><b>${esc(u.label)}</b><small>${u.enLabel ? "quedó " + esc(u.enLabel) : "dada de baja"}${u.porNombre ? " · " + esc(u.porNombre) : ""}${u.motivo ? " · «" + esc(u.motivo) + "»" : ""}</small></div><div class="v190-gb"><button type="button" class="btn-ghost" data-v190act="${esc(u.id)}">↶ Volver a activar</button></div></div>`).join("")}`;
    const app = Object.keys(mapa()).filter((k) => mapa()[k].fuente === "app");
    if (app.length) h += `<div class="v190-st">Retiradas por la app (${app.length})</div><div class="v190-nota">${app.map((k) => "«" + esc(labelDe(k)) + "» → " + esc(enTxt(mapa()[k]).replace(/[«»]/g, ""))).join("<br>")}</div>`;
    return h;
  }
  function abrirRep() {
    if (!puede()) return false;
    hoja("v190Rep", "🔁 Tareas repetidas", "Dejá una sola de cada cosa. Las órdenes que ya tienen la otra siguen andando con sus puntos.", repHtml());
    return true;
  }
  function confKeep(i, k) {
    const g = ST.grupos[i]; if (!g) return;
    const vs = vecinos(g, k);
    ST.conf = { keep: k, g: i };
    const b = $("v190Rep") && $("v190Rep").querySelector(".v190-hb"); if (!b) return;
    b.innerHTML = `<div class="v190-conf"><p>Te quedás con <b>«${esc(labelDe(k))}»</b> (${fN(ptsDe(k))} pts por ${esc(unDe(k))}). Dejan de ofrecerse para órdenes nuevas:</p>${vs.map((x) => `<label class="v190-cl"><input type="checkbox" data-v190q="${esc(x)}" checked> <span><b>${esc(labelDe(x))}</b><small>${fN(ptsDe(x))} pts por ${esc(unDe(x))} · usada en ${usos(x)} órdenes (siguen andando)</small></span></label>`).join("")}<label class="v190-l">Motivo (queda en el historial)<input type="text" id="v190Mot" value="Tarea repetida: queda una sola"></label><div class="v190-bs"><button type="button" class="btn-primary" data-v190="si">Sí, dejar una sola</button><button type="button" class="btn-ghost" data-v190="volver">Cancelar</button></div></div>`;
  }
  function confAct(k) {
    const b = $("v190Rep") && $("v190Rep").querySelector(".v190-hb"); if (!b) return;
    ST.conf = { act: k };
    b.innerHTML = `<div class="v190-conf"><p>¿Volver a ofrecer <b>«${esc(labelDe(k))}»</b> para órdenes nuevas?</p><label class="v190-l">Motivo (queda en el historial)<input type="text" id="v190Mot" placeholder="¿Por qué?"></label><div class="v190-bs"><button type="button" class="btn-primary" data-v190="siact">Sí, volver a activar</button><button type="button" class="btn-ghost" data-v190="volver">Cancelar</button></div></div>`;
  }
  function confAjuste(k) {
    const a = ajustes().find((x) => x.k === k); if (!a) return;
    const AP = window.__auditPuntos; if (!AP || !AP.planValor) return;
    const P = AP.planValor(k, a.nuevo, "Ajuste por tiempo medido: " + fN(a.real) + " HH reales contra " + fN(a.hh) + " (" + a.txt + ")");
    const n = hoja("v190Aj", "⏱ ¿Ajustar los puntos?", P.err ? "" : "Producción › Cuánto vale cada tarea", P.err ? `<div class="v190-vacio">${esc(P.err)}</div>` : `${ajusteHtml(a, false)}<div class="v190-cb"><span>${esc(P.label)} (por ${esc(P.un)})</span><s>${fN(P.antes)}</s> → <b>${fN(P.despues)}</b></div>${arr(P.avisos).map((x) => `<div class="v190-nota">${esc(x)}</div>`).join("")}<label class="v190-l">Motivo (queda en el historial)<input type="text" id="v190AjMot" value="${esc(P.motivo)}"></label><div class="v190-bs"><button type="button" class="btn-primary" data-v190="siaj">Sí, ajustar</button><button type="button" class="btn-ghost" data-v190="x">No</button></div>`);
    n.__P = P;
  }

  // ------------------------------------------------------------------ calculadora de tareas (v159): «¿Ya existe?» y copiar
  const YA = { q: "", no: "", msg: "", t: 0 };
  const editando = () => { const c = $("tn2Cancelar"); return !!c && c.style.display !== "none"; };
  function asegurarYa() {
    const n = $("tn2Nom"); if (!n) return null;
    let b = $("v190Ya");
    if (!b) { b = document.createElement("div"); b.id = "v190Ya"; b.className = "v190-ya"; b.setAttribute("role", "status"); b.setAttribute("aria-live", "polite"); const lab = n.closest("label") || n; lab.parentNode.insertBefore(b, lab.nextSibling); }
    return b;
  }
  function pintarYa() {
    const b = asegurarYa(); if (!b) return;
    const q = String(($("tn2Nom") || {}).value || "").trim();
    if (YA.msg && !q) return poner(b, `<div class="v190-ya-ok">${YA.msg}</div>`);
    if (q) YA.msg = "";
    if (!q || editando() || palabras(q).filter((w) => w.length >= 3).length === 0 || (YA.no && nk(q).indexOf(YA.no) === 0)) return poner(b, "");
    const l = parecidasExistentes(q, 3);
    if (!l.length) return poner(b, "");
    poner(b, `<div class="v190-ya-t">🔎 ¿Ya existe? Hay ${l.length === 1 ? "una parecida" : l.length + " parecidas"}:</div>${l.map((x) => `<div class="v190-ya-f"><div><b>${esc(x.tarea)}</b><small>${fN(x.pts)} pts por ${esc(x.un)}${x.usos ? " · usada en " + x.usos + (x.usos === 1 ? " orden" : " órdenes") : ""}</small></div><div class="v190-gb"><button type="button" class="btn-primary" data-v190usar="${esc(x.k)}">Usar esta</button><button type="button" class="btn-ghost" data-v190cop="${esc(x.k)}">📋 Como esta, pero…</button></div></div>`).join("")}<button type="button" class="btn-ghost v190-otra" data-v190="esotra">Es otra, sigo</button>`);
  }
  function valorDe(sel, v) { const s = $(sel); if (!s) return; if (s.tagName === "SELECT") { const o = [].slice.call(s.options).find((x) => x.value === v || x.textContent === v); s.value = o ? o.value : ""; } else s.value = v == null ? "" : v; }
  function copiar(k) {
    const TN = window.__tareaNueva2; if (!TN || !existe(k)) return false;
    try { cerrarHoja("v190Rep"); } catch (e) { }
    try { if (editando()) $("tn2Cancelar").click(); } catch (e) { }
    try { if (typeof mostrarVista == "function" && !($("prodPanelBaremo") && $("prodPanelBaremo").offsetParent)) { mostrarVista("produccion"); const b = [].slice.call(document.querySelectorAll("#subtabsProd .subtab")).find((x) => /vale/i.test(x.textContent)); b && b.click(); } } catch (e) { }
    TN.poner();
    const d = intentar(() => window.__DICC_ID[k], null) || {}, p = propias().find((y) => y.id === k) || {}, t159 = p.t159 || {};
    const tomas = intentar(() => window.__TAREAS_TOMAS[k], null);
    const fotos = Array.isArray(t159.fotos && t159.fotos.tomas) ? t159.fotos.tomas.map((x) => x.t) : t159.fotos && t159.fotos.ayuda ? [t159.fotos.ayuda] : tomas && Array.isArray(tomas.tomas) ? tomas.tomas.map((x) => x.t) : tomas && tomas.ayuda ? [tomas.ayuda] : [];
    const av = intentar(() => arr(window.__av2.TAREA_AV[k])[0], "") || (t159.av ? t159.av.paso || t159.av.r : "");
    const f = d.f || p.f || {};
    valorDe("tn2Nom", ""); valorDe("tn2Desc", ""); valorDe("tn2Un", unDe(k)); valorDe("tn2Fase", faseDe(k));
    valorDe("tn2Hh", num(d.hh) || num(p.hh) || ""); valorDe("tn2Min", ""); valorDe("tn2Per", ""); valorDe("tn2Pts", ""); valorDe("tn2Rend", "");
    valorDe("tn2Pasos", String((entrada(k) || {}).pasos || "")); valorDe("tn2Fotos", fotos.join("\n")); valorDe("tn2Item", ""); valorDe("tn2Parte", ""); valorDe("tn2Av", String(av || "").replace(/^c:/, "")); valorDe("tn2Mot", "");
    document.querySelectorAll("#tnCard [data-tn2f]").forEach((c) => { c.checked = !!f[c.dataset.tn2f]; });
    const m = $("tn2Modo"); m && (m.textContent = "📋 Copiada de «" + labelDe(k) + "»: poné el nombre y cambiá lo que haga falta (las horas, la dificultad, la unidad, los pasos y las fotos vienen de esa)." + (num(d.hh) || num(p.hh) ? "" : " Esa no tiene horas cargadas: poné las horas."));
    YA.no = ""; YA.msg = "";
    try { TN.calc(); } catch (e) { }
    pintarYa();
    try { $("tnCard").scrollIntoView({ block: "start" }); } catch (e) { }
    try { $("tn2Nom").focus({ preventScroll: true }); } catch (e) { }
    return true;
  }
  function usar(k) {
    const n = $("tn2Nom"); if (n) n.value = "";
    YA.msg = "✓ No hace falta crearla: usá <b>«" + esc(labelDe(k)) + "»</b> (" + fN(ptsDe(k)) + " pts por " + esc(unDe(k)) + "). Está en Llenar orden › " + esc(faseDe(k)) + ".";
    try { window.__tareaNueva2.calc(); } catch (e) { }
    pintarYa();
  }
  function voz() {
    const t = "Quiero crear una tarea nueva: ";
    const ok = intentar(() => typeof window.__iaPuede == "function" && window.__iaPuede() && typeof window.__asistenteAbrir == "function" && window.__asistenteAbrir(t), false);
    if (ok) { setTimeout(() => { const b = document.querySelector('#iaPanel [data-ia="mic"]'); try { b && b.click(); } catch (e) { } }, 350); return "asistente"; }
    try { window.__tareaNueva2.poner(); $("tnCard").scrollIntoView({ block: "start" }); $("tn2Nom").focus(); } catch (e) { }
    return "calculadora";
  }

  // ------------------------------------------------------------------ clics
  document.addEventListener("click", async (e) => {
    const t = e.target && e.target.closest ? e.target : null; if (!t) return;
    let b;
    if ((b = t.closest("#v190Pk [data-v190pkr]"))) { e.preventDefault(); const r = b.dataset.v190pkr; PK.rubro = PK.rubro === r ? "" : r; PK.que = ""; PK.msg = ""; asegurarPicker(); return; }
    if ((b = t.closest("#v190Pk [data-v190pkq]"))) {
      e.preventDefault(); const q = b.dataset.v190pkq, D = pickerDatos(), l = arr(D.g[PK.rubro]).filter((a) => queDe(a.label).k === q).map((a) => a.id);
      PK.que = PK.que === q && l.length > 1 ? "" : q; PK.msg = "";
      if (l.length === 1) return tildar(l[0]);
      asegurarPicker(); return;
    }
    if ((b = t.closest("#v190Pk [data-v190pkv]"))) { e.preventDefault(); tildar(b.dataset.v190pkv); return; }
    if ((b = t.closest("#v190Pk [data-v190pk=lista]"))) { e.preventDefault(); try { $("otActividades").scrollIntoView({ block: "start", behavior: "smooth" }); } catch (x) { } return; }
    if ((b = t.closest("[data-v190cop]"))) { e.preventDefault(); copiar(b.dataset.v190cop); return; }
    if ((b = t.closest("[data-v190usar]"))) { e.preventDefault(); usar(b.dataset.v190usar); return; }
    if ((b = t.closest("[data-v190aj]"))) { e.preventDefault(); confAjuste(b.dataset.v190aj); return; }
    if ((b = t.closest("#v190Rep [data-v190keep]"))) { e.preventDefault(); confKeep(+b.dataset.v190keep, b.dataset.k); return; }
    if ((b = t.closest("#v190Rep [data-v190act]"))) { e.preventDefault(); confAct(b.dataset.v190act); return; }
    if ((b = t.closest("#v190Rep [data-v190nr]"))) {
      e.preventDefault(); const g = ST.grupos[+b.dataset.v190nr]; if (!g) return;
      b.disabled = true; const r = await noSonLaMisma(g.tareas.map((x) => x.k)); b.disabled = false;
      if (!r.ok) return msg("v190Rep", r.txt, true);
      abrirRep(); msg("v190Rep", r.txt); return;
    }
    if (!(b = t.closest("[data-v190]"))) return;
    const a = b.dataset.v190;
    if (a === "verret") { e.preventDefault(); verRet = !verRet; pintarTablaRet(); const tb = $("tablaBaremo"); const f = tb && tb.querySelector(".v190-retf"); if (f) { const n = tb.querySelectorAll(".v190-retrow").length; f.outerHTML = filaRet(n); } return; }
    if (a === "rep") { e.preventDefault(); abrirRep(); return; }
    if (a === "voz") { e.preventDefault(); voz(); return; }
    if (a === "esotra") { e.preventDefault(); YA.no = nk(String(($("tn2Nom") || {}).value || "").trim()); pintarYa(); return; }
    if (a === "x") { e.preventDefault(); const ov = b.closest(".v190-ov"); ov && ov.remove(); return; }
    if (a === "volver") { e.preventDefault(); abrirRep(); return; }
    if (a === "si" && ST.conf && ST.conf.keep) {
      e.preventDefault();
      const q = [].slice.call(document.querySelectorAll("#v190Rep [data-v190q]")).filter((x) => x.checked).map((x) => x.dataset.v190q);
      if (!q.length) return msg("v190Rep", "Tildá al menos una para dejar de usar.", true);
      const P = planUnificar(ST.conf.keep, q); if (P.err) return msg("v190Rep", P.err, true);
      b.disabled = true; msg("v190Rep", "Guardando…");
      const r = await unificar(P, ($("v190Mot") || {}).value);
      b.disabled = false;
      if (!r.ok) return msg("v190Rep", r.txt, true);
      ST.conf = null; abrirRep(); msg("v190Rep", r.txt); return;
    }
    if (a === "siact" && ST.conf && ST.conf.act) {
      e.preventDefault(); b.disabled = true; msg("v190Rep", "Guardando…");
      const r = await reactivar(ST.conf.act, ($("v190Mot") || {}).value);
      b.disabled = false;
      if (!r.ok) return msg("v190Rep", r.txt, true);
      ST.conf = null; abrirRep(); msg("v190Rep", r.txt); return;
    }
    if (a === "siaj") {
      e.preventDefault(); const ov = $("v190Aj"); const P = ov && ov.__P; if (!P) return;
      const mot = String(($("v190AjMot") || {}).value || "").trim(); if (mot.length < 3) return msg("v190Aj", "Escribí el motivo.", true);
      P.motivo = mot.slice(0, 300); b.disabled = true; msg("v190Aj", "Guardando…");
      const r = await window.__auditPuntos.aplicarValor(P);
      b.disabled = false;
      if (!r.ok) return msg("v190Aj", r.err || "No se pudo guardar.", true);
      msg("v190Aj", r.txt); setTimeout(() => cerrarHoja("v190Aj"), 1200); refrescar(true);
      try { BI().aplicar(); } catch (x) { }
      return;
    }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { const o = document.querySelector(".v190-ov"); o && o.remove(); } });
  document.addEventListener("change", (e) => { if (e.target && e.target.closest && e.target.closest("#otActividades")) { setTimeout(() => { try { decorarOt(); asegurarPicker(); } catch (x) { } }, 0); } });
  document.addEventListener("input", (e) => { if (e.target && e.target.id === "tn2Nom") { clearTimeout(YA.t); YA.t = setTimeout(pintarYa, 150); } });

  // ------------------------------------------------------------------ 🧠 Lo que aprende la app › ⏱ Tiempos
  function envolverAprende() {
    const T = window.__tiempoCol; if (!T || typeof T.aprendeHtml != "function" || T.aprendeHtml.__v190) return;
    const o = T.aprendeHtml;
    const n = function () { const h = o.apply(this, arguments); let x = ""; try { x = ajustesHtml(puede()); } catch (e) { } return x ? h + `<div class="card v190-apc">${x}</div>` : h; };
    window.__heredar && window.__heredar(n, o); n.__v190 = 1; T.aprendeHtml = n;
  }

  // ------------------------------------------------------------------ vigía liviano
  let firmaR = "";
  function refrescar(forzar) {
    const f = firmaRet();
    if (forzar || f !== firmaR) { firmaR = f; M = null; syncViejas(); try { decorarOt(); } catch (e) { } try { const pb = $("prodPanelBaremo"); if (pb && pb.offsetParent && BI()) BI().aplicar(); } catch (e) { } }
  }
  function tic() {
    try { refrescar(false); } catch (e) { }
    try { const e = $("otActividades"); if (e && e.children.length) { decorarOt(); if (e.offsetParent !== null || !$("v190Pk")) asegurarPicker(); } } catch (e) { }
    try {
      const pb = $("prodPanelBaremo"), top = $("v190Top");
      if (pb && top && pb.offsetParent !== null) {
        const bb = $("baremoBody");   // la tabla se dibujó antes de que cargara este módulo: una vez, con las retiradas aparte
        if (bb && bb.children.length && !bb.querySelector(".v190-retf") && Object.keys(mapa()).length && BI()) BI().aplicar();
        poner(top, topHtml()); pintarTablaRet();
      }
    } catch (e) { }
    try { $("tn2Nom") && !$("v190Ya") && asegurarYa(); } catch (e) { }
    try { envolverAprende(); } catch (e) { }
  }
  setInterval(tic, 1500);
  setTimeout(tic, 300);

  window.__v190 = { RET_APP, RETF, mapa, retirada, activas, viejaDe, enTxt, repetidas, parecidasExistentes, palabras, planUnificar, unificar, unificadas, reactivar, noSonLaMisma, ajustes, ajustesHtml, abrirRep, copiar, usar, voz, tildar, pickerDatos, queDe, topUsadas, decorarOt, asegurarPicker, hintBar, celdaBar, filaRet, refrescar, puede, estado: () => ({ pk: Object.assign({}, PK), ya: Object.assign({}, YA), verRet, agregadas: Object.keys(agregadas) }) };
})();
