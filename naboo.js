"use strict";
/* Naboo: el video en bucle del paisaje (sin zoom). Llena la pantalla; en el celular se recorre de lado. */
const Naboo = (() => {
  const RATIO = 1920 / 1066, COUPLE = .42;   // ancho/alto del video y dónde está la pareja
  const preload = () => { new Image().src = "viaje/naboo-cuadro.webp"; };

  function open(root, stopped) {
    root.textContent = "";
    const v = document.createElement("video");
    v.muted = v.loop = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
    v.preload = "auto"; v.poster = "viaje/naboo-cuadro.webp"; v.src = "viaje/naboo.mp4";
    v.style.cssText = "position:absolute;left:0;top:0;max-width:none;object-fit:cover;touch-action:none;will-change:transform";
    root.append(v);
    const play = () => { if (!stopped()) v.play().catch(() => {}); };

    let w, W, x = 0, dir = 1, drag = null, idle = 0;
    const clamp = n => Math.max(0, Math.min(w - W, n));
    const place = () => { v.style.transform = `translateX(${-x}px)`; };
    function size() {
      W = root.clientWidth || innerWidth; const H = root.clientHeight || innerHeight;
      w = Math.max(W, H * RATIO); const h = w / RATIO;
      v.style.width = w + "px"; v.style.height = h + "px"; v.style.top = (H - h) / 2 + "px";
      // en el celular se empieza mirando a la pareja
      x = clamp(W < w * .7 ? w * COUPLE - W / 2 : (w - W) / 2); place();
    }
    addEventListener("resize", size); size();
    v.onpointerdown = e => { drag = {x: e.clientX, from: x}; v.setPointerCapture(e.pointerId); play(); };
    v.onpointermove = e => { if (drag) { x = clamp(drag.from - (e.clientX - drag.x)); place(); } };
    v.onpointerup = v.onpointercancel = () => { drag = null; idle = 4; };
    document.addEventListener("visibilitychange", () => stopped() ? v.pause() : play());

    let last = 0;
    const loop = now => {
      const dt = last && !stopped() ? Math.min(.05, (now - last) / 1000) : 0; last = now;
      idle = Math.max(0, idle - dt);
      // paseo lento de lado a lado, solo cuando la pantalla recorta mucho (nunca se acerca)
      if (dt && !drag && !idle && W < w * .7) { x += dir * 14 * dt; if (x <= 0 || x >= w - W) { dir = x <= 0 ? 1 : -1; x = clamp(x); } place(); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop); play();
  }
  return {preload, open};
})();
