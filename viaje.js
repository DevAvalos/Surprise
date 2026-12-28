"use strict";
/* Viaje en nave: cada planeta es un recuerdo. Viaje.start(contenedor, paradas, foto) ; foto(parada) devuelve una promesa con la imagen */
const Viaje = (() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HUES = [265, 205, 340, 28, 160, 45, 300, 190];
  const SHIP = `<svg viewBox="0 0 220 110" aria-hidden="true">
<defs><linearGradient id="hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#e8b93c"/><stop offset="1" stop-color="#7a5510"/></linearGradient></defs>
<g class="flame"><path d="M46 46 Q4 55 46 66 Q34 56 46 46Z" fill="#7fd8ff"/><path d="M46 50 Q22 56 46 62Z" fill="#fff"/></g>
<path d="M44 40 H112 Q176 40 214 62 Q176 80 112 80 H44 Q34 60 44 40Z" fill="url(#hull)"/>
<path d="M66 76 L44 102 H82 L112 78Z" fill="#8c6414"/><path d="M58 42 L44 16 H70 L98 41Z" fill="#c8941a"/>
<path d="M96 42 Q128 6 164 46Z" fill="#14243c" stroke="#fff1b8" stroke-width="3"/>
<circle cx="120" cy="32" r="8" fill="#f4ecd8"/><circle cx="139" cy="33" r="8" fill="#ff9db8"/><path d="M108 44q12-12 23 0zM128 45q11-12 23 0z" fill="#e8b93c"/>
<circle cx="80" cy="60" r="5" fill="#14243c"/><circle cx="102" cy="60" r="5" fill="#14243c"/><circle cx="124" cy="60" r="5" fill="#14243c"/></svg>`;

  function start(root, stops, photo) {
    const make = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; parent.append(e); return e; };
    root.textContent = "";
    const stage = make("div", "space", root), sky = make("canvas", "", stage), world = make("div", "world", stage);
    const ship = make("div", "ship", stage); ship.innerHTML = SHIP;
    const info = make("div", "info", root), title = make("h3", "", info), text = make("p", "", info);
    info.setAttribute("aria-live", "polite");
    const dots = make("div", "dots", root), nav = make("div", "vnav", root);
    const prev = make("button", "round", nav, "←"), next = make("button", "btn", nav);
    prev.type = next.type = "button"; prev.setAttribute("aria-label", "Planeta anterior");
    const zoom = make("button", "zoom hidden", document.body); zoom.type = "button"; zoom.setAttribute("aria-label", "Cerrar foto");
    const big = make("img", "", zoom); big.alt = ""; zoom.onclick = () => zoom.classList.add("hidden");

    // i = -1 es la base antes de despegar; la última parada es el destino 2027
    let i = -1, busy = false;
    const all = [...stops, {titulo: "Destino: 2027", texto: "El siguiente planeta todavía no existe. Lo vamos a hacer juntos.", icono: "✨", fin: true}];
    all.forEach(() => make("i", "", dots));

    function planet(n) {
      const s = all[n], p = make("button", "planet" + (s.fin ? " fin" : ""), world);
      p.type = "button"; p.style.setProperty("--h", HUES[n % HUES.length]); p.setAttribute("aria-label", s.titulo || "Planeta");
      make("span", "", p, s.icono || "🪐");
      if (s.foto || s.src) Promise.resolve(photo(s)).then(src => {
        if (!src) return;
        const img = document.createElement("img"); img.alt = s.titulo || ""; img.src = src; p.append(img); p.classList.add("has");
        p.onclick = () => { big.src = src; zoom.classList.remove("hidden"); };
      }).catch(() => {});
      return p;
    }

    function go(n, dir = 1) {
      if (busy || n < 0 || n >= all.length) return;
      busy = true; i = n;
      const old = [...world.children], p = planet(n), far = dir * 110;
      const move = (el, from, to, o) => el.animate([{transform: `translate(${from}%,0) scale(${o ? .3 : 1})`, opacity: o ? 0 : 1}, {transform: `translate(${to}%,0) scale(${o ? 1 : .3})`, opacity: o ? 1 : 0}], {duration: still ? 1 : 1100, easing: "cubic-bezier(.3,.7,.2,1)", fill: "both"});
      old.forEach(el => { move(el, 0, -far, false).onfinish = () => el.remove(); });
      move(p, far, 0, true);
      warp = still ? 0 : 1; stage.classList.add("jump"); info.classList.add("out");
      setTimeout(() => {
        const s = all[i]; title.textContent = s.titulo; text.textContent = s.texto; info.classList.remove("out"); stage.classList.remove("jump"); busy = false;
        if (s.fin) Fuegos.show(12);
      }, still ? 0 : 850);
      [...dots.children].forEach((d, k) => d.classList.toggle("on", k <= i));
      prev.disabled = i <= 0;
      next.textContent = i === all.length - 1 ? "Volver a viajar 🔁" : "Siguiente planeta 🚀";
    }
    next.onclick = () => i === all.length - 1 ? go(0, -1) : go(i + 1);
    prev.onclick = () => go(i - 1, -1);
    let x0 = null;
    stage.onpointerdown = e => { x0 = e.clientX; };
    stage.onpointerup = e => { const d = x0 === null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(d) > 50) d < 0 ? go(i + 1) : go(i - 1, -1); };
    title.textContent = "Nuestra nave está lista"; text.textContent = "Cada planeta guarda un recuerdo de nosotros. Toca las fotos para verlas grandes."; next.textContent = "Despegar 🚀"; prev.disabled = true;

    // cielo: estrellas en 3 profundidades; al saltar se estiran
    const c = sky.getContext("2d"), stars = [...Array(130)].map(() => ({x: Math.random(), y: Math.random(), z: .25 + Math.random() * .75}));
    let W = 0, H = 0, raf = 0, warp = 0, last = 0, seen = false;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = stage.clientWidth; H = stage.clientHeight; sky.width = W * d; sky.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); draw(0); };
    function draw(dt) {
      c.clearRect(0, 0, W, H); c.fillStyle = "#fff";
      for (const s of stars) {
        s.x -= dt * s.z * (.000015 + warp * .0009); if (s.x < 0) { s.x += 1; s.y = Math.random(); }
        c.globalAlpha = .3 + s.z * .7; c.fillRect(s.x * W, s.y * H, s.z * 2 + warp * s.z * 60, s.z * 2);
      }
      c.globalAlpha = 1; warp = Math.max(0, warp - dt / 1100);
    }
    const loop = t => { draw(Math.min(40, t - last || 16)); last = t; raf = seen && !document.hidden ? requestAnimationFrame(loop) : 0; };
    const wake = () => { stage.classList.toggle("off", !seen || document.hidden); if (seen && !document.hidden && !raf && !still) { last = 0; raf = requestAnimationFrame(loop); } };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(stage);
    document.addEventListener("visibilitychange", wake);
    new ResizeObserver(size).observe(stage);
  }
  return {start};
})();
