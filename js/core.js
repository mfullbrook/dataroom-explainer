/* dataroom.ai explainer — core: timing, DOM helpers, motion helpers, background and frame loop.
   One paused GSAP timeline holds every scene; the audio clock seeks it each frame. */
(function () {
  "use strict";
  const D = window.DR_DATA;
  gsap.registerPlugin(MotionPathPlugin, CustomEase);
  CustomEase.create("snap", "0.12,0.9,0.2,1");          // quick out, soft settle
  CustomEase.create("whip", "0.85,0,0.15,1");            // camera whip
  CustomEase.create("glide", "0.45,0,0.2,1");            // long camera glide
  gsap.defaults({ ease: "snap", duration: 0.6 });

  const tl = gsap.timeline({ paused: true });
  const stage = document.getElementById("stage");
  const shakeEl = document.getElementById("shake");
  const DR = (window.DR = { D, tl, stage, TOTAL: D.total, hooks: [], cues: [] });

  /* ---------- deterministic randomness ---------- */
  DR.rand = function (seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  DR.hash = hash;

  /* ---------- timing ---------- */
  const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, "");
  DR.S = (n) => D.scenes[n - 1].start;
  DR.E = (n) => D.scenes[n - 1].start + D.scenes[n - 1].dur;
  DR.W = function (n, word, k = 1) {
    const key = norm(word); let c = 0;
    for (const w of D.scenes[n - 1].words) if (w[0] === key && ++c === k) return w[1];
    throw new Error(`word "${word}" #${k} not in scene ${n}`);
  };
  DR.WE = function (n, word, k = 1) {
    const key = norm(word); let c = 0;
    for (const w of D.scenes[n - 1].words) if (w[0] === key && ++c === k) return w[2];
    throw new Error(`word "${word}" #${k} not in scene ${n}`);
  };

  /* ---------- DOM ---------- */
  const LEN = { x: "left", y: "top", w: "width", h: "height", r: "borderRadius", fs: "fontSize" };
  const ALIAS = { bg: "background", c: "color", z: "zIndex", op: "opacity" };
  DR.h = function (parent, cls, o, html, tag) {
    const e = document.createElement(tag || "div");
    if (cls) e.className = cls;
    if (o) for (const k in o) {
      const v = o[k];
      if (LEN[k]) e.style[LEN[k]] = typeof v === "number" ? v + "px" : v;
      else if (ALIAS[k]) { e.style[ALIAS[k]] = v; if (k === "op" && +v === 0) e.style.visibility = "hidden"; }
      else if (k === "autoAlpha" || k === "opacity") { e.style.opacity = v; if (+v === 0) e.style.visibility = "hidden"; }
      else if (k === "id") e.id = v;
      else e.style[k] = typeof v === "number" && /^(left|top|width|height|right|bottom|fontSize|borderRadius)$/.test(k) ? v + "px" : v;
    }
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  };
  DR.svg = function (parent, o, inner) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const w = o.w, h = o.h;
    s.setAttribute("width", w); s.setAttribute("height", h); s.setAttribute("viewBox", o.world ? `${o.x} ${o.y} ${w} ${h}` : `0 0 ${w} ${h}`);
    s.style.left = (o.x || 0) + "px"; s.style.top = (o.y || 0) + "px";
    if (o.z != null) s.style.zIndex = o.z;
    if (o.cls) s.setAttribute("class", o.cls);
    s.innerHTML = inner || "";
    parent.appendChild(s);
    return s;
  };
  DR.chars = function (el) {
    const txt = el.textContent; el.textContent = "";
    return [...txt].map((c) => {
      const s = document.createElement("span"); s.className = "ch";
      s.textContent = c === " " ? " " : c; el.appendChild(s); return s;
    });
  };
  DR.words = function (el) {
    const parts = el.textContent.split(" "); el.textContent = "";
    return parts.map((p, i) => {
      const s = document.createElement("span"); s.className = "wd"; s.textContent = p; el.appendChild(s);
      if (i < parts.length - 1) el.appendChild(document.createTextNode(" "));
      return s;
    });
  };
  /* gradient that runs across a whole word even when its letters move separately */
  DR.gradChars = function (chars, grad) {
    const p = chars[0].parentElement; const W = p.offsetWidth;
    chars.forEach((c) => {
      c.style.backgroundImage = grad || "var(--grad)";
      c.style.backgroundSize = W + "px 100%";
      c.style.backgroundPosition = -c.offsetLeft + "px 0";
      c.style.webkitBackgroundClip = "text"; c.style.backgroundClip = "text"; c.style.color = "transparent";
    });
  };
  DR.scaleOf = () => DR.stageScale || 1;

  /* ---------- motion helpers (all write into the one timeline) ---------- */
  DR.hide = (els, extra) => gsap.set(els, Object.assign({ autoAlpha: 0 }, extra || {}));
  DR.show = (el, t) => tl.set(el, { display: "block" }, t);
  DR.vanish = (el, t) => tl.set(el, { display: "none" }, t);
  DR.fadeIn = (els, t, d = 0.4, extra) => tl.to(els, Object.assign({ autoAlpha: 1, duration: d, ease: "power2.out" }, extra || {}), t);
  DR.fadeOut = (els, t, d = 0.4, extra) => tl.to(els, Object.assign({ autoAlpha: 0, duration: d, ease: "power2.in" }, extra || {}), t);
  DR.pop = function (els, t, o = {}) {
    gsap.set(els, { autoAlpha: 0, scale: o.from != null ? o.from : 0.2 });
    tl.to(els, { autoAlpha: 1, duration: 0.12, ease: "none", stagger: o.stagger || 0 }, t);
    return tl.to(els, { scale: 1, duration: o.d || 0.55, ease: o.ease || "back.out(2.4)", stagger: o.stagger || 0 }, t);
  };
  DR.draw = function (paths, t, d = 0.6, ease = "power2.inOut", stagger = 0) {
    gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
    return tl.to(paths, { strokeDashoffset: 0, duration: d, ease, stagger }, t);
  };
  DR.undraw = (paths, t, d = 0.5, ease = "power2.in") => tl.to(paths, { strokeDashoffset: -1, duration: d, ease }, t);
  /* letters rise out of a mask line */
  DR.rise = function (chars, t, o = {}) {
    gsap.set(chars, { yPercent: o.from || 170, rotate: o.rot != null ? o.rot : 6, autoAlpha: 1 });
    return tl.to(chars, { yPercent: 0, rotate: 0, duration: o.d || 0.7, ease: o.ease || "expo.out", stagger: o.stagger != null ? o.stagger : 0.025 }, t);
  };
  DR.sink = (chars, t, o = {}) => tl.to(chars, { yPercent: o.to || -175, rotate: -4, duration: o.d || 0.45, ease: "power3.in", stagger: o.stagger != null ? o.stagger : 0.015 }, t);
  /* text that resolves out of noise (deterministic per frame) */
  const GLYPHS = "▚▞▖▗▘▙▛▜▟01#%&@$*+=<>/\\";
  DR.scramble = function (el, finalText, t, d = 0.6, o = {}) {
    const n = finalText.length, proxy = { p: 0 };
    el.textContent = o.keepStart ? finalText : "";
    tl.to(proxy, {
      p: 1, duration: d, ease: "none",
      onUpdate() {
        const p = proxy.p, frame = Math.floor(p * d * 30);
        let s = "";
        for (let i = 0; i < n; i++) {
          const ch = finalText[i];
          if (ch === " ") { s += " "; continue; }
          const reveal = (i + 1) / n;
          if (p >= reveal * 0.85 + 0.15) s += ch;
          else if (p > (i / n) * 0.6) s += GLYPHS[Math.floor(hash(i * 13 + frame) * GLYPHS.length)];
          else s += o.blank ? " " : "";
        }
        el.textContent = p >= 1 ? finalText : s;
      },
    }, t);
  };
  /* type characters into spans; returns the time the last character lands */
  DR.typeOn = function (spans, t, cps) {
    gsap.set(spans, { autoAlpha: 0 });
    spans.forEach((s, i) => tl.set(s, { autoAlpha: 1 }, t + i / cps));
    return t + spans.length / cps;
  };
  /* physics-flavoured landing: fall, squash, recover */
  DR.land = function (el, t, o = {}) {
    const d = o.d || 0.34;
    tl.fromTo(el, { y: o.fromY != null ? o.fromY : -700, autoAlpha: 1 }, { y: 0, autoAlpha: 1, duration: d, ease: "power3.in", immediateRender: false }, t - d);
    tl.to(el, { keyframes: [
      { scaleX: 1.22, scaleY: 0.74, duration: 0.07, ease: "power2.out" },
      { scaleX: 0.94, scaleY: 1.08, duration: 0.14, ease: "power2.inOut" },
      { scaleX: 1, scaleY: 1, duration: 0.3, ease: "elastic.out(1, 0.45)" },
    ] }, t);
  };

  /* ---------- global effects state, tweened like any element ---------- */
  const FX = (DR.FX = {
    shake: 0, flash: 0, streak: 0, speed: 0, grainBoost: 0,
    blobs: [
      { x: 420, y: 280, R: 760, r: 123, g: 97, b: 255, a: 0.34, ax: 90, ay: 60, f: 0.11, p: 0.0 },
      { x: 1520, y: 820, R: 700, r: 255, g: 61, b: 138, a: 0.16, ax: 120, ay: 50, f: 0.08, p: 1.7 },
      { x: 1540, y: 180, R: 560, r: 41, g: 227, b: 255, a: 0.09, ax: 70, ay: 80, f: 0.13, p: 3.1 },
    ],
    bgBase: { r: 7, g: 6, b: 26 },
  });
  DR.shake = function (t, amp = 10, d = 0.45) {
    tl.to(FX, { keyframes: [{ shake: amp, duration: 0.04, ease: "none" }, { shake: 0, duration: d, ease: "power2.out" }] }, t);
  };
  DR.flash = function (t, peak = 0.7, d = 0.45, color) {
    const el = document.getElementById("flash");
    if (color) tl.set(el, { background: color }, t - 0.001);
    tl.to(el, { keyframes: [{ autoAlpha: peak, duration: 0.05, ease: "none" }, { autoAlpha: 0, duration: d, ease: "power2.out" }] }, t);
  };
  DR.mood = function (t, d, list) { list.forEach((m, i) => m && tl.to(FX.blobs[i], Object.assign({ duration: d, ease: "sine.inOut" }, m), t)); };
  DR.cue = function (name, t, vol = 0.4) { DR.cues.push({ name, t: +t.toFixed(3), vol }); };
  DR.onFrame = (fn) => DR.hooks.push(fn);

  /* ---------- camera rig: look at a world point with tilt, yaw, zoom ----------
     el is a 1920x1080 world (transform-style: preserve-3d) inside a perspective parent. */
  DR.rig = function (el, cam) {
    el.style.transformOrigin = "0 0";
    DR.onFrame(() => {
      el.style.transform = `translate3d(960px, 540px, ${cam.z || 0}px) rotateX(${cam.rx}deg) rotateZ(${cam.rz}deg) scale(${cam.s}) translate(${-cam.fx}px, ${-cam.fy}px)`;
    });
    return cam;
  };
  /* billboards: stay upright, facing the camera, at a tweened anchor in world space */
  DR.billboard = function (world, cam, el, anchor) {
    el.style.position = "absolute"; el.style.left = "0"; el.style.top = "0"; el.style.transformOrigin = "0 0";
    world.appendChild(el);
    const inner = el.firstElementChild;
    DR.onFrame(() => {
      el.style.transform = `translate3d(${anchor.x}px, ${anchor.y}px, ${anchor.z || 0}px) rotateZ(${-cam.rz}deg) rotateX(${-cam.rx}deg) scale(${anchor.s == null ? 1 : anchor.s})`;
    });
    return { el, anchor, inner };
  };

  /* ---------- background: aurora + dust (half resolution, deterministic) ---------- */
  const bg = document.getElementById("bg"), bctx = bg.getContext("2d");
  const DUST = Array.from({ length: 130 }, (_, i) => ({ x: hash(i) * 1920, y: hash(i + 500) * 1080, r: 0.6 + hash(i + 900) * 2.2, v: 6 + hash(i + 77) * 22, tw: hash(i + 33) * 6.28, d: hash(i + 211) }));
  function drawBg(t) {
    bctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
    const B = FX.bgBase; bctx.globalCompositeOperation = "source-over";
    bctx.fillStyle = `rgb(${B.r | 0},${B.g | 0},${B.b | 0})`; bctx.fillRect(0, 0, 1920, 1080);
    bctx.globalCompositeOperation = "lighter";
    for (const b of FX.blobs) {
      if (b.a <= 0.002) continue;
      const x = b.x + Math.sin(t * b.f + b.p) * b.ax, y = b.y + Math.cos(t * b.f * 0.8 + b.p) * b.ay;
      const g = bctx.createRadialGradient(x, y, 0, x, y, b.R);
      g.addColorStop(0, `rgba(${b.r | 0},${b.g | 0},${b.b | 0},${b.a})`);
      g.addColorStop(0.55, `rgba(${b.r | 0},${b.g | 0},${b.b | 0},${b.a * 0.35})`);
      g.addColorStop(1, `rgba(${b.r | 0},${b.g | 0},${b.b | 0},0)`);
      bctx.fillStyle = g; bctx.fillRect(x - b.R, y - b.R, b.R * 2, b.R * 2);
    }
    for (const p of DUST) {
      const y = ((p.y - t * p.v) % 1080 + 1080) % 1080, x = p.x + Math.sin(t * 0.3 + p.tw) * 14;
      const a = 0.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * (0.6 + p.d) + p.tw));
      bctx.fillStyle = `rgba(200,195,255,${a * 0.55})`;
      bctx.beginPath(); bctx.arc(x, y, p.r, 0, 6.283); bctx.fill();
    }
    bctx.globalCompositeOperation = "source-over";
  }
  /* ---------- foreground fx: zoom streaks and speed lines ---------- */
  const fxc = document.getElementById("fxc"), fctx = fxc.getContext("2d");
  let fxDirty = false;
  function drawFx(t) {
    if (FX.streak <= 0.001 && FX.speed <= 0.001) { if (fxDirty) { fctx.setTransform(1, 0, 0, 1, 0, 0); fctx.clearRect(0, 0, 960, 540); fxDirty = false; } return; }
    fxDirty = true; fctx.setTransform(0.5, 0, 0, 0.5, 0, 0); fctx.clearRect(0, 0, 1920, 1080);
    fctx.globalCompositeOperation = "lighter";
    if (FX.streak > 0.001) {
      const k = FX.streak;
      for (let i = 0; i < 160; i++) {
        const a = hash(i) * 6.283, r0 = 120 + hash(i + 40) * 700 * (1 - k * 0.5), len = (80 + hash(i + 80) * 520) * k;
        const cx = 960, cy = 540, x0 = cx + Math.cos(a) * r0, y0 = cy + Math.sin(a) * r0, x1 = cx + Math.cos(a) * (r0 + len), y1 = cy + Math.sin(a) * (r0 + len);
        const c = i % 5 === 0 ? "41,227,255" : i % 7 === 0 ? "255,61,138" : "238,235,255";
        fctx.strokeStyle = `rgba(${c},${0.55 * k})`; fctx.lineWidth = 1.5 + hash(i + 3) * 3;
        fctx.beginPath(); fctx.moveTo(x0, y0); fctx.lineTo(x1, y1); fctx.stroke();
      }
    }
    if (FX.speed > 0.001) {
      const k = FX.speed;
      for (let i = 0; i < 70; i++) {
        const y = hash(i + 7) * 1080, len = 200 + hash(i + 9) * 600, v = 2400 + hash(i + 11) * 2400;
        const x = 1920 - (((t * v + hash(i) * 4000) % 3200) - 600);
        fctx.strokeStyle = `rgba(${i % 4 ? "200,195,255" : "41,227,255"},${0.35 * k})`; fctx.lineWidth = 1 + hash(i + 5) * 2.5;
        fctx.beginPath(); fctx.moveTo(x, y); fctx.lineTo(x + len * k, y); fctx.stroke();
      }
    }
    fctx.globalCompositeOperation = "source-over";
  }
  const grain = document.getElementById("grain");
  function frameFx(t) {
    const a = FX.shake;
    if (a > 0.05) {
      const x = a * (Math.sin(t * 91.3) * 0.6 + Math.sin(t * 57.1 + 1.3) * 0.4), y = a * (Math.cos(t * 83.7) * 0.6 + Math.sin(t * 41.9 + 2.1) * 0.4);
      shakeEl.style.transform = `translate(${x}px, ${y}px) rotate(${a * 0.02 * Math.sin(t * 37)}deg)`;
    } else shakeEl.style.transform = "";
    const go = (0.06 + FX.grainBoost).toFixed(3);
    if (grain.style.opacity !== go) grain.style.opacity = go;
  }

  /* ---------- chapter tag (HUD) ---------- */
  function buildHud() {
    const hud = document.getElementById("hud");
    D.scenes.forEach((s, i) => {
      const g = DR.h(hud, "abs", { x: 72, y: 58, display: "flex", alignItems: "center", gap: "18px", autoAlpha: 0 });
      DR.h(g, "mono", { c: "#7B61FF", fontWeight: 600, fs: 20 }, String(i + 1).padStart(2, "0"));
      const ln = DR.h(g, "", { w: 56, h: 2, bg: "rgba(152,146,201,.6)", transformOrigin: "0 50%" });
      const tt = DR.h(g, "mono", { fs: 19, c: "#C9C4F0" }, s.title);
      const t0 = s.start + (i === 0 ? 0.35 : 0.25);
      gsap.set(ln, { scaleX: 0 });
      tl.to(g, { autoAlpha: 1, duration: 0.25, ease: "none" }, t0);
      tl.to(ln, { scaleX: 1, duration: 0.5, ease: "expo.out" }, t0);
      DR.scramble(tt, s.title.toUpperCase(), t0 + 0.05, 0.55);
      tl.to(g, { autoAlpha: 0, x: -14, duration: 0.4, ease: "power2.in" }, t0 + 3.6);
    });
  }

  /* ---------- render ---------- */
  let last = -1;
  DR.render = function (t, force) {
    t = Math.max(0, Math.min(DR.TOTAL, t));
    if (!force && Math.abs(t - last) < 1e-5) return;
    last = t;
    tl.seek(t, false);
    for (const fn of DR.hooks) fn(t);
    drawBg(t); drawFx(t); frameFx(t);
  };
  DR.boot = function () {
    buildHud();
    const order = DR.scenesOrder || [];
    for (const build of order) build();
    // measure with every scene laid out, then hand visibility back to the timeline
    stage.classList.add("measuring");
    for (const fn of DR.layout || []) fn();
    stage.classList.remove("measuring");
    // run the timeline forward once so every tween records its start values in order
    const t0 = performance.now();
    for (let t = 0; t <= DR.TOTAL + 0.05; t += 0.1) tl.seek(t, false);
    tl.seek(0, false);
    DR.bootMs = Math.round(performance.now() - t0);
    DR.render(0, true);
    window.DR_CUES = DR.cues;
  };
})();
