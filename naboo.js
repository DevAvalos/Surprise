"use strict";
/* El paisaje de Naboo: una foto fija (sin zoom) a la que solo se le mueven el agua, el río, el pasto y las nubes.
   Como todo sale de fórmulas del tiempo, nunca "vuelve a empezar" ni da saltos. */
const Naboo = (() => {
  const IW = 1920, IH = 816;
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  let art = null;
  const preload = () => art || (art = Promise.all([load("viaje/naboo-paisaje.webp"), load("viaje/naboo-mascara.png")]));

  const VERT = `attribute vec2 p; uniform vec4 v; varying vec2 uv;
    void main(){ uv = v.xy + (p * vec2(.5, -.5) + .5) * v.zw; gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `precision highp float;
    uniform sampler2D foto, masc; uniform float t; varying vec2 uv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
    void main(){
      vec2 px = vec2(1. / 1920., 1. / 816.), P = uv * vec2(1920., 816.);
      vec3 m = texture2D(masc, uv).rgb;
      vec2 q = uv;
      // pasto: ondas de viento, más fuertes cerca
      float gust = n(vec2(P.x / 260. - t * .55, P.y / 110.));
      float near = .35 + 1.1 * smoothstep(.55, 1., uv.y);
      q.x += m.b * near * (sin(t * 2.3 + P.x / 23. + n(P / 31.) * 6.) * (1. + 2.8 * gust)) * px.x;
      q.y += m.b * near * sin(t * 1.9 + P.y / 17. + P.x / 41.) * .7 * px.y;
      // rio: ondas
      q += m.g * vec2(n(vec2(P.x / 17. + t * 1.3, P.y / 5. - t)) - .5, n(vec2(P.x / 23. - t, P.y / 4. + t * .8)) - .5) * vec2(7., 3.5) * px;
      vec3 c = texture2D(foto, q).rgb;
      // nubes: se deshacen y rehacen muy despacio
      float sky = smoothstep(.37, .25, uv.y) * step(c.g * .93, c.b) * (1. - m.r);
      if (sky > 0.) {
        vec2 d = vec2(n(P / 130. + vec2(t * .07, 0.)) - .5, n(P / 110. - vec2(0., t * .06)) - .5) * 14. + vec2(sin(t * .045) * 14., 0.);
        vec3 s = texture2D(foto, uv + d * px).rgb;
        c = mix(c, s, sky * step(s.g * .93, s.b));
      }
      // cascadas: el agua cae (dos capas que se relevan, así no se nota el ciclo)
      if (m.r > .02) {
        float len = 34., sp = 1.15 + .25 * n(vec2(P.x / 40., 0.));
        float a = fract(t * sp), b = fract(a + .5);
        vec2 ua = uv - vec2(0., (a - .5) * len) * px, ub = uv - vec2(0., (b - .5) * len) * px;
        float wa = 1. - abs(2. * a - 1.), wb = 1. - abs(2. * b - 1.);
        vec3 w = (texture2D(foto, ua).rgb * wa + texture2D(foto, ub).rgb * wb) / (wa + wb);
        c = mix(c, w, m.r * min(texture2D(masc, ua).r, texture2D(masc, ub).r) * 1.6);
        float hilo = n(vec2(P.x / 3.2, P.y / 26. - t * 5.5)) * .65 + n(vec2(P.x / 7., P.y / 55. - t * 3.6)) * .35;
        c += m.r * (hilo - .5) * .3;
      }
      // brillos sobre el agua
      float l = dot(c, vec3(.3, .6, .1));
      float chispa = pow(n(vec2(P.x / 4. + sin(t * .7) * 3., P.y / 2.5) + t * 2.1), 9.);
      c += m.g * chispa * smoothstep(.25, .6, l) * 1.1;
      // bruma al pie de las cascadas
      float pie = exp(-pow((P.y - 392.) / 20., 2.)) * smoothstep(1420., 1300., P.x);
      float humo = n(vec2(P.x / 55. + t * .35, P.y / 25. + t * .9)) * n(vec2(P.x / 90. - t * .2, P.y / 35. + t * .5));
      c = mix(c, vec3(.82, .9, .92), pie * humo * .55);
      // sombra del viento sobre el prado
      c *= 1. + m.b * (gust - .5) * .2;
      gl_FragColor = vec4(c, 1.);
    }`;

  async function open(root, stopped) {
    const [foto, masc] = await preload();
    root.textContent = "";
    let cv = document.createElement("canvas"); cv.className = "scene"; root.append(cv);
    let gl = cv.getContext("webgl", {antialias: false, preserveDrawingBuffer: true}), uV, uT, ctx = null;
    if (gl) try {
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      [foto, masc].forEach((img, i) => {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        gl.uniform1i(gl.getUniformLocation(prog, i ? "masc" : "foto"), i);
      });
      uV = gl.getUniformLocation(prog, "v"); uT = gl.getUniformLocation(prog, "t");
    } catch (e) { console.warn(e); gl = null; }
    // sin WebGL se ve la foto quieta
    if (!gl) { const c2 = document.createElement("canvas"); c2.className = "scene"; cv.replaceWith(c2); cv = c2; ctx = cv.getContext("2d"); }

    let W, H, vw, vh, x = null, dir = 1, drag = null, idle = 0;
    function size() {
      W = root.clientWidth || innerWidth; H = root.clientHeight || innerHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr;
      // la foto llena la pantalla; lo que sobra a los lados se recorre
      const k = Math.max(W / IW, H / IH); vw = W / k; vh = H / k;
      const couple = vw < IW * .7;   // en el celular se empieza mirando a la pareja
      x = Math.max(0, Math.min(IW - vw, couple ? 1062 - vw / 2 : (IW - vw) / 2));
    }
    addEventListener("resize", size); size();
    cv.style.touchAction = "none";
    cv.onpointerdown = e => { drag = {x: e.clientX, from: x}; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = e => { if (drag) x = Math.max(0, Math.min(IW - vw, drag.from - (e.clientX - drag.x) * vw / W)); };
    cv.onpointerup = cv.onpointercancel = () => { drag = null; idle = 4; };

    const draw = t => {
      if (gl) { gl.viewport(0, 0, cv.width, cv.height); gl.uniform4f(uV, x / IW, (IH - vh) / 2 / IH, vw / IW, vh / IH); gl.uniform1f(uT, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      else ctx.drawImage(foto, x, (IH - vh) / 2, vw, vh, 0, 0, cv.width, cv.height);
    };
    let t = 0, last = 0;
    const loop = now => {
      const dt = last && !stopped() ? Math.min(.05, (now - last) / 1000) : 0; last = now;
      t += dt; idle = Math.max(0, idle - dt);
      // paseo lento de lado a lado, solo cuando la pantalla recorta mucho (nunca se acerca)
      if (!drag && !idle && vw < IW * .7) { x += dir * 16 * dt; if (x <= 0 || x >= IW - vw) { dir = x <= 0 ? 1 : -1; x = Math.max(0, Math.min(IW - vw, x)); } }
      draw(t % 3600);
      requestAnimationFrame(loop);
    };
    draw(0); requestAnimationFrame(loop);
  }
  return {preload, open};
})();
