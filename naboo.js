"use strict";
/* Naboo: el paisaje en bucle y sus tres lugares (carta, fotos del año que cierra e intercambio de droides).
   Los textos y las fotos llegan cifrados en anio.json; aquí no se escribe nada personal. */
const Naboo = (() => {
  const RATIO = {naboo: 16 / 9, prado: 1920 / 1066, luke: 1920 / 1138, boda: 1920 / 854};
  const COUPLE = {x: .44, y: .79};   // dónde está la pareja dentro del paisaje
  const MESES = ["julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const cap = s => s[0].toUpperCase() + s.slice(1);
  // los videos se van bajando durante el viaje (de uno en uno), para que Naboo abra ya en movimiento
  const clips = {};
  async function preload() {
    new Image().src = "viaje/naboo-cuadro.webp";
    for (const n of ["naboo", "prado", "luke", "boda"]) {
      try { const r = await fetch(`viaje/${n}.mp4`, {priority: "low"}); if (r.ok) clips[n] = URL.createObjectURL(await r.blob()); } catch (e) {}
      new Image().src = `viaje/${n}-cuadro.webp`;
    }
  }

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
  .nb .story p{font-size:19px;line-height:1.45;white-space:pre-line;overflow:hidden;min-height:0;flex:0 1 auto}
  .nb .poster{display:flex;flex-direction:column;align-items:center;gap:12px;background:linear-gradient(170deg,#1b1a17,#050505);border:3px solid #e8c36a;border-radius:16px;box-shadow:0 0 0 5px #0c0b09,0 0 0 7px #8a6a24,0 24px 60px #000e;padding:14px;transform-origin:50% 0;animation:nbdrop .9s cubic-bezier(.3,1.25,.5,1)}
  @keyframes nbdrop{from{translate:0 -760px;rotate:-5deg}}
  .nb .poster img{width:100%;border-radius:6px;max-height:420px;object-fit:contain}
  .nb .poster span{color:#e8c36a;font-size:22px;letter-spacing:.08em}
  /* sobre y carta de galaxia. Capas: fondo 1, tapa abierta 2, hoja 3, bolsillo 4, tapa cerrada 5, sello 6: la hoja nunca atraviesa la tapa */
  .nb .env{position:relative;cursor:pointer;perspective:1200px;animation:nbin .5s}
  .nb .env i{position:absolute;inset:0}
  .nb .env .eb{background:linear-gradient(160deg,#05060f,#141a40);border:2px solid #8a6a24;border-radius:8px;box-shadow:0 20px 40px #000c;z-index:1}
  .nb .env .pp{inset:8% 6%;background:radial-gradient(1px 1px at 36% 14%,#fffc,transparent),radial-gradient(1.8px 1px at 53% 5%,#cfe3ff,transparent),radial-gradient(1.3px 1px at 13% 77%,#fffc,transparent),radial-gradient(1.8px 1.3px at 95% 66%,#fffc,transparent),radial-gradient(1.3px 1px at 8% 94%,#ffe29a,transparent),radial-gradient(1px 1px at 90% 77%,#fffc,transparent),radial-gradient(1px 1px at 8% 20%,#cfe3ff,transparent),radial-gradient(1px 1.8px at 60% 74%,#fff,transparent),radial-gradient(1px 1px at 65% 36%,#fff,transparent),radial-gradient(1.8px 1px at 67% 71%,#fff,transparent),radial-gradient(1px 1.8px at 35% 12%,#cfe3ff,transparent),radial-gradient(1px 1px at 32% 97%,#ffe29a,transparent),radial-gradient(1.8px 1.8px at 12% 64%,#cfe3ff,transparent),radial-gradient(1px 1px at 12% 79%,#fffc,transparent),radial-gradient(1.3px 1.3px at 86% 91%,#cfe3ff,transparent),radial-gradient(1px 1px at 64% 10%,#ffe29a,transparent),radial-gradient(1.3px 1px at 91% 30%,#ffe29a,transparent),radial-gradient(1.3px 1.3px at 62% 62%,#ffe29a,transparent),radial-gradient(1px 1px at 42% 13%,#ffe29a,transparent),radial-gradient(1px 1.3px at 61% 12%,#ffe29a,transparent),radial-gradient(1.3px 1.8px at 29% 29%,#fff,transparent),radial-gradient(1px 1px at 70% 36%,#cfe3ff,transparent),radial-gradient(1px 1.3px at 17% 93%,#cfe3ff,transparent),radial-gradient(1px 1.8px at 65% 53%,#fff,transparent),radial-gradient(1px 1px at 65% 90%,#ffe29a,transparent),radial-gradient(1.8px 1.3px at 96% 21%,#ffe29a,transparent),radial-gradient(1.3px 1.8px at 43% 18%,#cfe3ff,transparent),radial-gradient(1px 1.3px at 46% 53%,#fff,transparent),radial-gradient(1px 1px at 97% 40%,#cfe3ff,transparent),radial-gradient(1.3px 1px at 53% 52%,#fff,transparent),radial-gradient(1.3px 1.8px at 38% 9%,#cfe3ff,transparent),radial-gradient(1px 1px at 87% 39%,#fffc,transparent),radial-gradient(1px 1.3px at 58% 68%,#cfe3ff,transparent),radial-gradient(1px 1.3px at 57% 6%,#ffe29a,transparent),radial-gradient(60% 40% at 18% 22%,rgba(120,80,200,.32),transparent),radial-gradient(55% 45% at 85% 78%,rgba(40,130,190,.28),transparent),linear-gradient(165deg,#10163a,#05060f 70%);border:2px solid #e8c36a;border-radius:8px;z-index:3;transition:transform .6s cubic-bezier(.3,1.15,.5,1) .45s}
  .nb .env .ef{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 420 270' preserveAspectRatio='none'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%231d2658'/%3E%3Cstop offset='1' stop-color='%23070a1c'/%3E%3C/linearGradient%3E%3CclipPath id='c'%3E%3Cpath d='M2 2 210 142 418 2V268H2Z'/%3E%3C/clipPath%3E%3C/defs%3E%3Cpath d='M2 2 210 142 418 2V268H2Z' fill='url(%23g)'/%3E%3Cg clip-path='url(%23c)'%3E%3Ccircle cx='139' cy='46' r='0.8' fill='%23fff' opacity='0.90'/%3E%3Ccircle cx='46' cy='156' r='2' fill='%23fff' opacity='0.47'/%3E%3Ccircle cx='183' cy='26' r='0.8' fill='%23ffe29a' opacity='0.48'/%3E%3Ccircle cx='236' cy='249' r='2' fill='%23fff' opacity='0.77'/%3E%3Ccircle cx='168' cy='256' r='0.8' fill='%23fff' opacity='0.61'/%3E%3Ccircle cx='66' cy='38' r='1' fill='%23fff' opacity='0.51'/%3E%3Ccircle cx='239' cy='56' r='0.8' fill='%23fff' opacity='0.76'/%3E%3Ccircle cx='258' cy='134' r='2' fill='%23ffe29a' opacity='0.88'/%3E%3Ccircle cx='196' cy='243' r='1' fill='%23cfe3ff' opacity='0.59'/%3E%3Ccircle cx='81' cy='206' r='0.8' fill='%23cfe3ff' opacity='0.74'/%3E%3Ccircle cx='362' cy='193' r='1' fill='%23fff' opacity='0.51'/%3E%3Ccircle cx='177' cy='200' r='1' fill='%23ffe29a' opacity='0.68'/%3E%3Ccircle cx='397' cy='28' r='2' fill='%23cfe3ff' opacity='0.64'/%3E%3Ccircle cx='149' cy='134' r='1.4' fill='%23fff' opacity='0.91'/%3E%3Ccircle cx='390' cy='128' r='0.8' fill='%23fff' opacity='0.85'/%3E%3Ccircle cx='133' cy='155' r='1.4' fill='%23cfe3ff' opacity='0.84'/%3E%3Ccircle cx='366' cy='96' r='1.4' fill='%23cfe3ff' opacity='0.54'/%3E%3Ccircle cx='55' cy='23' r='1' fill='%23fff' opacity='0.86'/%3E%3Ccircle cx='169' cy='241' r='1.4' fill='%23fff' opacity='0.54'/%3E%3Ccircle cx='170' cy='79' r='1' fill='%23ffe29a' opacity='0.93'/%3E%3Ccircle cx='120' cy='113' r='1' fill='%23ffe29a' opacity='0.98'/%3E%3Ccircle cx='69' cy='53' r='1' fill='%23fff' opacity='0.46'/%3E%3Ccircle cx='344' cy='54' r='1' fill='%23fff' opacity='0.53'/%3E%3Ccircle cx='224' cy='163' r='1' fill='%23fff' opacity='0.83'/%3E%3Ccircle cx='216' cy='165' r='0.8' fill='%23ffe29a' opacity='0.94'/%3E%3Ccircle cx='323' cy='230' r='2' fill='%23ffe29a' opacity='0.67'/%3E%3Ccircle cx='167' cy='130' r='1.4' fill='%23fff' opacity='0.55'/%3E%3Ccircle cx='406' cy='120' r='0.8' fill='%23cfe3ff' opacity='0.78'/%3E%3Ccircle cx='49' cy='152' r='2' fill='%23fff' opacity='0.97'/%3E%3Ccircle cx='256' cy='26' r='1' fill='%23ffe29a' opacity='0.53'/%3E%3Ccircle cx='110' cy='96' r='1' fill='%23ffe29a' opacity='0.52'/%3E%3Ccircle cx='351' cy='260' r='1.4' fill='%23ffe29a' opacity='0.72'/%3E%3Ccircle cx='43' cy='34' r='1' fill='%23cfe3ff' opacity='0.71'/%3E%3Ccircle cx='288' cy='139' r='1' fill='%23cfe3ff' opacity='0.53'/%3E%3Ccircle cx='227' cy='15' r='2' fill='%23cfe3ff' opacity='0.99'/%3E%3Ccircle cx='357' cy='185' r='1' fill='%23cfe3ff' opacity='0.95'/%3E%3Ccircle cx='152' cy='65' r='2' fill='%23cfe3ff' opacity='0.80'/%3E%3Ccircle cx='256' cy='208' r='1' fill='%23fff' opacity='0.90'/%3E%3Ccircle cx='307' cy='66' r='2' fill='%23ffe29a' opacity='0.65'/%3E%3Ccircle cx='20' cy='15' r='1' fill='%23ffe29a' opacity='0.59'/%3E%3Ccircle cx='288' cy='251' r='1.4' fill='%23cfe3ff' opacity='0.98'/%3E%3Ccircle cx='155' cy='64' r='1' fill='%23ffe29a' opacity='0.56'/%3E%3Ccircle cx='91' cy='167' r='2' fill='%23fff' opacity='0.71'/%3E%3Ccircle cx='272' cy='211' r='0.8' fill='%23fff' opacity='0.95'/%3E%3Ccircle cx='324' cy='199' r='1.4' fill='%23fff' opacity='0.69'/%3E%3Ccircle cx='265' cy='30' r='1.4' fill='%23ffe29a' opacity='0.67'/%3E%3C/g%3E%3Cpath d='M2 2 210 142 418 2V268H2Z' fill='none' stroke='%23e8c36a' stroke-width='2.5' stroke-linejoin='round'/%3E%3C/svg%3E") center/100% 100% no-repeat;z-index:4}
  .nb .env .fl{bottom:42%;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 420 270' preserveAspectRatio='none'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%232b2f6e'/%3E%3Cstop offset='1' stop-color='%230d1030'/%3E%3C/linearGradient%3E%3CclipPath id='c'%3E%3Cpath d='M2 2H418L210 154Z'/%3E%3C/clipPath%3E%3C/defs%3E%3Cpath d='M2 2H418L210 154Z' fill='url(%23g)'/%3E%3Cg clip-path='url(%23c)'%3E%3Ccircle cx='391' cy='192' r='1' fill='%23fff' opacity='0.47'/%3E%3Ccircle cx='247' cy='126' r='1' fill='%23ffe29a' opacity='0.81'/%3E%3Ccircle cx='150' cy='147' r='1' fill='%23fff' opacity='0.46'/%3E%3Ccircle cx='400' cy='173' r='2' fill='%23fff' opacity='0.69'/%3E%3Ccircle cx='360' cy='218' r='1' fill='%23fff' opacity='0.59'/%3E%3Ccircle cx='126' cy='69' r='2' fill='%23cfe3ff' opacity='0.59'/%3E%3Ccircle cx='177' cy='41' r='1' fill='%23ffe29a' opacity='0.81'/%3E%3Ccircle cx='337' cy='139' r='2' fill='%23fff' opacity='0.74'/%3E%3Ccircle cx='219' cy='13' r='1.4' fill='%23fff' opacity='0.78'/%3E%3Ccircle cx='322' cy='46' r='1' fill='%23ffe29a' opacity='0.79'/%3E%3Ccircle cx='57' cy='24' r='2' fill='%23ffe29a' opacity='0.88'/%3E%3Ccircle cx='51' cy='150' r='1' fill='%23fff' opacity='0.60'/%3E%3Ccircle cx='320' cy='137' r='2' fill='%23fff' opacity='0.87'/%3E%3Ccircle cx='377' cy='121' r='2' fill='%23fff' opacity='0.83'/%3E%3Ccircle cx='191' cy='143' r='1.4' fill='%23fff' opacity='0.83'/%3E%3Ccircle cx='362' cy='247' r='1' fill='%23fff' opacity='0.91'/%3E%3Ccircle cx='63' cy='39' r='1.4' fill='%23cfe3ff' opacity='0.49'/%3E%3Ccircle cx='105' cy='27' r='1' fill='%23fff' opacity='0.94'/%3E%3Ccircle cx='70' cy='190' r='1' fill='%23fff' opacity='0.59'/%3E%3Ccircle cx='63' cy='127' r='0.8' fill='%23ffe29a' opacity='0.94'/%3E%3Ccircle cx='74' cy='178' r='1' fill='%23fff' opacity='0.84'/%3E%3Ccircle cx='410' cy='111' r='1.4' fill='%23fff' opacity='0.65'/%3E%3Ccircle cx='45' cy='101' r='1' fill='%23ffe29a' opacity='0.69'/%3E%3Ccircle cx='15' cy='92' r='2' fill='%23cfe3ff' opacity='0.73'/%3E%3Ccircle cx='34' cy='258' r='1' fill='%23fff' opacity='0.50'/%3E%3Ccircle cx='118' cy='238' r='1' fill='%23cfe3ff' opacity='0.87'/%3E%3Ccircle cx='339' cy='224' r='1' fill='%23ffe29a' opacity='0.53'/%3E%3Ccircle cx='379' cy='153' r='1' fill='%23fff' opacity='0.60'/%3E%3Ccircle cx='331' cy='55' r='0.8' fill='%23cfe3ff' opacity='0.97'/%3E%3Ccircle cx='264' cy='212' r='0.8' fill='%23fff' opacity='0.49'/%3E%3Ccircle cx='357' cy='123' r='1' fill='%23ffe29a' opacity='0.96'/%3E%3Ccircle cx='116' cy='41' r='2' fill='%23fff' opacity='0.97'/%3E%3Ccircle cx='400' cy='75' r='1' fill='%23fff' opacity='0.96'/%3E%3Ccircle cx='262' cy='143' r='1' fill='%23cfe3ff' opacity='0.70'/%3E%3Ccircle cx='280' cy='77' r='0.8' fill='%23cfe3ff' opacity='0.47'/%3E%3Ccircle cx='15' cy='136' r='1' fill='%23ffe29a' opacity='0.59'/%3E%3Ccircle cx='189' cy='175' r='1.4' fill='%23ffe29a' opacity='0.75'/%3E%3Ccircle cx='367' cy='254' r='1' fill='%23fff' opacity='0.99'/%3E%3Ccircle cx='146' cy='219' r='1' fill='%23ffe29a' opacity='0.99'/%3E%3Ccircle cx='405' cy='221' r='0.8' fill='%23fff' opacity='0.79'/%3E%3Ccircle cx='363' cy='117' r='0.8' fill='%23fff' opacity='0.82'/%3E%3Ccircle cx='162' cy='137' r='1' fill='%23fff' opacity='0.83'/%3E%3Ccircle cx='26' cy='55' r='1' fill='%23ffe29a' opacity='0.45'/%3E%3Ccircle cx='155' cy='92' r='2' fill='%23cfe3ff' opacity='0.58'/%3E%3Ccircle cx='398' cy='87' r='1' fill='%23fff' opacity='0.45'/%3E%3Ccircle cx='162' cy='129' r='2' fill='%23fff' opacity='0.59'/%3E%3C/g%3E%3Cpath d='M2 2H418L210 154Z' fill='none' stroke='%23e8c36a' stroke-width='2.5' stroke-linejoin='round'/%3E%3C/svg%3E") center/100% 100% no-repeat;transform-origin:50% 0;transition:transform .5s ease-in-out,z-index 0s .25s;z-index:5}
  .nb .env b{position:absolute;left:50%;top:55%;width:66px;height:66px;margin:-33px 0 0 -33px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9a8,#c89536 60%,#8a5f1d);z-index:6;display:grid;place-items:center;color:#5a3c10;font-size:28px;transition:.25s}
  .nb .env.open .fl{transform:rotateX(180deg);z-index:2}.nb .env.open b{transform:scale(0);opacity:0}.nb .env.open .pp{transform:translateY(-44%)}
  .nb .letter{display:flex;flex-direction:column;align-items:center;gap:4px;background:radial-gradient(1px 1px at 36% 14%,#fffc,transparent),radial-gradient(1.8px 1px at 53% 5%,#cfe3ff,transparent),radial-gradient(1.3px 1px at 13% 77%,#fffc,transparent),radial-gradient(1.8px 1.3px at 95% 66%,#fffc,transparent),radial-gradient(1.3px 1px at 8% 94%,#ffe29a,transparent),radial-gradient(1px 1px at 90% 77%,#fffc,transparent),radial-gradient(1px 1px at 8% 20%,#cfe3ff,transparent),radial-gradient(1px 1.8px at 60% 74%,#fff,transparent),radial-gradient(1px 1px at 65% 36%,#fff,transparent),radial-gradient(1.8px 1px at 67% 71%,#fff,transparent),radial-gradient(1px 1.8px at 35% 12%,#cfe3ff,transparent),radial-gradient(1px 1px at 32% 97%,#ffe29a,transparent),radial-gradient(1.8px 1.8px at 12% 64%,#cfe3ff,transparent),radial-gradient(1px 1px at 12% 79%,#fffc,transparent),radial-gradient(1.3px 1.3px at 86% 91%,#cfe3ff,transparent),radial-gradient(1px 1px at 64% 10%,#ffe29a,transparent),radial-gradient(1.3px 1px at 91% 30%,#ffe29a,transparent),radial-gradient(1.3px 1.3px at 62% 62%,#ffe29a,transparent),radial-gradient(1px 1px at 42% 13%,#ffe29a,transparent),radial-gradient(1px 1.3px at 61% 12%,#ffe29a,transparent),radial-gradient(1.3px 1.8px at 29% 29%,#fff,transparent),radial-gradient(1px 1px at 70% 36%,#cfe3ff,transparent),radial-gradient(1px 1.3px at 17% 93%,#cfe3ff,transparent),radial-gradient(1px 1.8px at 65% 53%,#fff,transparent),radial-gradient(1px 1px at 65% 90%,#ffe29a,transparent),radial-gradient(1.8px 1.3px at 96% 21%,#ffe29a,transparent),radial-gradient(1.3px 1.8px at 43% 18%,#cfe3ff,transparent),radial-gradient(1px 1.3px at 46% 53%,#fff,transparent),radial-gradient(1px 1px at 97% 40%,#cfe3ff,transparent),radial-gradient(1.3px 1px at 53% 52%,#fff,transparent),radial-gradient(1.3px 1.8px at 38% 9%,#cfe3ff,transparent),radial-gradient(1px 1px at 87% 39%,#fffc,transparent),radial-gradient(1px 1.3px at 58% 68%,#cfe3ff,transparent),radial-gradient(1px 1.3px at 57% 6%,#ffe29a,transparent),radial-gradient(60% 40% at 18% 22%,rgba(120,80,200,.32),transparent),radial-gradient(55% 45% at 85% 78%,rgba(40,130,190,.28),transparent),linear-gradient(165deg,#10163a,#05060f 70%);color:#f6eed9;border:3px double #e8c36a;border-radius:12px;box-shadow:0 30px 60px #000c,0 0 40px rgba(120,140,255,.25);animation:nbrise .6s cubic-bezier(.2,.9,.2,1)}
  @keyframes nbrise{from{opacity:0;transform:translateY(60px) scale(.9)}}
  .nb .letter svg{width:100px;flex:none}
  .nb .letter div{flex:1;min-height:0;overflow:hidden;width:100%;display:flex;flex-direction:column;justify-content:center;white-space:pre-line;line-height:1.3;text-align:center;font-family:"Great Vibes",Georgia,cursive;text-shadow:0 1px 3px #000}
  .nb .letter i{font-style:normal;visibility:hidden}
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
  .nb.land .letter{left:240px;top:20px;width:800px;height:614px;padding:20px 40px}
  .nb.land .close-l{left:50%;transform:translateX(-50%);top:646px}
  .nb.land .photo{left:56px;top:124px;width:360px;height:470px;padding:16px 16px 10px}
  .nb.land .story{left:446px;top:150px;width:330px;height:420px}
  .nb.land .meses{left:416px;top:636px;gap:18px}
  .nb.land .card{top:122px;width:264px;height:500px}.nb.land .c1{left:694px}.nb.land .c2{left:986px}
  .nb.land .fig{height:250px}.nb.land .fig .c{height:250px}.nb.land .fig .r{height:155px}
  .nb.land .count-down{right:36px;top:652px;font-size:19px}
  .nb.land .ours{left:420px;top:642px}.nb.land .swap.stow{right:auto;left:170px;top:642px}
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
  .nb.port .letter{left:8px;top:80px;width:374px;height:638px;padding:14px 12px}
  .nb.port .close-l{left:50%;transform:translateX(-50%);top:726px}
  .nb.port .photo{left:80px;top:378px;width:230px;height:196px;padding:9px 9px 6px}.nb.port .photo .m{font-size:17px;margin-top:4px}
  .nb.port .story{left:12px;top:580px;width:366px;height:138px;padding:8px 12px;gap:4px}.nb.port .story h3{font-size:19px}.nb.port .story hr{display:none}.nb.port .story p{font-size:15px;line-height:1.3}
  .nb.port .meses{left:50%;top:724px;gap:8px}
  .nb.port .card{top:356px;width:172px;height:360px;padding:14px 8px}.nb.port .c1{left:14px}.nb.port .c2{left:204px}
  .nb.port .who{font-size:10px;letter-spacing:1px}.nb.port .back{font-size:14px}
  .nb.port .fig{height:180px}.nb.port .fig .c{height:180px}.nb.port .fig .r{height:112px}
  .nb.port .name{font-size:21px}.nb.port .card p{font-size:13.5px}
  .nb.port .count-down{left:50%;transform:translateX(-50%);top:728px;width:340px;white-space:normal;text-align:center}
  .nb.port .ours{right:12px;top:786px;font-size:14px;padding:10px 16px}
  .nb.port .swap.stow{left:84px;transform:none;top:786px;font-size:14px;padding:10px 16px}
  .nb.port .poster{left:12px;top:350px;width:366px}

  .nb .meses{position:absolute;transform:translateX(-50%);display:flex;align-items:center}
  /* el botón que no toca queda invisible pero ocupa su sitio, así el contador no se mueve */
  .nb .meses .pill.hid{display:block!important;visibility:hidden}
  .nb .girar{display:none}
  .nb.port .girar{display:block;left:50%;transform:translateX(-50%);top:520px;width:330px;text-align:center;color:#b9ab86;font-size:15px}
  .nb button.quit{position:absolute;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));font-size:14px;padding:8px 16px;min-height:44px;opacity:.75}
  /* celular echado: solo el botón de silencio, y cartel y tarjetas un poco más abajo */
  .nb.tight .vol input{display:none}.nb.land.tight .poster,.nb.land.tight .card{top:136px}
  .nb .vol{position:absolute;z-index:3;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));display:flex;gap:8px;align-items:center}
  .nb .vol button{width:46px;height:46px;border-radius:50%;display:grid;place-content:center}.nb .vol svg{width:24px;height:24px}
  .nb .vol input{width:96px;accent-color:#e8c36a;touch-action:pan-x}
  `;
  const SOLES = `<svg viewBox="0 0 200 90" aria-hidden="true"><circle cx="78" cy="42" r="22" fill="#f2c45a"/><circle cx="130" cy="56" r="13" fill="#e8743a"/><path d="M0 72q45-22 95-4t105-2v24H0z" fill="#5a3c2a"/><path d="M62 66a5 5 0 1 1 .1 0m-6 14 3-13h6l3 13zM82 67a5 5 0 1 1 .1 0m-8 13 5-12h6l5 12z" fill="#1c130d"/></svg>`;
  const speaker = off => `<svg viewBox="0 0 24 24" fill="none" stroke="#e8c36a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/>${off ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>'}</svg>`;
  const TITLES = ["El día que empezamos", "Primer mes juntos", "Segundo mes juntos", "Tercer mes juntos", "Cuarto mes juntos", "Quinto mes juntos"];
  const chev = d => `<svg viewBox="0 0 24 24" fill="none" stroke="#e8c36a" stroke-width="2.6" stroke-linecap="round"><path d="${d < 0 ? "M15 4l-8 8 8 8" : "M9 4l8 8-8 8"}"/></svg>`;
  const video = n => `<video data-n="${n}" muted loop playsinline preload="auto" poster="viaje/${n}-cuadro.webp" src="${clips[n] || `viaje/${n}.mp4`}"></video>`;
  const card = (cls, who, hint, img, size, name) => `<div class="card ${cls} hid" role="button" tabindex="0"><div class="back"><div class="seal"></div><div class="who">${who}</div><div>${hint}</div></div><div class="front"><div class="who">${who}</div><div class="fig"><img class="${size}" src="viaje/${img}.webp" alt="${name}"></div><div class="name">${name}</div><p></p></div></div>`;

  // achica la letra hasta que el texto entre completo (nunca sale barra para desplazar)
  const fit = (el, max, min) => { let s = max; el.style.fontSize = s + "px"; while (s > min && el.scrollHeight > el.clientHeight) el.style.fontSize = --s + "px"; };

  function open(root, stopped, {data = {}, photo = async () => null, music = null, preview = false, exit = null} = {}) {
    root.textContent = ""; root.style.cursor = "auto";
    if (!document.getElementById("nbcss")) { const st = document.createElement("style"); st.id = "nbcss"; st.textContent = CSS; document.head.append(st); }
    const nb = document.createElement("div"); nb.className = "nb"; root.append(nb);
    nb.innerHTML = `
    <div class="sc s-naboo"><div class="zoom" style="position:absolute;inset:0"><div class="pan">${video("naboo")}<button class="couple" type="button" aria-label="Tócanos"></button><img class="sil" alt="" src="viaje/siluetas.webp"><button class="touch" type="button">Tócanos</button></div></div>
      <div class="ui"><div class="t"><b>Naboo</b><span>El punto de partida</span></div>
      <button class="ar arL" type="button" data-go="luke" aria-label="Cierre de 2026">${chev(-1)}</button><div class="tag tagL">Cierre de 2026</div>
      <button class="ar arR" type="button" data-go="boda" aria-label="Inicio de 2027">${chev(1)}</button><div class="tag tagR">Inicio de 2027</div></div><button class="pill quit" type="button">Salir</button></div>
    <div class="sc s-prado">${video("prado")}<div class="ui">
      <button class="pill open-l" type="button">Abrir la carta</button><div class="girar">Gira tu celular para verlo en grande</div>
      <button class="ar home" type="button" data-go="naboo" aria-label="Volver a Naboo">${chev(-1)}</button><div class="tag back-l">Volver a Naboo</div>
      <div class="env hid" role="button" tabindex="0" aria-label="Abrir el sobre"><i class="eb"></i><i class="pp"></i><i class="ef"></i><i class="fl"></i><b>B</b></div>
      <div class="letter hid">${SOLES}<div></div></div><button class="pill close-l hid" type="button">Cerrar carta</button></div></div>
    <div class="sc s-luke">${video("luke")}<div class="ui"><div class="t"><b>Cierre de 2026</b><span>Dos soles, como nosotros dos</span></div>
      <div class="photo"><div class="im">${SOLES}<img alt="" class="hid"></div><div class="m"></div></div>
      <div class="story"><h3></h3><hr><p></p></div>
      <div class="meses"><button class="pill prev" type="button">Mes anterior</button><div class="tag count"></div><button class="pill next" type="button">Mes siguiente</button></div>
      <button class="ar lhome" type="button" data-go="naboo" aria-label="Volver a Naboo">${chev(1)}</button><div class="tag back-r">Volver a Naboo</div></div></div>
    <div class="sc s-boda">${video("boda")}<div class="ui"><div class="t"><b>Inicio de 2027</b><span>Nuestro intercambio de droides</span></div>
      <button class="pill swap" type="button">Intercambiar droides</button><div class="girar">Gira tu celular para verlo en grande</div>
      ${card("c1", "De Bebo para Beba", "Toca para recibirlo", "c3po", "c", "C-3PO")}${card("c2", "De Beba para Bebo", "Toca para entregarlo", "r2d2", "r", "R2-D2")}
      <div class="tag count-down hid"></div>
      <button class="pill ours hid" type="button">Nuestra foto</button>
      <div class="poster hid"><img alt="Nosotros"><span>Nosotros dos</span><button class="pill unpost" type="button">Volver a las tarjetas</button></div>
      <button class="ar home" type="button" data-go="naboo" aria-label="Volver a Naboo">${chev(-1)}</button><div class="tag back-l">Volver a Naboo</div></div></div>
    <div class="vol"><input type="range" min="0" max="1" step=".05" value="1" aria-label="Volumen"><button type="button" aria-label="Silenciar o activar la música"></button></div>`;
    const $ = s => nb.querySelector(s), all = s => [...nb.querySelectorAll(s)];
    all("video").forEach(v => { v.muted = true; });
    if (exit) $(".quit").onclick = exit; else $(".quit").classList.add("hid");

    // fecha en que empezaron (la pone él en el panel); sin ella no hay días ni aniversario
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(data.inicio || ""), day = m ? +m[3] : 0, first = m ? +m[2] - 7 : 0;
    $(".c1 p").textContent = data.c3po || ""; $(".c2 p").textContent = data.r2 || "";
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
    if (!music) $(".vol").classList.add("hid"); else { const v0 = music.volume; music.volume = .5; if (music.volume !== .5) vr.classList.add("hid"); music.volume = v0; vr.value = v0; }
    vol();

    /* un mes a la vez, de julio a diciembre: foto y lo que pasó */
    let i = 0;
    async function month() {
      const here = i, img = $(".photo img"), n = m ? i - first : i, text = ((data.frases || {})["mes" + (i + 7)] || "").trim();
      $(".photo .m").textContent = m && i >= first ? `${day} de ${MESES[i]}` : cap(MESES[i]);
      $(".story h3").textContent = TITLES[n] || cap(MESES[i]);
      const p = $(".story p"); p.textContent = text || (preview ? "Aquí va lo que pasó este mes. Escríbelo en tu panel." : ""); fit(p, nb.classList.contains("port") ? 15 : 20, 11);
      $(".count").textContent = `${i + 1} de 6`; $(".prev").classList.toggle("hid", !i); $(".next").classList.toggle("hid", i === 5);
      img.classList.add("hid");
      const src = await photo("mes" + (i + 7)).catch(() => null);
      if (here === i && src) { img.src = src; img.classList.remove("hid"); }
    }
    $(".prev").onclick = () => { i = Math.max(0, i - 1); month(); };
    $(".next").onclick = () => { i = Math.min(5, i + 1); month(); };
    // en el celular también se pasa de mes deslizando el dedo
    let from = null; const luke = $(".s-luke");
    luke.addEventListener("pointerdown", e => { from = e.pointerType === "mouse" || e.target.closest("button") ? null : [e.clientX, e.clientY]; });
    luke.addEventListener("pointerup", e => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) $(dx < 0 ? ".next" : ".prev").click(); });
    luke.style.touchAction = "none";

    /* la carta: sobre que se abre y texto que se va escribiendo */
    let typing = 0, wait = 0;
    // sin renglones en blanco entre párrafos, para que la letra salga grande
    const full = ((data.carta || "").trim() || DEFAULT_ANIO.naboo.carta).replace(/\n\s*\n/g, "\n");
    let read = false;   // ya la vio escribirse: al volver a abrirla sale entera, sin sobre
    const letter = step => {   // 0 cerrada, 1 sobre, 2 leyendo
      clearInterval(typing); clearTimeout(wait);
      const env = $(".env"), box = $(".letter div");
      env.classList.toggle("hid", step !== 1); env.classList.remove("open");
      $(".letter").classList.toggle("hid", step !== 2); $(".close-l").classList.toggle("hid", !step);
      for (const q of [".open-l", ".s-prado .home", ".s-prado .back-l", ".s-prado .girar"]) $(q).classList.toggle("hid", !!step);
      if (step !== 2) return;
      // la hoja ya tiene todo el texto puesto (lo que falta va invisible): así se ajusta el tamaño de letra y nada se mueve
      const done = document.createTextNode(""), rest = document.createElement("i"), line = document.createElement("span");
      line.append(done, rest); box.replaceChildren(line);
      const show = n => { done.data = full.slice(0, n); rest.textContent = full.slice(n); };
      show(read ? full.length : 0); fit(box, 42, 15);
      document.fonts.ready.then(() => fit(box, 42, 15));
      if (read) return;
      read = true;
      let n = 0; const paso = Math.max(3, Math.ceil(full.length / 90));
      typing = setInterval(() => { if (stopped()) return; n += paso; show(n); if (n >= full.length) clearInterval(typing); }, 30);
      box.onclick = () => { n = full.length; };
    };
    $(".env").onclick = () => { $(".env").classList.add("open"); wait = setTimeout(() => letter(2), 1150); };
    $(".env").onkeydown = e => { if (e.key === "Enter" || e.key === " ") $(".env").onclick(); };
    $(".open-l").onclick = () => letter(read ? 2 : 1); $(".close-l").onclick = () => letter(0);

    /* tarjetas y nuestra foto */
    let ours = null;
    const poster = on => { $(".poster").classList.toggle("hid", !on); for (const q of [".c1", ".c2", ".count-down", ".ours", ".swap"]) $(q).classList.toggle("gone", on); };
    // el mismo botón saca las tarjetas y las vuelve a guardar, para ver el fondo
    const cards = on => { poster(false); all(".card").forEach(c => c.classList.toggle("hid", !on)); const b = $(".swap"); b.textContent = on ? "Guardar droides" : "Intercambiar droides"; b.classList.toggle("stow", on); $(".s-boda .girar").classList.toggle("hid", on); const t = countDown(); $(".count-down").textContent = t; $(".count-down").classList.toggle("hid", !on || !t); $(".ours").classList.toggle("hid", !on || !ours); };
    photo("boda").then(src => { if (src) { ours = src; $(".poster img").src = src; if (!$(".c1").classList.contains("hid")) $(".ours").classList.remove("hid"); } }).catch(() => {});
    $(".ours").onclick = () => poster(true); $(".unpost").onclick = () => poster(false);
    const away = async () => {
      const moves = all(".card").map(c => c.animate([{opacity: 1, transform: "none"}, {opacity: 0, transform: "translateX(140px) scale(.7)"}], {duration: 380, easing: "ease-in", fill: "forwards"}));
      await Promise.all(moves.map(a => a.finished)).catch(() => {});
      cards(false); moves.forEach(a => a.cancel());
    };
    $(".swap").onclick = () => $(".swap").classList.contains("stow") ? away() : cards(true);
    all(".card").forEach(c => { c.onclick = () => c.classList.add("open"); c.onkeydown = e => { if (e.key === "Enter" || e.key === " ") c.onclick(); }; });

    /* tamaño: horizontal llena la pantalla; vertical muestra cada escena completa a lo ancho */
    let W, H, w, h, pt = 0, x = 0, dir = 1, drag = null, idle = 0, scene = "naboo";
    const pan = $(".pan"), zoom = $(".zoom");
    const clamp = n => Math.max(0, Math.min(w - W, n));
    const place = () => { pan.style.transform = `translateX(${-x}px)`; };
    function size() {
      W = nb.clientWidth || innerWidth; H = nb.clientHeight || innerHeight;
      const port = H > W * 1.1, dw = port ? 390 : 1280, dh = port ? 844 : 720;
      // en vertical se deja libre la franja de arriba (volumen): el título nunca queda debajo
      const k = port ? Math.min(W / dw, (H - 62) / 776) : Math.min(W / dw, H / dh), ox = (W - dw * k) / 2, oy = port ? Math.max((H - dh * k) / 2, 62 - 66 * k) : (H - dh * k) / 2;
      nb.classList.toggle("tight", !port && k < .8);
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
      Object.assign($(".touch").style, {left: w * COUPLE.x + "px", top: Math.min(h * .885, H - pt - 56) + "px"});
      // en el celular se empieza mirando a la pareja
      x = clamp(W < w * .7 ? w * COUPLE.x - W / 2 : (w - W) / 2); place();
    }
    const play = () => all("video").forEach(v => { if (!stopped() && v.closest(".sc.on")) v.play().catch(() => {}); else v.pause(); });
    function go(s) {
      scene = s; all(".sc").forEach(e => e.classList.toggle("on", e.classList.contains("s-" + s)));
      zoom.getAnimations().forEach(a => a.cancel()); letter(0); all(".card").forEach(c => c.classList.remove("open")); cards(false);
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
      if (dt && scene === "naboo" && !drag && !idle && W < w * .7) {
        // va y viene solo mientras la pareja se ve entera: al llegar a taparla, regresa
        const m = w * .012, a = clamp(w * .521 + m - W), b = clamp(w * .364 - m), min = Math.min(a, b), max = Math.max(a, b);
        if (x < min - 1) dir = 1; else if (x > max + 1) dir = -1;   // si ella la arrastró lejos, vuelve sin saltos
        const out = x < min - 1 || x > max + 1; x = clamp(x + dir * (out ? 60 : 14) * dt);
        if (!out && (x <= min || x >= max)) { dir = x <= min ? 1 : -1; x = Math.max(min, Math.min(max, x)); }
        place();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  return {preload, open};
})();
