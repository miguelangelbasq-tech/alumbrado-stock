(function () {
  "use strict";
  // v223 · Leer planillas (Excel .xlsx / .xlsm y CSV) para cargar precios en el pañol, sin librerías ni internet.
  // El .xlsx es un ZIP con XML adentro: se abre con DecompressionStream (deflate-raw o, en Chrome viejo, gzip armado
  // con el CRC del ZIP). Devuelve {hojas:[{nombre, filas:[[celda…]]}]}. local() busca las columnas «Descripción» y
  // «Precio» (y código, EAN, unidad, cantidad): si las encuentra arma los renglones sin la IA; si no, texto() pasa la
  // planilla a texto para que la lea la IA. Apagado con __v223No.
  if (window.__planilla223) return;
  const MAX_FILAS = 5000;
  const err = (m) => new Error(m);
  const u16 = (b, i) => b[i] | (b[i + 1] << 8);
  const u32 = (b, i) => (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24)) >>> 0;
  async function inflar(datos, crc, tam) {
    if (typeof DecompressionStream === "undefined")
      throw err("Este navegador es muy viejo para abrir Excel: actualizá Chrome, o guardá la planilla como CSV.");
    const correr = async (tipo, b) =>
      new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream(tipo))).arrayBuffer());
    try {
      return await correr("deflate-raw", datos);
    } catch (e) {}
    // Chrome 80–102: no hay «deflate-raw»; se arma un gzip con el mismo deflate y el CRC/tamaño que trae el ZIP
    const g = new Uint8Array(datos.length + 18);
    g.set([0x1f, 0x8b, 8, 0, 0, 0, 0, 0, 0, 255], 0);
    g.set(datos, 10);
    const dv = new DataView(g.buffer);
    dv.setUint32(10 + datos.length, crc >>> 0, true);
    dv.setUint32(14 + datos.length, tam >>> 0, true);
    return correr("gzip", g);
  }
  function zipLista(b) {
    let e = -1;
    for (let i = b.length - 22; i >= Math.max(0, b.length - 66000); i--)
      if (u32(b, i) === 0x06054b50) {
        e = i;
        break;
      }
    if (e < 0) throw err("El archivo no es un Excel (.xlsx) válido.");
    const n = u16(b, e + 10);
    let p = u32(b, e + 16);
    const L = {};
    const dec = new TextDecoder("utf-8");
    for (let k = 0; k < n; k++) {
      if (u32(b, p) !== 0x02014b50) break;
      const met = u16(b, p + 10),
        crc = u32(b, p + 16),
        cs = u32(b, p + 20),
        us = u32(b, p + 24),
        nl = u16(b, p + 28),
        el = u16(b, p + 30),
        cl = u16(b, p + 32),
        off = u32(b, p + 42);
      const nom = dec.decode(b.subarray(p + 46, p + 46 + nl));
      L[nom.replace(/^\/+/, "")] = { met, crc, cs, us, off };
      p += 46 + nl + el + cl;
    }
    return L;
  }
  async function zipLeer(b, L, nom) {
    const x = L[nom];
    if (!x) return null;
    if (u32(b, x.off) !== 0x04034b50) throw err("El Excel está dañado.");
    const ini = x.off + 30 + u16(b, x.off + 26) + u16(b, x.off + 28);
    const d = b.subarray(ini, ini + x.cs);
    const r = x.met === 0 ? d : x.met === 8 ? await inflar(d, x.crc, x.us) : null;
    if (!r) throw err("El Excel usa una compresión que la app no conoce: guardalo de nuevo como .xlsx o como CSV.");
    return new TextDecoder("utf-8").decode(r);
  }
  const xml = (t) => new DOMParser().parseFromString(t, "application/xml");
  const tags = (n, k) => [].slice.call(n.getElementsByTagNameNS("*", k));
  const colN = (ref) => {
    const m = /^([A-Z]+)/.exec(ref || "");
    if (!m) return -1;
    let v = 0;
    for (const ch of m[1]) v = v * 26 + (ch.charCodeAt(0) - 64);
    return v - 1;
  };
  async function leerXlsx(buf) {
    const b = new Uint8Array(buf);
    const L = zipLista(b);
    const wb = await zipLeer(b, L, "xl/workbook.xml");
    if (!wb) throw err("El archivo no es un Excel (.xlsx) válido.");
    const ss = await zipLeer(b, L, "xl/sharedStrings.xml");
    const comp = ss ? tags(xml(ss), "si").map((si) => tags(si, "t").map((t) => t.textContent).join("")) : [];
    const rels = await zipLeer(b, L, "xl/_rels/workbook.xml.rels");
    const R = {};
    if (rels)
      tags(xml(rels), "Relationship").forEach((r) => {
        let t = r.getAttribute("Target") || "";
        t = t.charAt(0) === "/" ? t.slice(1) : "xl/" + t.replace(/^\.\//, "");
        R[r.getAttribute("Id")] = t;
      });
    const hojas = [];
    const sh = tags(xml(wb), "sheet");
    for (let k = 0; k < sh.length; k++) {
      const s = sh[k];
      const rid =
        s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id") ||
        s.getAttribute("r:id");
      const ruta = R[rid] || "xl/worksheets/sheet" + (k + 1) + ".xml";
      const tx = await zipLeer(b, L, ruta);
      if (!tx) continue;
      const filas = [];
      tags(xml(tx), "row").forEach((row) => {
        if (filas.length >= MAX_FILAS) return;
        const f = [];
        let sig = 0;
        tags(row, "c").forEach((c) => {
          const ci = c.getAttribute("r") ? colN(c.getAttribute("r")) : sig;
          sig = ci + 1;
          const t = c.getAttribute("t") || "";
          const v = tags(c, "v")[0];
          let val = "";
          if (t === "s") val = v ? comp[+v.textContent] || "" : "";
          else if (t === "inlineStr") val = tags(c, "t").map((x) => x.textContent).join("");
          else if (t === "str" || t === "e") val = v ? v.textContent : "";
          else if (t === "b") val = v ? (v.textContent === "1" ? "VERDADERO" : "FALSO") : "";
          else if (v) {
            const nn = parseFloat(v.textContent);
            val = isFinite(nn) ? nn : v.textContent;
          }
          if (ci >= 0 && ci < 200) f[ci] = val;
        });
        for (let i = 0; i < f.length; i++) if (f[i] === undefined) f[i] = "";
        filas.push(f);
      });
      hojas.push({ nombre: s.getAttribute("name") || "Hoja " + (k + 1), filas });
    }
    return { hojas };
  }
  function leerCsv(buf) {
    const b = new Uint8Array(buf);
    let t = "";
    try {
      t = new TextDecoder("utf-8", { fatal: true }).decode(b);
    } catch (e) {
      t = new TextDecoder("windows-1252").decode(b);
    }
    t = t.replace(/^\uFEFF/, "");
    const l1 = (t.split(/\r?\n/)[0] || "");
    const cuenta = (c) => l1.split(c).length - 1;
    const sep = [";", "\t", ","].sort((a, c) => cuenta(c) - cuenta(a))[0];
    const filas = [];
    let f = [],
      cel = "",
      q = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) {
        if (ch === '"') {
          if (t[i + 1] === '"') {
            cel += '"';
            i++;
          } else q = false;
        } else cel += ch;
      } else if (ch === '"') q = true;
      else if (ch === sep) {
        f.push(cel);
        cel = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && t[i + 1] === "\n") i++;
        f.push(cel);
        filas.push(f);
        f = [];
        cel = "";
        if (filas.length >= MAX_FILAS) break;
      } else cel += ch;
    }
    if (cel !== "" || f.length) {
      f.push(cel);
      filas.push(f);
    }
    return { hojas: [{ nombre: "CSV", filas }] };
  }
  const tipoDe = (f) => {
    const n = String((f && f.name) || "").toLowerCase();
    if (/\.(xlsx|xlsm)$/.test(n) || /spreadsheetml/.test((f && f.type) || "")) return "xlsx";
    if (/\.(csv|txt|tsv)$/.test(n) || /csv/.test((f && f.type) || "")) return "csv";
    if (/\.xls$/.test(n) || /ms-excel/.test((f && f.type) || "")) return "xls";
    if (/\.ods$/.test(n)) return "ods";
    return "";
  };
  const es = (f) => !!tipoDe(f);
  async function leer(f) {
    const tp = tipoDe(f);
    if (tp === "xls" || tp === "ods")
      throw err(
        "Ese formato de planilla (." +
          tp +
          ") la app no lo abre: en Excel tocá «Archivo › Guardar como» y elegí «Libro de Excel (.xlsx)» o «CSV». También sirve el PDF.",
      );
    if (f.size > 15 * 1024 * 1024) throw err("La planilla pesa más de 15 MB: es mucho. Mandá solo la parte que te sirve.");
    const buf = await f.arrayBuffer();
    if (tp === "csv") return leerCsv(buf);
    const b = new Uint8Array(buf.slice(0, 4));
    if (b[0] === 0xd0 && b[1] === 0xcf)
      throw err("Ese Excel es del formato viejo (.xls): guardalo como «Libro de Excel (.xlsx)» o como CSV y volvé a subirlo.");
    return leerXlsx(buf);
  }
  // ---------- columnas y números
  const nrm = (s) =>
    String(s == null ? "" : s)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  function num(v) {
    if (typeof v === "number") return isFinite(v) ? v : NaN;
    let s = String(v == null ? "" : v)
      .replace(/u\$s|usd|ars|\$|\s/gi, "")
      .replace(/[^\d.,-]/g, "");
    if (!s || !/\d/.test(s)) return NaN;
    const uc = s.lastIndexOf(","),
      up = s.lastIndexOf(".");
    if (uc >= 0 && up >= 0) s = uc > up ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
    else if (uc >= 0) s = /^-?\d{1,3}(,\d{3})+$/.test(s) && s.split(",").pop().length === 3 && (s.match(/,/g) || []).length > 1 ? s.replace(/,/g, "") : s.replace(/,/g, ".");
    else if (up >= 0 && /^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    const n = parseFloat(s);
    return isFinite(n) ? n : NaN;
  }
  const RE = {
    desc: /descrip|producto|articulo|detalle|material|concepto|denominac|nombre/,
    precio: /precio|p\.? ?unit|unitario|importe|valor|costo|lista|neto/,
    total: /total|subtotal/,
    cod: /^cod|codigo|^art\.? ?n|sku|^ref|referencia|^item$/,
    ean: /ean|barra|gtin/,
    un: /^u\.? ?m\.?$|^unid|^un\.?$|medida|^u$/,
    cant: /cant/,
  };
  function cabecera(filas) {
    for (let r = 0; r < Math.min(25, filas.length); r++) {
      const c = (filas[r] || []).map(nrm);
      const ix = (re, no) => c.findIndex((x, i) => x && re.test(x) && (!no || !no.test(x)) && !usados.has(i));
      const usados = new Set();
      const d = ix(RE.desc);
      if (d < 0) continue;
      usados.add(d);
      let p = c.findIndex((x, i) => i !== d && /unit/.test(x) && RE.precio.test(x));
      if (p < 0) p = ix(RE.precio, RE.total);
      if (p < 0) continue;
      usados.add(p);
      const o = { fila: r, desc: d, precio: p, cod: -1, ean: -1, un: -1, cant: -1, tit: c[p] };
      ["ean", "cod", "un", "cant"].forEach((k) => {
        const i = ix(RE[k]);
        if (i >= 0) {
          o[k] = i;
          usados.add(i);
        }
      });
      return o;
    }
    return null;
  }
  function local(L) {
    const ren = [];
    let usd = false,
      iva = null,
      hojas = 0;
    (L.hojas || []).forEach((h) => {
      const C = cabecera(h.filas);
      if (!C) return;
      hojas++;
      const arriba = h.filas.slice(0, C.fila + 1).map((f) => f.map(nrm).join(" ")).join(" ");
      if (/u\$s|usd|dolar/.test(arriba + " " + C.tit)) usd = true;
      if (/c\/ ?iva|con iva|iva inc|final/.test(C.tit) || /precios? (finales|con iva)|iva incluido/.test(arriba)) iva = true;
      else if (/s\/ ?iva|sin iva|\+ ?iva|mas iva|neto/.test(C.tit) || /precios? sin iva|\+ ?iva/.test(arriba)) iva = false;
      for (let r = C.fila + 1; r < h.filas.length; r++) {
        const f = h.filas[r] || [];
        const desc = String(f[C.desc] == null ? "" : f[C.desc]).trim();
        const pr = num(f[C.precio]);
        if (!desc || !(pr > 0)) continue;
        const cant = C.cant >= 0 ? num(f[C.cant]) : NaN;
        ren.push({
          desc,
          cant: cant > 0 ? cant : NaN,
          un: C.un >= 0 ? String(f[C.un] || "").trim() : "",
          precio: Math.round(pr * 100) / 100,
          ean: C.ean >= 0 ? String(f[C.ean] || "").replace(/\D/g, "") : "",
          codProv: C.cod >= 0 ? String(f[C.cod] == null ? "" : f[C.cod]).trim() : "",
        });
      }
    });
    if (!hojas) return null;
    return { renglones: ren, moneda: usd ? "USD" : "ARS", conIva: iva === true, ivaLeido: iva !== null, ivaPct: iva ? 21 : null };
  }
  function texto(L, maxBytes, maxFilas) {
    let out = "",
      n = 0,
      cortada = false;
    for (const h of L.hojas || []) {
      const fs = h.filas.filter((f) => f.some((x) => String(x).trim() !== ""));
      if (!fs.length) continue;
      out += "## Hoja: " + h.nombre + "\n";
      for (const f of fs) {
        if (n >= maxFilas || out.length >= maxBytes) {
          cortada = true;
          break;
        }
        out += f.map((x) => String(x).replace(/[\t\r\n]+/g, " ").trim()).join("\t") + "\n";
        n++;
      }
      if (cortada) break;
    }
    return { texto: out.trim(), filas: n, cortada };
  }
  // ---------- el bloque de «Precios» del pañol
  function puede() {
    try {
      return !!window.__fbUser && (!window.PERMISOS || !PERMISOS.permiso || PERMISOS.permiso("stock") === "editar");
    } catch (e) {
      return false;
    }
  }
  function pintar() {
    if (window.__v223No) return;
    const card = document.getElementById("cardStockPrecios");
    if (!card) return;
    let b = document.getElementById("rf223Pre");
    if (!b) {
      b = document.createElement("div");
      b.id = "rf223Pre";
      b.className = "rf-entrada rf223-pre no-print";
      b.innerHTML =
        '<button type="button" class="btn-ghost" data-rf223="abrir">📷 Cargar precios: foto, PDF o Excel</button><button type="button" class="btn-ghost" data-rhabrir="1">📜 Listas y remitos cargados</button><div class="hint">Lista de precios, cotización, orden de compra, factura o remito: sacale una foto, subí el PDF o el Excel. La app lee los precios, propone el producto del pañol y actualiza el costo con tu «Sí». <b>No mueve el stock.</b></div>';
      const h = card.querySelector(".hint");
      h && h.nextSibling ? card.insertBefore(b, h.nextSibling) : card.appendChild(b);
    }
    b.style.display = puede() ? "" : "none";
  }
  function abrir() {
    const ir = () => window.__remitoFoto && window.__remitoFoto.abrir("precios", true);
    if (window.__remitoFoto) return ir();
    try {
      window.__l219 && window.__l219.cargarTodo && window.__l219.cargarTodo();
    } catch (e) {}
    let k = 0;
    const t = setInterval(() => {
      if (window.__remitoFoto || ++k > 40) {
        clearInterval(t);
        ir();
      }
    }, 150);
  }
  document.addEventListener("click", (e) => {
    const t = e.target && e.target.closest && e.target.closest('[data-rf223="abrir"]');
    if (t) {
      e.preventDefault();
      abrir();
    }
  });
  document.addEventListener("permisos-listos", () => setTimeout(pintar, 200));
  pintar();
  setTimeout(pintar, 1500);
  setTimeout(pintar, 5000);
  window.__planilla223 = { leer, es, tipoDe, local, texto, cabecera, num, pintar, abrir, zipLista };
})();
