"use strict";
/* Cifrado y textos base que comparten la portada, la sorpresa de Año Nuevo y el panel */
const TARGET = new Date("2027-01-01T00:00:00-05:00").getTime();
const te = new TextEncoder(), td = new TextDecoder();
const toB64 = u => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const fromB64 = s => { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };
const norm = p => p.normalize("NFC").trim().toLowerCase();
async function kek(pass, salt) {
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

const DEFAULT_ANIO = {
  saludo: "Feliz Año Nuevo, mi amor",
  mensaje: "Cerramos el 2026 juntos y empezamos el 2027 de la mano.",
  uvas: ["Que nunca nos falten las risas", "Salud para ti y para los tuyos", "Más abrazos largos", "Paciencia cuando algo nos cueste", "Que logres lo que te propongas", "Más paseos juntos",
    "Muchas noches de película", "Hablar siempre, sin guardarnos nada", "Celebrar cada 26", "Recuerdos nuevos que contar", "Crecer juntos", "Que sigamos eligiéndonos"],
  viaje: [
    {icono: "💫", titulo: "Donde empezó todo", texto: "Un 26 que lo cambió todo.", foto: ""},
    {icono: "🍜", titulo: "Nuestras salidas", texto: "Cada lugar al que fuimos ya es un poco nuestro.", foto: ""},
    {icono: "🎬", titulo: "Noches de película", texto: "La galaxia muy lejana se ve mejor contigo al lado.", foto: ""},
    {icono: "🎄", titulo: "Nuestra Navidad", texto: "La primera de muchas.", foto: ""}
  ],
  planes: [
    {icono: "🎂", titulo: "Cada 26", texto: "Seguir celebrando nuestro día, mes a mes."},
    {icono: "💞", titulo: "Primer aniversario", texto: "Un año juntos, y lo vamos a celebrar bonito."},
    {icono: "🎬", titulo: "Noches de cine", texto: "Más películas, más canchita, tú a mi lado."},
    {icono: "🧺", titulo: "Un picnic sin apuro", texto: "Algo rico, pasto y toda la tarde para conversar."},
    {icono: "🍳", titulo: "Cocinar juntos", texto: "Aunque salga raro, nos lo comemos."},
    {icono: "🌅", titulo: "Un lugar nuevo", texto: "Conocer algo que ninguno de los dos haya visto."}
  ],
  carta: "Mi amor:\n\nGracias por este 2026. Llegaste y lo cambiaste para bien.\n\nPara el 2027 no te prometo que todo sea perfecto, pero sí que voy a estar contigo, escucharte y seguir sorprendiéndote.\n\nFeliz Año Nuevo.\nTe amo.",
  final: "Que este año sea nuestro"
};
