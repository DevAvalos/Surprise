"use strict";
/* Cifrado y textos base que comparten la portada, la sorpresa de Año Nuevo y el panel */
const TARGET = new Date("2027-01-01T00:00:00-05:00").getTime();
const te = new TextEncoder(), td = new TextDecoder();
const toB64 = u => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const fromB64 = s => { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };
const norm = p => p.normalize("NFC").trim().toLowerCase();
// derivar la llave desde la clave es lo lento: en el panel se recuerda (solo en memoria) para no repetirlo
const KEKS = new Map();
function kek(pass, salt) {
  const id = norm(pass) + "|" + toB64(salt);
  if (!KEKS.has(id)) KEKS.set(id, derive(pass, salt));
  return KEKS.get(id);
}
async function derive(pass, salt) {
  const base = await crypto.subtle.importKey("raw", te.encode(norm(pass)), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({name: "PBKDF2", salt, iterations: 210000, hash: "SHA-256"}, base, {name: "AES-GCM", length: 256}, false, ["encrypt", "decrypt"]);
}
const aes = raw => crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
async function seal(key, bytes) { const iv = crypto.getRandomValues(new Uint8Array(12)); return {iv: toB64(iv), ct: toB64(new Uint8Array(await crypto.subtle.encrypt({name: "AES-GCM", iv}, key, bytes)))}; }
const open_ = async (key, box) => new Uint8Array(await crypto.subtle.decrypt({name: "AES-GCM", iv: fromB64(box.iv)}, key, fromB64(box.ct)));
async function wrap(bytes, pass) { const salt = crypto.getRandomValues(new Uint8Array(16)); return {salt: toB64(salt), ...await seal(await kek(pass, salt), bytes)}; }
const unwrap = async (w, pass) => open_(await kek(pass, fromB64(w.salt)), w);
const tryUnwrap = async (w, pass) => { try { return await unwrap(w, pass); } catch (e) { return null; } };

// vault.js = Navidad. anio.json = Año Nuevo (puede no existir todavía)
const parseVault = t => JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
const loadVault = () => fetch("vault.js", {cache: "no-cache"}).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(parseVault);
const loadAnio = () => fetch("anio.json", {cache: "no-cache"}).then(r => { if (r.status === 404) return null; if (!r.ok) throw new Error(r.status); return r.json(); });

// volumen que ella elige durante el viaje; la música y el texto de la intro lo respetan
const VOL = {v: 1, m: false};

const DEFAULT_ANIO = {
  intro: {
    frase: "Hace no mucho tiempo,\nen una ciudad no tan lejana...",
    titulo: "Mi bebé\ny yo",
    episodio: "Episodio 2027",
    subtitulo: "Un nuevo año",
    texto: "Corren los últimos días de 2026. Dos viajeros se encontraron en medio de la galaxia y, desde entonces, nada volvió a ser igual.\n\nÉl juró cuidar su sonrisa. Ella, sin proponérselo, se volvió su lugar favorito.\n\nJuntos aprendieron que los mejores planes empiezan con un mensaje, y que cualquier día se vuelve especial si al final está el otro.\n\nHubo risas que todavía duran, abrazos que arreglaron días enteros y recuerdos que ningún imperio podrá borrar.\n\nAhora un año nuevo se asoma en el horizonte, lleno de mundos por descubrir, fechas por celebrar y sueños que cumplir de a dos.\n\nÉl no promete un viaje sin turbulencias. Promete no soltar su mano, escucharla siempre y seguir buscando maneras de sorprenderla.\n\nAsí, con el corazón lleno y los motores encendidos, parten rumbo al 2027.\n\nSu próximo destino: Naboo. Su próxima misión: seguir eligiéndose."
  },
  fotos: {},
  // lo de Naboo: lo personal (carta, fecha y frases) se escribe en el panel y viaja cifrado
  naboo: {
    inicio: "", frases: {},
    carta: "Mi Beba:\n\nCada planeta de este viaje me trajo hasta aquí, contigo. Que 2027 nos encuentre igual de cerca, y con muchas historias nuevas.\n\nTe amo,\nBebo",
    c3po: "Te voy a hablar claro y a acompañarte, incluso cuando me ponga nervioso.",
    r2: "Voy a ser leal y quedarme a tu lado, aunque todo se complique."
  }
};

// en el celular la página se comporta como una app: nada se subraya, no hay zoom ni menú al dejar el dedo (en PC el zoom sigue libre)
function protect() {
  const st = document.createElement("style");
  st.textContent = "*{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea{-webkit-user-select:text;user-select:text}img,video,canvas{-webkit-user-drag:none}html,body{touch-action:pan-x pan-y}";
  document.head.append(st);
  const stop = e => { if (!e.target.closest || !e.target.closest("input,textarea")) e.preventDefault(); };
  for (const n of ["selectstart", "dragstart", "gesturestart", "gesturechange"]) document.addEventListener(n, stop, {passive: false});
  document.addEventListener("touchmove", e => { if (e.touches.length > 1) e.preventDefault(); }, {passive: false});
  if (matchMedia("(pointer: coarse)").matches) { document.addEventListener("contextmenu", stop); document.addEventListener("dblclick", stop, {passive: false}); }
}
