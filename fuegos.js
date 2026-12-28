"use strict";
/* Fuegos artificiales en un canvas #fx: tres distancias, estelas finas y tope de chispas */
const Fuegos = (() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = document.getElementById("fx"), ctx = cv.getContext("2d"), parts = [], rockets = [];
  const COLORS = ["#ffc83d", "#ffeeb8", "#ffffff", "#ff6f61", "#b98cff", "#6fe3ff"];
  // tres distancias: lejos (pequeños y tenues), medio y cerca (enormes)
  const DEPTH = [{r: .17, w: .7, a: .65, n: 55}, {r: .3, w: 1.1, a: .85, n: 95}, {r: .48, w: 1.7, a: 1, n: 140}];
  let W, H, raf = 0, last = 0, autoT = 0, turn = 0, roofs = null; // azoteas [lejos, medio, cerca]
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener("resize", size);
  const small = () => W < 700, rand = (a, b) => a + Math.random() * (b - a), DRAG = .962;
  function add(x, y, vx, vy, life, c, z, g) { if (parts.length < (small() ? 950 : 1800)) parts.push({x, y, vx, vy, life, max: life, c, z, g}); }
  function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } }
  function explode(x, y, c, z) {
    const d = DEPTH[z], R = Math.min(Math.max(W, 520), H) * d.r * (small() ? 1 : 1.15), v0 = R * (1 - DRAG), n = Math.round(d.n * (small() ? 1 : 1.4));
    const c2 = (c + 1 + (Math.random() * (COLORS.length - 1) | 0)) % COLORS.length;
    for (let i = 0; i < n; i++) { const u = rand(-1, 1), a = rand(0, 6.283), inner = i % 4 === 0, v = v0 * (inner ? .55 : 1) * Math.sqrt(1 - u * u) * rand(.94, 1.06);
      add(x, y, Math.cos(a) * v, Math.sin(a) * v, rand(55, 95), inner ? c2 : c, z, .018 + z * .012); }
  }
  const pick = list => list[Math.random() * list.length | 0];
  // sin posición: sale de una azotea de su distancia (si hay ciudad) o desde abajo
  function launch(x, ty, z = Math.random() * 3 | 0) {
    if (reduce || document.hidden) return;
    let y = H + 8;
    if (x === undefined) { const r = roofs && roofs[z].length && !(z === 2 && Math.random() < .4) && pick(roofs[z]); /* algunos cercanos salen de entre los edificios */ if (r) { x = r.x; y = r.y; } else x = rand(.1, .9) * W; }
    if (ty === undefined) ty = Math.min(rand(.08, z === 0 ? .55 : .4) * H, y - H * .2);
    const t = rand(36, 52); rockets.push({x, y, vx: rand(-.6, .6), vy: -(y - ty) / t, t, c: Math.random() * COLORS.length | 0, z}); run();
  }
  function fountain(x, y = H + 4) {
    if (reduce || document.hidden) return;
    rockets.push({x, y, t: 55, c: Math.random() * 2 | 0, z: 1, jet: true}); run();
  }
  function draw(now) {
    const k = Math.min(3, (now - last) / 16.7); last = now;
    ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = `rgba(0,0,0,${1 - Math.pow(.7, k)})`; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]; r.t -= k;
      if (r.jet) { for (let j = small() ? 2 : 3; j--;) add(r.x, r.y, rand(-1.4, 1.4), -rand(6, Math.max(8, H / 62)), rand(30, 50), r.c, 1, .24); }
      else { r.x += r.vx * k; r.y += r.vy * k; add(r.x, r.y, rand(-.3, .3), rand(.4, 1.6), rand(10, 24), 1, r.z, .03); }
      if (r.t <= 0) { if (!r.jet) explode(r.x, r.y, r.c, r.z); rockets.splice(i, 1); }
    }
    const paths = new Map(), tips = new Path2D(); let n = 0; const drag = Math.pow(DRAG, k);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i]; p.life -= k; if (p.life <= 0) continue; parts[n++] = p;
      p.vx *= drag; p.vy = p.vy * drag + p.g * k; p.x += p.vx * k; p.y += p.vy * k;
      const f = p.life / p.max; if (f < .3 && Math.random() < .45) continue;
      const key = p.c * 12 + p.z * 4 + Math.min(3, f * 5 | 0);
      let path = paths.get(key); if (!path) paths.set(key, path = new Path2D());
      path.moveTo(p.x - p.vx * 1.6, p.y - p.vy * 1.6); path.lineTo(p.x, p.y);
      if (p.z === 2 && f > .35 && i % 2) tips.rect(p.x - .8, p.y - .8, 1.6, 1.6);
    }
    parts.length = n;
    for (const [key, path] of paths) { const d = DEPTH[(key % 12) / 4 | 0]; ctx.strokeStyle = COLORS[key / 12 | 0]; ctx.lineWidth = d.w; ctx.globalAlpha = d.a * (.3 + (key % 4) * .23); ctx.stroke(path); }
    ctx.globalAlpha = 1; ctx.fillStyle = "#fff"; ctx.fill(tips);
    if (n || rockets.length) raf = requestAnimationFrame(draw); else { raf = 0; ctx.clearRect(0, 0, W, H); }
  }
  function jets() {
    const near = roofs && roofs[2];
    for (const side of [0, 1]) { const list = near && near.filter(r => side ? r.x > W * .7 : r.x < W * .3); if (list && list.length) { const r = pick(list); fountain(r.x, r.y); } else fountain(W * (side ? .93 : .07)); }
  }
  // Sin pausas: un cohete tras otro, escalonados por distancia (así nunca hay demasiados a la vez)
  const ORDER = [0, 1, 0, 2, 1, 0, 1, 2];
  function auto(paused = () => false) {
    clearTimeout(autoT);
    const next = () => {
      if (!document.hidden && !paused()) {
        launch(undefined, undefined, ORDER[turn % ORDER.length]);
        if (turn % 9 === 0) jets();
        turn++;
      }
      autoT = setTimeout(next, (small() ? 620 : 430) + rand(0, 220));
    };
    next();
  }
  function show(total = 8) {
    for (let i = 0; i < total; i++) setTimeout(() => launch(undefined, undefined, ORDER[i % ORDER.length]), i * 220);
    jets();
  }
  return {launch, fountain, auto, show, setRoofs: r => { roofs = r; }, stop: () => clearTimeout(autoT), stats: () => ({chispas: parts.length, activo: !!raf})};
})();
