(function () {
  // v211 · Tareas repetidas (Ángel 09/12: «sacá las repetidas o ponelas con otro color para sacarlas, que queden las que yo puse»).
  // Grupos que se ven en su lista; las propias (las que puso él) quedan en verde, las de la app que no mueven nada en rosa
  // («sacar») y las de la app que marcan el avance o lo que se cobra en amarillo («fijate»). Nada se saca solo: «Sacar» → «Sí»
  // por el camino de la v190 (historial, auditoría, «↶ Volver a activar»; las órdenes que ya las tienen siguen andando).
  const OFF = () => !!window.__v211No;
  const I = (f, d) => { try { return f(); } catch (e) { return d; } };
  const nk = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fN = (n) => (n == null ? "—" : String(Math.round(+n * 100) / 100).replace(".", ","));
  const G = [
    { n: "Armado de vínculos", re: [/^armado del vinculo con sus brazos/, /^armado de vinculo (triple|doble|simple)/] },
    { n: "Reparar luminaria", re: [/^reparacion de luminaria/, /^reparar artefacto/] },
    { n: "Prueba / revisión de funcionamiento", re: [/^prueba de encendido/, /^revision de funcionamiento/] },
    { n: "Fotos", re: [/^fotos de tableros/, /^sacar fotos de columnas/] },
    { n: "Cable de subida", re: [/^montaje de luminaria con su cable/, /^cable de subida en la columna/] },
    { n: "Fusibles y tablerito", re: [/^fusibles, portafusibles/, /^armado de tablerito de columna/, /^cambio de fusibles/] },
    { n: "Cambios en tableros", re: [/^readecuacion de tablero/, /^modificacion a tablero general/, /^modificacion de tableros de columna/] },
    { n: "Aplomado", re: [/^aplomado de columna metalica/, /^aplomado de columna prfv/, /^aplomado de poste de prfv/] },
    { n: "Medición de puesta a tierra", re: [/^medicion de pat en la/, /^medicion de puesta a tierra por columna/] },
    { n: "Fallas", re: [/^busqueda y reparacion de falla/, /^excavacion para buscar cables/] },
  ];
  const V = () => window.__v190;
  const puede = () => I(() => V().puede(), false);
  const pts = (k) => I(() => window.__auditPuntos.vigente(k), null);
  const mueve = (k) => {
    const av = I(() => window.__av2 && window.__av2.TAREA_AV && window.__av2.TAREA_AV[k], null);
    const m = I(() => (typeof TAREA_META != "undefined" ? TAREA_META[k] : null), null);
    const it = !!(m && !m.noAvanza && ((m.grupos && m.grupos.length) || (m.items && m.items.length)));
    return av || it ? (it ? "mueve lo que se cobra" : "marca el avance de obra") : "";
  };
  function grupos() {
    const act = I(() => V().activas(), []) || [];
    const out = [];
    G.forEach((g) => {
      const ts = [];
      const res = {};
      act.forEach((a) => { const l = nk(a.label), i = g.re.findIndex((r) => r.test(l)); if (i >= 0 && !ts.find((x) => x.k === a.id)) { res[i] = 1; ts.push({ k: a.id, label: a.label, propia: /^propia_/.test(a.id) }); } });
      if (Object.keys(res).length < 2) return;   // tienen que ser dos cosas distintas que se repiten (no tres propias de la misma familia)
      const hayP = ts.some((t) => t.propia);
      ts.forEach((t) => { t.pts = pts(t.k); t.mueve = t.propia ? "" : mueve(t.k); t.e = t.propia ? "queda" : hayP ? "saca" : "ojo"; });
      out.push({ n: g.n, ts });
    });
    return out;
  }
  const st = { q: null, todas: false, msg: "", mal: false, haciendo: false };
  const quedaDe = (g, k) => (g.ts.find((t) => t.k !== k && t.e === "queda") || g.ts.find((t) => t.k !== k)).k;
  const lbl = (k) => I(() => V().activas().find((a) => a.id === k).label, k);
  function marcarFilas(gs) {
    const m = {}; gs.forEach((g) => g.ts.forEach((t) => { m[t.k] = t; }));
    document.querySelectorAll("#baremoBody tr[data-k]").forEach((tr) => {
      const t = m[tr.getAttribute("data-k")], c = t ? "r211-" + t.e : "";
      ["r211-saca", "r211-queda", "r211-ojo"].forEach((x) => tr.classList.toggle(x, x === c));
      const td = tr.querySelector("td"); if (!td) return;
      let ch = td.querySelector(".r211-chip");
      const txt = t ? (t.e === "saca" ? "🔁 repetida · sacar" : t.e === "queda" ? "queda (la pusiste vos)" : "🔁 repetida · fijate") : "";
      if (!t) { ch && ch.remove(); return; }
      if (!ch) { ch = document.createElement("span"); td.appendChild(ch); }
      if (ch.textContent !== txt) ch.textContent = txt;
      const cl = "r211-chip " + (t.e === "saca" ? "saca" : t.e);
      if (ch.className !== cl) ch.className = cl;
    });
  }
  function tarjeta() {
    const pb = document.getElementById("prodPanelBaremo");
    let el = document.getElementById("r211");
    if (OFF() || !pb || !puede()) { el && el.remove(); return; }
    const gs = grupos();
    marcarFilas(gs);
    if (!gs.length && !st.msg) { el && el.remove(); return; }
    if (!el) { el = document.createElement("div"); el.id = "r211"; el.className = "card no-print"; }
    const pt = document.getElementById("pt210"), ref = pt && pt.parentNode === pb ? pt.nextSibling : pb.firstChild;
    if (el.parentNode !== pb || (pt && el.previousSibling !== pt) || (!pt && pb.firstChild !== el)) pb.insertBefore(el, ref);
    const sacas = []; gs.forEach((g) => g.ts.forEach((t) => { if (t.e === "saca") sacas.push({ g, t }); }));
    let h = `<div class="r211-t">🔁 Tareas repetidas (${gs.length} grupos)</div><div class="r211-s">En <b style="color:#B8245A">rosa</b> las de la app que repiten una que pusiste vos: se pueden sacar. En <b style="color:#1E6B34">verde</b> las que pusiste vos: quedan. En <b style="color:#8A5A00">amarillo</b>, dos de la app parecidas: elegí vos. Si dice «mueve lo que se cobra» o «marca el avance», la que queda no lo hace solo. Sacar una no cambia las órdenes que ya la tienen y se puede volver a activar.</div>`;
    gs.forEach((g) => {
      h += `<div class="r211-g"><div class="r211-gt">${esc(g.n)}</div>`;
      g.ts.forEach((t) => {
        h += `<div class="r211-f"><div class="r211-n">${esc(t.label)} · <b>${fN(t.pts)}</b> pts<span class="r211-chip ${t.e}">${t.e === "saca" ? "sacar" : t.e === "queda" ? "queda" : "fijate"}</span>${t.mueve ? ` <small>(ojo: ${esc(t.mueve)})</small>` : ""}</div><button type="button" class="${t.e === "saca" ? "btn-primary" : "btn-ghost"}" data-r211="q:${esc(t.k)}">Sacar</button></div>`;
        if (st.q === t.k) h += `<div class="r211-q">¿Sacar «${esc(t.label)}»? Queda «${esc(lbl(quedaDe(g, t.k)))}».<input type="text" data-r211m value="Tarea repetida: queda la que puse yo"><button type="button" class="btn-primary" data-r211="si"${st.haciendo ? " disabled" : ""}>${st.haciendo ? "Guardando…" : "Sí, sacarla"}</button> <button type="button" class="btn-ghost" data-r211="no">Cancelar</button></div>`;
      });
      h += `</div>`;
    });
    if (sacas.length) h += st.todas ? `<div class="r211-q">¿Sacar las ${sacas.length} en rosa? ${sacas.map((x) => "«" + esc(x.t.label) + "»").join(", ")}.<input type="text" data-r211m value="Tareas repetidas: quedan las que puse yo"><button type="button" class="btn-primary" data-r211="sitodas"${st.haciendo ? " disabled" : ""}>${st.haciendo ? "Guardando…" : "Sí, sacarlas"}</button> <button type="button" class="btn-ghost" data-r211="no">Cancelar</button></div>` : `<button type="button" class="btn-primary" data-r211="todas" style="margin-top:6px;min-height:44px">Sacar las ${sacas.length} en rosa</button>`;
    if (st.msg) h += `<div class="r211-m${st.mal ? " mal" : ""}" role="status">${esc(st.msg)}</div>`;
    if (el.__h !== h) {
      const inp = el.querySelector("[data-r211m]"), v = inp && inp.value;
      el.innerHTML = h; el.__h = h;
      const n = el.querySelector("[data-r211m]"); if (n && v != null) n.value = v;
    }
    return gs;
  }
  async function sacar(lista, motivo) {
    const v = V(); if (!v) return;
    st.haciendo = true; st.msg = ""; tarjeta();
    const out = []; let ok = 0;
    for (const x of lista) {
      const r = await v.unificar({ keep: x.keep, quitar: [x.k] }, motivo); r.ok ? ok++ : out.push(r.txt);
    }
    st.haciendo = false; st.q = null; st.todas = false; st.mal = !!out.length;
    st.msg = (ok ? `✅ ${ok} sacada${ok > 1 ? "s" : ""}: ya no se ofrece${ok > 1 ? "n" : ""} para órdenes nuevas.` : "") + (out.length ? " " + out.join(" · ") : "");
    tarjeta();
  }
  document.addEventListener("click", (ev) => {
    const b = ev.target && ev.target.closest && ev.target.closest("[data-r211]"); if (!b) return;
    ev.preventDefault(); const a = b.getAttribute("data-r211"), el = document.getElementById("r211");
    const mot = ((el && el.querySelector("[data-r211m]")) || {}).value || "Tarea repetida";
    if (a.indexOf("q:") === 0) { st.q = a.slice(2); st.todas = false; st.msg = ""; }
    else if (a === "no") { st.q = null; st.todas = false; }
    else if (a === "todas") { st.todas = true; st.q = null; st.msg = ""; }
    else if (a === "si") { const gs = grupos(); const g = gs.find((g) => g.ts.some((t) => t.k === st.q)); if (g) return sacar([{ k: st.q, keep: quedaDe(g, st.q) }], mot); }
    else if (a === "sitodas") { const l = []; grupos().forEach((g) => g.ts.forEach((t) => { if (t.e === "saca") l.push({ k: t.k, keep: quedaDe(g, t.k) }); })); return sacar(l, mot); }
    tarjeta();
  });
  function tic() { if (OFF()) return; const pb = document.getElementById("prodPanelBaremo"); if (pb && pb.offsetParent) tarjeta(); }
  setInterval(tic, 1500); document.addEventListener("DOMContentLoaded", tic);
  window.__rep211 = { grupos, tarjeta, sacar, G, estado: () => st };
})();
