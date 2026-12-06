// firebase_stub.js — Firebase «de mentira» para las pruebas (pruebas/h.js lo sirve en lugar de firebase-app-compat.js).
// Rehecho el 06/12/2026: la copia de antes se perdió con el contenedor (nunca se había subido al repo). Imita la API
// compat 12 que usa la app (auth + firestore) y guarda la base en localStorage (para que la vean todas las páginas
// del mismo contexto, como dos celulares mirando la misma base):
//   localStorage «stub.db» = { colección: { id: datos } } · «stub.cuentas» = { correo: { pass, uid } }
//   sessionStorage «stub.sesion» = correo de quien entró (h.js lo pone con op.sesion)
// Perillas para las pruebas (window):
//   __stubDB()             → la base en memoria (solo para mirar)
//   __stubRegla(op, col, id, viejo, nuevo, DB) → false = permission-denied (reglas_stub.js). op: get | list | create | update | delete.
//                            En «get» viejo = el documento; en «list» nuevo.__filtros = [[campo, op, valor], …] (v155/v184)
//   __stubNegadas          ← lo que la regla negó («create col/id»…)       __stubGrandes ← documentos de más de 1 MiB rechazados
//   __stubSinRed = true    → sin red: lo que se escribe queda en el aparato (la escucha lo ve con hasPendingWrites) y la
//                            promesa se resuelve cuando vuelve la red (o falla si la regla lo niega); get() lee la copia (fromCache)
//   __stubKbps = 2000      → cada primera respuesta de una consulta tarda lo que tarda bajar sus datos por un caño compartido (v086)
//   __stubDemora = { "col": ms, "col/id": ms } → demora de la primera respuesta de una escucha (v078)
//   __stubDeny = ["col", "col/id"] → leer eso da permission-denied
//   __stubPorColeccion = true → como Firestore: cada escritura avisa solo a quien escucha esa colección (v164)
//   __stubSoloCambios = true  → además, una escucha avisa solo si su resultado cambió (como Firestore; para medir parpadeos)
//   __stubResets           ← [{ email, lang }] de sendPasswordResetEmail (v098)
//   __snapRetener(f, run)  → lo pone la app (v164): con la cámara abierta la escucha guarda el último aviso
(function () {
  'use strict';
  if (window.firebase && window.firebase.__stub) return;
  const leer = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  let DB = leer('stub.db', {});
  const guardar = () => { try { localStorage.setItem('stub.db', JSON.stringify(DB)); } catch (e) { console.warn('[stub] no pude guardar la base', e && e.message); } };
  window.__stubDB = () => DB;
  const clon = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
  const err = (code, msg) => { const e = new Error(msg || code); e.code = code; e.name = 'FirebaseError'; return e; };
  const errPerm = () => err('permission-denied', 'Missing or insufficient permissions.');
  const autoId = () => { const a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'; let s = ''; for (let i = 0; i < 20; i++) s += a[Math.floor(Math.random() * a.length)]; return s; };
  const esObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  const sinRed = () => !!window.__stubSinRed;

  // ---------------- valores especiales (FieldValue) — la app los reconoce por __op (registroCambios v181)
  const FV = {
    delete: () => ({ __op: 'del' }),
    serverTimestamp: () => ({ __op: 'ts' }),
    increment: (n) => ({ __op: 'inc', n: +n || 0 }),
    arrayUnion: (...v) => ({ __op: 'au', v }),
    arrayRemove: (...v) => ({ __op: 'ar', v })
  };
  const esFV = (v) => esObj(v) && typeof v.__op === 'string' && ['del', 'ts', 'inc', 'au', 'ar'].includes(v.__op);
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function valorFV(viejo, v) {
    switch (v.__op) {
      case 'ts': return Date.now();
      case 'inc': return (typeof viejo === 'number' ? viejo : 0) + v.n;
      case 'au': { const l = Array.isArray(viejo) ? viejo.slice() : []; v.v.forEach((x) => { if (!l.some((y) => igual(x, y))) l.push(clon(x)); }); return l; }
      case 'ar': return Array.isArray(viejo) ? viejo.filter((y) => !v.v.some((x) => igual(x, y))) : [];
    }
  }
  // limpia: undefined afuera (ignoreUndefinedProperties), Date → número, FieldValue resueltos contra lo de antes
  function resolver(viejo, v) {
    if (v === undefined) return undefined;
    if (esFV(v)) return v.__op === 'del' ? undefined : valorFV(viejo, v);
    if (v instanceof Date) return v.getTime();
    if (v && typeof v.toMillis === 'function' && 'seconds' in v) return v.toMillis();
    if (Array.isArray(v)) return v.map((x) => { const r = resolver(undefined, x); return r === undefined ? null : r; });
    if (esObj(v)) { const o = {}; Object.keys(v).forEach((k) => { const r = resolver(esObj(viejo) ? viejo[k] : undefined, v[k]); if (r !== undefined) o[k] = r; }); return o; }
    return v;
  }
  function mezclar(viejo, nuevo) {   // set(…, {merge:true}): los mapas se mezclan hacia adentro
    const o = esObj(viejo) ? Object.assign({}, viejo) : {};
    Object.keys(nuevo).forEach((k) => {
      const v = nuevo[k];
      if (v === undefined) return;
      if (esFV(v)) { if (v.__op === 'del') delete o[k]; else o[k] = valorFV(o[k], v); return; }
      if (esObj(v) && !(v instanceof Date)) { o[k] = mezclar(o[k], v); return; }
      o[k] = resolver(o[k], v);
    });
    return o;
  }
  function ponerRuta(o, ruta, v) {   // update({"a.b.c": v})
    const p = ruta.split('.'); let x = o;
    for (let i = 0; i < p.length - 1; i++) { if (!esObj(x[p[i]])) x[p[i]] = {}; x = x[p[i]]; }
    const k = p[p.length - 1];
    if (esFV(v) && v.__op === 'del') delete x[k];
    else { const r = resolver(x[k], v); if (r === undefined) delete x[k]; else x[k] = r; }
  }
  const rutaDe = (o, ruta) => { let x = o; for (const k of String(ruta).split('.')) { if (x == null || typeof x !== 'object') return undefined; x = x[k]; } return x; };

  // ---------------- escuchas
  const cuenta = (k) => { const c = window.__stubAvisos || (window.__stubAvisos = {}); c[k] = (c[k] || 0) + 1; };   // cuántas veces avisó cada escucha (para medir)
  const oyentes = new Set();
  let pendiente = false, cols = null;
  function avisar(col) {   // v164: con __stubPorColeccion solo a quien escucha esa colección
    if (col && window.__stubPorColeccion) { if (cols !== 'todas') (cols = cols || new Set()).add(col); } else cols = 'todas';
    if (pendiente) return; pendiente = true;
    setTimeout(() => { pendiente = false; const cs = cols; cols = null; oyentes.forEach((o) => { if (cs !== 'todas' && cs && o.__col && !cs.has(o.__col)) return; try { o(); } catch (e) { console.error(e); } }); }, 0);
  }
  window.addEventListener('storage', (e) => {   // otra página del mismo contexto escribió
    if (e.key !== 'stub.db') return;
    const viejo = DB; DB = leer('stub.db', {});
    if (!window.__stubPorColeccion) return avisar();
    const ks = new Set(Object.keys(viejo).concat(Object.keys(DB)));
    ks.forEach((k) => { if (JSON.stringify(viejo[k]) !== JSON.stringify(DB[k])) avisar(k); });
  });

  // ---------------- permisos
  const permite = (op, col, id, viejo, nuevo) => { try { return !window.__stubRegla || window.__stubRegla(op, col, id, viejo, nuevo, DB) !== false; } catch (e) { console.warn('regla', e); return false; } };
  const negado = (col, id) => { const d = window.__stubDeny; return !!d && (d.includes(col) || (id != null && d.includes(col + '/' + id))); };
  const leerOk = (col, id, filtros) => {
    if (negado(col, id)) return false;
    if (id != null) return permite('get', col, id, (DB[col] || {})[id], undefined);
    return permite('list', col, undefined, undefined, { __filtros: filtros || [] });
  };

  // ---------------- escrituras
  // Cada escritura es una lista ws de {col, id, op, viejo, nuevo, calc}: calc(lo que hay) → lo nuevo (undefined = borrar).
  // Con red: la regla mira viejo/nuevo y se guarda todo junto (un documento, un lote o una transacción: todo o nada).
  // Sin red (__stubSinRed): queda en el aparato (PEND: las escuchas lo ven, con hasPendingWrites) y la promesa espera; al
  // volver la red se rehace sobre lo que hay en la base en ese momento (otra página pudo cambiarla), la regla decide y se
  // guarda o se vuelve atrás. Con window.__stubSinRedModo = "rechaza", sin red falla al toque con «unavailable».
  const PEND = [];
  const esperarRed = () => new Promise((res) => { const t = () => (sinRed() ? setTimeout(t, 150) : res()); t(); });
  function preparar(col, id, calc, opForzada) {
    DB[col] = DB[col] || {};
    const viejo = DB[col][id];
    const nuevo = calc(viejo === undefined ? undefined : clon(viejo));
    const op = opForzada || (nuevo === undefined ? 'delete' : viejo === undefined ? 'create' : 'update');
    chequearTam(nuevo);
    return { col, id, op, viejo, nuevo, calc };
  }
  function chequearTam(nuevo) {   // como Firestore: un documento no puede pasar de 1 MiB (1.048.576 bytes) → «invalid-argument»
    if (nuevo !== undefined && new Blob([JSON.stringify(nuevo)]).size > 1048487) { window.__stubGrandes = (window.__stubGrandes || 0) + 1; throw err('invalid-argument', 'Document cannot be written because its size exceeds the maximum allowed size of 1,048,576 bytes.'); }
  }
  const contar = (w) => { const c = window.__stubEscrituras || (window.__stubEscrituras = {}), k = w.col + (w.col === 'configEquipo' ? '/' + w.id : ''); c[k] = (c[k] || 0) + 1; };
  function ponerEn(B, col, id, nuevo) { B[col] = B[col] || {}; if (nuevo === undefined) delete B[col][id]; else B[col][id] = nuevo; }
  function aplicarLocal(w) { try { const b = (DB[w.col] || {})[w.id]; ponerEn(DB, w.col, w.id, w.calc ? w.calc(b === undefined ? undefined : clon(b)) : w.nuevo); } catch (e) { } }
  function negar(ws) { window.__stubNegadas = (window.__stubNegadas || []).concat(ws.map((w) => w.op + ' ' + w.col + '/' + w.id)); return Promise.reject(errPerm()); }
  // rehace ws sobre la base guardada (el «servidor»), la guarda y deja en memoria la base + lo pendiente de este aparato
  function confirmar(ws) {
    const SRV = leer('stub.db', {});
    let ws2;
    try {
      ws2 = ws.map((w) => { const viejo = (SRV[w.col] || {})[w.id]; const nuevo = w.calc ? w.calc(viejo === undefined ? undefined : clon(viejo)) : w.nuevo; chequearTam(nuevo); return { col: w.col, id: w.id, viejo, nuevo, op: nuevo === undefined ? 'delete' : viejo === undefined ? 'create' : (w.op === 'create' ? 'update' : w.op) }; })
        .filter((w) => !(w.op === 'delete' && w.viejo === undefined));
    } catch (e) { DB = SRV; PEND.forEach((g) => g.forEach(aplicarLocal)); ws.forEach((w) => avisar(w.col)); return Promise.reject(e); }
    const D0 = DB; DB = SRV;   // la regla mira la base de verdad
    const mal = ws2.filter((w) => !permite(w.op, w.col, w.id, w.viejo, w.nuevo));
    if (!mal.length) { ws2.forEach((w) => { contar(w); ponerEn(SRV, w.col, w.id, w.nuevo); }); guardar(); }
    DB = SRV; PEND.forEach((g) => g.forEach(aplicarLocal)); void D0;
    ws.forEach((w) => avisar(w.col));
    return mal.length ? negar(mal) : Promise.resolve();
  }
  function escribir(ws) {
    ws = ws.filter((w) => !(w.op === 'delete' && w.viejo === undefined));
    if (!ws.length) return Promise.resolve();
    if (!sinRed()) {
      if (PEND.length) return confirmar(ws);
      const mal = ws.filter((w) => !permite(w.op, w.col, w.id, w.viejo, w.nuevo));
      if (mal.length) return negar(mal);
      ws.forEach((w) => { contar(w); ponerEn(DB, w.col, w.id, w.nuevo); }); guardar(); ws.forEach((w) => avisar(w.col));
      return Promise.resolve();
    }
    if (window.__stubSinRedModo === 'rechaza') return Promise.reject(err('unavailable', 'Failed to get document because the client is offline.'));
    PEND.push(ws); ws.forEach(aplicarLocal); ws.forEach((w) => avisar(w.col));
    return esperarRed().then(() => { const i = PEND.indexOf(ws); if (i >= 0) PEND.splice(i, 1); return confirmar(ws); });
  }
  const calcSet = (data, opts) => (viejo) => (opts && (opts.merge || opts.mergeFields) ? mezclar(viejo, data) : resolver(undefined, data) || {});
  const calcUpdate = (args) => {
    let campos;
    if (typeof args[0] === 'string' || (args[0] && args[0]._ruta)) { campos = {}; for (let i = 0; i + 1 < args.length; i += 2) campos[String(args[i]._ruta || args[i])] = args[i + 1]; }
    else campos = args[0] || {};
    return (viejo) => {
      if (viejo === undefined) throw err('not-found', 'No document to update');
      const o = viejo; Object.keys(campos).forEach((k) => ponerRuta(o, k, campos[k])); return o;
    };
  };

  // ---------------- lecturas
  const meta = (pend) => ({ fromCache: sinRed(), hasPendingWrites: !!pend });
  function docSnap(col, id) {
    const d = (DB[col] || {})[id];
    return {
      id, ref: docRef(col, id), exists: d !== undefined,
      data: () => clon(d), get: (c) => clon(rutaDe(d, c)),
      metadata: meta(PEND.length > 0)
    };
  }
  function cmp(a, b) {
    if (a === b) return 0;
    if (a === undefined || a === null) return -1; if (b === undefined || b === null) return 1;
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (typeof a === 'boolean' && typeof b === 'boolean') return (a ? 1 : 0) - (b ? 1 : 0);
    const ta = typeof a, tb = typeof b;
    if (ta !== tb) { const orden = ['boolean', 'number', 'string', 'object']; return orden.indexOf(ta) - orden.indexOf(tb); }
    if (ta === 'string') return a < b ? -1 : a > b ? 1 : 0;
    return JSON.stringify(a) < JSON.stringify(b) ? -1 : 1;
  }
  function cumple(d, [f, op, v]) {
    const x = f === '__name__' ? undefined : rutaDe(d, f);
    switch (op) {
      case '==': return igual(x, v);
      case '!=': return x !== undefined && !igual(x, v);
      case '<': return x !== undefined && x !== null && typeof x === typeof v && cmp(x, v) < 0;
      case '<=': return x !== undefined && x !== null && typeof x === typeof v && cmp(x, v) <= 0;
      case '>': return x !== undefined && x !== null && typeof x === typeof v && cmp(x, v) > 0;
      case '>=': return x !== undefined && x !== null && typeof x === typeof v && cmp(x, v) >= 0;
      case 'array-contains': return Array.isArray(x) && x.some((y) => igual(y, v));
      case 'array-contains-any': return Array.isArray(x) && x.some((y) => (v || []).some((z) => igual(y, z)));
      case 'in': return (v || []).some((z) => igual(x, z));
      case 'not-in': return x !== undefined && !(v || []).some((z) => igual(x, z));
    }
    return false;
  }
  let canioLibre = 0;   // v086: caño compartido para __stubKbps
  const demRed = (snap) => {
    const kb = +window.__stubKbps; if (!kb) return 0;
    let b = 0; try { b = JSON.stringify(snap.docs.map((d) => d.data())).length; } catch (e) { }
    const t = (b * 8) / kb, ahora = Date.now(), ini = Math.max(ahora, canioLibre);
    canioLibre = ini + t; return Math.max(1, Math.round(canioLibre - ahora));
  };
  function consulta(col, filtros, orden, lim, ultimos) {
    const ejecutar = () => {
      const C = DB[col] || {};
      let ids = Object.keys(C).filter((id) => filtros.every((f) => cumple(C[id], f)));
      ids.sort();
      if (orden.length) {
        ids = ids.filter((id) => orden.every(([f]) => rutaDe(C[id], f) !== undefined));
        ids.sort((a, b) => { for (const [f, dir] of orden) { const r = cmp(rutaDe(C[a], f), rutaDe(C[b], f)); if (r) return dir === 'desc' ? -r : r; } return a < b ? -1 : 1; });
      }
      if (lim != null) ids = ultimos ? ids.slice(Math.max(0, ids.length - lim)) : ids.slice(0, lim);
      const docs = ids.map((id) => docSnap(col, id));
      return { docs, size: docs.length, empty: !docs.length, forEach: (fn) => docs.forEach(fn), docChanges: () => docs.map((doc, i) => ({ type: 'added', doc, oldIndex: -1, newIndex: i })), metadata: meta(PEND.length > 0), query: q };
    };
    const q = {
      id: col, path: col,
      where: (f, op, v) => consulta(col, filtros.concat([[String(f && f._ruta || f), op, v]]), orden, lim, ultimos),
      orderBy: (f, dir) => consulta(col, filtros, orden.concat([[String(f && f._ruta || f), dir || 'asc']]), lim, ultimos),
      limit: (n) => consulta(col, filtros, orden, n, false),
      limitToLast: (n) => consulta(col, filtros, orden, n, true),
      get: () => !leerOk(col, undefined, filtros) ? Promise.reject(errPerm()) : Promise.resolve(ejecutar()),
      onSnapshot: (a, b, c) => {
        let cb = a, er = b;
        if (a && typeof a === 'object' && !a.next) { cb = b; er = c; }   // onSnapshot(opciones, cb, er)
        if (cb && typeof cb === 'object' && cb.next) { er = cb.error; cb = cb.next; }
        if (!leerOk(col, undefined, filtros)) { setTimeout(() => er && er(errPerm()), 0); return () => { }; }
        const dem = ((window.__stubDemora || {})[col]) || demRed(ejecutar()) || 0; let listo = !dem, ult = null;
        const f = () => {
          if (!listo) return;
          const run = () => { const s = ejecutar(); if (window.__stubSoloCambios) { const h = JSON.stringify(s.docs.map((d) => [d.id, (DB[col] || {})[d.id]])) + s.metadata.fromCache + s.metadata.hasPendingWrites; if (h === ult) return; ult = h; } cuenta(col); cb(s); };
          if (f.__ya && window.__snapRetener && window.__snapRetener(f, run)) return;   // v164: como el SDK envuelto por la app
          f.__ya = 1; run();
        };
        f.__col = col; oyentes.add(f); setTimeout(() => { listo = true; f(); }, dem);
        return () => oyentes.delete(f);
      }
    };
    return q;
  }
  function colRef(col) {
    const q = consulta(col, [], [], null, false);
    q.doc = (id) => docRef(col, id == null ? autoId() : String(id));
    q.add = (data) => { const r = q.doc(); return r.set(data).then(() => r); };
    return q;
  }
  function docRef(col, id) {
    const ref = {
      id, path: col + '/' + id,
      get parent() { return colRef(col); },
      collection: (sub) => colRef(col + '/' + id + '/' + sub),
      get: () => (negado(col, id) || !leerOk(col, id)) ? Promise.reject(errPerm()) : Promise.resolve(docSnap(col, id)),
      set: (data, opts) => { let w; try { w = preparar(col, id, calcSet(data, opts)); if (w.nuevo === undefined) w.nuevo = {}; if (w.op === 'delete') w.op = w.viejo === undefined ? 'create' : 'update'; } catch (e) { return Promise.reject(e); } return escribir([w]); },
      update: (...args) => { let w; try { w = preparar(col, id, calcUpdate(args), 'update'); } catch (e) { return Promise.reject(e); } return escribir([w]); },
      delete: () => { let w; try { w = preparar(col, id, () => undefined, 'delete'); } catch (e) { return Promise.reject(e); } if (w.viejo === undefined) return Promise.resolve(); return escribir([w]); },
      onSnapshot: (a, b, c) => {
        let cb = a, er = b;
        if (a && typeof a === 'object' && !a.next) { cb = b; er = c; }
        if (cb && typeof cb === 'object' && cb.next) { er = cb.error; cb = cb.next; }
        if (!leerOk(col, id)) { setTimeout(() => er && er(errPerm()), 0); return () => { }; }
        const dem = ((window.__stubDemora || {})[col + '/' + id]) || 0; let listo = !dem, ult = null;
        const f = () => {
          if (!listo) return;
          const run = () => { const s = docSnap(col, id); if (window.__stubSoloCambios) { const h = JSON.stringify((DB[col] || {})[id]) + s.metadata.fromCache + s.metadata.hasPendingWrites; if (h === ult) return; ult = h; } cuenta(col + '/' + id); cb(s); };
          if (f.__ya && window.__snapRetener && window.__snapRetener(f, run)) return;   // v164
          f.__ya = 1; run();
        };
        f.__col = col; oyentes.add(f); setTimeout(() => { listo = true; f(); }, dem);
        return () => oyentes.delete(f);
      }
    };
    return ref;
  }
  const refDe = (r) => { const p = String(r.path).split('/'); return { col: p.slice(0, -1).join('/'), id: p[p.length - 1] }; };

  // ---------------- firestore
  function hacerFirestore() {
    const fs = {
      collection: (c) => colRef(String(c)),
      doc: (ruta) => { const p = String(ruta).split('/'); return docRef(p.slice(0, -1).join('/'), p[p.length - 1]); },
      batch: () => {
        const ops = [];
        const b = {
          set: (r, data, opts) => { ops.push(['set', r, data, opts]); return b; },
          update: (r, ...args) => { ops.push(['update', r, args]); return b; },
          delete: (r) => { ops.push(['delete', r]); return b; },
          commit: () => {
            const ws = [], fns = {};
            try {
              ops.forEach(([t, r, x, y]) => {
                const { col, id } = refDe(r), k = col + '/' + id;
                const f = t === 'set' ? calcSet(x, y) : t === 'update' ? calcUpdate(x) : () => undefined;
                (fns[k] = fns[k] || []).push(f);
                if (!ws.some((w) => w.col === col && w.id === id)) ws.push({ col, id, k });
              });
              ws.forEach((w) => {
                const lista = fns[w.k];
                w.calc = (base) => lista.reduce((d, f) => f(d === undefined ? undefined : clon(d)), base);
                const v = (DB[w.col] || {})[w.id];
                w.viejo = v; w.nuevo = w.calc(v === undefined ? undefined : clon(v)); chequearTam(w.nuevo);
                w.op = w.nuevo === undefined ? 'delete' : v === undefined ? 'create' : 'update';
              });
            } catch (e) { return Promise.reject(e); }
            return escribir(ws);
          }
        };
        return b;
      },
      runTransaction: async (fn) => {
        const tmp = {}, ws = [];
        const actual = (r) => { const { col, id } = refDe(r), k = col + '/' + id; return k in tmp ? tmp[k] : (DB[col] || {})[id]; };
        const poner = (r, nuevo) => {
          const { col, id } = refDe(r), k = col + '/' + id, viejo = (DB[col] || {})[id];
          tmp[k] = nuevo;
          const w = { col, id, viejo, nuevo, calc: () => (nuevo === undefined ? undefined : clon(nuevo)), op: nuevo === undefined ? 'delete' : viejo === undefined ? 'create' : 'update' };
          const i = ws.findIndex((x) => x.col === col && x.id === id); if (i >= 0) ws[i] = w; else ws.push(w);
        };
        const tx = {
          get: (r) => { const { col, id } = refDe(r); if (negado(col, id) || !leerOk(col, id)) return Promise.reject(errPerm()); return Promise.resolve(docSnap(col, id)); },
          set: (r, data, opts) => { const b = actual(r); poner(r, calcSet(data, opts)(b === undefined ? undefined : clon(b))); return tx; },
          update: (r, ...args) => { const b = actual(r); poner(r, calcUpdate(args)(b === undefined ? undefined : clon(b))); return tx; },
          delete: (r) => { poner(r, undefined); return tx; }
        };
        const res = await fn(tx);
        for (const w of ws) if (w.nuevo !== undefined && new Blob([JSON.stringify(w.nuevo)]).size > 1048487) { window.__stubGrandes = (window.__stubGrandes || 0) + 1; throw err('invalid-argument', 'Document too big'); }
        if (sinRed()) throw err('unavailable', 'Failed to get document because the client is offline.');
        await escribir(ws);
        return res;
      },
      enablePersistence: () => Promise.resolve(),
      enableMultiTabIndexedDbPersistence: () => Promise.resolve(),
      settings: () => { },
      enableNetwork: () => Promise.resolve(),
      disableNetwork: () => Promise.resolve(),
      waitForPendingWrites: () => esperarRed(),
      clearPersistence: () => Promise.resolve(),
      terminate: () => Promise.resolve()
    };
    return fs;
  }

  // ---------------- auth
  const cuentas = () => leer('stub.cuentas', {});
  function usuario(email) {
    const c = cuentas()[email]; if (!c) return null;
    return {
      uid: c.uid, email, displayName: c.nombre || null, emailVerified: true, isAnonymous: false, refreshToken: 'r-' + c.uid, providerData: [{ providerId: 'password', email }],
      getIdToken: () => Promise.resolve('tok-' + c.uid),
      getIdTokenResult: () => Promise.resolve({ token: 'tok-' + c.uid, claims: { email, user_id: c.uid }, expirationTime: new Date(Date.now() + 36e5).toUTCString(), issuedAtTime: new Date().toUTCString(), signInProvider: 'password' }),
      reload: () => Promise.resolve(),
      updatePassword: (p) => { const cs = cuentas(); if (cs[email]) { cs[email].pass = p; localStorage.setItem('stub.cuentas', JSON.stringify(cs)); } return Promise.resolve(); },
      toJSON: () => ({ uid: c.uid, email })
    };
  }
  function hacerAuth(principal) {
    const subs = new Set();
    const a = {
      currentUser: null, languageCode: null,
      onAuthStateChanged: (cb, er) => { if (cb && typeof cb === 'object') cb = cb.next; subs.add(cb); setTimeout(() => { if (subs.has(cb)) cb(a.currentUser); }, 0); return () => subs.delete(cb); },
      onIdTokenChanged: (cb) => a.onAuthStateChanged(cb),
      setPersistence: () => Promise.resolve(),
      useDeviceLanguage: () => { a.languageCode = 'es'; },
      signInWithEmailAndPassword: (email, pass) => new Promise((res, rej) => setTimeout(() => {
        email = String(email || '').trim().toLowerCase();
        const c = cuentas()[email];
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return rej(err('auth/invalid-email', 'The email address is badly formatted.'));
        if (!c || c.pass !== pass) return rej(err('auth/invalid-credential', 'Firebase: Error (auth/invalid-credential).'));
        a.currentUser = usuario(email);
        if (principal) sessionStorage.setItem('stub.sesion', email);
        subs.forEach((f) => { try { f(a.currentUser); } catch (e) { console.error(e); } });
        res({ user: a.currentUser });
      }, 60)),
      createUserWithEmailAndPassword: (email, pass) => new Promise((res, rej) => setTimeout(() => {
        email = String(email || '').trim().toLowerCase();
        const cs = cuentas();
        if (cs[email]) return rej(err('auth/email-already-in-use', 'The email address is already in use by another account.'));
        if (String(pass || '').length < 6) return rej(err('auth/weak-password', 'Password should be at least 6 characters'));
        cs[email] = { pass, uid: 'u' + autoId().slice(0, 12) }; localStorage.setItem('stub.cuentas', JSON.stringify(cs));
        a.currentUser = usuario(email);
        if (principal) sessionStorage.setItem('stub.sesion', email);
        subs.forEach((f) => { try { f(a.currentUser); } catch (e) { console.error(e); } });
        res({ user: a.currentUser });
      }, 60)),
      signOut: () => { a.currentUser = null; if (principal) sessionStorage.removeItem('stub.sesion'); subs.forEach((f) => { try { f(null); } catch (e) { console.error(e); } }); return Promise.resolve(); },
      sendPasswordResetEmail: (email) => {
        email = String(email || '').trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return Promise.reject(err('auth/invalid-email', 'The email address is badly formatted.'));
        if (!cuentas()[email]) return Promise.reject(err('auth/user-not-found', 'There is no user record corresponding to this identifier.'));
        window.__stubResets = (window.__stubResets || []).concat([{ email, lang: a.languageCode }]);
        return Promise.resolve();
      }
    };
    if (principal) { const e = sessionStorage.getItem('stub.sesion'); if (e) a.currentUser = usuario(e); }
    return a;
  }

  // ---------------- firebase
  const apps = [];
  function hacerApp(options, name) {
    let au = null, fs = null;
    const app = { name: name || '[DEFAULT]', options: options || {}, auth: () => au || (au = hacerAuth(!name || name === '[DEFAULT]')), firestore: () => fs || (fs = hacerFirestore()), delete: () => { const i = apps.indexOf(app); if (i >= 0) apps.splice(i, 1); return Promise.resolve(); } };
    return app;
  }
  // la app «[DEFAULT]» existe desde el principio (firebase.firestore() antes de initializeApp devuelve la misma instancia:
  // registroCambios v181 envuelve la instancia apenas carga); initializeApp la anota en firebase.apps con sus opciones
  const DEF = hacerApp({}, '[DEFAULT]');
  const appDe = (n) => { if (!n || n === '[DEFAULT]') return DEF; const x = apps.find((a) => a.name === n); if (!x) throw err('app/no-app', "No Firebase App '" + n + "' has been created"); return x; };
  const firebase = {
    __stub: true, SDK_VERSION: '12.17.1-stub', apps,
    initializeApp: (options, name) => { const n = name || '[DEFAULT]'; if (apps.some((a) => a.name === n)) throw err('app/duplicate-app', "Firebase App named '" + n + "' already exists"); const a = n === '[DEFAULT]' ? DEF : hacerApp(options, n); if (n === '[DEFAULT]') DEF.options = options || {}; n === '[DEFAULT]' ? apps.unshift(a) : apps.push(a); return a; },
    app: (n) => appDe(n),
    auth: (app) => (app || appDe()).auth(),
    firestore: (app) => (app || appDe()).firestore()
  };
  firebase.auth.Auth = { Persistence: { LOCAL: 'local', SESSION: 'session', NONE: 'none' } };
  firebase.auth.EmailAuthProvider = { credential: (email, password) => ({ email, password, providerId: 'password' }) };
  firebase.firestore.FieldValue = FV;
  firebase.firestore.FieldPath = function (...p) { this._ruta = p.join('.'); };
  firebase.firestore.FieldPath.documentId = () => ({ _ruta: '__name__' });
  function Timestamp(seconds, nanoseconds) { this.seconds = seconds; this.nanoseconds = nanoseconds || 0; }
  Timestamp.prototype.toMillis = function () { return this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6); };
  Timestamp.prototype.toDate = function () { return new Date(this.toMillis()); };
  Timestamp.now = () => Timestamp.fromMillis(Date.now());
  Timestamp.fromMillis = (ms) => new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1e6);
  Timestamp.fromDate = (d) => Timestamp.fromMillis(d.getTime());
  firebase.firestore.Timestamp = Timestamp;
  window.firebase = firebase;
})();
