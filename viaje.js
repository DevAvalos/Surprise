"use strict";
/* Sorpresa de Año Nuevo: intro de saga + viaje en nave hasta Naboo. Mismas medidas para celular y PC. */
const Saga = (() => {
  const ATLAS = {"cap":120,"top":34,"alto":174,"g":{"A":[0,0,140],"B":[144,0,152],"C":[300,0,116],"D":[420,0,157],"E":[581,0,138],"F":[723,0,128],"G":[855,0,119],"H":[978,0,130],"K":[0,176,145],"L":[149,176,129],"M":[282,176,144],"N":[430,176,139],"P":[573,176,143],"R":[720,176,151],"S":[875,176,118],"T":[997,176,115],"O":[0,352,117],"I":[121,352,32],"U":[157,352,114],"J":[275,352,87],"W":[366,352,187],"Y":[557,352,142],"1":[703,352,80],"2":[787,352,94],"3":[885,352,94],"4":[983,352,114],"5":[1101,352,91],"6":[0,528,110],"7":[114,528,97],"8":[215,528,112],"9":[331,528,110],"0":[445,528,117],"V":[566,528,126],"X":[696,528,120],"Z":[820,528,108],"Q":[932,528,133],".":[1069,528,32],",":[1105,528,32],"!":[1141,528,32],"¡":[0,704,32],":":[36,704,32],"Á":[72,704,140],"É":[216,704,138],"Í":[358,704,32],"Ó":[394,704,117],"Ú":[515,704,114],"Ñ":[633,704,139]}};
  const PLANETAS = [["endor", "ENDOR", "100,180,220"], ["kamino", "KAMINO", "60,110,200"], ["tatooine", "TATOOINE", "200,160,130"], ["hoth", "HOTH", "170,205,235"], ["coruscant", "CORUSCANT", "150,110,200"], ["geonosis", "GEONOSIS", null], ["mustafar", "MUSTAFAR", "235,70,30"]];
  const clip = v => Math.max(0, Math.min(1, v)), smooth = v => { v = clip(v); return v * v * v * (v * (v * 6 - 15) + 10); };
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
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

  /* ---------- Intro ---------- */
  // root: contenedor a pantalla completa. music: <audio> ya desbloqueado; el texto termina de irse cuando acaba la canción
  function intro(root, text, music) {
    return new Promise(done => {
      let over = false, raf = 0; const anims = [];
      const make = (tag, cls, parent = root, value) => { const e = document.createElement(tag); e.className = cls; if (value) e.textContent = value; parent.append(e); return e; };
      root.textContent = ""; root.classList.remove("hidden");
      const sky = make("canvas", "isky"); sky.width = innerWidth; sky.height = innerHeight;
      const skip = make("button", "skip", root, "Saltar intro ⏭"); skip.type = "button";
      const play = (el, frames, o) => { const a = el.animate(frames, {fill: "both", ...o}); anims.push(a); if (document.hidden) a.pause(); return a; };
      const hidden = () => { if (document.hidden) { anims.forEach(a => a.playState === "running" && a.pause()); music.pause(); } else { anims.forEach(a => a.playState === "paused" && a.play()); if (musicOn && !music.ended) music.play().catch(() => {}); } };
      let musicOn = false;
      const finish = () => { if (over) return; over = true; cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", hidden); anims.forEach(a => a.cancel()); music.pause(); root.classList.add("hidden"); root.textContent = ""; done(); };
      skip.onclick = finish;
      document.addEventListener("visibilitychange", hidden);

      const far = make("p", "far", root, text.frase);
      play(far, [{opacity: 0}, {opacity: 1, offset: .2}, {opacity: 1, offset: .82}, {opacity: 0}], {duration: 5200}).onfinish = async () => {
        starfield(sky.getContext("2d"), sky.width, sky.height);
        const lines = await Promise.all(text.titulo.split("\n").filter(Boolean).map(l => word(l, 150)));
        if (over) return;
        const logo = make("div", "logo");
        const widest = Math.max(...lines.map(l => l.width));
        for (const l of lines) { l.style.width = (l.width / widest * 100) + "%"; logo.append(l); }
        // aquí empieza la canción
        music.currentTime = 0; musicOn = true; music.play().catch(() => {});
        const total = (music.duration > 30 ? music.duration : 80) * 1000;
        play(logo, [{transform: "translate(-50%,-50%) scale(1.15)", opacity: 1}, {transform: "translate(-50%,-50%) scale(.42)", opacity: 1, offset: .65}, {transform: "translate(-50%,-50%) scale(.06)", opacity: 0}], {duration: 8000, easing: "cubic-bezier(.2,.5,.4,1)"});
        const stage = make("div", "stage"), plane = make("div", "plane", stage), roll = make("div", "roll", plane);
        make("p", "ep", roll, text.episodio); make("h2", "", roll, text.subtitulo);
        for (const p of text.texto.split(/\n\s*\n/)) make("p", "", roll, p.trim());
        // del borde de abajo hasta perderse a lo lejos: el último renglón recorre 3 pantallas de profundidad
        const H = plane.clientHeight, from = H, to = H - 3 * H - roll.offsetHeight, delay = 5000, ms = total - delay;
        const run = play(roll, [{transform: `translateY(${from}px)`}, {transform: `translateY(${to}px)`}], {duration: ms, delay, easing: "linear"});
        play(stage, [{opacity: 1}, {opacity: 1, offset: 1 - 3500 / total}, {opacity: 0}], {duration: total});
        // el reloj lo marca la canción, para que terminen juntos aunque el equipo se trabe
        const sync = () => {
          if (over) return;
          if (!music.paused) { const t = music.currentTime * 1000; for (const a of anims) if (a.playState === "running" && Math.abs(a.currentTime - t) > 250 && a.effect.target !== far) a.currentTime = t; }
          raf = requestAnimationFrame(sync);
        };
        sync();
        run.onfinish = () => setTimeout(finish, 600);
      };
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
      if (t < .6) { ctx.globalAlpha = 1 - t / .6; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
    }

    let t = 0, last = 0, raf = 0, told = false;
    const loop = now => {
      t += last ? Math.min(.05, (now - last) / 1000) : 0; last = now; frame(t);
      if (t >= END && !told) { told = true; atEnd(); }
      raf = document.hidden ? 0 : requestAnimationFrame(loop);
    };
    const wake = () => { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } };
    document.addEventListener("visibilitychange", wake);
    addEventListener("resize", () => { size(); });
    size(); wake();
    return {restart() { t = 0; told = false; last = 0; }, skip(to) { t = to; }, time: () => t};
  }
  return {intro, viaje};
})();
