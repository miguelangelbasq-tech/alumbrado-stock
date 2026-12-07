// v193 · «🤝 Ayudar» (Ángel 06/12/2026): la cuadrilla ayuda a un compañero aunque no haya terminado lo suyo.
// · Arriba de Mis tareas (y en «Hoy»): «📋 Mis tareas» · «🤝 Ayudar».
// · Si deja tareas sin terminar, dice por qué (No llegó la grúa / Falta material / Hay que esperar / Otro, escrito o dictado):
//   queda en su orden como pausa (campo.pausas) y la oficina lo ve.
// · Elige a quién: «En tu obra» · «Cerca de vos» (GPS) · «Otras obras de hoy», con lo que falta y los puntos de esa tarea.
// · «Pedirle a Juan» → ayudas/{id} estado «pedida» + aviso al celu de Juan y a Administración / Oficina.
// · ACEPTA el que tiene la tarea (o Administración / Oficina si no tiene el celu) → la app suma al ayudante a la orden
//   (personal, personalNombres, la tarea compartida: equipoTarea o la mitad de lo que le queda si es repartida) y los
//   puntos se reparten como siempre. Las demás tareas de la orden quedan de los de antes.
// · Mientras ayuda: franja «🤝 Ayudando a Juan» con «Volver a mis tareas».
// · Al terminar todo lo suyo: «¿Ayudás a un compañero?».
// Reglas nuevas Reglas_Firestore_v193 (colección ayudas + sumar al ayudante en la orden). Sin ellas, avisa.
// Bandera __v193No = como la v192.
(function () {
  if (window.__ay193) return;
  const OFF = () => !!window.__v193No;
  const I = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const g = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const TK = (t) => String(t || "").replace(/[~*\/\[\].`]/g, "_").slice(0, 120) || "_";
  const arr = (x) => (Array.isArray(x) ? x : []);
  const num = (n) => { n = Math.round((+n || 0) * 10) / 10; return String(n).replace(".", ","); };
  const db = () => firebase.firestore();
  const H = () => I(() => fechaAISO(new Date()), new Date().toISOString().slice(0, 10));
  const yo = () => I(() => (window.PERMISOS && PERMISOS.yo && PERMISOS.yo()) || window.__usuarioDoc || {}, {}) || {};
  const rol = () => String(yo().rol || "");
  const crew = () => ["cuadrilla", "operario"].indexOf(rol()) >= 0;
  const ofi = () => ["admin", "oficina"].indexOf(rol()) >= 0;
  const miNombre = () => I(() => window.__mtAPI.persona(), "") || String(yo().persona || "");
  const miClave = () => String(yo().personaClave || "") || g(miNombre());
  const ots = () => I(() => (typeof ordenesTrabajo != "undefined" ? ordenesTrabajo : window.ordenesTrabajo) || [], []);
  const obras = () => I(() => (typeof avanceObras != "undefined" ? avanceObras : window.avanceObras) || [], []);
  const abierta = (o) => !!o && !/anulada|terminada/i.test(String(o.estado || "")) && !(o.cierre && o.cierre.cerradoTs);
  const enOt = (o, c) => arr(o && o.personalNombres).indexOf(c) >= 0;
  const labelK = (k) => I(() => { const a = (typeof ACTIVIDADES_CATALOGO != "undefined" ? ACTIVIDADES_CATALOGO : []).find((x) => x.id === k); return a ? a.label : ""; }, "") || String(k || "").replace(/^m:/, "");
  const nombreDe = (o, c) => { const p = arr(o && o.personal).map((x) => (typeof x == "string" ? x : x && x.nombre)).find((n) => g(n) === c); return p || c.replace(/\b\w/g, (m) => m.toUpperCase()); };
  const corto = (n) => String(n || "").trim().split(/\s+/)[0] || "";
  const obraN = (o) => String((o && (o.plazaNombre || o.obra)) || "Trabajo general");
  const ptsU = (k) => I(() => { const b = window.baremoActual ? window.baremoActual() : {}, x = b && b[k]; return +(x && typeof x == "object" ? x.pts : x) || 0; }, 0);
  const MOTIVOS = ["No llegó la grúa", "Falta material", "Hay que esperar", "Otro"];

  const S = { lista: [], cargado: 0, escucha: null, dia: "", ots: [], otsTs: 0, ubi: null, paso: "", motivo: "", motivoTxt: "", buscando: false, reglasMal: 0, ocultas: {}, msg: "", enviando: "" };

  // ---------------------------------------------------------------- mis tareas de hoy
  function misOts() { const c = miClave(); return ots().filter((o) => o.fecha === H() && abierta(o) && enOt(o, c)); }
  function tareasDe(o, persona) { return I(() => arr(window.__mtAPI.tareasDe(o, persona)), []); }
  function marcaDe(o, k, persona) {
    const c = (o && o.campo) || {};
    const mp = ((c.marcasP || {})[TK(k)] || {})[g(persona)];
    if (mp && typeof mp == "object") return mp;
    return (c.marcas || {})[TK(k)] || null;
  }
  function enviada(o, k, persona) {
    const c = (o && o.campo) || {}, p = g(persona);
    const te = (c.tareaEnv || {})[TK(k)] || (c.tareaEnv || {})[k] || {};
    if (Object.keys(te).some((x) => g(x) === p || g(x.replace(/_/g, " ")) === p)) return true;
    return Object.keys(c.enviados || {}).some((x) => g(x) === p);
  }
  function terminada(o, t, persona) {
    if (enviada(o, t.k, persona)) return true;
    const m = marcaDe(o, t.k, persona);
    if (!m) return false;
    if (m.hecho === false || m.no || m.noSeHizo) return true;
    if (!m.hecho) return false;
    const mio = t.repartida ? +t.mio || +t.prev || 0 : +t.prev || 0;
    return !(mio > 0) || (+m.cant || mio) >= mio;
  }
  function misPendientes() {
    const p = miNombre(), r = [];
    misOts().forEach((o) => tareasDe(o, p).forEach((t) => { if (!terminada(o, t, p)) r.push({ o, t }); }));
    return r;
  }
  // las que ya están en pausa (dijo por qué) no se vuelven a preguntar
  const pausada = (o, k) => { const x = ((((o.campo || {}).pausas || {})[TK(g(miNombre()))]) || {})[TK(k)]; return !!(x && x.motivo && !x.finTs); };
  const sinPausa = () => misPendientes().filter((p) => !pausada(p.o, p.t.k));
  const tengoAlgoHoy = () => misOts().some((o) => tareasDe(o, miNombre()).length);

  // ---------------------------------------------------------------- pedidos de ayuda (una escucha: los de hoy)
  function escuchar() {
    if (OFF() || !window.__fbUser || !window.firebase || !(crew() || ofi())) return;
    const d = H();
    if (S.escucha && S.dia === d) return;
    try { S.escucha && S.escucha(); } catch (e) {}
    S.dia = d; S.lista = [];
    try {
      S.escucha = db().collection("ayudas").where("fecha", "==", d).onSnapshot((qs) => {
        const L = []; qs.forEach((x) => L.push(Object.assign({ id: x.id }, x.data())));
        L.sort((a, b) => (b.ts || 0) - (a.ts || 0));
        const antes = S.lista; S.lista = L; S.cargado = Date.now(); S.reglasMal = 0;
        avisosNuevos(antes, L);
        aplicarPendientes();
        pintar();
      }, (er) => { if (er && /permission/i.test(er.code || er.message || "")) S.reglasMal = Date.now(); S.escucha = null; pintar(); });
    } catch (e) { S.escucha = null; }
  }
  const mias = () => S.lista.filter((a) => a.deClave === miClave());
  const paraMi = () => S.lista.filter((a) => a.estado === "pedida" && arr(a.paraClaves).indexOf(miClave()) >= 0);
  const pedidas = () => S.lista.filter((a) => a.estado === "pedida");
  const ayudandoA = () => mias().find((a) => a.estado === "aceptada" && !a.finTs);
  const esperando = () => mias().find((a) => a.estado === "pedida");
  function avisosNuevos(antes, L) {
    if (!antes || !S.cargado) return;
    const vistos = new Set(antes.map((a) => a.id + a.estado));
    L.forEach((a) => {
      if (vistos.has(a.id + a.estado)) return;
      if (a.deClave === miClave() && a.estado === "rechazada") toast(`${corto(a.decNombre || a.paraNombre)} dijo que no${a.decMotivo ? ": " + a.decMotivo : ""}.`);
      if (a.deClave === miClave() && a.estado === "aceptada") toast(`✓ ${corto(a.decNombre || a.paraNombre)} aceptó tu ayuda. Ya tenés la tarea en Mis tareas.`);
    });
  }

  // ---------------------------------------------------------------- avisos
  async function correosOficina() {
    let L = I(() => arr(PERMISOS.lista()).filter((u) => u && u.email && u.activo !== false && u.pendiente !== true && (u.rol === "admin" || u.rol === "oficina")).map((u) => String(u.email).toLowerCase()), []);
    if (!L.length) {
      for (const r of ["admin", "oficina"]) {
        try { (await db().collection("usuarios").where("rol", "==", r).get()).forEach((x) => { const u = x.data() || {}; u.email && u.activo !== false && L.push(String(u.email).toLowerCase()); }); } catch (e) {}
      }
    }
    const yoM = String((window.__fbUser || {}).email || "").toLowerCase();
    return L.filter((x, i, a) => x && a.indexOf(x) === i && x !== yoM);
  }
  async function avisar(dest, titulo, cuerpo, tag, url) {
    const P = window.__pushAvisos; if (!P || !P.dejarAviso) return;
    for (const d of dest) { try { await P.dejarAviso(Object.assign({ titulo, cuerpo, tipo: "ayuda", tag, url: url || "./?ayuda=1" }, d)); } catch (e) {} }
  }

  // ---------------------------------------------------------------- a quién ayudar
  async function ordenesDeHoy(forzar) {
    if (!forzar && Date.now() - S.otsTs < 60000 && S.ots.length) return S.ots;
    const m = new Map(); ots().filter((o) => o.fecha === H()).forEach((o) => m.set(o.id, o));
    try { (await db().collection("ordenesTrabajo").where("fecha", "==", H()).get()).forEach((x) => m.set(x.id, Object.assign({ id: x.id }, x.data()))); } catch (e) {}
    S.ots = [...m.values()].filter(abierta); S.otsTs = Date.now();
    return S.ots;
  }
  function ubicar() {
    return new Promise((res) => {
      const v = I(() => window.__fotoGpsVivo && window.__fotoGpsVivo(), null);
      if (v && v.lat) return res({ lat: v.lat, lng: v.lng });
      if (!navigator.geolocation) return res(null);
      let ok = false; const t = setTimeout(() => { if (!ok) res(null); }, 4000);
      try { navigator.geolocation.getCurrentPosition((p) => { ok = true; clearTimeout(t); res({ lat: p.coords.latitude, lng: p.coords.longitude }); }, () => { ok = true; clearTimeout(t); res(null); }, { enableHighAccuracy: false, maximumAge: 120000, timeout: 3800 }); } catch (e) { res(null); }
    });
  }
  function dist(a, b) {
    if (!a || !b || !isFinite(+b.lat) || !isFinite(+b.lng)) return null;
    const R = 6371000, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  }
  const distTxt = (m) => (m == null ? "" : m < 1000 ? `a ${m} m` : `a ${num(m / 1000)} km`);
  const obraDe = (o) => obras().find((x) => x && x.id === o.plazaId) || null;
  function opciones(L) {
    const yoC = miClave(), yoN = miNombre(), mios = new Set(misOts().map((o) => o.plazaId || o.id)), r = [];
    L.forEach((o) => {
      const gente = arr(o.personal).map((x) => (typeof x == "string" ? x : x && x.nombre)).filter((n) => n && g(n) !== yoC);
      const todas = I(() => arr(window.__mtAPI.todas(o)), []);
      todas.forEach((t) => {
        if (enOt(o, yoC) && tareasDe(o, yoN).some((x) => x.k === t.k)) return;
        const duenos = [];
        gente.forEach((p) => { const x = tareasDe(o, p).find((y) => y.k === t.k); if (x && !terminada(o, x, p)) duenos.push({ nombre: p, clave: g(p), t: x }); });
        if (!duenos.length) return;
        const c = (o.campo || {}), m = (c.marcas || {})[TK(t.k)];
        const hecho = m && m.hecho ? +m.cant || +t.prev || 0 : 0;
        const falta = +t.prev > 0 ? Math.max(0, Math.round((+t.prev - hecho) * 100) / 100) : 0;
        if (+t.prev > 0 && !(falta > 0)) return;
        const ob = obraDe(o);
        r.push({ o, k: t.k, label: t.label || labelK(t.k), un: t.un || "", prev: +t.prev || 0, falta, duenos, pts: ptsU(t.k), mismaObra: mios.has(o.plazaId || o.id), d: S.ubi && ob ? dist(S.ubi, { lat: +ob.lat, lng: +ob.lng }) : null, ob });
      });
    });
    return r;
  }
  function grupos(r) {
    const a = r.filter((x) => x.mismaObra), resto = r.filter((x) => !x.mismaObra);
    const cerca = resto.filter((x) => x.d != null && x.d <= 3000).sort((x, y) => x.d - y.d);
    const otras = resto.filter((x) => cerca.indexOf(x) < 0).sort((x, y) => (x.d == null ? 9e9 : x.d) - (y.d == null ? 9e9 : y.d));
    return [["EN TU OBRA", a], ["CERCA DE VOS", cerca], ["OTRAS OBRAS DE HOY", otras]];
  }

  // ---------------------------------------------------------------- pedir ayuda
  async function pedir(x, dueno) {
    if (S.enviando) return;
    const pend = sinPausa(), mot = S.motivo === "Otro" ? (S.motivoTxt || "").trim() : S.motivo;
    if (pend.length && !mot) { S.paso = "motivo"; S.msg = "Contá por qué dejás tu tarea."; hoja(); return; }
    S.enviando = x.o.id + x.k;
    hoja();
    const id = "ay-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
    const duenos = x.duenos.map((d) => d.clave);
    const a = {
      fecha: H(), ts: Date.now(), estado: "pedida",
      otId: x.o.id, otNumero: String(x.o.numero || ""), plazaId: String(x.o.plazaId || ""), obraNombre: obraN(x.o),
      k: x.k, tarea: x.label, un: x.un, falta: x.falta,
      deUid: String((window.__fbUser || {}).uid || ""), deEmail: String((window.__fbUser || {}).email || ""), deClave: miClave(), deNombre: miNombre(),
      paraClave: dueno.clave, paraNombre: dueno.nombre, paraClaves: duenos,
      motivo: pend.length ? mot : "", misOtIds: misOts().map((o) => o.id), pendientes: pend.map((p) => p.t.label || labelK(p.t.k)).slice(0, 6),
    };
    try {
      await db().collection("ayudas").doc(id).set(a);
    } catch (er) {
      S.enviando = ""; S.msg = /permission/i.test((er && (er.code || er.message)) || "") ? "⚠ No se pudo mandar: falta publicar las reglas nuevas de la base (avisale a la oficina)." : "⚠ No se pudo mandar (revisá la señal).";
      if (/permission/i.test((er && (er.code || er.message)) || "")) S.reglasMal = Date.now();
      hoja(); return;
    }
    if (pend.length) {
      const P = {};
      pend.forEach((p) => { P["campo.pausas." + TK(g(miNombre())) + "." + TK(p.t.k)] = { motivo: mot, ts: Date.now(), por: miNombre(), ayudaId: id, ayudaA: dueno.nombre, tarea: p.t.label || labelK(p.t.k), otAyuda: x.o.id }; });
      const porOt = {};
      pend.forEach((p) => { porOt[p.o.id] = p.o; });
      for (const oid in porOt) {
        const sub = {}; Object.keys(P).forEach((k) => { if (pend.some((p) => p.o.id === oid && k.endsWith("." + TK(p.t.k)))) sub[k] = P[k]; });
        try { I(() => window.__mtAPI.guardar(porOt[oid], sub), null) || (await window.fbOtCampo(oid, sub)); } catch (e) {}
      }
    }
    S.lista = [Object.assign({ id }, a)].concat(S.lista.filter((y) => y.id !== id));
    const txt = `${miNombre()} quiere ayudarte con «${x.label}» en ${obraN(x.o)}.`;
    avisar(x.duenos.map((d) => ({ clave: d.clave })), "🤝 Te quieren ayudar", txt + " Tocá para aceptar o no.", "ema-ay-" + id);
    correosOficina().then((L) => avisar(L.map((e) => ({ email: e })), "🤝 Pedido de ayuda", `${miNombre()} quiere ayudar a ${dueno.nombre} con «${x.label}» (${obraN(x.o)})${a.motivo ? ". Dejó lo suyo: " + a.motivo : ""}. Si ${corto(dueno.nombre)} no tiene el celu, lo podés aceptar vos.`, "ema-ay-of-" + id));
    try { window.fbAuditar && window.fbAuditar("ayuda_pedir", `${miNombre()} pidió ayudar a ${dueno.nombre} con ${x.label} (${x.o.numero || x.o.id})`, { id, otId: x.o.id, k: x.k }); } catch (e) {}
    S.enviando = ""; S.paso = "enviado"; S.ult = a; hoja(); pintar();
  }
  async function cancelar(id) {
    try { await db().collection("ayudas").doc(id).update({ estado: "cancelada", canceladoTs: Date.now() }); } catch (e) { toast("No se pudo cancelar (revisá la señal)."); }
  }

  // ---------------------------------------------------------------- aceptar / no
  function planOrden(o, a) {
    const helper = String(a.deNombre || ""), hc = String(a.deClave || g(helper));
    const pers = arr(o.personal).map((x) => (typeof x == "string" ? { nombre: x } : Object.assign({}, x)));
    const ya = pers.some((x) => g(x.nombre) === hc);
    const nom = I(() => arr((window.__personalNube || {}).nomina || (window.__personalNube || {}).lista), []).find((x) => g(x && x.nombre) === hc);
    const orig = pers.map((x) => x.nombre).filter((n) => g(n) !== hc);
    const patch = { ayudaUltima: a.id };
    if (!ya) {
      patch.personal = pers.concat([{ nombre: helper, rol: (nom && nom.rol) || "Ayudante", ayudante: true, ayudaId: a.id, ayudaA: a.paraNombre }]);
      patch.personalNombres = arr(o.personalNombres).concat([hc]);
    }
    const k = a.k, eqT = Object.assign({}, o.equipoTarea || {}), rep = JSON.parse(JSON.stringify(o.reparto || {})), eqs = JSON.parse(JSON.stringify(o.equipos || {}));
    let cambiaEq = false, cambiaRep = false, cambiaEqs = false;
    const asig = (o.asignada || {});
    const todas = I(() => arr(window.__mtAPI.todas(o)), []);
    // las otras tareas sin dueño quedan de los de antes (el ayudante no las ve ni cobra por ellas)
    if (!ya) todas.forEach((t) => {
      if (t.k === k) return;
      if (arr(rep[t.k]).length || arr(eqs[t.k]).length || arr(eqT[t.k]).length || asig[t.k]) return;
      eqT[t.k] = orig.slice(); cambiaEq = true;
    });
    if (arr(rep[k]).length) {
      const L = rep[k], i = L.findIndex((x) => g(x && x.nombre) === a.paraClave);
      const ent = i >= 0 ? L[i] : null;
      if (ent && !L.some((x) => g(x && x.nombre) === hc)) {
        const pr = I(() => arr(window.__rp173.progreso(o, k)).find((y) => g(y.nombre) === a.paraClave), null);
        const m = marcaDe(o, k, ent.nombre), hecho = pr ? +pr.hechas || 0 : m && m.hecho ? +m.cant || 0 : 0;
        const queda = Math.max(0, (+ent.cant || 0) - hecho);
        let dar = Math.floor(queda / 2); if (!dar && queda >= 1) dar = 1; if (!dar) dar = Math.round(queda / 2 * 100) / 100;
        const nuevo = { nombre: helper, cant: dar, ayuda: a.id };
        const cols = I(() => { const R = window.__rp173 && window.__rp173.reparto(o, k); const e = R && R.find((x) => g(x.nombre) === a.paraClave); return e ? arr(e.nombres) : []; }, []);
        if (cols.length >= (+ent.cant || 0) && dar >= 1) {
          const hechas = new Set(arr(pr && pr.hechasNombres));
          const libres = cols.filter((c) => !hechas.has(c));
          const suyas = libres.slice(-dar);
          ent.cols = cols.filter((c) => suyas.indexOf(c) < 0); nuevo.cols = suyas;
        }
        ent.cant = Math.round(((+ent.cant || 0) - dar) * 100) / 100;
        L.push(nuevo); cambiaRep = true;
      }
    } else if (arr(eqs[k]).length) {
      const L = eqs[k], e = L.find((x) => arr(x && x.nombres).some((n) => g(n) === a.paraClave)) || L[0];
      if (e && !arr(e.nombres).some((n) => g(n) === hc)) { e.nombres = arr(e.nombres).concat([helper]); cambiaEqs = true; }
    } else {
      const base = arr(eqT[k]).length ? eqT[k] : asig[k] ? [asig[k]] : orig;
      if (!base.some((n) => g(n) === hc)) { eqT[k] = base.concat([helper]); cambiaEq = true; }
    }
    if (cambiaEq) patch.equipoTarea = eqT;
    if (cambiaRep) patch.reparto = rep;
    if (cambiaEqs) patch.equipos = eqs;
    patch["campo.ayudas." + a.id] = { de: helper, deClave: hc, para: a.paraNombre, k, tarea: a.tarea, ts: Date.now(), acepto: miNombre() || String(yo().nombre || "") };
    return patch;
  }
  async function leerOt(id) {
    const m = ots().find((o) => o.id === id);
    try { const s = await db().collection("ordenesTrabajo").doc(id).get(); if (s.exists) return Object.assign({ id }, s.data()); } catch (e) {}
    return m || null;
  }
  async function aplicar(a) {
    const o = await leerOt(a.otId);
    if (!o) throw new Error("No encuentro la orden " + (a.otNumero || a.otId));
    if (!abierta(o)) throw new Error("La orden " + (o.numero || "") + " ya está cerrada o anulada.");
    if (o.campo && o.campo.ayudas && o.campo.ayudas[a.id]) return o;
    const patch = planOrden(o, a);
    if (ofi() && typeof window.fbOtUpdate == "function") await window.fbOtUpdate(a.otId, patch);
    else await db().collection("ordenesTrabajo").doc(a.otId).update(patch);
    try { await db().collection("ayudas").doc(a.id).update({ aplicadoTs: Date.now() }); } catch (e) {}
    return o;
  }
  async function decidir(id, si, motivo) {
    const a = S.lista.find((x) => x.id === id); if (!a || a.estado !== "pedida") return;
    const yoN = miNombre() || String(yo().nombre || yo().email || "");
    const upd = { estado: si ? "aceptada" : "rechazada", decTs: Date.now(), decPor: String((window.__fbUser || {}).email || ""), decUid: String((window.__fbUser || {}).uid || ""), decNombre: yoN };
    if (!si && motivo) upd.decMotivo = String(motivo).slice(0, 200);
    S.enviando = id; pintar(); ofiHoja(true);
    try {
      await db().collection("ayudas").doc(id).update(upd);
      Object.assign(a, upd);
      if (si) await aplicar(a);
      const quien = ofi() && a.paraClave !== miClave() ? `${yoN} (oficina)` : corto(yoN);
      avisar([{ clave: a.deClave }], si ? "🤝 Aceptaron tu ayuda" : "🤝 No hace falta la ayuda", si ? `${quien} aceptó: ayudás con «${a.tarea}» en ${a.obraNombre}. Ya está en Mis tareas.` : `${quien} dijo que no${upd.decMotivo ? ": " + upd.decMotivo : ""}. Seguí con lo tuyo o elegí a otro.`, "ema-ay-r-" + id);
      if (ofi() && a.paraClave !== miClave()) avisar([{ clave: a.paraClave }], "🤝 Te suman ayuda", `La oficina aceptó que ${a.deNombre} te ayude con «${a.tarea}».`, "ema-ay-p-" + id);
      try { window.fbAuditar && window.fbAuditar(si ? "ayuda_aceptar" : "ayuda_rechazar", `${yoN} ${si ? "aceptó" : "rechazó"} la ayuda de ${a.deNombre} a ${a.paraNombre} (${a.tarea})`, { id, otId: a.otId }); } catch (e) {}
      toast(si ? `✓ ${corto(a.deNombre)} ya está sumado a la orden.` : "Listo, le avisamos.");
    } catch (er) {
      const neg = /permission/i.test((er && (er.code || er.message)) || "");
      if (neg) S.reglasMal = Date.now();
      toast(neg ? "⚠ La base no dejó: falta publicar las reglas nuevas (Reglas v193)." : "⚠ " + ((er && er.message) || "No se pudo (revisá la señal)."));
    }
    S.enviando = ""; pintar(); ofiHoja(true);
  }
  // si quien aceptó no pudo sumar al ayudante (sin señal, se cortó), lo hace el ayudante al ver «aceptada»
  let aplicando = 0;
  function aplicarPendientes() {
    if (aplicando || !crew()) return;
    const a = mias().find((x) => x.estado === "aceptada" && !x.aplicadoTs && Date.now() - (x.decTs || 0) > 20000);
    if (!a) return;
    aplicando = 1;
    aplicar(a).catch(() => {}).then(() => { aplicando = 0; });
  }
  async function volver() {
    const a = ayudandoA(); if (!a) return;
    try { await db().collection("ayudas").doc(a.id).update({ finTs: Date.now() }); a.finTs = Date.now(); } catch (e) {}
    const pend = misPendientes();
    for (const p of pend) {
      const c = p.o.campo || {}, pp = ((c.pausas || {})[TK(g(miNombre()))] || {})[TK(p.t.k)];
      if (pp && !pp.finTs) { try { await window.__mtAPI.guardar(p.o, { ["campo.pausas." + TK(g(miNombre())) + "." + TK(p.t.k) + ".finTs"]: Date.now() }); } catch (e) {} }
    }
    pintar();
    const o = misOts().find((x) => x.id !== a.otId) || misOts()[0];
    irMisTareas(o && o.id);
  }
  function irMisTareas(otId) {
    try { if (document.getElementById("viewMisTareas").style.display === "none") window.mostrarVista("mistareas"); } catch (e) {}
    setTimeout(() => {
      const L = [...document.querySelectorAll("#mtApp .mt-ot")];
      const el = (otId && L.find((x) => (x.dataset.id || x.dataset.ot || "") === otId)) || L[0];
      el && el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  }

  // ---------------------------------------------------------------- pantalla «Ayudar»
  function cerrarHoja() { const v = $("ay193Ov"); v && v.remove(); S.paso = ""; S.msg = ""; }
  function abrir() {
    if (OFF()) return;
    escuchar();
    S.msg = ""; S.motivo = ""; S.motivoTxt = "";
    S.paso = sinPausa().length ? "motivo" : "lista";
    hoja();
    if (S.paso === "lista") cargarLista();
  }
  async function cargarLista() {
    S.buscando = true; hoja();
    const [L, u] = await Promise.all([ordenesDeHoy(true), ubicar()]);
    S.ubi = u; S.op = opciones(L); S.buscando = false; hoja();
  }
  function hojaHtml() {
    const ya = esperando(), mal = S.reglasMal && Date.now() - S.reglasMal < 600000;
    let h = `<div class="v7-caja ay9-caja"><div class="v7-asa"></div><div class="v7-cab"><div><h3>🤝 Ayudar a un compañero</h3><small>Elegí a quién. Él (o la oficina) tiene que aceptar.</small></div><button type="button" class="v7-x" data-ay193="x" aria-label="Cerrar">✕</button></div>`;
    if (mal) h += `<div class="ay9-mal" role="status">⚠ Falta publicar las reglas nuevas de la base: los pedidos de ayuda todavía no se pueden guardar. Avisale a la oficina.</div>`;
    if (S.msg) h += `<div class="ay9-msg" role="status">${esc(S.msg)}</div>`;
    if (S.paso === "motivo") {
      const pend = sinPausa();
      h += `<div class="ay9-pend"><b>Todavía tenés ${pend.length === 1 ? "una tarea" : pend.length + " tareas"} sin terminar</b><small>${esc(pend.map((p) => (p.t.label || labelK(p.t.k)) + " · " + obraN(p.o)).slice(0, 4).join(" · "))}</small></div>
<div class="ay9-q">¿Por qué la dejás? <small>Le llega a la oficina. Tu tarea queda en pausa: la retomás después.</small></div>
<div class="ay9-mots">${MOTIVOS.map((m) => `<button type="button" class="ay9-mot${S.motivo === m ? " on" : ""}" data-ay193mot="${esc(m)}" aria-pressed="${S.motivo === m}">${esc(m === "Otro" ? "✏ Otro" : m)}</button>`).join("")}</div>
${S.motivo === "Otro" ? `<div class="ay9-otro"><input id="ay193Mot" type="text" maxlength="160" placeholder="Escribí qué pasó" value="${esc(S.motivoTxt)}" autocomplete="off"><button type="button" class="ay9-mic" data-ay193="mic" aria-label="Dictar">🎤</button></div>` : ""}
<div class="v7-acc"><button type="button" class="btn-primary" data-ay193="seguir"${S.motivo && (S.motivo !== "Otro" || S.motivoTxt.trim()) ? "" : " disabled"}>Seguir · elegir a quién ayudar</button></div>`;
    } else if (S.paso === "enviado") {
      const a = S.ult || ya || {};
      h += `<div class="ay9-ok"><div class="ay9-okic">✓</div><b>Le pedimos a ${esc(corto(a.paraNombre))}</b><small>Cuando ${esc(corto(a.paraNombre))} acepte, la tarea «${esc(a.tarea)}» te aparece en Mis tareas. Si no tiene el celu, la puede aceptar la oficina.</small></div>
<div class="v7-acc"><button type="button" class="btn-ghost" data-ay193="x">Listo</button></div>`;
    } else {
      if (ya) h += `<div class="ay9-esp" role="status">⏳ Esperando que <b>${esc(corto(ya.paraNombre))}</b> acepte tu ayuda con «${esc(ya.tarea)}». <button type="button" class="ay9-lnk" data-ay193can="${esc(ya.id)}">Cancelar el pedido</button></div>`;
      if (S.buscando) h += `<div class="ay9-nada">Buscando las tareas de hoy…</div>`;
      else {
        const G = grupos(S.op || []), hay = G.some((x) => x[1].length);
        if (!hay) h += `<div class="ay9-nada">Hoy no hay tareas de compañeros para ayudar.</div>`;
        G.forEach(([tit, L]) => {
          if (!L.length) return;
          h += `<div class="ay9-secc">${esc(tit)}</div>` + L.slice(0, 12).map((x, i) => opcionHtml(x, tit + i)).join("");
        });
      }
    }
    return h + `</div>`;
  }
  function opcionHtml(x) {
    const id = x.o.id + "|" + x.k, en = S.enviando === x.o.id + x.k;
    const dn = x.duenos, quien = dn.map((d) => corto(d.nombre)).join(" y ");
    const faltaTxt = x.prev > 0 ? `faltan ${num(x.falta)} de ${num(x.prev)}${x.un ? " " + esc(x.un) : ""}` : "sin cantidad";
    const pts = x.pts > 0 && x.falta > 0 ? `≈ ${num(x.pts * x.falta)} pts para repartir` : "";
    const ob = x.ob || {}, mapa = isFinite(+ob.lat) && +ob.lat ? `https://www.google.com/maps/dir/?api=1&destination=${+ob.lat},${+ob.lng}` : "";
    const tel = telDe(dn[0] && dn[0].nombre);
    const yaPedi = mias().some((a) => a.estado === "pedida" && a.otId === x.o.id && a.k === x.k);
    return `<div class="ay9-op" data-ay193op="${esc(id)}"><div class="ay9-oph"><span class="ay9-av">${esc((quien[0] || "?").toUpperCase())}</span><span class="ay9-opt"><b>${esc(quien)}</b><small>${esc(x.label)} · ${esc(obraN(x.o))}${x.d != null && !x.mismaObra ? " · " + esc(distTxt(x.d)) : ""}</small></span></div>
<div class="ay9-opd"><span>${faltaTxt}</span>${pts ? `<span class="ay9-pts">⭐ ${pts}</span>` : ""}</div>
<div class="ay9-opa">${dn.map((d) => `<button type="button" class="btn-primary ay9-pedir" data-ay193pedir="${esc(id)}" data-ay193p="${esc(d.clave)}"${en || yaPedi ? " disabled" : ""}>${yaPedi ? "Ya le pediste" : en ? "Mandando…" : "Pedirle a " + esc(corto(d.nombre))}</button>`).join("")}
${!x.mismaObra && mapa ? `<a class="btn-ghost ay9-sec" href="${esc(mapa)}" target="_blank" rel="noopener">📍 Cómo llegar</a>` : ""}${tel ? `<a class="btn-ghost ay9-sec" href="tel:${esc(tel.replace(/[^\d+]/g, ""))}">📞 Llamar</a>` : ""}</div></div>`;
  }
  function telDe(n) {
    const c = g(n); if (!c) return "";
    const P = window.__personalNube || {};
    const x = arr(P.nomina || P.lista).concat(arr(P.contactos)).find((y) => y && g(y.nombre) === c);
    return x ? String(x.tel || x.telefono || x.cel || x.celular || "").trim() : "";
  }
  function hoja() {
    let v = $("ay193Ov");
    if (!v) { v = document.createElement("div"); v.id = "ay193Ov"; v.className = "v7-ov v7-arriba no-print"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Ayudar a un compañero"); document.body.appendChild(v); }
    const h = hojaHtml(); if (v.__h !== h) { const f = document.activeElement && document.activeElement.id === "ay193Mot"; v.innerHTML = h; v.__h = h; if (f) { const i = $("ay193Mot"); i && (i.focus(), i.setSelectionRange(i.value.length, i.value.length)); } }
  }
  function dictar() {
    const SR = window.webkitSpeechRecognition || window.SpeechRecognition;
    const poner = (t) => { S.motivoTxt = ((S.motivoTxt ? S.motivoTxt + " " : "") + t).trim(); hoja(); };
    const plug = I(() => window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.SpeechRecognition, null);
    if (plug && plug.start) { plug.start({ language: "es-AR", maxResults: 1, partialResults: false, popup: false }).then((r) => { const m = r && r.matches && r.matches[0]; m && poner(m); }).catch(() => toast("No se pudo usar el micrófono.")); return; }
    if (!SR) { toast("Este celu no deja dictar: escribilo."); return; }
    try { const r = new SR(); r.lang = "es-AR"; r.interimResults = false; r.onresult = (e) => { const t = e.results && e.results[0] && e.results[0][0] && e.results[0][0].transcript; t && poner(t); }; r.start(); } catch (e) { toast("No se pudo usar el micrófono."); }
  }

  // ---------------------------------------------------------------- arriba de Mis tareas y en «Hoy»
  function tarjetasHtml(enHoy) {
    if (OFF() || !crew()) return "";
    escuchar();
    let h = "";
    paraMi().forEach((a) => {
      const en = S.enviando === a.id;
      h += `<div class="ay9-card ay9-pide" role="status"><div class="ay9-ct"><span class="ay9-av">${esc((a.deNombre || "?")[0].toUpperCase())}</span><span><b>${esc(corto(a.deNombre))} quiere ayudarte</b><small>con «${esc(a.tarea)}»${a.falta ? ` · faltan ${num(a.falta)}` : ""} · ${esc(a.obraNombre)}</small></span></div>
<small class="ay9-ex">Si aceptás, la tarea queda compartida y los puntos se reparten entre los dos.</small>
<div class="ay9-ca"><button type="button" class="btn-primary" data-ay193si="${esc(a.id)}"${en ? " disabled" : ""}>${en ? "Guardando…" : "Aceptar"}</button><button type="button" class="btn-ghost" data-ay193no="${esc(a.id)}"${en ? " disabled" : ""}>No, gracias</button></div></div>`;
    });
    const ay = ayudandoA();
    if (ay) h += `<div class="ay9-card ay9-band"><span>🤝 <b>Ayudando a ${esc(corto(ay.paraNombre))}</b><small>${esc(ay.tarea)} · ${esc(ay.obraNombre)}</small></span><button type="button" class="btn-ghost ay9-volver" data-ay193="volver">Volver a mis tareas</button></div>`;
    const es = esperando();
    if (es) h += `<div class="ay9-card ay9-esp2" role="status">⏳ Esperando que <b>${esc(corto(es.paraNombre))}</b> acepte tu ayuda con «${esc(es.tarea)}». <button type="button" class="ay9-lnk" data-ay193can="${esc(es.id)}">Cancelar</button></div>`;
    const fin = !ay && !es && tengoAlgoHoy() && !misPendientes().length && !S.ocultas.fin;
    if (fin) h += `<div class="ay9-card ay9-fin"><span>✅ <b>Terminaste lo tuyo.</b><small>¿Ayudás a un compañero?</small></span><button type="button" class="btn-primary" data-ay193="abrir">🤝 Ayudar</button></div>`;
    return h;
  }
  function barraHtml() {
    if (OFF() || !crew()) return "";
    return `<div class="ay9-tabs" role="group" aria-label="Qué hago"><button type="button" class="ay9-tab on" data-ay193="mis" aria-pressed="true">📋 Mis tareas</button><button type="button" class="ay9-tab" data-ay193="abrir" aria-pressed="false">🤝 Ayudar</button></div>` + tarjetasHtml(false);
  }
  function pintar() {
    if (OFF()) { const b = $("ay193Bar"); b && b.remove(); return; }
    const v = $("viewMisTareas"), mt = $("mtApp");
    if (v && mt && crew()) {
      let b = $("ay193Bar");
      if (!b) { b = document.createElement("div"); b.id = "ay193Bar"; v.insertBefore(b, mt); }
      const h = barraHtml(); if (b.__h !== h) { b.innerHTML = h; b.__h = h; }
    }
    const hoyB = document.querySelector("#cdApp .ay9-hoy");
    if (hoyB) { const h = hoyInner(); if (hoyB.__h !== h) { hoyB.innerHTML = h; hoyB.__h = h; } }
    menu();
    if ($("ay193Ov") && S.paso === "lista" && !S.buscando) hoja();
  }
  function hoyInner() { const tc = tarjetasHtml(true); if (/ay9-fin|ay9-band|ay9-esp2/.test(tc)) return tc; return `<button type="button" class="ay9-hoyb" data-ay193="abrir"><span>🤝</span><b>Ayudar a un compañero</b><small>aunque no hayas terminado lo tuyo</small></button>` + tc; }
  function enHoy(h) {
    if (OFF() || !crew()) return h;
    const card = `<div class="ay9-hoy">${hoyInner()}</div>`;
    h = String(h);
    const pt = h.indexOf('<section class="pt9-card"'), fin = pt >= 0 ? h.indexOf("</section>", pt) : -1;
    if (fin >= 0) return h.slice(0, fin + 10) + card + h.slice(fin + 10);   // debajo de «Tus puntos» (v191)
    const i = h.indexOf('<div class="cd-cu">');
    return i < 0 ? h + card : h.replace('<div class="cd-cu">', '<div class="cd-cu">' + card);
  }

  // ---------------------------------------------------------------- la oficina
  function menu() {
    let m = $("menuAyuda193");
    if (OFF() || !ofi()) { m && m.remove(); return; }
    escuchar();
    const ini = $("menuParaResolver") || document.querySelector('#menuLateral [data-vista="inicio"]'); if (!ini) return;
    if (!m) { m = document.createElement("button"); m.type = "button"; m.id = "menuAyuda193"; m.className = (document.querySelector('#menuLateral [data-vista="inicio"]') || ini).className.replace(/\b(activo|active|on)\b/g, ""); ini.insertAdjacentElement("afterend", m); m.addEventListener("click", () => { I(() => window.cerrarMenuLateral(), 0); ofiHoja(); }); }
    const n = pedidas().length, h = `<span class="nav-ico">🤝</span><span class="nav-txt">Pedidos de ayuda${n ? ` <b class="ay9-bd">${n}</b>` : ""}</span>`;
    if (m.__h !== h) { m.innerHTML = h; m.__h = h; }
  }
  function ofiHtml() {
    const L = S.lista, pend = L.filter((a) => a.estado === "pedida"), otras = L.filter((a) => a.estado !== "pedida");
    const fila = (a) => {
      const en = S.enviando === a.id;
      const est = { pedida: "⏳ Esperando", aceptada: "✅ Aceptada", rechazada: "✕ No", cancelada: "Cancelada" }[a.estado] || a.estado;
      return `<div class="ay9-of"><div class="ay9-ofh"><b>${esc(a.deNombre)} → ${esc(a.paraNombre)}</b><span class="ay9-est ${esc(a.estado)}">${esc(est)}</span></div>
<small>«${esc(a.tarea)}» · ${esc(a.obraNombre)} · ${esc(a.otNumero)} · ${esc(new Date(a.ts || 0).toTimeString().slice(0, 5))}</small>
${a.motivo ? `<div class="ay9-ofm">⏸ Dejó lo suyo (${esc(arr(a.pendientes).join(", ") || "su tarea")}): <b>${esc(a.motivo)}</b></div>` : ""}
${a.estado !== "pedida" && a.decNombre ? `<small>${esc(a.estado === "aceptada" ? "Aceptó" : "Respondió")} ${esc(a.decNombre)}${a.decMotivo ? ": " + esc(a.decMotivo) : ""}${a.finTs ? " · ya volvió a lo suyo" : ""}</small>` : ""}
${a.estado === "pedida" ? `<div class="ay9-ca"><button type="button" class="btn-primary" data-ay193si="${esc(a.id)}"${en ? " disabled" : ""}>${en ? "Guardando…" : "Aceptar por " + esc(corto(a.paraNombre))}</button><button type="button" class="btn-ghost" data-ay193no="${esc(a.id)}"${en ? " disabled" : ""}>No</button></div>` : ""}</div>`;
    };
    const mal = S.reglasMal && Date.now() - S.reglasMal < 600000;
    return `<div class="v7-caja ay9-caja"><div class="v7-asa"></div><div class="v7-cab"><div><h3>🤝 Pedidos de ayuda de hoy</h3><small>Acepta el compañero que tiene la tarea. Si no tiene el celu, aceptalo vos.</small></div><button type="button" class="v7-x" data-ay193="ofx" aria-label="Cerrar">✕</button></div>
${mal ? `<div class="ay9-mal" role="status">⚠ Falta publicar las reglas nuevas de la base (Reglas v193). Hasta entonces la cuadrilla no puede pedir ni aceptar ayuda.</div>` : ""}
${pend.length ? `<div class="ay9-secc">PARA RESOLVER</div>` + pend.map(fila).join("") : `<div class="ay9-nada">No hay pedidos esperando.</div>`}
${otras.length ? `<div class="ay9-secc">YA RESPONDIDOS</div>` + otras.map(fila).join("") : ""}</div>`;
  }
  function ofiHoja(soloSiAbierta) {
    let v = $("ay193Of");
    if (!v) { if (soloSiAbierta) return; v = document.createElement("div"); v.id = "ay193Of"; v.className = "v7-ov v7-arriba no-print"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Pedidos de ayuda"); document.body.appendChild(v); escuchar(); }
    const h = ofiHtml(); if (v.__h !== h) { v.innerHTML = h; v.__h = h; }
  }
  const pausasTxt = (o) => {
    const P = (o && o.campo && o.campo.pausas) || {}, r = [];
    Object.keys(P).forEach((p) => Object.keys(P[p] || {}).forEach((k) => { const x = P[p][k]; if (x && x.motivo) r.push(`⏸ ${x.por || p} dejó «${x.tarea || labelK(k)}»: ${x.motivo}${x.ayudaA ? ` (fue a ayudar a ${x.ayudaA})` : ""}${x.finTs ? " · ya volvió" : ""}`); }));
    const A = (o && o.campo && o.campo.ayudas) || {};
    Object.keys(A).forEach((id) => { const x = A[id]; x && r.push(`🤝 ${x.de} ayuda a ${x.para} con «${x.tarea || labelK(x.k)}»${x.acepto ? ` (aceptó ${x.acepto})` : ""}`); });
    return r;
  };
  function envolverOficina() {
    const f = window.__cdOficinaHtml;
    if (typeof f != "function" || f.__ay193) return;
    const n = function (ot) { const h = f.apply(this, arguments); if (OFF()) return h; const L = pausasTxt(ot); return L.length ? h + `<div class="ay9-ofi">${L.map((t) => `<div>${esc(t)}</div>`).join("")}</div>` : h; };
    window.__heredar && window.__heredar(n, f); n.__ay193 = 1; window.__cdOficinaHtml = n;
  }

  // ---------------------------------------------------------------- toques
  let tT = 0;
  function toast(t) {
    let e = $("ay193Toast"); if (!e) { e = document.createElement("div"); e.id = "ay193Toast"; e.setAttribute("role", "status"); document.body.appendChild(e); }
    e.textContent = t; e.classList.add("on"); clearTimeout(tT); tT = setTimeout(() => e.classList.remove("on"), 4200);
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest("[data-ay193],[data-ay193mot],[data-ay193pedir],[data-ay193si],[data-ay193no],[data-ay193can]");
    if (!t || OFF()) return;
    const d = t.dataset;
    if (d.ay193mot) { S.motivo = d.ay193mot; S.msg = ""; hoja(); if (S.motivo === "Otro") setTimeout(() => { const i = $("ay193Mot"); i && i.focus(); }, 30); return; }
    if (d.ay193pedir) {
      const [oid, k] = d.ay193pedir.split("|"); const x = (S.op || []).find((y) => y.o.id === oid && y.k === k);
      const du = x && x.duenos.find((y) => y.clave === d.ay193p); x && du && pedir(x, du); return;
    }
    if (d.ay193si) { e.preventDefault(); decidir(d.ay193si, true); return; }
    if (d.ay193no) { e.preventDefault(); decidir(d.ay193no, false); return; }
    if (d.ay193can) { e.preventDefault(); cancelar(d.ay193can); return; }
    const a = d.ay193;
    if (a === "abrir") { e.preventDefault(); abrir(); }
    else if (a === "x") cerrarHoja();
    else if (a === "ofx") { const v = $("ay193Of"); v && v.remove(); }
    else if (a === "seguir") { S.paso = "lista"; S.msg = ""; cargarLista(); }
    else if (a === "mic") dictar();
    else if (a === "mis") { const tb = document.querySelector("#ay193Bar"); tb && tb.scrollIntoView({ behavior: "smooth", block: "start" }); }
    else if (a === "volver") volver();
  });
  document.addEventListener("input", (e) => { if (e.target && e.target.id === "ay193Mot") { S.motivoTxt = e.target.value; const b = document.querySelector('#ay193Ov [data-ay193="seguir"]'); b && (b.disabled = !S.motivoTxt.trim()); } });

  // aviso del celu: ./?ayuda=1 abre lo que corresponde
  function deUrl() {
    let q = ""; try { q = new URLSearchParams(location.search).get("ayuda") || sessionStorage.getItem("ema.ayuda.pend") || ""; } catch (e) {}
    if (!q) return;
    try { sessionStorage.setItem("ema.ayuda.pend", q); const u = new URL(location.href); if (u.searchParams.has("ayuda")) { u.searchParams.delete("ayuda"); history.replaceState(history.state, "", u.toString()); } } catch (e) {}
    if (!window.__fbUser || !rol()) return;
    try { sessionStorage.removeItem("ema.ayuda.pend"); } catch (e) {}
    if (ofi()) ofiHoja(); else if (crew()) irMisTareas();
  }

  function envolverMenu() {
    const f = window.abrirMenuLateral;
    if (typeof f != "function" || f.__ay193) return;
    const n = function () { const r = f.apply(this, arguments); try { menu(); } catch (e) {} setTimeout(() => { try { menu(); } catch (e) {} }, 0); return r; };
    window.__heredar && window.__heredar(n, f); n.__ay193 = 1; window.abrirMenuLateral = n;
  }
  function tic() {
    if (OFF()) return;
    envolverMenu();
    if (!window.__fbUser) return;
    if (S.dia && S.dia !== H()) { try { S.escucha && S.escucha(); } catch (e) {} S.escucha = null; }
    if (crew() || ofi()) escuchar();
    envolverOficina();
    pintar();
    deUrl();
  }
  setInterval(tic, 2500);
  setTimeout(tic, 300);
  document.addEventListener("permisos-listos", () => setTimeout(tic, 50));

  window.__ay193 = { abrir, cerrar: cerrarHoja, pedir, decidir, aplicar, planOrden, volver, opciones, grupos, misPendientes, ordenesDeHoy, enHoy, barraHtml, ofiHoja, pausasTxt, lista: () => S.lista, estado: () => S, MOTIVOS };
})();
