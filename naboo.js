"use strict";
/* Naboo: el paisaje en bucle y sus tres lugares (carta, fotos del año que cierra e intercambio de droides).
   Los textos y las fotos llegan cifrados en anio.json; aquí no se escribe nada personal. */
const Naboo = (() => {
  const RATIO = {naboo: 16 / 9, prado: 1920 / 1066, luke: 1920 / 1138, boda: 1920 / 854};
  const COUPLE = {x: .44, y: .79};   // dónde está la pareja dentro del paisaje
  const MESES = ["julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const preload = () => { new Image().src = "viaje/naboo-cuadro.webp"; };

  const CSS = `
  .nb{position:absolute;inset:0;overflow:hidden;background:#000;font-family:Georgia,serif;color:#fff;touch-action:none}
  .nb .sc{position:absolute;inset:0;display:none}.nb .sc.on{display:block;animation:nbin .7s}
  @keyframes nbin{from{opacity:0}}@keyframes nbflip{from{transform:rotateY(90deg)}}
  .nb video{position:absolute;max-width:none;object-fit:cover}
  .nb .pan{position:absolute;left:0;top:0;will-change:transform}.nb .pan video{left:0;top:0;width:100%;height:100%}
  .nb .ui{position:absolute;transform-origin:0 0;pointer-events:none}.nb .ui>*{pointer-events:auto;position:absolute}
  .nb button{font-family:Georgia,serif;font-weight:400;color:#e8c36a;background:rgba(6,8,12,.82);border:2px solid #e8c36a;min-height:0;padding:0;cursor:pointer}
  .nb .hid{display:none!important}
  .nb .ar{width:88px;height:88px;border-radius:50%;display:grid;place-content:center}.nb .ar svg{width:46px;height:46px}
  .nb .pill{border-radius:40px;padding:13px 26px;font-size:23px;white-space:nowrap}
  .nb .tag{background:rgba(6,8,12,.82);border:1.5px solid #e8c36a;border-radius:14px;padding:7px 16px;font-size:21px;white-space:nowrap}
  .nb .t{left:50%;transform:translateX(-50%);top:14px;background:rgba(6,8,12,.82);border:1.5px solid #e8c36a;border-radius:16px;padding:8px 28px;text-align:center;white-space:nowrap}
  .nb .t b{display:block;color:#e8c36a;font-size:30px;font-weight:400}.nb .t span{font-size:18px}
  .nb .couple{position:absolute;transform:translate(-50%,-50%);border-radius:50%;background:none;border:2px solid #e8c36a;box-shadow:0 0 30px #e8c36a}
  .nb .couple+.tag{position:absolute;transform:translateX(-50%);font-size:15px;padding:4px 12px}
  .nb .letter{display:flex;flex-direction:column;background:#f3ead6;color:#2a2014;border:3px double #a8843c;border-radius:8px;box-shadow:0 20px 50px #000c;touch-action:pan-y}
  .nb .letter div{overflow:auto;white-space:pre-line;line-height:1.55;touch-action:pan-y}
  .nb .photo{display:flex;flex-direction:column;border-radius:4px;background:#f6f1e6;color:#222;border:0;transform:rotate(-2deg);box-shadow:0 18px 40px #000b;text-align:center}
  .nb .photo .im{position:relative;flex:1;min-height:0;background:#2b3240;overflow:hidden}
  .nb .photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
  .nb .photo .fr{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(10,12,18,.82);color:#f4ecd8;font-size:21px;line-height:1.45;font-style:italic;white-space:pre-line;overflow:auto}
  .nb .photo .m{font-size:28px;font-style:italic;margin-top:12px}.nb .photo .d{font-size:18px;color:#7a5a12;min-height:1.3em}
  .nb .card{border-radius:18px;background:linear-gradient(170deg,#1b1a17,#050505);border:3px solid #e8c36a;box-shadow:0 0 0 5px #0c0b09,0 0 0 7px #8a6a24,0 24px 60px #000e;text-align:center;display:flex;flex-direction:column;align-items:center;padding:16px 10px;cursor:pointer;animation:nbin .6s}
  .nb .card::after{content:"";position:absolute;inset:9px;border:1px solid #8a6a24;border-radius:10px;pointer-events:none}
  .nb .who{color:#e8c36a;font-size:13px;letter-spacing:2px;text-transform:uppercase}
  .nb .back{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;font-size:19px}
  .nb .seal{width:40%;aspect-ratio:1;border-radius:50%;border:2px solid #e8c36a;box-shadow:inset 0 0 0 9px #0c0b09,inset 0 0 0 11px #8a6a24}
  .nb .front{display:none;flex-direction:column;align-items:center;width:100%;animation:nbflip .6s}
  .nb .open .back{display:none}.nb .open .front{display:flex}
  .nb .fig{display:flex;align-items:flex-end;justify-content:center;margin:10px 0 6px}
  .nb .name{color:#e8c36a;font-size:28px;letter-spacing:4px}.nb .card p{font-size:18px;line-height:1.35;font-style:italic;padding:6px 6px 0}

  .nb.land .arL{left:26px;top:310px}.nb.land .arR{right:26px;top:310px}
  .nb.land .tagL{left:16px;top:410px}.nb.land .tagR{right:16px;top:410px}
  .nb.land .home{left:26px;top:612px}
  .nb.land .open-l{left:50%;transform:translateX(-50%);top:632px}
  .nb.land .close-l{left:50%;transform:translateX(-50%);top:652px}
  .nb.land .letter{left:340px;top:70px;width:600px;height:565px;padding:34px 48px;font-size:25px}
  .nb.land .photo{left:110px;top:118px;width:440px;height:500px;padding:18px 18px 12px}
  .nb.land .prev{left:80px;top:648px}.nb.land .count{left:292px;top:655px}.nb.land .next{left:390px;top:648px}
  .nb.land .lhome{right:26px;top:600px}.nb.land .swap{right:30px;top:636px}
  .nb.land .card{top:122px;width:264px;height:500px}.nb.land .c1{left:694px}.nb.land .c2{left:986px}
  .nb.land .fig{height:250px}.nb.land .fig .c{height:250px}.nb.land .fig .r{height:155px}
  .nb.land .count-down{right:34px;top:650px;font-size:19px}
  .nb.land .back-l{left:14px;top:703px;font-size:14px;padding:2px 9px}.nb.land .back-r{right:14px;top:691px;font-size:14px;padding:2px 9px}
  .nb.port .back-l,.nb.port .back-r{display:none}

  .nb.port .t{top:66px;padding:6px 18px}.nb.port .t b{font-size:24px}.nb.port .t span{font-size:14px}
  .nb.port .ar{width:58px;height:58px}.nb.port .ar svg{width:30px;height:30px}
  .nb.port .arL{left:10px;top:400px}.nb.port .arR{right:10px;top:400px}
  .nb.port .tag{font-size:15px;padding:5px 10px}.nb.port .tagL{left:8px;top:466px}.nb.port .tagR{right:8px;top:466px}
  .nb.port .couple+.tag{font-size:15px}
  .nb.port .home{left:16px;top:772px;width:54px;height:54px}
  .nb.port .pill{font-size:17px;padding:11px 16px}
  .nb.port .open-l,.nb.port .close-l{left:50%;transform:translateX(-50%);top:440px}.nb.port .close-l{top:706px}
  .nb.port .letter{left:16px;top:140px;width:358px;height:550px;padding:24px 22px;font-size:19px}
  .nb.port .photo{left:45px;top:384px;width:300px;height:326px;padding:12px 12px 8px}.nb.port .photo .m{font-size:22px;margin-top:6px}.nb.port .photo .d{font-size:14px}.nb.port .photo .fr{font-size:17px}
  .nb.port .prev{left:12px;top:730px}.nb.port .count{left:170px;top:737px}.nb.port .next{right:12px;top:730px}
  .nb.port .lhome{left:16px;top:786px;width:54px;height:54px}
  .nb.port .swap{left:50%;transform:translateX(-50%);top:420px}
  .nb.port .card{top:356px;width:172px;height:360px;padding:14px 8px}.nb.port .c1{left:14px}.nb.port .c2{left:204px}
  .nb.port .who{font-size:10px;letter-spacing:1px}.nb.port .back{font-size:14px}
  .nb.port .fig{height:180px}.nb.port .fig .c{height:180px}.nb.port .fig .r{height:112px}
  .nb.port .name{font-size:21px}.nb.port .card p{font-size:13.5px}
  .nb.port .count-down{left:50%;transform:translateX(-50%);top:732px;width:340px;white-space:normal;text-align:center}
  `;
  const chev = d => `<svg viewBox="0 0 24 24" fill="none" stroke="#e8c36a" stroke-width="2.6" stroke-linecap="round"><path d="${d < 0 ? "M15 4l-8 8 8 8" : "M9 4l8 8-8 8"}"/></svg>`;
  const video = n => `<video data-n="${n}" muted loop playsinline preload="auto" poster="viaje/${n}-cuadro.webp" src="viaje/${n}.mp4"></video>`;
  const card = (cls, who, hint, img, size, name) => `<div class="card ${cls} hid" role="button" tabindex="0"><div class="back"><div class="seal"></div><div class="who">${who}</div><div>${hint}</div></div><div class="front"><div class="who">${who}</div><div class="fig"><img class="${size}" src="viaje/${img}.webp" alt="${name}"></div><div class="name">${name}</div><p></p></div></div>`;

  function open(root, stopped, {data = {}, photo = async () => null} = {}) {
    root.textContent = ""; root.style.cursor = "auto";
    if (!document.getElementById("nbcss")) { const st = document.createElement("style"); st.id = "nbcss"; st.textContent = CSS; document.head.append(st); }
    const nb = document.createElement("div"); nb.className = "nb"; root.append(nb);
    nb.innerHTML = `
    <div class="sc s-naboo"><div class="zoom" style="position:absolute;inset:0"><div class="pan">${video("naboo")}<button class="couple" type="button" aria-label="Tócanos"></button><div class="tag">Tócanos</div></div></div>
      <div class="ui"><div class="t"><b>Naboo</b><span>El punto de partida</span></div>
      <button class="ar arL" type="button" data-go="luke" aria-label="Cierre de 2026">${chev(-1)}</button><div class="tag tagL">Cierre de 2026</div>
      <button class="ar arR" type="button" data-go="boda" aria-label="Inicio de 2027">${chev(1)}</button><div class="tag tagR">Inicio de 2027</div></div></div>
    <div class="sc s-prado">${video("prado")}<div class="ui">
      <button class="pill open-l" type="button">Abrir la carta</button>
      <button class="ar home" type="button" data-go="naboo" aria-label="Volver a Naboo">${chev(-1)}</button><div class="tag back-l">Volver a Naboo</div>
      <div class="letter hid"><div></div></div><button class="pill close-l hid" type="button">Cerrar carta</button></div></div>
    <div class="sc s-luke">${video("luke")}<div class="ui"><div class="t"><b>Cierre de 2026</b><span>Dos soles, como nosotros dos</span></div>
      <button class="photo" type="button"><div class="im"><img alt="" class="hid"><div class="fr hid"></div></div><div class="m"></div><div class="d"></div></button>
      <button class="pill prev" type="button">Mes anterior</button><div class="tag count"></div><button class="pill next" type="button">Mes siguiente</button>
      <button class="ar lhome" type="button" data-go="naboo" aria-label="Volver a Naboo">${chev(1)}</button><div class="tag back-r">Volver a Naboo</div></div></div>
    <div class="sc s-boda">${video("boda")}<div class="ui"><div class="t"><b>Inicio de 2027</b><span>Nuestro intercambio de droides</span></div>
      <button class="pill swap" type="button">Intercambiar droides</button>
      ${card("c1", "De Bebo para Beba", "Toca para recibirlo", "c3po", "c", "C-3PO")}${card("c2", "De Beba para Bebo", "Toca para entregarlo", "r2d2", "r", "R2-D2")}
      <div class="tag count-down hid"></div>
      <button class="ar home" type="button" data-go="naboo" aria-label="Volver a Naboo">${chev(-1)}</button><div class="tag back-l">Volver a Naboo</div></div></div>`;
    const $ = s => nb.querySelector(s), all = s => [...nb.querySelectorAll(s)];
    all("video").forEach(v => { v.muted = true; });

    // fecha en que empezaron (la pone él en el panel); sin ella no hay días ni aniversario
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(data.inicio || ""), day = m ? +m[3] : 0, first = m ? +m[2] - 7 : 0;
    $(".c1 p").textContent = data.c3po || ""; $(".c2 p").textContent = data.r2 || "";
    $(".letter div").textContent = data.carta || "";
    const countDown = () => {
      if (!m) return "";
      const when = Date.parse(`${+m[1] + 1}-${m[2]}-${m[3]}T00:00:00-05:00`), left = Math.ceil((when - Math.max(Date.now(), TARGET)) / 864e5);
      const d = new Date(when).toLocaleDateString("es-PE", {day: "numeric", month: "long", timeZone: "America/Lima"});
      return left > 0 ? `Faltan ${left} días para nuestro primer aniversario, ${d}` : "";
    };

    /* fotos de julio a diciembre */
    let i = 0, told = false;
    const phrase = () => ((data.frases || {})["mes" + (i + 7)] || "").trim();
    async function month() {
      const here = i, img = $(".photo img");
      $(".photo .m").textContent = m && i >= first ? `${day} de ${MESES[i]}` : cap(MESES[i]);
      const n = i - first; $(".photo .d").textContent = !m || n < 0 ? "" : n === 0 ? "Nuestro primer día juntos" : `Cumplimos ${n} ${n === 1 ? "mes" : "meses"}`;
      $(".count").textContent = `${i + 1} de 6`; $(".prev").classList.toggle("hid", !i); $(".next").classList.toggle("hid", i === 5);
      img.classList.add("hid"); say(false);
      const src = await photo("mes" + (i + 7)).catch(() => null);
      if (here !== i) return;
      if (src) { img.src = src; img.classList.remove("hid"); } else say(true);
    }
    function say(on) { told = on && !!phrase(); const f = $(".photo .fr"); f.textContent = phrase(); f.classList.toggle("hid", !told); }
    $(".photo").onclick = () => say(!told || $(".photo img").classList.contains("hid"));
    $(".prev").onclick = () => { i = Math.max(0, i - 1); month(); };
    $(".next").onclick = () => { i = Math.min(5, i + 1); month(); };

    /* carta y tarjetas */
    const letter = on => { $(".letter").classList.toggle("hid", !on); $(".close-l").classList.toggle("hid", !on); $(".open-l").classList.toggle("hid", on || !(data.carta || "").trim()); $(".s-prado .home").classList.toggle("hid", on); $(".s-prado .back-l").classList.toggle("hid", on); };
    const cards = on => { all(".card").forEach(c => { c.classList.toggle("hid", !on); c.classList.remove("open"); }); $(".swap").classList.toggle("hid", on); const t = countDown(); $(".count-down").textContent = t; $(".count-down").classList.toggle("hid", !on || !t); };
    $(".open-l").onclick = () => letter(true); $(".close-l").onclick = () => letter(false);
    $(".swap").onclick = () => cards(true);
    all(".card").forEach(c => { c.onclick = () => c.classList.add("open"); c.onkeydown = e => { if (e.key === "Enter" || e.key === " ") c.onclick(); }; });

    /* tamaño: horizontal llena la pantalla; vertical muestra cada escena completa a lo ancho */
    let W, H, w, h, x = 0, dir = 1, drag = null, idle = 0, scene = "naboo";
    const pan = $(".pan"), zoom = $(".zoom");
    const clamp = n => Math.max(0, Math.min(w - W, n));
    const place = () => { pan.style.transform = `translateX(${-x}px)`; };
    function size() {
      W = nb.clientWidth || innerWidth; H = nb.clientHeight || innerHeight;
      const port = H > W * 1.1, dw = port ? 390 : 1280, dh = port ? 844 : 720, k = Math.min(W / dw, H / dh), ox = (W - dw * k) / 2, oy = (H - dh * k) / 2;
      nb.classList.toggle("port", port); nb.classList.toggle("land", !port);
      all(".ui").forEach(u => Object.assign(u.style, {width: dw + "px", height: dh + "px", left: ox + "px", top: oy + "px", transform: `scale(${k})`}));
      all(".sc>video").forEach(v => {
        const r = RATIO[v.dataset.n];
        Object.assign(v.style, port ? {left: ox + "px", top: oy + (v.dataset.n === "prado" ? 200 : 140) * k + "px", width: dw * k + "px", height: dw * k / r + "px"} : {left: "0", top: "0", width: "100%", height: "100%"});
        v.style.objectPosition = v.dataset.n === "luke" ? "center 60%" : "center";
      });
      w = Math.max(W, H * RATIO.naboo); h = w / RATIO.naboo;
      Object.assign(pan.style, {width: w + "px", height: h + "px", top: (H - h) * .75 + "px"});
      const b = $(".couple"), bw = w * .11, bh = h * .2;
      Object.assign(b.style, {left: w * COUPLE.x + "px", top: h * COUPLE.y + "px", width: bw + "px", height: bh + "px"});
      Object.assign($(".couple+.tag").style, {left: w * COUPLE.x + "px", top: h * COUPLE.y + bh / 2 + 4 + "px"});
      // en el celular se empieza mirando a la pareja
      x = clamp(W < w * .7 ? w * COUPLE.x - W / 2 : (w - W) / 2); place();
    }
    const play = () => all("video").forEach(v => { if (!stopped() && v.closest(".sc.on")) v.play().catch(() => {}); else v.pause(); });
    function go(s) {
      scene = s; all(".sc").forEach(e => e.classList.toggle("on", e.classList.contains("s-" + s)));
      zoom.getAnimations().forEach(a => a.cancel()); letter(false); cards(false);
      if (s === "luke") { i = 0; month(); }
      play();
    }
    all("[data-go]").forEach(b => { b.onclick = () => go(b.dataset.go); });
    $(".couple").onclick = async () => {
      zoom.style.transformOrigin = `${w * COUPLE.x - x}px ${(H - h) * .75 + h * COUPLE.y}px`;
      await zoom.animate([{transform: "scale(1)"}, {transform: "scale(3.2)"}], {duration: 900, easing: "ease-in", fill: "forwards"}).finished.catch(() => {});
      go("prado");
    };
    pan.onpointerdown = e => { if (e.target.closest("button")) return; drag = {x: e.clientX, from: x}; pan.setPointerCapture(e.pointerId); play(); };
    pan.onpointermove = e => { if (drag) { x = clamp(drag.from - (e.clientX - drag.x)); place(); } };
    pan.onpointerup = pan.onpointercancel = () => { drag = null; idle = 4; };

    addEventListener("resize", size); size(); go("naboo");
    document.addEventListener("visibilitychange", play);
    let last = 0, was = false;
    const loop = now => {
      const still = stopped(), dt = last && !still ? Math.min(.05, (now - last) / 1000) : 0; last = now;
      if (still !== was) { was = still; play(); }
      idle = Math.max(0, idle - dt);
      // paseo lento de lado a lado, solo cuando la pantalla recorta mucho (nunca se acerca)
      if (dt && scene === "naboo" && !drag && !idle && W < w * .7) { x += dir * 14 * dt; if (x <= 0 || x >= w - W) { dir = x <= 0 ? 1 : -1; x = clamp(x); } place(); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  return {preload, open};
})();
