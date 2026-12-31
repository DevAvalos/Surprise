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
  .nb .hid,.nb .gone{display:none!important}
  .nb .ar{width:88px;height:88px;border-radius:50%;display:grid;place-content:center}.nb .ar svg{width:46px;height:46px}
  .nb .pill{border-radius:40px;padding:13px 26px;font-size:23px;white-space:nowrap}
  .nb .tag{background:rgba(6,8,12,.82);border:1.5px solid #e8c36a;border-radius:14px;padding:7px 16px;font-size:21px;white-space:nowrap}
  .nb .t{left:50%;transform:translateX(-50%);top:14px;background:rgba(6,8,12,.82);border:1.5px solid #e8c36a;border-radius:16px;padding:8px 28px;text-align:center;white-space:nowrap}
  .nb .t b{display:block;color:#e8c36a;font-size:30px;font-weight:400}.nb .t span{font-size:18px}
  .nb .couple{position:absolute;background:none;border:0;border-radius:40%;padding:0;cursor:pointer}
  .nb .sil{position:absolute;pointer-events:none;opacity:0;transition:opacity .35s}
  .nb .pan:has(.couple:hover) .sil,.nb .pan:has(.touch:hover) .sil,.nb .couple:focus-visible~.sil{opacity:1}
  @media (hover:none){.nb .sil{animation:nbpulse 2.2s ease-in-out infinite}}
  @keyframes nbpulse{0%,100%{opacity:.25}50%{opacity:.95}}
  .nb button.touch{position:absolute;transform:translateX(-50%);border-radius:40px;padding:11px 30px;font-size:19px;font-weight:700;letter-spacing:.06em;color:#1c1403;background:linear-gradient(135deg,#ffdf7e,#c8941a);border:2px solid #fff3c4;box-shadow:0 0 22px rgba(255,210,90,.65),0 6px 18px #000a;white-space:nowrap}
  .nb .photo,.nb .story{box-shadow:0 18px 40px #000b}
  .nb .photo{display:flex;flex-direction:column;border-radius:4px;background:#f6f1e6;color:#222;transform:rotate(-2deg);text-align:center}
  .nb .photo .im{position:relative;flex:1;min-height:0;background:#1d2433;overflow:hidden;display:flex;align-items:center;justify-content:center}
  .nb .photo .im svg{width:70%}
  .nb .photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#1d2433}
  .nb .photo .m{font-size:26px;font-style:italic;margin-top:10px}
  .nb .story{display:flex;flex-direction:column;justify-content:center;gap:10px;text-align:center;background:linear-gradient(170deg,rgba(27,26,23,.94),rgba(5,5,5,.94));border:2px solid #e8c36a;border-radius:16px;padding:22px 20px;animation:nbin .6s}
  .nb .story h3{color:#e8c36a;font-size:28px;font-weight:400;line-height:1.2}.nb .story hr{width:90px;margin:0 auto;border:0;border-top:2px solid #e8c36a}
  .nb .story p{font-size:19px;line-height:1.5;white-space:pre-line;overflow:auto;min-height:0;touch-action:pan-y}
  .nb .poster{display:flex;flex-direction:column;align-items:center;gap:12px;background:linear-gradient(170deg,#1b1a17,#050505);border:3px solid #e8c36a;border-radius:16px;box-shadow:0 0 0 5px #0c0b09,0 0 0 7px #8a6a24,0 24px 60px #000e;padding:14px;transform-origin:50% 0;animation:nbdrop .9s cubic-bezier(.3,1.25,.5,1)}
  @keyframes nbdrop{from{translate:0 -760px;rotate:-5deg}}
  .nb .poster img{width:100%;border-radius:6px;max-height:420px;object-fit:contain}
  .nb .poster span{color:#e8c36a;font-size:22px;letter-spacing:.08em}
  .nb .env{position:relative;cursor:pointer;perspective:1200px;filter:drop-shadow(0 20px 40px #000c);animation:nbin .5s}
  .nb .env i{position:absolute;inset:0;border-radius:10px}
  .nb .env .eb{background:linear-gradient(160deg,#a51d2e,#6e1220)}
  .nb .env .pp{inset:8% 6%;background:#fbf6ea;border-radius:6px;transition:transform .9s cubic-bezier(.3,1.2,.5,1) .5s}
  .nb .env .ef{background:linear-gradient(160deg,#c0283a,#7d1525);clip-path:polygon(0 0,50% 52%,100% 0,100% 100%,0 100%);z-index:3}
  .nb .env .fl{bottom:42%;background:linear-gradient(180deg,#d63a4c,#9e1c2c);clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top;transition:transform .7s,z-index 0s .35s;z-index:4}
  .nb .env b{position:absolute;left:50%;top:50%;width:66px;height:66px;margin:-33px 0 0 -33px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9a8,#c89536 60%,#8a5f1d);z-index:5;display:grid;place-items:center;color:#5a3c10;font-size:28px;transition:.4s}
  .nb .env.open .fl{transform:rotateX(180deg);z-index:1}.nb .env.open b{transform:scale(0) rotate(90deg);opacity:0}.nb .env.open .pp{transform:translateY(-55%)}
  .nb .letter{display:flex;flex-direction:column;align-items:center;gap:10px;background:#fbf6ea;color:#2a241c;border:3px double #a8843c;border-radius:12px;box-shadow:0 30px 60px #000c;animation:nbrise .8s cubic-bezier(.2,.9,.2,1)}
  @keyframes nbrise{from{opacity:0;transform:translateY(60px) scale(.9)}}
  .nb .letter svg{width:150px;flex:none}
  .nb .letter div{overflow:auto;white-space:pre-line;line-height:1.45;width:100%;text-align:center;font-family:"Great Vibes",Georgia,cursive;touch-action:pan-y}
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
  .nb.land .home{left:36px;top:576px}.nb.land .lhome{right:36px;top:576px}
  .nb.land .back-l{left:80px;transform:translateX(-50%);top:674px;font-size:15px;padding:3px 10px}.nb.land .back-r{right:80px;transform:translateX(50%);top:674px;font-size:15px;padding:3px 10px}
  .nb.land .open-l,.nb.land .swap{right:36px;top:592px}
  .nb.land .env{left:430px;top:300px;width:420px;height:270px}
  .nb.land .letter{left:340px;top:44px;width:600px;height:586px;padding:26px 44px;font-size:36px}
  .nb.land .close-l{left:50%;transform:translateX(-50%);top:646px}
  .nb.land .photo{left:56px;top:124px;width:360px;height:470px;padding:16px 16px 10px}
  .nb.land .story{left:446px;top:150px;width:330px;height:420px}
  .nb.land .meses{left:416px;top:636px;gap:18px}
  .nb.land .card{top:122px;width:264px;height:500px}.nb.land .c1{left:694px}.nb.land .c2{left:986px}
  .nb.land .fig{height:250px}.nb.land .fig .c{height:250px}.nb.land .fig .r{height:155px}
  .nb.land .count-down{right:36px;top:652px;font-size:19px}
  .nb.land .ours{left:420px;top:642px}
  .nb.land .poster{left:524px;top:104px;width:720px}

  .nb.port .t{top:66px;padding:6px 18px}.nb.port .t b{font-size:24px}.nb.port .t span{font-size:14px}
  .nb.port .ar{width:58px;height:58px}.nb.port .ar svg{width:30px;height:30px}
  .nb.port .arL{left:10px;top:400px}.nb.port .arR{right:10px;top:400px}
  .nb.port .tag{font-size:15px;padding:5px 10px}.nb.port .tagL{left:8px;top:466px}.nb.port .tagR{right:8px;top:466px}
  .nb.port .home{left:16px;top:776px}.nb.port .lhome{right:16px;top:776px}
  .nb.port .back-l,.nb.port .back-r{display:none}
  .nb.port .pill{font-size:17px;padding:11px 18px}
  .nb.port .open-l,.nb.port .swap{left:50%;transform:translateX(-50%);top:440px}
  .nb.port .env{left:45px;top:420px;width:300px;height:195px}
  .nb.port .letter{left:14px;top:126px;width:362px;height:580px;padding:18px 18px;font-size:29px}
  .nb.port .close-l{left:50%;transform:translateX(-50%);top:726px}
  .nb.port .photo{left:72px;top:384px;width:246px;height:218px;padding:9px 9px 6px}.nb.port .photo .m{font-size:17px;margin-top:4px}
  .nb.port .story{left:16px;top:612px;width:358px;height:110px;padding:8px 12px;gap:4px}.nb.port .story h3{font-size:19px}.nb.port .story hr{display:none}.nb.port .story p{font-size:14px;line-height:1.35}
  .nb.port .meses{left:50%;top:732px;gap:8px}
  .nb.port .card{top:356px;width:172px;height:360px;padding:14px 8px}.nb.port .c1{left:14px}.nb.port .c2{left:204px}
  .nb.port .who{font-size:10px;letter-spacing:1px}.nb.port .back{font-size:14px}
  .nb.port .fig{height:180px}.nb.port .fig .c{height:180px}.nb.port .fig .r{height:112px}
  .nb.port .name{font-size:21px}.nb.port .card p{font-size:13.5px}
  .nb.port .count-down{left:50%;transform:translateX(-50%);top:728px;width:340px;white-space:normal;text-align:center}
  .nb.port .ours{left:50%;transform:translateX(-50%);top:786px;font-size:15px;padding:9px 16px}
  .nb.port .poster{left:12px;top:350px;width:366px}

  .nb .meses{position:absolute;transform:translateX(-50%);display:flex;align-items:center}
  /* el botón que no toca queda invisible pero ocupa su sitio, así el contador no se mueve */
  .nb .meses .pill.hid{display:block!important;visibility:hidden}
  .nb .vol{position:absolute;z-index:3;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));display:flex;gap:8px;align-items:center}
  .nb .vol button{width:46px;height:46px;border-radius:50%;display:grid;place-content:center}.nb .vol svg{width:24px;height:24px}
  .nb .vol input{width:96px;accent-color:#e8c36a;touch-action:pan-x}
  `;
  const SOLES = `<svg viewBox="0 0 200 90" aria-hidden="true"><circle cx="78" cy="42" r="22" fill="#f2c45a"/><circle cx="130" cy="56" r="13" fill="#e8743a"/><path d="M0 72q45-22 95-4t105-2v24H0z" fill="#5a3c2a"/><path d="M62 66a5 5 0 1 1 .1 0m-6 14 3-13h6l3 13zM82 67a5 5 0 1 1 .1 0m-8 13 5-12h6l5 12z" fill="#1c130d"/></svg>`;
  const speaker = off => `<svg viewBox="0 0 24 24" fill="none" stroke="#e8c36a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/>${off ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>'}</svg>`;
  const TITLES = ["El día que empezamos", "Primer mes juntos", "Segundo mes juntos", "Tercer mes juntos", "Cuarto mes juntos", "Quinto mes juntos"];
  const chev = d => `<svg viewBox="0 0 24 24" fill="none" stroke="#e8c36a" stroke-width="2.6" stroke-linecap="round"><path d="${d < 0 ? "M15 4l-8 8 8 8" : "M9 4l8 8-8 8"}"/></svg>`;
  const video = n => `<video data-n="${n}" muted loop playsinline preload="auto" poster="viaje/${n}-cuadro.webp" src="viaje/${n}.mp4"></video>`;
  const card = (cls, who, hint, img, size, name) => `<div class="card ${cls} hid" role="button" tabindex="0"><div class="back"><div class="seal"></div><div class="who">${who}</div><div>${hint}</div></div><div class="front"><div class="who">${who}</div><div class="fig"><img class="${size}" src="viaje/${img}.webp" alt="${name}"></div><div class="name">${name}</div><p></p></div></div>`;

  function open(root, stopped, {data = {}, photo = async () => null, music = null, preview = false} = {}) {
    root.textContent = ""; root.style.cursor = "auto";
    if (!document.getElementById("nbcss")) { const st = document.createElement("style"); st.id = "nbcss"; st.textContent = CSS; document.head.append(st); }
    const nb = document.createElement("div"); nb.className = "nb"; root.append(nb);
    nb.innerHTML = `
    <div class="sc s-naboo"><div class="zoom" style="position:absolute;inset:0"><div class="pan">${video("naboo")}<button class="couple" type="button" aria-label="Tócanos"></button><img class="sil" alt="" src="viaje/siluetas.webp"><button class="touch" type="button">Tócanos</button></div></div>
      <div class="ui"><div class="t"><b>Naboo</b><span>El punto de partida</span></div>
      <button class="ar arL" type="button" data-go="luke" aria-label="Cierre de 2026">${chev(-1)}</button><div class="tag tagL">Cierre de 2026</div>
      <button class="ar arR" type="button" data-go="boda" aria-label="Inicio de 2027">${chev(1)}</button><div class="tag tagR">Inicio de 2027</div></div></div>
    <div class="sc s-prado">${video("prado")}<div class="ui">
      <button class="pill open-l" type="button">Abrir la carta</button>
      <button class="ar home" type="button" data-go="naboo" aria-label="Volver a Naboo">${chev(-1)}</button><div class="tag back-l">Volver a Naboo</div>
      <div class="env hid" role="button" tabindex="0" aria-label="Abrir el sobre"><i class="eb"></i><i class="pp"></i><i class="ef"></i><i class="fl"></i><b>B</b></div>
      <div class="letter hid">${SOLES}<div></div></div><button class="pill close-l hid" type="button">Cerrar carta</button></div></div>
    <div class="sc s-luke">${video("luke")}<div class="ui"><div class="t"><b>Cierre de 2026</b><span>Dos soles, como nosotros dos</span></div>
      <div class="photo"><div class="im">${SOLES}<img alt="" class="hid"></div><div class="m"></div></div>
      <div class="story"><h3></h3><hr><p></p></div>
      <div class="meses"><button class="pill prev" type="button">Mes anterior</button><div class="tag count"></div><button class="pill next" type="button">Mes siguiente</button></div>
      <button class="ar lhome" type="button" data-go="naboo" aria-label="Volver a Naboo">${chev(1)}</button><div class="tag back-r">Volver a Naboo</div></div></div>
    <div class="sc s-boda">${video("boda")}<div class="ui"><div class="t"><b>Inicio de 2027</b><span>Nuestro intercambio de droides</span></div>
      <button class="pill swap" type="button">Intercambiar droides</button>
      ${card("c1", "De Bebo para Beba", "Toca para recibirlo", "c3po", "c", "C-3PO")}${card("c2", "De Beba para Bebo", "Toca para entregarlo", "r2d2", "r", "R2-D2")}
      <div class="tag count-down hid"></div>
      <button class="pill ours hid" type="button">Nuestra foto</button>
      <div class="poster hid"><img alt="Nosotros"><span>Nosotros dos</span><button class="pill unpost" type="button">Volver a las tarjetas</button></div>
      <button class="ar home" type="button" data-go="naboo" aria-label="Volver a Naboo">${chev(-1)}</button><div class="tag back-l">Volver a Naboo</div></div></div>
    <div class="vol"><input type="range" min="0" max="1" step=".05" value="1" aria-label="Volumen"><button type="button" aria-label="Silenciar o activar la música"></button></div>`;
    const $ = s => nb.querySelector(s), all = s => [...nb.querySelectorAll(s)];
    all("video").forEach(v => { v.muted = true; });

    // fecha en que empezaron (la pone él en el panel); sin ella no hay días ni aniversario
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(data.inicio || ""), day = m ? +m[3] : 0, first = m ? +m[2] - 7 : 0;
    $(".c1 p").textContent = data.c3po || ""; $(".c2 p").textContent = data.r2 || "";
    $(".letter div").textContent = (data.carta || "").trim() || DEFAULT_ANIO.naboo.carta;
    const countDown = () => {
      if (!m) return "";
      const when = Date.parse(`${+m[1] + 1}-${m[2]}-${m[3]}T00:00:00-05:00`), left = Math.ceil((when - Math.max(Date.now(), TARGET)) / 864e5);
      const d = new Date(when).toLocaleDateString("es-PE", {day: "numeric", month: "long", timeZone: "America/Lima"});
      return left > 0 ? `Faltan ${left} días para nuestro primer aniversario, ${d}` : "";
    };

    /* volumen: en Naboo la música no se pausa; se sube, se baja o se silencia */
    const vb = $(".vol button"), vr = $(".vol input");
    const vol = () => { vb.innerHTML = speaker(!!music && (music.muted || !music.volume)); };
    vb.onclick = () => { if (music) { music.muted = !music.muted; if (!music.muted && !music.volume) music.volume = vr.value = 1; music.play().catch(() => {}); } vol(); };
    vr.oninput = () => { if (music) { music.volume = +vr.value; music.muted = false; } vol(); };
    // iPhone no deja cambiar el volumen desde la página: ahí queda solo silenciar
    if (!music) $(".vol").classList.add("hid"); else { music.volume = .5; if (music.volume !== .5) vr.classList.add("hid"); music.volume = 1; }
    vol();

    /* un mes a la vez, de julio a diciembre: foto y lo que pasó */
    let i = 0;
    async function month() {
      const here = i, img = $(".photo img"), n = m ? i - first : i, text = ((data.frases || {})["mes" + (i + 7)] || "").trim();
      $(".photo .m").textContent = m && i >= first ? `${day} de ${MESES[i]}` : cap(MESES[i]);
      $(".story h3").textContent = TITLES[n] || cap(MESES[i]);
      const p = $(".story p"); p.textContent = text || (preview ? "Aquí va lo que pasó este mes. Escríbelo en tu panel." : ""); p.scrollTop = 0;
      $(".count").textContent = `${i + 1} de 6`; $(".prev").classList.toggle("hid", !i); $(".next").classList.toggle("hid", i === 5);
      img.classList.add("hid");
      const src = await photo("mes" + (i + 7)).catch(() => null);
      if (here === i && src) { img.src = src; img.classList.remove("hid"); }
    }
    $(".prev").onclick = () => { i = Math.max(0, i - 1); month(); };
    $(".next").onclick = () => { i = Math.min(5, i + 1); month(); };

    /* la carta: sobre que se abre y texto que se va escribiendo */
    let typing = 0, wait = 0;
    const full = $(".letter div").textContent;
    const letter = step => {   // 0 cerrada, 1 sobre, 2 leyendo
      clearInterval(typing); clearTimeout(wait);
      const env = $(".env"), box = $(".letter div");
      env.classList.toggle("hid", step !== 1); env.classList.remove("open");
      $(".letter").classList.toggle("hid", step !== 2); $(".close-l").classList.toggle("hid", !step);
      for (const q of [".open-l", ".s-prado .home", ".s-prado .back-l"]) $(q).classList.toggle("hid", !!step);
      if (step === 2) { let n = 0; box.textContent = ""; typing = setInterval(() => { if (stopped()) return; n += 2; box.textContent = full.slice(0, n); box.scrollTop = box.scrollHeight; if (n >= full.length) { clearInterval(typing); box.scrollTop = 0; } }, 45); }
    };
    $(".env").onclick = () => { $(".env").classList.add("open"); wait = setTimeout(() => letter(2), 1500); };
    $(".env").onkeydown = e => { if (e.key === "Enter" || e.key === " ") $(".env").onclick(); };
    $(".open-l").onclick = () => letter(1); $(".close-l").onclick = () => letter(0);

    /* tarjetas y nuestra foto */
    let ours = null;
    const poster = on => { $(".poster").classList.toggle("hid", !on); for (const q of [".c1", ".c2", ".count-down", ".ours"]) $(q).classList.toggle("gone", on); };
    const cards = on => { poster(false); all(".card").forEach(c => { c.classList.toggle("hid", !on); c.classList.remove("open"); }); $(".swap").classList.toggle("hid", on); const t = countDown(); $(".count-down").textContent = t; $(".count-down").classList.toggle("hid", !on || !t); $(".ours").classList.toggle("hid", !on || !ours); };
    photo("boda").then(src => { if (src) { ours = src; $(".poster img").src = src; if (!$(".c1").classList.contains("hid")) $(".ours").classList.remove("hid"); } }).catch(() => {});
    $(".ours").onclick = () => poster(true); $(".unpost").onclick = () => poster(false);
    $(".swap").onclick = () => cards(true);
    all(".card").forEach(c => { c.onclick = () => c.classList.add("open"); c.onkeydown = e => { if (e.key === "Enter" || e.key === " ") c.onclick(); }; });

    /* tamaño: horizontal llena la pantalla; vertical muestra cada escena completa a lo ancho */
    let W, H, w, h, pt = 0, x = 0, dir = 1, drag = null, idle = 0, scene = "naboo";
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
      // en pantallas muy anchas se sube lo justo para que la pareja y su botón queden a la vista
      pt = Math.max(H - h, Math.min((H - h) * .5, H - h * .875 - 70));
      Object.assign(pan.style, {width: w + "px", height: h + "px", top: pt + "px"});
      Object.assign($(".couple").style, {left: w * .388 + "px", top: h * .72 + "px", width: w * .11 + "px", height: h * .155 + "px"});
      Object.assign($(".sil").style, {left: w * 700 / 1920 + "px", top: h * 740 / 1080 + "px", width: w * 300 / 1920 + "px", height: h * 220 / 1080 + "px"});
      Object.assign($(".touch").style, {left: w * COUPLE.x + "px", top: h * .885 + "px"});
      // en el celular se empieza mirando a la pareja
      x = clamp(W < w * .7 ? w * COUPLE.x - W / 2 : (w - W) / 2); place();
    }
    const play = () => all("video").forEach(v => { if (!stopped() && v.closest(".sc.on")) v.play().catch(() => {}); else v.pause(); });
    function go(s) {
      scene = s; all(".sc").forEach(e => e.classList.toggle("on", e.classList.contains("s-" + s)));
      zoom.getAnimations().forEach(a => a.cancel()); letter(0); cards(false);
      if (s === "luke") { i = 0; month(); }
      play();
    }
    all("[data-go]").forEach(b => { b.onclick = () => go(b.dataset.go); });
    $(".couple").onclick = $(".touch").onclick = async () => {
      zoom.style.transformOrigin = `${w * COUPLE.x - x}px ${pt + h * COUPLE.y}px`;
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
