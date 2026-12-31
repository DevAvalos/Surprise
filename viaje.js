"use strict";
/* Sorpresa de Año Nuevo: intro de saga + viaje en nave hasta Naboo. Mismas medidas para celular y PC. */
const Saga = (() => {
  const ATLAS = {"cap":120,"top":34,"alto":174,"g":{"A":[0,0,140],"B":[144,0,152],"C":[300,0,116],"D":[420,0,157],"E":[581,0,138],"F":[723,0,128],"G":[855,0,119],"H":[978,0,130],"K":[0,176,145],"L":[149,176,129],"M":[282,176,144],"N":[430,176,139],"P":[573,176,143],"R":[720,176,151],"S":[875,176,118],"T":[997,176,115],"O":[0,352,117],"I":[121,352,32],"U":[157,352,114],"J":[275,352,87],"W":[366,352,187],"Y":[557,352,142],"1":[703,352,80],"2":[787,352,94],"3":[885,352,94],"4":[983,352,114],"5":[1101,352,91],"6":[0,528,110],"7":[114,528,97],"8":[215,528,112],"9":[331,528,110],"0":[445,528,117],"V":[566,528,126],"X":[696,528,120],"Z":[820,528,108],"Q":[932,528,133],".":[1069,528,32],",":[1105,528,32],"!":[1141,528,32],"¡":[0,704,32],":":[36,704,32],"Á":[72,704,140],"É":[216,704,138],"Í":[358,704,32],"Ó":[394,704,117],"Ú":[515,704,114],"Ñ":[633,704,139]}};
  const PLANETAS = [["endor", "ENDOR", "100,180,220"], ["kamino", "KAMINO", "60,110,200"], ["tatooine", "TATOOINE", "200,160,130"], ["hoth", "HOTH", "170,205,235"], ["coruscant", "CORUSCANT", "150,110,200"], ["geonosis", "GEONOSIS", null], ["mustafar", "MUSTAFAR", "235,70,30"]];
  const clip = v => Math.max(0, Math.min(1, v)), smooth = v => { v = clip(v); return v * v * v * (v * (v * 6 - 15) + 10); };
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  // saltar pide dos toques, para que no se pierda la intro por un roce
  function guard(btn, run) {
    const label = btn.textContent; let armed = 0;
    btn.onclick = () => { if (armed) { clearTimeout(armed); run(); return; } btn.textContent = "Toca otra vez para saltar"; armed = setTimeout(() => { armed = 0; btn.textContent = label; }, 3000); };
  }
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
  // imagen con copias reducidas, para que no titile al verse pequeña
  function sprite(img) { const levels = [img]; let l = img; while (l.width > 48) { const c = canvas(l.width / 2, l.height / 2); c.getContext("2d").drawImage(l, 0, 0, c.width, c.height); levels.push(l = c); } return {levels, w: img.width, h: img.height}; }

  let atlas = null;
  const ready = () => atlas || (atlas = load("viaje/letras.png"));
  // texto con la tipografía de la saga: relleno oscuro y borde amarillo
  async function word(text, cap = 110) {
    const sheet = await ready(), s = cap / ATLAS.cap, gap = ATLAS.cap * .09, chars = [...text.toUpperCase()].filter(c => ATLAS.g[c] || c === " ");
    const wide = c => c === " " ? ATLAS.cap * .45 : ATLAS.g[c][2], pad = ATLAS.cap * .2;
    const w = chars.reduce((n, c) => n + wide(c) + gap, -gap) + pad * 2;
    const mask = canvas(w * s, ATLAS.alto * s), m = mask.getContext("2d"); let x = pad;
    for (const c of chars) { const g = ATLAS.g[c]; if (g) m.drawImage(sheet, g[0], g[1], g[2], ATLAS.alto, x * s, 0, g[2] * s, ATLAS.alto * s); x += wide(c) + gap; }
    const tint = color => { const t = canvas(mask.width, mask.height), c = t.getContext("2d"); c.drawImage(mask, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = color; c.fillRect(0, 0, t.width, t.height); return t; };
    const out = canvas(mask.width, mask.height), o = out.getContext("2d"), yellow = tint("#ffe21f"), shade = tint("#000"), edge = cap * .05;
    for (const [img, r] of [[shade, edge * 1.7], [yellow, edge]]) for (let a = 0; a < 16; a++) o.drawImage(img, Math.cos(a * Math.PI / 8) * r, Math.sin(a * Math.PI / 8) * r);
    o.drawImage(tint("#08080a"), 0, 0);
    return out;
  }

  function starfield(c, w, h) {
    c.fillStyle = "#010102"; c.fillRect(0, 0, w, h);
    const neb = (x, y, r) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(40,44,90,.16)"); g.addColorStop(1, "rgba(40,44,90,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); };
    neb(w * .18, h * .7, w * .45); neb(w * .8, h * .25, w * .4);
    for (let i = 0; i < w * h / 1000; i++) { c.fillStyle = `rgba(230,236,255,${.1 + Math.random() * .6})`; const big = Math.random() < .04 ? 2 : 1; c.fillRect(Math.random() * w, Math.random() * h, big, big); }
  }

  // Texto que sube y se aleja. Se dibuja fila por fila desde copias reducidas, así no parpadea a lo lejos
  async function crawl(text, cv) {
    const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    const width = Math.min(W * .9, 760), size = Math.max(24, Math.min(43, W * .054)), line = size * 1.45;
    const font = s => `700 ${s}px "Libre Franklin","Franklin Gothic Medium",Arial,sans-serif`;
    try { await Promise.race([document.fonts.load(font(size)), new Promise(ok => setTimeout(ok, 1500))]); } catch (e) {}
    const probe = canvas(1, 1).getContext("2d");
    const wrap = (value, s) => { probe.font = font(s); const out = []; for (const raw of value.split("\n")) { let row = []; for (const w of raw.split(/\s+/).filter(Boolean)) { if (row.length && probe.measureText([...row, w].join(" ")).width > width) { out.push({words: row, full: true}); row = []; } row.push(w); } out.push({words: row, full: false}); } return out; };
    const items = [{rows: wrap(text.episodio, size), size, gap: .2, center: true}, {rows: wrap(text.subtitulo.toUpperCase(), size * 1.6), size: size * 1.6, gap: .9, center: true},
      ...text.texto.split(/\n\s*\n/).map(p => ({rows: wrap(p.trim(), size), size, gap: 1}))];
    const textH = items.reduce((n, b) => n + b.rows.length * b.size * 1.45 + b.gap * line, 0);
    const k0 = Math.min(dpr, 8000 / textH), page = canvas(width * k0, textH * k0), g = page.getContext("2d");
    g.scale(k0, k0); g.fillStyle = "#ffd21f"; g.textBaseline = "top";
    let y = 0;
    for (const b of items) {
      g.font = font(b.size);
      for (const r of b.rows) {
        const full = r.words.join(" ");
        if (!b.center && r.full && r.words.length > 1) { const free = (width - r.words.reduce((n, w) => n + g.measureText(w).width, 0)) / (r.words.length - 1); let x = 0; for (const w of r.words) { g.fillText(w, x, y); x += g.measureText(w).width + free; } }
        else g.fillText(full, (width - g.measureText(full).width) / 2, y);
        y += b.size * 1.45;
      }
      y += b.gap * line;
    }
    const levels = sprite(page).levels, c = cv.getContext("2d");
    // plano inclinado 50 grados; la "pared" donde desaparece está al 36% de la pantalla
    const sin = Math.sin(50 * Math.PI / 180), cos = Math.cos(50 * Math.PI / 180), d = H * .45, y0 = H * .5, A = H - y0, WALL = .4 * H, FULL = .52 * H;
    const depth = Y => d * (A - (Y - y0)) / ((Y - y0) * sin + cos * d);
    const travel = textH + depth(.435 * H);   // el último renglón casi invisible al llegar a p = 1
    return function draw(p) {
      const scroll = clip(p) * travel;
      c.clearRect(0, 0, cv.width, cv.height);
      const top = Math.floor(WALL * dpr), bottom = cv.height, step = 1;
      for (let row = top; row < bottom; row += step) {
        const s0 = depth(row / dpr), s1 = depth((row + step) / dpr), v0 = scroll - s0, v1 = scroll - s1;
        if (v1 <= 0 || v0 >= textH) continue;
        const k = d / (d + (s0 + s1) / 2 * sin), dw = width * k * dpr;
        let i = 0; while (i < levels.length - 1 && levels[i + 1].width >= dw) i++;
        const q = levels[i].width / width, a = Math.max(0, v0), h = Math.min(textH, v1) - a;
        c.globalAlpha = smooth((row / dpr - WALL) / (FULL - WALL));
        c.drawImage(levels[i], 0, a * q, levels[i].width, Math.max(.5, h * q), (cv.width - dw) / 2, row, dw, step);
      }
      c.globalAlpha = 1;
    };
  }

  /* ---------- Intro ---------- */
  // root: contenedor a pantalla completa. music: <audio> ya desbloqueado; el texto termina de irse cuando acaba la canción
  let frozen = false;
  const stopped = () => frozen || document.hidden;
  const pausa = on => { frozen = on; document.dispatchEvent(new Event("visibilitychange")); };
  function intro(root, text, music) {
    return new Promise(done => {
      let over = false, raf = 0; const anims = [];
      const make = (tag, cls, parent = root, value) => { const e = document.createElement(tag); e.className = cls; if (value) e.textContent = value; parent.append(e); return e; };
      root.textContent = ""; root.classList.remove("hidden");
      const sky = make("canvas", "isky"); sky.width = innerWidth; sky.height = innerHeight;
      const skip = make("button", "skip", root, "Saltar intro"); skip.type = "button";
      const play = (el, frames, o) => { const a = el.animate(frames, {fill: "both", ...o}); anims.push(a); if (stopped()) a.pause(); return a; };
      const hidden = () => { if (stopped()) { anims.forEach(a => a.playState === "running" && a.pause()); music.pause(); } else { anims.forEach(a => a.playState === "paused" && a.play()); if (musicOn && !music.ended) music.play().catch(() => {}); } };
      let musicOn = false;
      const finish = () => { if (over) return; over = true; cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", hidden); anims.forEach(a => a.cancel()); music.pause(); root.classList.add("hidden"); root.textContent = ""; done(sky.width > 300 ? sky : null); };
      guard(skip, finish);
      document.addEventListener("visibilitychange", hidden);

      const cv = make("canvas", "crawl"); cv.style.opacity = 0;
      const ready = Promise.all([Promise.all(text.titulo.split("\n").filter(Boolean).map(l => word(l, 150))), new Promise(ok => setTimeout(ok, 700)).then(() => over ? null : crawl(text, cv))]);
      const far = make("p", "far", root, text.frase);
      play(far, [{opacity: 0}, {opacity: 1, offset: .2}, {opacity: 1, offset: .82}, {opacity: 0}], {duration: 5200}).onfinish = async () => {
        starfield(sky.getContext("2d"), sky.width, sky.height);
        const [lines, draw] = await ready;
        if (over) return;
        const logo = make("div", "logo");
        const widest = Math.max(...lines.map(l => l.width));
        for (const l of lines) { l.style.width = (l.width / widest * 100) + "%"; logo.append(l); }
        // aquí empieza la canción
        music.currentTime = 0; music.volume = VOL.v; musicOn = true; if (!stopped()) music.play().catch(() => {});
        const total = Math.min(85, music.duration > 30 ? music.duration : 80), delay = 5;
        const end = total - 1.5;   // aquí el texto ya no se distingue: se pasa de una vez a la Tierra
        play(logo, [{transform: "translate(-50%,-50%) scale(1.15)", opacity: 1}, {transform: "translate(-50%,-50%) scale(.42)", opacity: 1, offset: .65}, {transform: "translate(-50%,-50%) scale(.06)", opacity: 0}], {duration: 8000, easing: "cubic-bezier(.2,.5,.4,1)"});
        root.append(cv);
        // el reloj lo marca la canción, corregido poco a poco para que no dé saltos
        let t = music.currentTime || 0, last = 0;
        const loop = now => {
          if (over) return;
          if (!stopped()) {
            t += last ? Math.min(.05, (now - last) / 1000) : 0;
            if (!music.paused) { const off = music.currentTime - t; t += Math.abs(off) > 1 ? off : off * .03; }
            draw((Math.max(t, music.ended ? total : 0) - delay) / (total - delay));
            cv.style.opacity = clip((end - t) / .6);
            music.volume = clip((end - t) / 1.5) * VOL.v;
          }
          last = stopped() ? 0 : now;
          if (t >= end || music.ended) finish(); else raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      };
    });
  }

  /* ---------- Despegue: la cámara baja hasta la Tierra, la nave sale de abajo a la izquierda y salta ---------- */
  let takeoffArt = null;
  // el Halcón del despegue es un modelo 3D: 48 cuadros ya renderizados, con su posición y los puntos del motor
  const decoded = src => load(src).then(i => i.decode().catch(() => {}).then(() => i));
  const preload = () => takeoffArt || (takeoffArt = Promise.all([decoded("viaje/orbita.webp"), fetch("viaje/halcon3d/datos.json").then(r => r.json()).then(d => Promise.all(d.map((f, i) => decoded(`viaje/halcon3d/${String(i).padStart(2, "0")}.webp`).then(img => ({...f, img})))))]));
  // reloj que sigue a la canción sin dar saltos (si no suena, avanza solo)
  const follow = (t, dt, to) => { t += dt; if (to !== null) { const off = to - t; t += Math.abs(off) > .7 ? off : off * .04; } return t; };
  // estela: sale de toda la franja del motor hacia atrás (alejándose del punto de fuga)
  function engine(c, pts, vx, vy, w, power, t) {
    const n = pts.length - 1, back = ([x, y], len) => { const dx = x - vx, dy = y - vy, d = Math.hypot(dx, dy) || 1; return [x + dx / d * len, y + dy / d * len]; };
    const mid = pts[n >> 1], L = w * .55 * power;
    c.save(); c.globalCompositeOperation = "lighter";
    for (const [len, alpha] of [[L, .16], [L * .55, .22], [L * .24, .34]]) {
      const end = back(mid, len), g = c.createLinearGradient(mid[0], mid[1], end[0], end[1]);
      g.addColorStop(0, `rgba(140,215,255,${alpha})`); g.addColorStop(.4, `rgba(60,150,255,${alpha * .5})`); g.addColorStop(1, "rgba(30,100,255,0)");
      c.fillStyle = g; c.beginPath(); c.moveTo(...pts[0]);
      for (const p of pts) c.lineTo(...p);
      for (let i = n; i >= 0; i--) c.lineTo(...back(pts[i], len));
      c.closePath(); c.fill();
    }
    c.lineCap = "round"; c.lineWidth = Math.max(.6, w * .004);
    for (let k = 0; k < 24; k++) {
      const s = k / 23 * n, i = Math.min(n - 1, Math.floor(s)), f = s - i;
      const p = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
      const end = back(p, L * (.3 + .45 * Math.abs(Math.sin(k * 12.9 + t * (7 + k % 5))))), g = c.createLinearGradient(p[0], p[1], end[0], end[1]);
      g.addColorStop(0, "rgba(190,235,255,.4)"); g.addColorStop(1, "rgba(60,150,255,0)");
      c.strokeStyle = g; c.beginPath(); c.moveTo(...p); c.lineTo(...end); c.stroke();
    }
    c.restore();
  }
  // resplandor sobre el borde del motor
  function glowRim(c, pts, w, flick) {
    c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; c.lineJoin = "round";
    for (const [wide, color] of [[.06, "rgba(40,120,255,.12)"], [.03, "rgba(70,175,255,.2)"], [.011, "rgba(150,220,255,.4)"]]) {
      c.strokeStyle = color; c.lineWidth = Math.max(.8, w * wide * flick); c.beginPath(); c.moveTo(...pts[0]); for (const p of pts) c.lineTo(...p); c.stroke();
    }
    c.restore();
  }
  // skyImg: las estrellas de la intro, para que no haya corte. dur: segundos que dura. clock(): segundo de la canción o null
  async function despegue(root, {skyImg, dur, clock, onShip, onSkip}) {
    const [orbit, frames] = await preload();
    return new Promise(done => {
      root.textContent = ""; root.classList.remove("hidden");
      const cv = document.createElement("canvas"); cv.className = "scene";
      const skip = document.createElement("button"); skip.type = "button"; skip.className = "skip"; skip.textContent = "Saltar";
      root.append(cv, skip);
      let over = false, raf = 0, launched = false;
      const finish = () => { if (over) return; over = true; cancelAnimationFrame(raf); if (!launched) onShip(); root.classList.add("hidden"); root.textContent = ""; done(); };
      guard(skip, () => { onSkip(); finish(); });
      const W = root.clientWidth, H = root.clientHeight, dpr = Math.min(devicePixelRatio || 1, 1.5), c = cv.getContext("2d"), tall = W < H;
      cv.width = W * dpr; cv.height = H * dpr;
      // todo se prepara al tamaño final una sola vez: así la bajada va fluida
      const sky = canvas(cv.width, cv.height * 2), sg = sky.getContext("2d"); starfield(sg, sky.width, sky.height);
      if (skyImg) sg.drawImage(skyImg, 0, 0, cv.width, cv.height);
      // la Tierra se ve con su curva completa: en el celular a todo el ancho, y en pantallas muy anchas se recorta por abajo, nunca la curva
      const scale = tall ? W / 1344 : Math.max(W / 1344, H / 756), iw = 1344 * scale, ih = 756 * scale;
      const ox = (W - iw) / 2, oy = tall ? H - ih : Math.max(H - ih, H * .04 - 110 * scale);
      const earth = canvas(iw * dpr, ih * dpr), eg = earth.getContext("2d"); eg.imageSmoothingQuality = "high"; eg.drawImage(orbit, 0, 0, earth.width, earth.height);
      // vuelo en línea recta que se aleja hacia un punto del espacio: entra por abajo a la izquierda y se va haciendo pequeño
      const VP = [1185, 128], P0 = [-230, 900], SPAN = frames[frames.length - 1].t;
      const T0 = 3, TS = dur - 3;   // TS: empieza el salto
      const decay = T => Math.exp(-(.5 * T + .018 * T * T));
      const k = tall ? W * 1.15 / 1000 : scale, V = tall ? [.82 * W, .36 * H] : [ox + VP[0] * scale, oy + VP[1] * scale];
      const ky = tall ? 1.9 : 1;   // en el celular la ruta baja más, para que entre por la esquina de abajo
      const screen = (x, y) => [V[0] + (x - VP[0]) * k, V[1] + (y - VP[1]) * k * ky];
      const fly = (t, T) => {
        const f = decay(T), px = VP[0] + (P0[0] - VP[0]) * f, py = VP[1] + (P0[1] - VP[1]) * f;
        let i = 0; while (i < frames.length - 2 && frames[i + 1].t < T) i++;
        const mix = clip((T - frames[i].t) / (frames[i + 1].t - frames[i].t));
        // cada cuadro se lleva a la posición y tamaño exactos de este instante, así el movimiento es continuo
        const [ax, ay] = screen(px, py);
        const place = fr => { const q = f / decay(fr.t), move = (x, y) => [ax + (x - fr.p[0]) * q * k, ay + (y - fr.p[1]) * q * k], [x, y, w, h] = fr.r; return [...move(x, y), w * q * k, h * q * k, move]; };
        const near = place(frames[mix < .5 ? i : i + 1]), fr = frames[mix < .5 ? i : i + 1], pts = fr.e.map(([x, y]) => near[4](x, y));
        const width = Math.hypot(pts[pts.length - 1][0] - pts[0][0], pts[pts.length - 1][1] - pts[0][1]) * 1.3, flick = 1 + .05 * Math.sin(t * 31) + .03 * Math.sin(t * 53);
        engine(c, pts, V[0], V[1], width, flick, t);
        for (const [j, alpha] of [[i, 1], [i + 1, mix]]) { const [x, y, w, h] = place(frames[j]); c.globalAlpha = alpha; c.drawImage(frames[j].img, x, y, w, h); }
        c.globalAlpha = 1;
        glowRim(c, pts, width, flick);
      };
      // la nave arranca del todo fuera de la pantalla y se asoma de a poco: se busca hacia atrás el instante en que aún no se ve
      const hidden = T => {
        const f = decay(T), q = f / decay(frames[0].t), [ax, ay] = screen(VP[0] + (P0[0] - VP[0]) * f, VP[1] + (P0[1] - VP[1]) * f), [x, y, w] = frames[0].r;
        const left = ax + (x - frames[0].p[0]) * q * k, top = ay + (y - frames[0].p[1]) * q * k;
        return left + w * q * k < -8 || top > H + 8;
      };
      let IN = 0; while (IN > -4 && !hidden(IN)) IN -= .02;
      const streaks = [...Array(220)].map(() => ({a: Math.random() * 7, r: Math.random(), s: .4 + Math.random() * .6}));
      const frame = t => {
        c.setTransform(1, 0, 0, 1, 0, 0);
        const u = clip(t / 3.2), cam = u * (2 - u);   // arranca de golpe y frena al llegar
        c.drawImage(sky, 0, Math.round(-cam * cv.height));
        c.drawImage(earth, Math.round(ox * dpr), Math.round((oy + (1 - cam) * H) * dpr));
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        // entra despacio (la punta primero) y toma ritmo sin saltos hasta el final
        if (t >= T0 && t < TS) { const p = (t - T0) / (TS - T0); fly(t, IN + (SPAN - IN) * (.45 * p + .55 * p * p)); }
        const last = decay(SPAN), [gx, gy] = screen(VP[0] + (P0[0] - VP[0]) * last, VP[1] + (P0[1] - VP[1]) * last), glint = clip(1 - Math.abs(t - TS) / .3);
        if (glint > 0) { c.globalAlpha = glint; c.fillStyle = "#e1f5ff"; c.beginPath(); c.arc(gx, gy, 2 + 5 * glint, 0, 7); c.fill(); c.fillRect(gx - 34 * glint, gy - 1, 68 * glint, 2); c.globalAlpha = 1; }
        // un segundo después: salto al hiperespacio
        const warp = clip((t - TS - 1) / 1.5);
        if (warp > 0) {
          c.fillStyle = `rgba(0,0,0,${smooth(warp * 1.6)})`; c.fillRect(0, 0, W, H);
          const R = Math.hypot(W, H) / 2; c.strokeStyle = "#dbeaff";
          for (const s of streaks) { const r = (.04 + s.r) * R * (.25 + warp * warp * 1.6 * s.s), l = r * (.05 + warp * warp * .9 * s.s), x = Math.cos(s.a), y = Math.sin(s.a); c.globalAlpha = s.s * clip(warp * 2); c.lineWidth = s.s * 2; c.beginPath(); c.moveTo(W / 2 + x * r, H / 2 + y * r); c.lineTo(W / 2 + x * (r + l), H / 2 + y * (r + l)); c.stroke(); }
          c.globalAlpha = 1;
        }
        const flash = clip((t - dur + .35) / .35);   // el destello empalma con el inicio del viaje
        if (flash > 0) { c.fillStyle = `rgba(207,227,245,${flash})`; c.fillRect(0, 0, W, H); }
      };
      let t = 0, last = 0;
      const loop = now => {
        if (over) return;
        const dt = last && !stopped() ? Math.min(.05, (now - last) / 1000) : 0; last = now;
        t = follow(t, dt, clock());
        if (t >= T0 && !launched) { launched = true; onShip(); }
        frame(t);
        if (t >= dur) finish(); else raf = requestAnimationFrame(loop);
      };
      frame(0); raf = requestAnimationFrame(loop);
    });
  }

  /* ---------- Viaje ---------- */
  const START = i => -1.6 + i * 3.4, DUR = 5.8, D = 6.6, NAB_T = 17.5, END = 32;
  // foto(nombre) devuelve una promesa con la imagen del recuerdo (o nada)
  async function viaje(view, foto, atEnd) {
    const ctx = view.getContext("2d");
    const [ship, glow, ...imgs] = await Promise.all(["nave", "brillo", ...PLANETAS.map(p => p[0]), "naboo"].map(n => load(`viaje/${n}.webp`)));
    const naboo = imgs.pop();
    const halo = (img, color) => { const S = img.width, pad = S * .1, c = canvas(S + pad * 2, S + pad * 2), g = c.getContext("2d"); g.shadowColor = `rgba(${color},.75)`; g.shadowBlur = S * .06; g.drawImage(img, pad, pad); return {...sprite(c), disc: S / 2}; };
    const planets = PLANETAS.map(([name, , color], i) => color ? halo(imgs[i], color) : {...sprite(imgs[i]), disc: 505});
    const nabooS = halo(naboo, "90,160,220"), shipS = sprite(ship), glowS = sprite(glow);
    const names = await Promise.all(PLANETAS.map(p => word(p[1]).then(sprite)));
    const nabName = sprite(await word("NABOO")), title = sprite(await word("NABOO", 120)), arrive = sprite(await word("HEMOS LLEGADO", 48));

    function card(img) {
      const c = canvas(520, 420), g = c.getContext("2d"), box = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); };
      g.shadowColor = "rgba(90,190,255,.9)"; g.shadowBlur = 30; g.fillStyle = "#ececE8"; box(34, 34, 452, 352, 16); g.shadowBlur = 0;
      g.fillStyle = "#222836"; g.fillRect(56, 56, 408, 294);
      if (img) { const k = Math.max(408 / img.width, 294 / img.height), w = 408 / k, h = 294 / k; g.drawImage(img, (img.width - w) / 2, (img.height - h) / 2, w, h, 56, 56, 408, 294); }
      else { g.fillStyle = "#5c687e"; g.beginPath(); g.moveTo(130, 300); g.lineTo(215, 180); g.lineTo(275, 262); g.lineTo(320, 215); g.lineTo(400, 300); g.fill(); g.beginPath(); g.arc(354, 129, 24, 0, 7); g.fill(); }
      return sprite(c);
    }
    const cards = PLANETAS.map(() => card());
    PLANETAS.forEach(([name], i) => Promise.resolve(foto(name)).then(src => src && load(src).then(img => { cards[i] = card(img); })).catch(() => {}));

    const stars = [...Array(280)].map(() => ({a: Math.random() * 7, r: .3 + Math.random() * 3.1, z: Math.random(), b: .55 + Math.random() * .45}));
    let W, H, u, VW, VH, VX, VY, tall, dpr, bg;
    function size() {
      W = view.clientWidth; H = view.clientHeight; dpr = Math.min(devicePixelRatio || 1, 1.5);
      view.width = W * dpr; view.height = H * dpr; tall = W < H;
      u = tall ? W / 640 : Math.min(W / 1280, H / 720); VW = W / u; VH = H / u; VX = VW / 2; VY = VH * (tall ? .3 : .32);
      bg = canvas(view.width, view.height); starfield(bg.getContext("2d"), bg.width, bg.height);
    }
    function paste(s, cx, cy, w, alpha = 1) {
      if (w < 1.5 || alpha <= .003) return;
      const h = w * s.h / s.w; if (cx + w / 2 < 0 || cx - w / 2 > VW || cy + h / 2 < 0 || cy - h / 2 > VH) return;
      let k = 0; const px = w * u * dpr; while (k < s.levels.length - 1 && s.levels[k + 1].width >= px) k++;
      ctx.globalAlpha = Math.min(1, alpha); ctx.drawImage(s.levels[k], cx - w / 2, cy - h / 2, w, h); ctx.globalAlpha = 1;
    }
    const nabooR = t => { t -= D; const far = Math.max(840, Math.hypot(VW, VH) * .62); return t < 21.9 ? 9 * Math.pow(232 / 9, smooth((t - NAB_T) / 4.4)) : 232 * Math.pow(far / 232, smooth((t - 21.9) / 1.1)) + Math.max(0, Math.min(t, 27) - 23) * 14; };

    function frame(t) {
      const f = t - D;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bg, 0, 0); ctx.setTransform(u * dpr, 0, 0, u * dpr, 0, 0);
      ctx.imageSmoothingQuality = "high";
      const zoom = clip(1 - Math.abs(f - 22.4) / .7), calm = 1 - .75 * clip((f - 23) / .8), travel = t * .34 + smooth((f - 21.9) / 1.1) * .45, reach = Math.max(1, VH / 720);
      ctx.strokeStyle = "#d7e4ff";
      for (const s of stars) {
        let z = (s.z - travel * (.6 + s.b * .4)) % 1; z = (z < 0 ? z + 1 : z) * .96 + .04;
        const z2 = z + (.022 + .08 * zoom) * s.b * calm, c = Math.cos(s.a) * s.r * 90 * reach, n = Math.sin(s.a) * s.r * 90 * reach;
        ctx.globalAlpha = .88 * Math.min(1, (1 - z) * 1.5) * s.b; ctx.lineWidth = z < .2 ? 2 : 1;
        ctx.beginPath(); ctx.moveTo(VX + c / z2, VY + n / z2); ctx.lineTo(VX + c / z, VY + n / z); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (f > NAB_T) {
        const R = nabooR(t), g = smooth((f - 21.9) / 1.1);
        paste(nabooS, VX + (tall ? .35 : .22) * Math.max(0, R - 232), VY + (VH * .55 - VY) * g, R * nabooS.w / nabooS.disc, smooth((f - NAB_T) / .8));
      }
      const labels = [];
      // del más lejano al más cercano
      for (let i = planets.length - 1; i >= 0; i--) {
        if (t <= START(i)) continue;
        const p = (t - START(i)) / DUR, side = i % 2 ? 1 : -1, r = 9 * Math.pow(50, p), off = tall ? 20 + 1.5 * r + r * r / 500 : 60 + 3.3 * r;
        if (off - 1.75 * r > VX + 20 || r > 2000) continue;   // ya salió entero de la pantalla
        const s = planets[i], sx = VX + side * off, sy = VY + (tall ? VH * .2 * Math.pow(p, 1.3) : 250 * Math.pow(p, 1.5)), a = smooth(p / .14);
        paste(s, sx, sy, r * s.w / s.disc, a);
        const cw = r * 1.45, ch = cw * 420 / 520;
        paste(cards[i], sx - side * r * .12, sy - r - ch * .47 + Math.sin(t * 1.7 + i) * r * .025, cw, a * smooth((r - 10) / 14));
        const cap = r * .17; labels.push([names[i], sx, sy + r + cap * 1.15, names[i].w * cap / 110, a]);
      }
      const e = smooth((f - 19) / 3), big = tall ? 540 : 620, w = big * Math.pow(10 / big, Math.pow(e, 1.3));
      const cx = VX + Math.sin(t) * 22 * (1 - e), cy0 = VH * (tall ? .76 : .755), cy = cy0 + (VY + 10 - cy0) * (1 - Math.pow(1 - e, 1.8)) + Math.sin(t * 1.9) * 6 * (1 - e);
      const vis = 1 - smooth((f - 21.2) / .7);
      if (vis > 0) { const full = shipS.w * w / 900; paste(shipS, cx, cy, full, vis); paste(glowS, cx, cy, full, vis * (.5 + .5 * Math.sin(t * 9)) * .8); }
      for (const l of labels) paste(...l);
      if (f > NAB_T && f < 21.9) { const R = nabooR(t), cap = R * .17; paste(nabName, VX, VY + R + cap * 1.1, nabName.w * cap / 110, smooth((f - 18) / .8) * (1 - smooth((f - 20.2) / .7))); }
      const fk = clip(1 - Math.abs(f - 21.75) / .3);
      if (fk > 0) { ctx.globalAlpha = fk; ctx.fillStyle = "#e1f5ff"; ctx.beginPath(); ctx.arc(VX, VY + 10, 4 + 9 * fk, 0, 7); ctx.fill(); ctx.fillRect(VX - 55 * fk, VY + 9, 110 * fk, 2); ctx.globalAlpha = 1; }
      const mist = Math.pow(clip(1 - Math.abs(f - 22.95) / .5), 1.5) * .55;
      if (mist > 0) { ctx.globalAlpha = mist; ctx.fillStyle = "#cde4f0"; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
      const ta = smooth((f - 23.2) / .7), fit = Math.min(1, (VW - 50) / title.w);
      if (ta > 0) { paste(title, VX, VH * .44, title.w * fit * (1.06 - .06 * ta), ta); paste(arrive, VX, VH * .44 + 115 * fit, arrive.w * .9 * Math.min(1, (VW - 50) / arrive.w), smooth((f - 23.7) / .7)); }
      if (t < .6) { ctx.globalAlpha = 1 - clip(t / .6); ctx.fillStyle = "#cfe3f5"; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
    }

    let t = 0, last = 0, raf = 0, told = false, gone = false, clock = () => null;
    const loop = now => {
      t = follow(t, last ? Math.min(.05, (now - last) / 1000) : 0, clock()); last = now; frame(t);
      if (t >= END && !told) { told = true; atEnd(); }
      raf = stopped() || gone ? 0 : requestAnimationFrame(loop);
    };
    const wake = () => { if (started && !gone && !raf && !stopped()) { last = 0; raf = requestAnimationFrame(loop); } };
    document.addEventListener("visibilitychange", wake);
    addEventListener("resize", () => { if (started) size(); });
    let started = false;
    // dónde acaba el "Hemos llegado", para poner debajo el botón de entrada
    const under = () => (VH * .44 + 145 * Math.min(1, (VW - 50) / title.w)) * u;
    return {under, end() { gone = true; cancelAnimationFrame(raf); raf = 0; }, start() { if (!started) { started = true; size(); } wake(); }, restart() { t = 0; told = false; last = 0; }, skip(to) { t = to; }, time: () => t, sync(fn) { clock = fn; }};
  }
  return {intro, despegue, viaje, preload, pausa, stopped, ARRIVE: D + 23.6};
})();
