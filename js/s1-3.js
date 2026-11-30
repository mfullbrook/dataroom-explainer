/* Scenes 1–3: spreadsheets under control, a new kind of EUC, reports that matter. */
(function () {
  "use strict";
  const { tl, h, W, S, E, hash } = DR;
  const shakeEl = document.getElementById("shake");
  DR.scenesOrder = DR.scenesOrder || [];
  const C = { violet: "#7B61FF", pink: "#FF3D8A", tang: "#FF8A2A", amber: "#FFC43D", cyan: "#29E3FF", lime: "#C6FF3A", text: "#F4F2FF", mute: "#9892C9" };
  DR.C = C;

  /* ---------- shared art ---------- */
  function sheet(parent, x, y, w, hh, seed, detail = true) {
    const s = h(parent, "sheet", { x, y, w, h: hh });
    h(s, "hd");
    if (detail) h(s, "gr");
    const r = DR.rand(seed);
    const n = detail ? 1 + Math.floor(r() * 2) : 1;
    for (let i = 0; i < n; i++) {
      const cw = 0.18 + r() * 0.22, cx = 0.08 + r() * (0.84 - cw), cy = 0.34 + Math.floor(r() * 3) * 0.17;
      h(s, "c", { left: cx * 100 + "%", top: cy * 100 + "%", width: cw * 100 + "%", height: "11%" });
    }
    return s;
  }
  DR.sheet = sheet;
  /* a small dashboard drawn inside a card; marks carry data colours */
  function miniDash(card, kind, seed, W0, H0) {
    const r = DR.rand(seed), pad = 18;
    h(card, "", { position: "absolute", left: pad, top: pad, w: 90, h: 10, r: 5, bg: "rgba(152,146,201,.45)" });
    h(card, "", { position: "absolute", left: pad + 100, top: pad, w: 50, h: 10, r: 5, bg: "rgba(152,146,201,.22)" });
    const iw = W0 - pad * 2, ih = H0 - pad * 2 - 26, oy = pad + 26;
    if (kind === "bars") {
      const n = 9, bw = iw / n - 8;
      for (let i = 0; i < n; i++) {
        const v = 0.25 + r() * 0.7;
        h(card, "", { position: "absolute", left: pad + i * (bw + 8), top: oy + ih * (1 - v), w: bw, h: ih * v, r: "4px 4px 1px 1px", bg: i % 4 === 2 ? C.violet : "linear-gradient(to top, #FF8A2A, #FFC43D)" });
      }
    } else if (kind === "line") {
      let d = "", da = "";
      for (let i = 0; i <= 10; i++) { const x = (i / 10) * iw, y = ih * (0.15 + 0.7 * (0.5 + 0.5 * Math.sin(i * 0.9 + seed) * (0.6 + r() * 0.4))); d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }
      da = d + ` L${iw} ${ih} L0 ${ih} Z`;
      DR.svg(card, { x: pad, y: oy, w: iw, h: ih }, `<path d="${da}" fill="rgba(41,227,255,.14)"/><path d="${d}" fill="none" stroke="${C.cyan}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`);
    } else if (kind === "donut") {
      const R = Math.min(iw, ih) / 2 - 6, cx = R + 6, cy = ih / 2, L = 2 * Math.PI * R;
      const a = 0.45 + r() * 0.2, b = 0.25;
      DR.svg(card, { x: pad + 10, y: oy, w: iw, h: ih }, `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(152,146,201,.18)" stroke-width="16"/>
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.tang}" stroke-width="16" stroke-dasharray="${L * a} ${L}" transform="rotate(-90 ${cx} ${cy})"/>
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.violet}" stroke-width="16" stroke-dasharray="${L * b} ${L}" stroke-dashoffset="${-L * a}" transform="rotate(-90 ${cx} ${cy})"/>`);
      for (let i = 0; i < 3; i++) h(card, "", { position: "absolute", left: pad + 2 * R + 40, top: oy + 14 + i * 26, w: 60 + r() * 50, h: 10, r: 5, bg: ["#FF8A2A", "#7B61FF", "rgba(152,146,201,.4)"][i] });
    } else {
      for (let i = 0; i < 2; i++) {
        const bx = pad + i * (iw / 2 + 6), bw = iw / 2 - 6;
        h(card, "", { position: "absolute", left: bx, top: oy, w: bw, h: ih, r: 10, bg: "rgba(123,97,255,.12)", boxShadow: "inset 0 0 0 1px rgba(123,97,255,.3)" });
        h(card, "", { position: "absolute", left: bx + 14, top: oy + 16, w: bw * 0.55, h: 22, r: 6, bg: i ? C.tang : C.text });
        let d = ""; for (let k = 0; k <= 6; k++) d += (k ? "L" : "M") + (k * (bw - 28) / 6).toFixed(1) + " " + (24 - 18 * (0.3 + 0.7 * r())).toFixed(1);
        DR.svg(card, { x: bx + 14, y: oy + ih - 40, w: bw - 28, h: 30 }, `<path d="${d}" fill="none" stroke="${i ? C.amber : C.cyan}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
      }
    }
  }
  DR.miniDash = miniDash;
  const darkCard = (parent, x, y, w, hh) => h(parent, "abs", { x, y, w, h: hh, r: 16, bg: "linear-gradient(170deg, #1C1856, #110E38)", boxShadow: "inset 0 0 0 1.5px rgba(170,160,255,.22), 0 30px 60px -24px rgba(0,0,0,.85)" });
  DR.darkCard = darkCard;
  const lineOf = (parent, text, o) => { const l = h(parent, "abs", Object.assign({ overflow: "hidden", padding: ".06em .04em .2em", lineHeight: 1, whiteSpace: "nowrap" }, o)); const s = h(l, "", { display: "inline-block" }, text, "span"); return { line: l, span: s }; };
  DR.lineOf = lineOf;

  /* ================= SCENE 1 ================= */
  function S1() {
    const END = E(1), w = (x, k) => W(1, x, k);
    const root = h(shakeEl, "scene", { id: "s1" });
    gsap.set(root, { display: "block" }); DR.vanish(root, END + 0.02);
    const persp = h(root, "abs", { x: 0, y: 0, w: 1920, h: 1080, perspective: "1500px", perspectiveOrigin: "960px 540px" });
    const world = h(persp, "abs", { x: 0, y: 0, w: 1920, h: 1080, transformStyle: "preserve-3d" });
    const cam = DR.rig(world, { fx: 960, fy: 610, s: 1.2, rx: 56, rz: -18 });
    const COLS = 15, ROWS = 11, TW = 120, TH = 88, PX = 142, PY = 110, X0 = -94, Y0 = -34;
    const tiles = [];
    const FLY = [[6, 4], [9, 6], [5, 7], [8, 3], [10, 5], [4, 5], [9, 7]];
    const ZOOM = [7, 5];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c, core = c >= 4 && c <= 10 && r >= 3 && r <= 7;
      const x = X0 + c * PX, y = Y0 + r * PY;
      const el = sheet(world, x, y, TW, TH, i + 11, core || hash(i) > 0.5);
      const fly = FLY.findIndex((f) => f[0] === c && f[1] === r);
      const tagged = fly >= 0 || (c === ZOOM[0] && r === ZOOM[1]) || (hash(i * 3.7) > 0.72 && r > 0 && r < 10 && c > 1 && c < 13);
      let tag = null;
      if (tagged) { tag = h(el, "tag", { right: -12, top: -12 }, "CRITICAL"); }
      tiles.push({ el, c, r, x, y, core, fly, tag, i });
    }
    // the pile builds up: some already there at the first frame, the rest drop in from the centre out
    const late = tiles.filter((t) => hash(t.i + 0.5) > 0.42).sort((a, b) => (Math.hypot(a.c - 7, a.r - 5) + hash(a.i) * 2.5) - (Math.hypot(b.c - 7, b.r - 5) + hash(b.i) * 2.5));
    late.forEach((t, k) => {
      const ti = 0.15 + k * (3.5 / late.length);
      gsap.set(t.el, { autoAlpha: 0, z: 240 });
      tl.to(t.el, { autoAlpha: 1, duration: 0.1, ease: "none" }, ti);
      tl.to(t.el, { z: 0, duration: 0.36, ease: "power3.in" }, ti);
      tl.to(t.el, { keyframes: [{ z: 12, duration: 0.07, ease: "power1.out" }, { z: 0, duration: 0.1, ease: "power1.in" }] }, ti + 0.36);
    });
    tl.to(cam, { fy: 540, rz: -9, s: 1.3, duration: 7.4, ease: "sine.inOut" }, 0);

    // "business-critical": every tagged tile gets its tag in a quick wave
    const tags = tiles.filter((t) => t.tag).map((t) => t.tag);
    gsap.set(tags, { autoAlpha: 0, scale: 0.2, rotate: -10 });
    const tagOrder = tags.slice().sort((a, b) => hash(tags.indexOf(a) + 9) - hash(tags.indexOf(b) + 9));
    tl.to(tagOrder, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.32, ease: "back.out(2.6)", stagger: 0.022 }, w("business") - 0.05);
    DR.cue("tags", w("business") - 0.02, 0.32);

    // kinetic headline over the grid
    const scrim = h(root, "abs", { x: 0, y: 0, w: 1920, h: 1080, bg: "radial-gradient(90% 80% at 30% 32%, rgba(7,6,26,.92), rgba(7,6,26,.2) 70%)", op: 0 });
    tl.to(scrim, { autoAlpha: 1, duration: 0.5, ease: "power2.out" }, w("business") - 0.2);
    const l1 = lineOf(root, "", { x: 118, y: 130, fs: 150 }); l1.span.className = "disp";
    const b1 = h(l1.span, "", null, "business-", "span"), b2 = h(l1.span, "", { c: C.pink }, "critical", "span");
    const cb1 = DR.chars(b1), cb2 = DR.chars(b2);
    const l2 = lineOf(root, "spreadsheets,", { x: 118, y: 282, fs: 150 }); l2.span.className = "disp";
    const cs = DR.chars(l2.span);
    DR.rise(cb1, w("business") - 0.04, { stagger: 0.018 });
    DR.rise(cb2, w("critical") - 0.04, { stagger: 0.02 });
    DR.rise(cs, w("spreadsheets") - 0.04, { stagger: 0.016 });
    gsap.set([...cb1, ...cb2, ...cs], { yPercent: 170 });
    DR.sink([...cb1, ...cb2, ...cs], w("also") + 0.02, { stagger: 0.006 });

    // "also known as EUCs"
    const aka = h(root, "abs mono", { x: 0, y: 300, w: 1920, textAlign: "center", fs: 30, letterSpacing: ".34em", c: C.mute });
    DR.scramble(aka, "ALSO KNOWN AS", w("also"), 0.5);
    const eucBox = h(root, "abs", { x: 0, y: 360, w: 1920, h: 380, textAlign: "center", transformOrigin: "0 0" });
    const euc = h(eucBox, "disp", { display: "inline-block", fs: 380, lineHeight: 1, letterSpacing: "-0.05em" }, "EUCs", "span");
    const ec = DR.chars(euc);
    const sub = h(root, "abs mono", { x: 0, y: 770, w: 1920, textAlign: "center", fs: 30, letterSpacing: ".34em", c: "#C9C4F0", transformOrigin: "0 0" });
    const subS = h(sub, "", { display: "inline-block" }, "", "span");
    const tE = w("EUCs");
    gsap.set(ec, { autoAlpha: 0, transformOrigin: "50% 100%" });
    ec.forEach((ch, i) => DR.land(ch, tE + 0.06 + i * 0.075, { fromY: -820, d: 0.3 }));
    DR.shake(tE + 0.06, 12, 0.5); DR.cue("impact", tE + 0.06, 0.5);
    DR.scramble(subS, "END-USER COMPUTING", tE + 0.45, 0.6);
    // "under control": the label tucks into the corner, the pile flattens into order
    const tU = w("under");
    tl.to(aka, { autoAlpha: 0, duration: 0.25 }, tU - 0.1);
    DR.layout.push(() => {
      const sw = euc.offsetWidth, k = 0.21;
      tl.to(eucBox, { scale: k, x: 92 - (k * (1920 - sw)) / 2, y: -306, duration: 0.85, ease: "expo.inOut" }, tU - 0.05);
      subS.textContent = "END-USER COMPUTING"; const tw = subS.offsetWidth; subS.textContent = "";
      tl.to(sub, { scale: 0.62, x: 96 - (0.62 * (1920 - tw)) / 2, y: -618, autoAlpha: 0.85, duration: 0.85, ease: "expo.inOut" }, tU - 0.05);
    });
    tl.to(scrim, { autoAlpha: 0, duration: 0.6 }, tU);
    tl.to(cam, { rx: 0, rz: 0, s: 1, fx: 1260, fy: 560, duration: 1.45, ease: "power3.inOut" }, tU - 0.2);
    DR.cue("whoosh2", tU - 0.1, 0.32);
    tiles.filter((t) => !t.core).forEach((t) => tl.to(t.el, { autoAlpha: 0, duration: 0.45, ease: "power2.in" }, tU - 0.15 + Math.hypot(t.c - 7, t.r - 5) * -0.03 + 0.3));

    // managed systems vault, drawn in the world beside the grid
    const VX = 1620, VY = 300, VW = 420, VH = 520;
    const vault = h(world, "glass", { x: VX, y: VY, w: VW, h: VH, r: 22, op: 0 });
    const vsvg = DR.svg(world, { x: VX - 10, y: VY - 10, w: VW + 20, h: VH + 20 },
      `<rect x="10" y="10" width="${VW}" height="${VH}" rx="22" fill="none" stroke="${C.violet}" stroke-opacity=".35" stroke-width="14" pathLength="1"/>
       <rect x="10" y="10" width="${VW}" height="${VH}" rx="22" fill="none" stroke="${C.violet}" stroke-width="4" pathLength="1"/>`);
    const vlab = h(world, "abs mono", { x: VX, y: VY - 46, fs: 22, c: "#C9C4F0" });
    const tV = w("control") + 0.15;
    DR.draw(vsvg.querySelectorAll("rect"), tV, 0.8, "power2.inOut");
    DR.fadeIn(vault, tV + 0.35, 0.5);
    DR.scramble(vlab, "MANAGED SYSTEMS", tV + 0.3, 0.6);
    DR.cue("scan", tV, 0.18);
    const slots = [];
    for (let k = 0; k < 9; k++) {
      const s = h(world, "abs", { x: VX + 30, y: VY + 34 + k * 52, w: VW - 60, h: 36, r: 9, bg: "rgba(123,97,255,.12)", boxShadow: "inset 0 0 0 1px rgba(123,97,255,.32)", op: 0 });
      const f = h(s, "abs", { x: 0, y: 0, w: VW - 60, h: 36, r: 9, bg: "linear-gradient(90deg, #7B61FF, #A48CFF)", transformOrigin: "0 50%" });
      const ck = h(s, "abs", { right: 12, top: 7, w: 22, h: 22 }, `<svg width="22" height="22" viewBox="0 0 22 22" style="position:static"><path d="M5 11.5l4 4 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      gsap.set(f, { scaleX: 0 }); gsap.set(ck, { autoAlpha: 0, scale: 0.3 });
      slots.push({ s, f, ck, cx: VX + 30 + (VW - 60) / 2, cy: VY + 34 + k * 52 + 18 });
    }
    tl.to(slots.map((s) => s.s), { autoAlpha: 1, duration: 0.3, stagger: 0.035 }, tV + 0.5);

    // "Each one moved into a managed system": one at a time; the first is slow
    const starts = [w("each") + 0.05, 10.12, 10.58, 11.04, 11.5, 11.96, 12.42], durs = [1.05, 0.62, 0.6, 0.58, 0.56, 0.55, 0.55];
    FLY.forEach(([c, r], k) => {
      const t = tiles.find((x) => x.c === c && x.r === r), t0 = starts[k], d = durs[k];
      const sx = t.x + TW / 2, sy = t.y + TH / 2, dx = slots[k].cx - sx, dy = slots[k].cy - sy;
      tl.to(t.el, { scale: 1.1, z: 30, duration: 0.16, ease: "power2.out" }, t0 - 0.16);
      tl.to(t.el, { motionPath: { path: [{ x: 0, y: 0 }, { x: dx * 0.45, y: dy * 0.45 - 220 }, { x: dx, y: dy }], curviness: 1.3 }, rotate: k % 2 ? 8 : -8, scale: 0.32, duration: d, ease: "power2.inOut" }, t0);
      tl.to(t.el, { keyframes: [{ z: 160, duration: d * 0.5, ease: "power1.out" }, { z: 0, duration: d * 0.5, ease: "power1.in" }] }, t0);
      tl.to(t.el, { autoAlpha: 0, duration: 0.1, ease: "none" }, t0 + d - 0.06);
      tl.to(slots[k].f, { scaleX: 1, duration: 0.4, ease: "expo.out" }, t0 + d - 0.05);
      tl.to(slots[k].ck, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(3)" }, t0 + d + 0.02);
      DR.cue(k === 0 ? "slide" : "tick", t0 + d - 0.04, k === 0 ? 0.38 : 0.3);
      if (k === 0) {
        const bx0 = Math.min(sx, sx + dx) - 20, by0 = Math.min(sy, sy + dy, sy + dy * 0.45 - 330) - 20;
        const tr = DR.svg(world, { x: bx0, y: by0, w: Math.abs(dx) + 40, h: Math.max(sy, sy + dy) - by0 + 20, world: true }, `<path d="M${sx} ${sy} Q ${sx + dx * 0.45} ${sy + dy * 0.45 - 330} ${sx + dx} ${sy + dy}" fill="none" stroke="${C.cyan}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" opacity=".9"/>`);
        const p = tr.querySelector("path"); gsap.set(tr, { autoAlpha: 0 });
        tl.to(tr, { autoAlpha: 1, duration: 0.1 }, t0 + 0.05);
        tl.fromTo(p, { attr: { "stroke-dashoffset": 0 } }, { attr: { "stroke-dashoffset": -140 }, duration: 3, ease: "none", immediateRender: false }, t0);
        tl.to(tr, { autoAlpha: 0, duration: 0.5 }, t0 + d + 0.3);
      }
    });

    // "one less unknown"
    const ol = lineOf(root, "", { x: 168, y: 160, fs: 100 }); ol.span.className = "disp";
    const o1 = h(ol.span, "", null, "one less ", "span"), o2 = h(ol.span, "lite", { c: C.pink, fs: 124, letterSpacing: "-0.01em" }, "unknown.", "span");
    const co1 = DR.chars(o1), co2 = DR.chars(o2);
    gsap.set([...co1, ...co2], { yPercent: 170 });
    DR.rise(co1, w("one", 2) - 0.04, { stagger: 0.02 });
    DR.rise(co2, w("unknown") - 0.04, { stagger: 0.03, rot: -8 });
    DR.cue("glitch", w("unknown"), 0.16);
    DR.sink([...co1, ...co2], w("it") - 0.05, { stagger: 0.008 });

    // "It is slow, careful, expensive work." — each word moves the way it means
    const dim = h(root, "abs", { x: 0, y: 0, w: 1920, h: 1080, bg: "rgba(7,6,26,.84)", op: 0 });
    tl.to(dim, { autoAlpha: 1, duration: 0.5, ease: "power2.out" }, w("it") - 0.05);
    tl.to(cam, { s: 0.94, duration: 4, ease: "sine.out" }, w("it") - 0.05);
    const slow = h(root, "abs disp", { x: 150, y: 290, fs: 176 }, "slow,");
    const careful = h(root, "abs disp", { y: 290, fs: 176 }, "careful,");
    const exp = h(root, "abs lite", { x: 150, y: 470, fs: 220, lineHeight: 1, paddingRight: "20px",
      backgroundImage: "linear-gradient(100deg, #FF8A2A 0%, #FFC43D 40%, #FFF6D8 50%, #FFC43D 60%, #FF8A2A 100%)", backgroundSize: "300% 100%", backgroundPosition: "100% 0",
      webkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", transformOrigin: "0 60%" }, "expensive");
    const work = h(root, "abs disp", { y: 492, fs: 176, transformOrigin: "40% 60%" }, "work.");
    const ul = h(root, "abs", { y: 690, h: 12, r: 6, bg: C.pink, transformOrigin: "0 50%" });
    DR.layout.push(() => {
      const ls = slow.style.letterSpacing; slow.style.letterSpacing = "-0.04em"; careful.style.left = 150 + slow.offsetWidth + 40 + "px"; slow.style.letterSpacing = ls;
      work.style.left = 150 + exp.offsetWidth + 30 + "px";
      ul.style.left = work.style.left; ul.style.width = work.offsetWidth - 20 + "px";
    });
    gsap.set(slow, { autoAlpha: 0, letterSpacing: "0.55em" });
    tl.to(slow, { autoAlpha: 1, duration: 0.5, ease: "none" }, w("slow") - 0.08);
    tl.to(slow, { letterSpacing: "-0.04em", duration: 1.1, ease: "power1.out" }, w("slow") - 0.08);
    const cc = DR.chars(careful);
    gsap.set(cc, { autoAlpha: 0, y: -60 });
    tl.to(cc, { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out", stagger: 0.06 }, w("careful") - 0.06);
    DR.cue("pop", w("careful"), 0.14);
    gsap.set(exp, { autoAlpha: 0, scale: 1.55 });
    tl.to(exp, { autoAlpha: 1, duration: 0.15, ease: "none" }, w("expensive") - 0.08);
    tl.to(exp, { scale: 1, duration: 0.7, ease: "expo.out" }, w("expensive") - 0.08);
    tl.to(exp, { backgroundPosition: "0% 0", duration: 1.1, ease: "power1.inOut" }, w("expensive") + 0.2);
    DR.cue("shimmer", w("expensive") + 0.1, 0.18);
    gsap.set(work, { autoAlpha: 0, scale: 2.6 });
    tl.to(work, { autoAlpha: 1, duration: 0.05, ease: "none" }, w("work") - 0.16);
    tl.to(work, { scale: 1, duration: 0.17, ease: "power4.in" }, w("work") - 0.16);
    DR.shake(w("work") + 0.01, 9, 0.4); DR.cue("impact", w("work") + 0.01, 0.42);
    gsap.set(ul, { scaleX: 0 });
    tl.to(ul, { scaleX: 1, duration: 0.45, ease: "expo.out" }, w("work") + 0.08);

    // exit: dive through a waiting tile into the next scene
    const tX = 17.0;
    tl.to([slow, careful, exp, work, ul], { y: -40, autoAlpha: 0, duration: 0.32, ease: "power2.in", stagger: 0.03 }, tX);
    tl.to(dim, { autoAlpha: 0, duration: 0.3 }, tX);
    tl.to([eucBox, sub, vlab], { autoAlpha: 0, duration: 0.3 }, tX);
    const z = tiles.find((t) => t.c === ZOOM[0] && t.r === ZOOM[1]);
    tl.to(cam, { fx: z.x + TW / 2, fy: z.y + TH / 2, s: 11, duration: 1.0, ease: "power3.in" }, tX + 0.12);
    tl.to(DR.FX, { keyframes: [{ streak: 1, duration: 0.85, ease: "power2.in" }, { streak: 0, duration: 0.4, ease: "power2.out" }] }, tX + 0.2);
    DR.flash(18.06, 0.9, 0.55);
    DR.cue("zoom", tX + 0.25, 0.5);
  }

  /* ================= SCENE 2 ================= */
  function S2() {
    const T = S(2), END = E(2), w = (x, k) => W(2, x, k);
    const root = h(shakeEl, "scene", { id: "s2" });
    DR.show(root, T - 0.04); DR.vanish(root, END + 0.02);
    DR.mood(T - 0.1, 1.2, [{ r: 41, g: 140, b: 255, a: 0.3 }, { r: 123, g: 97, b: 255, a: 0.2 }, { a: 0.14 }]);

    // "AI tools have added a new kind of EUC"
    const hero = h(root, "abs", { x: 0, y: 0, w: 1920, h: 1080, transformOrigin: "960px 560px" });
    const la = h(hero, "abs disp", { x: 0, y: 250, w: 1920, textAlign: "center", fs: 104 });
    const wa = ["AI", "tools", "have", "added"].map((t, i) => { const lw = h(la, "", { display: "inline-block", overflow: "hidden", verticalAlign: "top", padding: "0 .12em .1em", marginRight: i < 3 ? "0" : "0" }, null, "span"); return h(lw, "", { display: "inline-block", c: i === 0 ? C.cyan : C.text }, t, "span"); });
    const star = DR.svg(hero, { x: 0, y: 0, w: 64, h: 64 }, `<path d="M32 2 C34 22 42 30 62 32 C42 34 34 42 32 62 C30 42 22 34 2 32 C22 30 30 22 32 2Z" fill="${C.cyan}"/>`);
    const lb = h(hero, "abs disp", { x: 0, y: 392, w: 1920, textAlign: "center", fs: 64, fontWeight: 600, c: "#C9C4F0", letterSpacing: "-0.02em" });
    const wb = ["a", "new", "kind", "of"].map((t) => { const lw = h(lb, "", { display: "inline-block", overflow: "hidden", verticalAlign: "top", padding: "0 .14em .12em" }, null, "span"); return h(lw, "", { display: "inline-block" }, t, "span"); });
    const lc = h(hero, "abs", { x: 0, y: 470, w: 1920, textAlign: "center" });
    const eucWrap = h(lc, "", { display: "inline-block", position: "relative" }, null, "span");
    const eHollow = h(eucWrap, "disp", { display: "inline-block", fs: 330, lineHeight: 1, color: "transparent", webkitTextStroke: "3px #F4F2FF", padding: "0 .04em" }, "EUC", "span");
    const eFill = h(eucWrap, "disp", { position: "absolute", left: 0, top: 0, fs: 330, lineHeight: 1, padding: "0 .04em",
      backgroundImage: "linear-gradient(100deg, #29E3FF, #7B61FF 60%, #FF3D8A)", webkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", clipPath: "inset(0 100% 0 0)" }, "EUC", "span");
    gsap.set([...wa, ...wb], { yPercent: 170 });
    [["AI", 0], ["tools", 1], ["have", 2], ["added", 3]].forEach(([t, i]) => tl.to(wa[i], { yPercent: 0, duration: 0.6, ease: "expo.out" }, w(t) - 0.06));
    [["a", 0], ["new", 1], ["kind", 2], ["of", 3]].forEach(([t, i]) => tl.to(wb[i], { yPercent: 0, duration: 0.55, ease: "expo.out" }, w(t) - 0.05));
    DR.layout.push(() => { const lw = wa[0].parentElement; star.style.left = lw.offsetLeft + lw.offsetWidth - 34 + "px"; star.style.top = la.offsetTop + lw.offsetTop - 40 + "px"; });
    gsap.set(star, { scale: 0, rotate: -90, transformOrigin: "50% 50%" });
    tl.to(star, { scale: 1, rotate: 0, duration: 0.6, ease: "back.out(3)" }, w("AI") + 0.05);
    tl.to(star, { rotate: 180, duration: 3, ease: "none" }, w("AI") + 0.6);
    DR.cue("shimmer", w("AI"), 0.2);
    gsap.set(eucWrap, { autoAlpha: 0, scale: 0.6, transformOrigin: "50% 60%" });
    tl.to(eucWrap, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(1.8)" }, w("EUC") - 0.1);
    tl.to(eFill, { clipPath: "inset(0 0% 0 0)", duration: 0.55, ease: "power2.inOut" }, w("EUC") + 0.08);
    DR.cue("pop", w("EUC") - 0.05, 0.3);
    const tB = w("upload") - 0.55;
    tl.to(hero, { scale: 0.25, autoAlpha: 0, duration: 0.45, ease: "power3.in" }, tB - 0.12);

    // the browser
    const persp = h(root, "abs", { x: 0, y: 0, w: 1920, h: 1080, perspective: "1700px", perspectiveOrigin: "960px 540px" });
    const BX = 340, BY = 150, BW = 1240, BH = 780;
    const br = h(persp, "abs", { x: BX, y: BY, w: BW, h: BH, transformStyle: "preserve-3d", transformOrigin: "50% 50%" });
    const glass = h(br, "glass", { x: 0, y: 0, w: BW, h: BH, r: 22, overflow: "hidden" });
    const paper = h(glass, "abs", { x: 0, y: 0, w: "100%", h: "100%", bg: "#EEEBFF", op: 0 });
    const top = h(glass, "abs", { x: 0, y: 0, w: "100%", h: 56, bg: "rgba(10,8,34,.55)", borderBottom: "1px solid rgba(170,160,255,.18)" });
    ["#FF3D8A", "#FFC43D", "#C6FF3A"].forEach((c, i) => h(top, "abs", { x: 24 + i * 24, y: 21, w: 14, h: 14, r: 7, bg: c }));
    const url = h(top, "abs", { x: 140, y: 12, w: 560, h: 32, r: 16, bg: "rgba(255,255,255,.07)", display: "flex", alignItems: "center", paddingLeft: "18px" });
    const urlT = h(url, "mono", { fs: 16, letterSpacing: ".04em", textTransform: "none", c: "#C9C4F0" }, "new report", "span");
    const sheen = h(glass, "abs", { x: -500, y: 0, w: 360, h: "100%", bg: "linear-gradient(100deg, transparent, rgba(255,255,255,.14), transparent)", transform: "skewX(-18deg)" });
    gsap.set(br, { autoAlpha: 0, scale: 0.55, rotationX: 30, y: 80 });
    tl.to(br, { autoAlpha: 1, duration: 0.2, ease: "none" }, tB);
    tl.to(br, { scale: 1, rotationX: 0, y: 0, duration: 0.85, ease: "expo.out" }, tB);
    DR.cue("swish", tB, 0.3);

    // upload: the spreadsheet drops in
    const zone = h(br, "abs", { x: 370, y: 170, w: 500, h: 300, r: 20, border: "2.5px dashed rgba(152,146,201,.55)" });
    const zl = h(zone, "abs mono", { x: 0, y: 252, w: "100%", textAlign: "center", fs: 18 }, "UPLOAD");
    gsap.set(zone, { autoAlpha: 0, scale: 0.9 });
    tl.to(zone, { autoAlpha: 1, scale: 1, duration: 0.5 }, tB + 0.35);
    const sh = sheet(br, 520, 220, 200, 150, 99, true);
    h(sh, "tag", { right: -12, top: -12 }, "CRITICAL");
    gsap.set(sh, { autoAlpha: 0, transformOrigin: "50% 100%" });
    const tLand = w("spreadsheet") - 0.1;
    DR.land(sh, tLand, { fromY: -620, d: 0.38 });
    tl.to(zone, { keyframes: [{ borderColor: C.cyan, scale: 1.04, duration: 0.08 }, { scale: 1, borderColor: "rgba(152,146,201,.55)", duration: 0.5 }] }, tLand);
    DR.cue("pop", tLand, 0.32);

    // the prompt
    const bar = h(br, "abs", { x: 60, y: 620, w: 1120, h: 130, r: 22, bg: "rgba(10,8,34,.75)", boxShadow: "inset 0 0 0 1.5px rgba(41,227,255,.45), 0 0 40px -8px rgba(41,227,255,.35)" });
    const chip = h(bar, "abs", { x: 22, y: 16, h: 36, r: 10, bg: "rgba(255,138,42,.14)", boxShadow: "inset 0 0 0 1.5px rgba(255,138,42,.6)", display: "flex", alignItems: "center", gap: "10px", padding: "0 14px 0 10px" });
    const ci = h(chip, "", { position: "relative", w: 26, h: 20, r: 4, bg: "#EEEBFF" }); h(ci, "", { position: "absolute", left: 4, top: 9, w: 10, h: 4, bg: C.tang });
    h(chip, "mono", { fs: 15, c: "#FFD2B0", letterSpacing: ".1em" }, "SPREADSHEET", "span");
    const ptxt = h(bar, "abs", { x: 24, y: 70, fs: 27, fontWeight: 500, c: C.text, whiteSpace: "nowrap", letterSpacing: "-0.005em" }, "analyse the uploaded spreadsheets and create a management dashboard");
    const pch = DR.chars(ptxt);
    const caret = h(bar, "abs", { x: 24, y: 72, w: 3, h: 32, bg: C.cyan, boxShadow: "0 0 10px #29E3FF" });
    const send = h(bar, "abs", { right: 22, top: 37, w: 56, h: 56, r: 28, bg: "linear-gradient(135deg, #29E3FF, #7B61FF)", display: "grid", placeItems: "center" },
      `<svg width="26" height="26" viewBox="0 0 26 26" style="position:static"><path d="M13 20V6M7 12l6-6 6 6" fill="none" stroke="#07061A" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
    gsap.set(bar, { autoAlpha: 0, y: 140 }); gsap.set(chip, { autoAlpha: 0, scale: 0.5, transformOrigin: "0 50%" }); gsap.set(caret, { autoAlpha: 0 });
    const tBar = tLand + 0.35;
    tl.to(bar, { autoAlpha: 1, y: 0, duration: 0.6, ease: "expo.out" }, tBar);
    tl.to(sh, { motionPath: { path: [{ x: 0, y: 0 }, { x: -260, y: 120 }, { x: -470, y: 418 }], curviness: 1.2 }, scale: 0.16, duration: 0.55, ease: "power2.inOut" }, tBar + 0.15);
    tl.to(sh, { autoAlpha: 0, duration: 0.1 }, tBar + 0.62);
    tl.to(chip, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2.4)" }, tBar + 0.62);
    tl.to(zone, { autoAlpha: 0, scale: 0.94, duration: 0.3 }, tBar + 0.4);
    const t0 = w("describe") - 0.12, cps = pch.length / (w("prompt") + 0.2 - t0);
    tl.to(caret, { autoAlpha: 1, duration: 0.05 }, t0 - 0.3);
    const tEnd = DR.typeOn(pch, t0, cps);
    DR.layout.push(() => { pch.forEach((c, i) => tl.set(caret, { x: c.offsetLeft + c.offsetWidth }, t0 + i / cps)); });
    DR.cue("typing", t0, 0.3);
    tl.to(caret, { autoAlpha: 0, duration: 0.05 }, tEnd + 0.15);
    tl.to(send, { keyframes: [{ scale: 0.84, duration: 0.08 }, { scale: 1.15, duration: 0.16, ease: "back.out(3)" }, { scale: 1, duration: 0.2 }] }, tEnd + 0.08);
    DR.cue("pop", tEnd + 0.1, 0.25);
    tl.to(bar, { y: 160, autoAlpha: 0, duration: 0.4, ease: "power3.in" }, tEnd + 0.32);

    // "you get an interactive report as HTML": the dashboard assembles
    const dash = h(br, "abs", { x: 40, y: 80, w: 1160, h: 676 });
    const P = [[0, 0, 368, 130, "kpi", -260, -120, -12], [396, 0, 368, 130, "kpi", 0, -260, 6], [792, 0, 368, 130, "kpi", 260, -120, 10],
      [0, 154, 764, 300, "bars", -320, 120, -6], [792, 154, 368, 300, "donut", 320, 80, 8], [0, 478, 1160, 196, "line", 0, 260, -4]];
    const panels = P.map((p, i) => {
      const c = darkCard(dash, p[0], p[1], p[2], p[3]);
      gsap.set(c, { autoAlpha: 0, x: p[5], y: p[6], rotate: p[7], scale: 0.7 });
      return c;
    });
    // contents: built up after the panels land
    const kpis = panels.slice(0, 3).map((c, i) => {
      h(c, "abs", { x: 20, y: 20, w: 110, h: 10, r: 5, bg: "rgba(152,146,201,.5)" });
      const big = h(c, "abs", { x: 20, y: 46, w: 150, h: 40, r: 10, bg: i === 1 ? C.tang : C.text, transformOrigin: "0 50%" });
      const dl = h(c, "abs mono", { x: 186, y: 54, fs: 18, c: C.lime, letterSpacing: ".02em" }, "▲");
      let d = ""; for (let k = 0; k <= 8; k++) d += (k ? "L" : "M") + (k * 17) + " " + (40 - 30 * (0.25 + 0.75 * hash(i * 9 + k))).toFixed(1);
      const sp = DR.svg(c, { x: 214, y: 46, w: 140, h: 44 }, `<path d="${d}" fill="none" stroke="${i === 1 ? C.amber : C.cyan}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>`);
      return { big, dl, sp: sp.querySelector("path") };
    });
    const barsEl = [];
    for (let i = 0; i < 14; i++) {
      const v = 0.22 + 0.72 * hash(i * 5.3 + 2), bh = 220 * v;
      barsEl.push(h(panels[3], "abs", { x: 30 + i * 51, y: 260 - bh, w: 34, h: bh, r: "6px 6px 2px 2px", bg: i === 9 ? "linear-gradient(to top, #FF3D8A, #FF8AB8)" : "linear-gradient(to top, #FF8A2A, #FFC43D)", transformOrigin: "50% 100%" }));
    }
    h(panels[3], "abs", { x: 24, y: 262, w: 716, h: 2, bg: "rgba(152,146,201,.35)" });
    const R = 96, L = 2 * Math.PI * R;
    const dn = DR.svg(panels[4], { x: 30, y: 46, w: 220, h: 220 }, `<circle cx="110" cy="110" r="${R}" fill="none" stroke="rgba(152,146,201,.16)" stroke-width="26"/>
      <circle class="a" cx="110" cy="110" r="${R}" fill="none" stroke="${C.tang}" stroke-width="26" transform="rotate(-90 110 110)" pathLength="1" stroke-dasharray="0.5 1"/>
      <circle class="b" cx="110" cy="110" r="${R}" fill="none" stroke="${C.violet}" stroke-width="26" transform="rotate(90 110 110)" pathLength="1" stroke-dasharray="0.3 1"/>
      <circle class="c" cx="110" cy="110" r="${R}" fill="none" stroke="${C.pink}" stroke-width="26" transform="rotate(198 110 110)" pathLength="1" stroke-dasharray="0.16 1"/>`);
    for (let i = 0; i < 3; i++) h(panels[4], "abs", { x: 272, y: 100 + i * 34, w: 50 + hash(i + 4) * 30, h: 12, r: 6, bg: [C.tang, C.violet, C.pink][i] });
    let ld = "", la2 = "";
    for (let i = 0; i <= 24; i++) { const x = 20 + i * 46, y = 30 + 120 * (0.5 + 0.38 * Math.sin(i * 0.55) * Math.cos(i * 0.21) + 0.1 * Math.sin(i * 1.7)); ld += (i ? "L" : "M") + x + " " + y.toFixed(1); }
    la2 = ld + " L1124 176 L20 176 Z";
    const ln = DR.svg(panels[5], { x: 0, y: 0, w: 1160, h: 196 }, `<path class="ar" d="${la2}" fill="rgba(41,227,255,.12)"/><path class="ln" d="${ld}" fill="none" stroke="${C.cyan}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" pathLength="1"/>`);
    const tD = w("and", 1) - 0.02;
    tl.to(panels, { autoAlpha: 1, x: 0, y: 0, rotate: 0, scale: 1, duration: 0.75, ease: "back.out(1.25)", stagger: 0.07 }, tD);
    DR.cue("swish", tD, 0.28);
    gsap.set(barsEl, { scaleY: 0 });
    tl.to(barsEl, { scaleY: 1, duration: 0.75, ease: "elastic.out(1, 0.55)", stagger: 0.035 }, tD + 0.5);
    ["a", "b", "c"].forEach((k, i) => { const el = dn.querySelector("." + k); const len = [0.5, 0.3, 0.16][i]; gsap.set(el, { attr: { "stroke-dasharray": `0 1` } }); tl.to(el, { attr: { "stroke-dasharray": `${len} 1` }, duration: 0.7, ease: "power2.out" }, tD + 0.6 + i * 0.12); });
    DR.draw(ln.querySelector(".ln"), tD + 0.7, 1.1, "power2.inOut");
    gsap.set(ln.querySelector(".ar"), { autoAlpha: 0 }); tl.to(ln.querySelector(".ar"), { autoAlpha: 1, duration: 0.6 }, tD + 1.3);
    kpis.forEach((k, i) => { gsap.set(k.big, { scaleX: 0 }); tl.to(k.big, { scaleX: 1, duration: 0.6, ease: "expo.out" }, tD + 0.45 + i * 0.08); DR.draw(k.sp, tD + 0.55 + i * 0.08, 0.7); DR.pop(k.dl, tD + 0.9 + i * 0.08); });
    const tH = w("HTML");
    DR.scramble(urlT, "report.html", tH - 0.15, 0.5, {});
    const html = h(root, "chip", { x: 1404, y: 112, c: C.cyan }, "</> HTML");
    DR.pop(html, tH, { ease: "back.out(2.6)" });
    DR.cue("tick", tH, 0.3);

    // "often very good": the report turns in space, a cursor tries it
    const tO = w("the", 2);
    tl.to(br, { rotationY: -15, rotationX: 4, duration: 1.3, ease: "sine.inOut" }, tO - 0.1);
    tl.to(br, { rotationY: 11, rotationX: -2, duration: 1.4, ease: "sine.inOut" }, tO + 1.2);
    const cur = DR.svg(br, { x: 900, y: 640, w: 30, h: 40, z: 5 }, `<path d="M3 2 L3 32 L11 24 L17 37 L22 35 L16 22 L27 22 Z" fill="#fff" stroke="#07061A" stroke-width="2" stroke-linejoin="round"/>`);
    gsap.set(cur, { autoAlpha: 0 });
    tl.to(cur, { autoAlpha: 1, duration: 0.2 }, tO + 0.1);
    tl.to(cur, { x: -340, y: -300, duration: 0.8, ease: "power2.inOut" }, tO + 0.2);
    const tip = darkCard(br, 470, 120, 160, 74); tip.style.zIndex = 4;
    h(tip, "abs", { x: 14, y: 16, w: 70, h: 10, r: 5, bg: "rgba(152,146,201,.6)" }); h(tip, "abs", { x: 14, y: 38, w: 120, h: 18, r: 6, bg: C.pink });
    gsap.set(tip, { autoAlpha: 0, scale: 0.6, transformOrigin: "50% 100%" });
    tl.to(tip, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2.4)" }, tO + 1.0);
    tl.to(barsEl[9], { filter: "brightness(1.35)", duration: 0.2 }, tO + 1.0);
    tl.to(sheen, { x: 2200, duration: 0.9, ease: "power2.inOut" }, w("very") - 0.1);
    const sparks = [[1490, 190], [380, 880], [1560, 860]].map(([x, y], i) => { const s = DR.svg(root, { x: x - 26, y: y - 26, w: 52, h: 52 }, `<path d="M26 2 C27.5 18 34 24.5 50 26 C34 27.5 27.5 34 26 50 C24.5 34 18 27.5 2 26 C18 24.5 24.5 18 26 2Z" fill="${i === 1 ? C.pink : C.cyan}"/>`); gsap.set(s, { scale: 0, rotate: -90, transformOrigin: "50% 50%" }); return s; });
    tl.to(sparks, { scale: 1, rotate: 0, duration: 0.5, ease: "back.out(3)", stagger: 0.09 }, w("good") - 0.05);
    tl.to(sparks, { scale: 0, rotate: 90, duration: 0.3, ease: "power2.in", stagger: 0.05 }, w("good") + 0.8);
    DR.cue("shimmer", w("good") - 0.05, 0.22);

    // "but they are files": the report folds down into one file
    const tF = w("files");
    tl.to(br, { rotationY: 0, rotationX: 0, duration: 0.3, ease: "power3.out" }, w("but") - 0.05);
    tl.to([cur, tip, html], { autoAlpha: 0, duration: 0.2 }, w("but") - 0.05);
    tl.to(panels, { scale: 0.2, autoAlpha: 0, x: (i) => [200, 0, -200, 160, -160, 0][i], y: (i) => [140, 140, 140, 0, 0, -180][i], duration: 0.4, ease: "power3.in", stagger: 0.025 }, w("they") - 0.05);
    tl.to(top, { autoAlpha: 0, duration: 0.25 }, w("they"));
    const FX0 = 830, FY0 = 330, FW = 260, FH = 340;
    tl.to(br, { left: FX0, top: FY0, width: FW, height: FH, duration: 0.55, ease: "expo.inOut" }, tF - 0.5);
    tl.to(glass, { width: FW, height: FH, borderRadius: 18, duration: 0.55, ease: "expo.inOut" }, tF - 0.5);
    tl.to(paper, { autoAlpha: 1, duration: 0.35 }, tF - 0.3);
    const ear = h(br, "abs", { right: 0, top: 0, w: 70, h: 70, bg: "#C9C2FA", clipPath: "polygon(0 0, 0 100%, 100% 100%)", r: "0 0 0 10px", op: 0 });
    const strip = h(br, "abs", { x: 0, bottom: 0, w: FW, h: 64, bg: C.cyan, r: "0 0 18px 18px", display: "grid", placeItems: "center", op: 0 });
    h(strip, "mono", { fs: 20, c: "#07061A", fontWeight: 700, letterSpacing: ".06em", textTransform: "none" }, "report.html", "span");
    const blocks = [];
    for (let i = 0; i < 12; i++) blocks.push(h(br, "abs", { x: 34 + (i % 3) * 66, y: 40 + Math.floor(i / 3) * 52, w: 56, h: 40, r: 7, bg: C.tang, boxShadow: "0 0 18px rgba(255,138,42,.7)" }));
    gsap.set(blocks, { autoAlpha: 0, scale: 0.4 });
    tl.to([ear, strip], { autoAlpha: 1, duration: 0.2 }, tF - 0.05);
    tl.to(br, { keyframes: [{ scaleX: 1.12, scaleY: 0.88, duration: 0.07 }, { scaleX: 0.96, scaleY: 1.05, duration: 0.12 }, { scaleX: 1, scaleY: 1, duration: 0.35, ease: "elastic.out(1,0.5)" }] }, tF + 0.02);
    const ring = DR.svg(root, { x: 960 - 300, y: 500 - 300, w: 600, h: 600 }, `<circle cx="300" cy="300" r="150" fill="none" stroke="${C.text}" stroke-width="3"/>`);
    gsap.set(ring, { autoAlpha: 0, scale: 0.6, transformOrigin: "50% 50%" });
    tl.to(ring, { keyframes: [{ autoAlpha: 0.8, duration: 0.02 }, { autoAlpha: 0, scale: 1.9, duration: 0.6, ease: "power2.out" }] }, tF + 0.02);
    DR.shake(tF + 0.02, 6, 0.35); DR.cue("impact", tF + 0.02, 0.3);

    // "The data sits inside them": an x-ray shows what the file carries
    const tX = w("the", 3) + 0.05;
    tl.to(paper, { autoAlpha: 0.22, duration: 0.5 }, tX + 0.1);
    tl.to(blocks, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2.2)", stagger: 0.03 }, tX + 0.2);
    const scan = h(br, "abs", { x: -10, y: -40, w: FW + 20, h: 36, bg: "linear-gradient(to bottom, transparent, rgba(41,227,255,.85), transparent)", z: 3 });
    gsap.set(scan, { autoAlpha: 0 });
    tl.to(scan, { autoAlpha: 1, duration: 0.05 }, tX);
    tl.to(scan, { y: FH + 40, duration: 0.7, ease: "power1.inOut" }, tX);
    tl.to(scan, { autoAlpha: 0, duration: 0.1 }, tX + 0.65);
    DR.cue("scan", tX, 0.28);
    const di = h(root, "chip", { x: 1150, y: 430, c: C.tang }, "DATA INSIDE");
    const lead = DR.svg(root, { x: 1090, y: 440, w: 70, h: 20 }, `<path d="M0 10 L60 10" stroke="${C.tang}" stroke-width="3" pathLength="1"/>`);
    DR.draw(lead.querySelector("path"), w("sits") - 0.1, 0.3);
    DR.pop(di, w("sits"), { ease: "back.out(2.2)" });

    // "once one is shared": copies burst out
    const tS = w("shared") - 0.3;
    tl.to([di, lead], { autoAlpha: 0, duration: 0.25 }, tS - 0.25);
    const N = 11, copies = [];
    for (let i = 0; i < N + 1; i++) {
      const a = (i / (N + 1)) * Math.PI * 2 + 0.3, rx = 700 + hash(i + 3) * 60, ry = 360 + hash(i + 8) * 40;
      const tx = 960 + Math.cos(a) * rx - 60, ty = 540 + Math.sin(a) * ry - 78;
      copies.push({ a, tx, ty, rot: (hash(i + 21) - 0.5) * 30 });
    }
    const copyEls = copies.slice(0, N).map((cp, i) => {
      const c = h(root, "abs", { x: 960 - 60, y: 500 - 78, w: 120, h: 156, r: 10, bg: "rgba(238,235,255,.28)", boxShadow: "inset 0 0 0 2px rgba(238,235,255,.75), 0 16px 30px -12px rgba(0,0,0,.8)" });
      h(c, "abs", { right: 0, top: 0, w: 32, h: 32, bg: "#C9C2FA", clipPath: "polygon(0 0, 0 100%, 100% 100%)" });
      const bl = []; for (let k = 0; k < 9; k++) bl.push(h(c, "abs", { x: 16 + (k % 3) * 30, y: 18 + Math.floor(k / 3) * 26, w: 24, h: 18, r: 4, bg: C.tang, boxShadow: "0 0 10px rgba(255,138,42,.7)" }));
      h(c, "abs", { x: 0, bottom: 0, w: 120, h: 30, bg: C.cyan, r: "0 0 10px 10px" });
      gsap.set(c, { autoAlpha: 0, scale: 0.5 });
      return { c, bl };
    });
    tl.to(br, { scale: 120 / FW, x: copies[N].tx - FX0 - (FW - 120) / 2, y: copies[N].ty - FY0 - (FH - 156) / 2, rotate: copies[N].rot, duration: 0.7, ease: "expo.inOut" }, tS - 0.1);
    copyEls.forEach((ce, i) => {
      const cp = copies[i], dx = cp.tx - (960 - 60), dy = cp.ty - (500 - 78);
      const mx = dx * 0.5 - dy * 0.25, my = dy * 0.5 + dx * 0.25;
      tl.to(ce.c, { autoAlpha: 1, duration: 0.1 }, tS + i * 0.045);
      tl.to(ce.c, { motionPath: { path: [{ x: 0, y: 0 }, { x: mx, y: my }, { x: dx, y: dy }], curviness: 1.2 }, scale: 1, rotate: cp.rot, duration: 0.75, ease: "expo.out" }, tS + i * 0.045);
      const bd = 1.0 + hash(i) * 0.5, b0 = tS + 0.9 + i * 0.045; let nrep = Math.floor((END - 2.85 - b0) / bd) - 1; if (nrep % 2 === 0) nrep -= 1;
      if (nrep > 0) tl.to(ce.c, { y: "+=14", duration: bd, ease: "sine.inOut", repeat: nrep, yoyo: true }, b0);
    });
    DR.cue("send", tS, 0.38); DR.cue("swish", tS + 0.05, 0.2);

    // "nobody controls who opens it"
    const avs = copies.slice(0, N + 1).map((cp, i) => {
      const side = Math.cos(cp.a) > 0 ? -1 : 1;
      const av = h(root, "avatar", { x: cp.tx + 60 + side * 98 - 26, y: cp.ty + 20, w: 52, h: 52, boxShadow: "inset 0 0 0 3px #FF3D8A" });
      gsap.set(av, { autoAlpha: 0, scale: 0.3 });
      return av;
    });
    const tN = w("nobody");
    tl.to(avs, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(2.6)", stagger: { each: 0.09, from: "random" } }, tN);
    DR.cue("pop", tN, 0.22);
    const q1 = h(root, "abs lite", { x: 0, y: 420, w: 1920, textAlign: "center", fs: 150, overflow: "hidden", lineHeight: 1.15 });
    const q1w = ["who", "opens", "it?"].map((t) => h(q1, "", { display: "inline-block", padding: "0 .1em" }, t, "span"));
    q1w[2].innerHTML = 'it<span style="color:#FF3D8A">?</span>';
    gsap.set(q1w, { yPercent: 170 });
    tl.to(q1w[0], { yPercent: 0, duration: 0.6, ease: "expo.out" }, w("who") - 0.05);
    tl.to(q1w[1], { yPercent: 0, duration: 0.6, ease: "expo.out" }, w("opens") - 0.05);
    tl.to(q1w[2], { yPercent: 0, duration: 0.6, ease: "expo.out" }, w("it") - 0.05);
    const tK = w("knows");
    tl.to(q1w, { yPercent: -175, duration: 0.4, ease: "power3.in", stagger: 0.04 }, tK - 0.15);

    // "or knows whether its numbers are current": the copies go stale and glitch
    copyEls.forEach((ce, i) => tl.to(ce.bl, { backgroundColor: "#4A4580", boxShadow: "0 0 0px rgba(255,138,42,0)", duration: 0.5, stagger: 0.03 }, tK + i * 0.09));
    tl.to(blocks, { backgroundColor: "#4A4580", boxShadow: "0 0 0px rgba(255,138,42,0)", duration: 0.5, stagger: 0.02 }, tK + 0.5);
    const tG = w("numbers");
    copyEls.forEach((ce, i) => tl.to(ce.c, { keyframes: [{ skewX: 14, x: "+=10", duration: 0.04 }, { skewX: -10, x: "-=18", duration: 0.04 }, { skewX: 0, x: "+=8", duration: 0.05 }] }, tG + hash(i + 2) * 0.2));
    tl.to(DR.FX, { keyframes: [{ grainBoost: 0.16, duration: 0.05 }, { grainBoost: 0, duration: 0.5 }] }, tG);
    DR.cue("glitch", tG, 0.32);
    const q2 = h(root, "abs lite", { x: 0, y: 420, w: 1920, textAlign: "center", fs: 170, overflow: "hidden", lineHeight: 1.15 });
    const q2s = h(q2, "", { display: "inline-block" }, 'current<span style="color:#FF3D8A">?</span>', "span");
    gsap.set(q2s, { yPercent: 170 });
    tl.to(q2s, { yPercent: 0, duration: 0.6, ease: "expo.out" }, w("current") - 0.08);
    tl.to(q2s, { keyframes: [{ x: 8, duration: 0.03 }, { x: -6, duration: 0.03 }, { x: 0, duration: 0.03 }] }, w("current") + 0.35);
    tl.to(q2s, { keyframes: [{ x: -10, skewX: -8, duration: 0.03 }, { x: 6, skewX: 6, duration: 0.03 }, { x: 0, skewX: 0, duration: 0.04 }] }, w("current") + 1.25);

    // hand-off: the copies arrange into the spread of dashboards that opens scene 3
    const tH2 = END - 2.7;
    tl.to(q2s, { yPercent: -175, duration: 0.4, ease: "power3.in" }, tH2 - 0.3);
    tl.to(avs, { scale: 0, autoAlpha: 0, duration: 0.3, ease: "power2.in", stagger: 0.02 }, tH2 - 0.3);
    const all = copyEls.map((c) => c.c).concat([br]);
    DR.s3slots.forEach((sl, i) => {
      const el = all[i], isBr = el === br;
      const cx = sl.x + sl.w / 2, cy = sl.y + sl.h / 2;
      if (isBr) {
        tl.to(br, { x: cx - FX0 - FW / 2, y: cy - FY0 - FH / 2, rotate: 0, scale: 0.56, duration: 1.1, ease: "expo.inOut" }, tH2 + i * 0.035);
      } else {
        const cp = copies[i];
        tl.to(el, { x: cx - 960, y: cy - 500, rotate: 0, scale: 1.25, duration: 1.1, ease: "expo.inOut" }, tH2 + i * 0.035);
      }
      tl.to(el, { autoAlpha: 0, duration: 0.35 }, tH2 + 1.0 + i * 0.03);
    });
    DR.cue("whoosh1", tH2, 0.3);
  }

  /* ================= SCENE 3 ================= */
  // grid geometry shared with scene 2's hand-off
  const CW = 330, CH = 200, GXX = 40, GYY = 40, CX0 = 240, CY0 = 220;
  DR.s3slots = []; for (let i = 0; i < 12; i++) DR.s3slots.push({ x: CX0 + (i % 4) * (CW + GXX), y: CY0 + Math.floor(i / 4) * (CH + GYY), w: CW, h: CH });
  function S3() {
    const T = S(3), END = E(3), w = (x, k) => W(3, x, k);
    const root = h(shakeEl, "scene", { id: "s3" });
    DR.show(root, T - 1.5); DR.vanish(root, END + 0.02);
    DR.mood(T, 1.5, [{ r: 123, g: 97, b: 255, a: 0.32 }, { r: 255, g: 61, b: 138, a: 0.16 }, { a: 0.08 }]);
    const persp = h(root, "abs", { x: 0, y: 0, w: 1920, h: 1080, perspective: "1600px", perspectiveOrigin: "960px 540px" });
    const depth = h(persp, "abs", { x: 0, y: 0, w: 1920, h: 1080, transformStyle: "preserve-3d" });
    const kinds = ["bars", "line", "kpi", "donut", "line", "bars", "donut", "kpi", "bars", "kpi", "line", "donut"];
    const cards = DR.s3slots.map((s, i) => {
      const c = darkCard(depth, s.x, s.y, s.w, s.h);
      miniDash(c, kinds[i], i * 7 + 3, s.w, s.h);
      const ring = h(c, "abs", { x: -2, y: -2, w: s.w + 4, h: s.h + 4, r: 18, boxShadow: "0 0 0 3px #29E3FF, 0 0 30px rgba(41,227,255,.5)", op: 0 });
      gsap.set(c, { autoAlpha: 0 });
      return { c, ring, s };
    });
    cards.forEach((k, i) => tl.to(k.c, { autoAlpha: 1, duration: 0.45 }, T - 1.45 + i * 0.03));

    // one-off questions: asked, answered, put back
    const ONE = [2, 4, 9, 11];
    ONE.forEach((ci, j) => {
      const k = cards[ci], t0 = w("for") + 0.1 + j * 0.55;
      const q = h(depth, "abs", { x: k.s.x + k.s.w - 34, y: k.s.y - 26, w: 60, h: 60, r: 30, bg: C.cyan, display: "grid", placeItems: "center", fs: 34, fontWeight: 700, c: "#07061A", fontFamily: "var(--f-display)", z: 3 }, "?");
      const ok = h(depth, "abs", { x: k.s.x + k.s.w - 34, y: k.s.y - 26, w: 60, h: 60, r: 30, bg: C.lime, display: "grid", placeItems: "center", z: 3 },
        `<svg width="30" height="30" viewBox="0 0 30 30" style="position:static"><path d="M7 15.5l5 5 11-12" fill="none" stroke="#07061A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      DR.pop(q, t0, { ease: "back.out(3)" });
      tl.to(k.ring, { keyframes: [{ autoAlpha: 1, duration: 0.1 }, { autoAlpha: 0, duration: 0.5 }] }, t0 + 0.12);
      tl.to(q, { scale: 0, autoAlpha: 0, duration: 0.15 }, t0 + 0.32);
      DR.pop(ok, t0 + 0.32, { ease: "back.out(3)" });
      tl.to(k.c, { z: -220, autoAlpha: 0.32, duration: 0.6, ease: "power2.inOut" }, t0 + 0.6);
      tl.to(ok, { z: -220, scale: 0.7, autoAlpha: 0.5, duration: 0.6, ease: "power2.inOut" }, t0 + 0.6);
      k.ok = ok;
      DR.cue("tick", t0 + 0.32, 0.22);
      if (j === 0) { const ch = h(depth, "chip", { x: k.s.x + 10, y: k.s.y + k.s.h + 14, c: C.cyan, z: 3 }, "ONE-OFF"); DR.pop(ch, w("one-off"), {}); tl.to(ch, { autoAlpha: 0, duration: 0.3 }, w("some") - 0.2); }
    });
    tl.to(ONE.map((i) => cards[i].ok), { scale: 0.9, duration: 0.15, yoyo: true, repeat: 1 }, w("works"));

    // "Some reports go further": three come forward
    const KEEP = [1, 6, 8], tG = w("some") - 0.05;
    const rowX = [430, 960, 1490], rowY = 560, SC = 1.3;
    cards.forEach((k, i) => { if (!KEEP.includes(i)) tl.to(k.c, { z: -420, autoAlpha: 0.14, duration: 0.8, ease: "power2.inOut" }, tG + hash(i) * 0.25); });
    tl.to(ONE.map((i) => cards[i].ok), { autoAlpha: 0, duration: 0.3 }, tG);
    KEEP.forEach((ci, j) => {
      const k = cards[ci], cx = k.s.x + CW / 2, cy = k.s.y + CH / 2, dx = rowX[j] - cx, dy = rowY - cy;
      tl.to(k.c, { motionPath: { path: [{ x: 0, y: 0 }, { x: dx * 0.5, y: dy * 0.5 - 90 }, { x: dx, y: dy }], curviness: 1.1 }, z: 70, scale: SC, duration: 0.95, ease: "expo.inOut" }, tG + 0.1 + j * 0.08);
      tl.to(k.c, { boxShadow: "inset 0 0 0 2.5px rgba(123,97,255,1), 0 0 70px -6px rgba(123,97,255,.85)", duration: 0.6 }, tG + 0.6 + j * 0.08);
    });
    DR.cue("whoosh2", tG, 0.3);

    // why they matter
    const chipY = rowY - (CH * SC) / 2 - 76;
    const mk = (txt, x, t, col) => { const c = h(root, "chip", { x, y: chipY, c: col, z: 5 }, txt); DR.layout.push(() => { c.style.left = x - c.offsetWidth / 2 + "px"; }); DR.pop(c, t, { ease: "back.out(2.2)" }); DR.cue("pop", t, 0.2); return c; };
    const c1 = mk("EVERY WEEK", rowX[0], w("every") - 0.05, C.violet);
    const loop = DR.svg(root, { x: rowX[0] - 44, y: rowY + (CH * SC) / 2 + 26, w: 88, h: 88, z: 5 }, `<g fill="none" stroke="${C.violet}" stroke-width="7" stroke-linecap="round"><path d="M74 44 A30 30 0 1 1 62 20"/><path d="M50 12 L64 20 L56 34"/></g>`);
    gsap.set(loop, { autoAlpha: 0, scale: 0.4, transformOrigin: "50% 50%" });
    tl.to(loop, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, w("week") - 0.1);
    tl.to(loop, { rotate: 720, duration: 4, ease: "none" }, w("week"));
    const c2 = mk("ACROSS TEAMS", rowX[1], w("across") - 0.05, C.violet);
    const teamY = rowY + (CH * SC) / 2 + 70;
    const tLines = DR.svg(root, { x: rowX[1] - 220, y: rowY + (CH * SC) / 2, w: 440, h: 100, z: 4 }, [-180, 0, 180].map((dx) => `<path d="M220 4 C220 40 ${220 + dx} 30 ${220 + dx} 70" fill="none" stroke="${C.violet}" stroke-width="3" pathLength="1"/>`).join(""));
    DR.draw(tLines.querySelectorAll("path"), w("across"), 0.45, "power2.out", 0.05);
    const teams = [-180, 0, 180].map((dx, i) => {
      const g = h(root, "abs", { x: rowX[1] + dx - 48, y: teamY, w: 96, h: 44, z: 5 });
      for (let k = 0; k < 3; k++) h(g, "avatar", { x: k * 26, y: 0, w: 44, h: 44, boxShadow: "inset 0 0 0 3px #7B61FF, 0 0 0 3px #07061A" });
      gsap.set(g, { autoAlpha: 0, scale: 0.4 });
      return g;
    });
    tl.to(teams, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(2.4)", stagger: 0.08 }, w("teams") - 0.1);
    const c3 = mk("DECISIONS", rowX[2], w("drive") - 0.05, C.violet);
    const dec = DR.svg(root, { x: rowX[2] - 120, y: rowY + (CH * SC) / 2, w: 240, h: 150, z: 4 },
      `<path class="p" d="M120 4 L120 60" fill="none" stroke="${C.violet}" stroke-width="3" pathLength="1"/>
       <path class="p" d="M120 60 L60 110" fill="none" stroke="${C.violet}" stroke-width="3" pathLength="1"/>
       <path class="p" d="M120 60 L180 110" fill="none" stroke="${C.lime}" stroke-width="4" pathLength="1"/>
       <rect class="d" x="105" y="45" width="30" height="30" transform="rotate(45 120 60)" fill="#07061A" stroke="${C.violet}" stroke-width="3"/>
       <circle class="k" cx="180" cy="122" r="16" fill="${C.lime}"/><circle class="k2" cx="60" cy="122" r="12" fill="none" stroke="rgba(152,146,201,.5)" stroke-width="3"/>`);
    DR.draw(dec.querySelectorAll(".p"), w("decisions") - 0.2, 0.5, "power2.out", 0.12);
    DR.pop(dec.querySelectorAll(".d,.k,.k2"), w("decisions"), { stagger: 0.1 });

    // "Those reports need what any business system has:" — they gather into one
    const tT = w("those") - 0.05;
    tl.to([c1, c2, c3, loop, tLines, dec, ...teams], { autoAlpha: 0, duration: 0.3, stagger: 0.02 }, tT - 0.1);
    cards.forEach((k, i) => { if (!KEEP.includes(i)) tl.to(k.c, { autoAlpha: 0, duration: 0.4 }, tT + hash(i + 4) * 0.2); });
    const SC2 = 1.58, stackOff = [[-30, -30, -5], [0, 0, 3], [30, 30, 0]];
    KEEP.forEach((ci, j) => {
      const k = cards[ci], cx = k.s.x + CW / 2, cy = k.s.y + CH / 2, [ox, oy, rot] = stackOff[j];
      tl.to(k.c, { x: 960 + ox - cx, y: 540 + oy - cy, rotate: rot, scale: SC2, z: 80 + j * 30, duration: 0.85, ease: "expo.inOut" }, tT + 0.1 + j * 0.07);
    });
    DR.cue("whoosh1", tT + 0.1, 0.28);

    // the four needs dock around the stack
    const front = { x: 960 + 30 - (CW * SC2) / 2, y: 540 + 30 - (CH * SC2) / 2, w: CW * SC2, h: CH * SC2 };
    const MW = 470, MH = 104;
    const icons = {
      owner: `<circle cx="24" cy="17" r="9" fill="#07061A"/><path d="M8 40c2-9 9-13 16-13s14 4 16 13" fill="#07061A"/>`,
      fresh: `<g class="spin" fill="none" stroke="#07061A" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M38 20a15 15 0 0 0-27-5"/><path d="M10 6v9h9"/><path d="M10 28a15 15 0 0 0 27 5"/><path d="M38 42v-9h-9"/></g>`,
      lock: `<path class="sh" d="M15 22v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#07061A" stroke-width="4.5" stroke-linecap="round"/><rect x="10" y="22" width="28" height="20" rx="4" fill="#07061A"/>`,
      audit: `<circle cx="21" cy="21" r="11" fill="none" stroke="#07061A" stroke-width="4.5"/><path d="M29 29l10 10" stroke="#07061A" stroke-width="5" stroke-linecap="round"/>`,
    };
    const MODS = [
      { txt: "An owner", ic: "owner", col: C.cyan, x: 120, y: 190, from: [-560, -120], t: w("owner") + 0.05, corner: [front.x, front.y], port: [120 + MW, 190 + MH / 2] },
      { txt: "Up to date", ic: "fresh", col: C.lime, x: 1920 - 120 - MW, y: 190, from: [560, -120], t: w("data") - 0.25, corner: [front.x + front.w, front.y], port: [1920 - 120 - MW, 190 + MH / 2] },
      { txt: "Controlled access", ic: "lock", col: C.amber, x: 120, y: 1080 - 190 - MH, from: [-560, 120], t: w("access") + 0.05, corner: [front.x, front.y + front.h], port: [120 + MW, 1080 - 190 - MH / 2] },
      { txt: "Auditable", ic: "audit", col: C.pink, x: 1920 - 120 - MW, y: 1080 - 190 - MH, from: [560, 120], t: w("record") + 0.05, corner: [front.x + front.w, front.y + front.h], port: [1920 - 120 - MW, 1080 - 190 - MH / 2] },
    ];
    const portT = w("what") ;
    const conns = [];
    MODS.forEach((m, i) => {
      const port = DR.svg(root, { x: m.port[0] - 30, y: m.port[1] - 30, w: 60, h: 60, z: 6 }, `<circle cx="30" cy="30" r="20" fill="none" stroke="${m.col}" stroke-width="3" stroke-dasharray="5 6"/>`);
      gsap.set(port, { autoAlpha: 0, scale: 0.3, transformOrigin: "50% 50%" });
      tl.to(port, { autoAlpha: 0.8, scale: 1, duration: 0.4, ease: "back.out(2)" }, portT + i * 0.08);
      tl.to(port, { rotate: 180, duration: 6, ease: "none" }, portT);
      const [px, py] = m.port, [cx, cy] = m.corner;
      const cn = DR.svg(root, { x: Math.min(px, cx) - 12, y: Math.min(py, cy) - 12, w: Math.abs(cx - px) + 24, h: Math.abs(cy - py) + 24, z: 6, world: true }, `<path d="M${px} ${py} C${(px + cx) / 2} ${py} ${(px + cx) / 2} ${cy} ${cx} ${cy}" fill="none" stroke="${m.col}" stroke-width="3" pathLength="1"/><circle cx="${cx}" cy="${cy}" r="7" fill="${m.col}"/>`);
      const cpth = cn.querySelector("path"), cdot = cn.querySelector("circle");
      gsap.set(cdot, { autoAlpha: 0 });
      conns.push(cn);
      const mod = h(root, "abs", { x: m.x, y: m.y, w: MW, h: MH, r: 22, z: 8, bg: "linear-gradient(170deg, #241F66, #14113F)", boxShadow: `inset 0 0 0 2px ${m.col}, 0 0 50px -12px ${m.col}, 0 30px 50px -20px rgba(0,0,0,.8)`, display: "flex", alignItems: "center", gap: "20px", padding: "0 26px 0 22px" });
      const ib = h(mod, "", { w: 62, h: 62, r: 18, bg: m.col, display: "grid", placeItems: "center", flex: "none" }, `<svg width="48" height="48" viewBox="0 0 48 48" style="position:static;overflow:visible">${icons[m.ic]}</svg>`);
      h(mod, "", { fontFamily: "var(--f-display)", fontWeight: 650, fs: 34, letterSpacing: "-0.02em", whiteSpace: "nowrap" }, m.txt);
      gsap.set(mod, { x: m.from[0], y: m.from[1], autoAlpha: 0, rotate: m.from[0] > 0 ? 14 : -14, scale: 0.8 });
      const tl0 = m.t - 0.55;
      tl.to(mod, { autoAlpha: 1, duration: 0.15 }, tl0);
      tl.to(mod, { motionPath: { path: [{ x: m.from[0], y: m.from[1] }, { x: m.from[0] * 0.35, y: m.from[1] * -0.6 }, { x: 0, y: 0 }], curviness: 1 }, rotate: 0, scale: 1, duration: 0.55, ease: "power3.out" }, tl0);
      tl.to(mod, { keyframes: [{ scale: 1.08, duration: 0.06 }, { scale: 1, duration: 0.35, ease: "elastic.out(1, 0.5)" }] }, m.t);
      tl.to(port, { autoAlpha: 0, scale: 1.6, duration: 0.35 }, m.t);
      DR.draw(cpth, m.t + 0.02, 0.35, "power2.out");
      tl.to(cdot, { autoAlpha: 1, duration: 0.1 }, m.t + 0.32);
      DR.cue("tick", m.t, 0.36);
      const ico = ib.querySelector("svg");
      if (m.ic === "fresh") tl.to(ico.querySelector(".spin"), { rotate: 360, transformOrigin: "24px 24px", duration: 0.8, ease: "power2.out" }, m.t);
      if (m.ic === "lock") { const s = ico.querySelector(".sh"); gsap.set(s, { y: -7 }); tl.to(s, { y: 0, duration: 0.25, ease: "power3.in" }, m.t + 0.05); }
      if (m.ic === "audit") tl.to(ico, { keyframes: [{ rotate: -14, duration: 0.12 }, { rotate: 10, duration: 0.12 }, { rotate: 0, duration: 0.2 }] }, m.t + 0.05);
      if (m.ic === "owner") tl.to(ico, { keyframes: [{ y: -5, duration: 0.12 }, { y: 0, duration: 0.25, ease: "bounce.out" }] }, m.t + 0.03);
      m.el = mod;
    });
    tl.to(MODS.map((m) => m.el), { keyframes: [{ scale: 1.05, duration: 0.12 }, { scale: 1, duration: 0.3 }] , stagger: 0.06 }, w("produced"));

    // hand-off to scene 4: the stack opens into the browser, the needs become the room's corners
    const tX = END - 3.0;
    const BRX = 490, BRY = 214, BRW = 940, BRH = 640;
    const frame = h(root, "glass", { x: front.x, y: front.y, w: front.w, h: front.h, r: 22, z: 7, overflow: "hidden", op: 0 });
    const ftop = h(frame, "abs", { x: 0, y: 0, w: "100%", h: 46, bg: "rgba(10,8,34,.55)", borderBottom: "1px solid rgba(170,160,255,.18)", op: 0 });
    ["#FF3D8A", "#FFC43D", "#C6FF3A"].forEach((c, i) => h(ftop, "abs", { x: 20 + i * 22, y: 17, w: 12, h: 12, r: 6, bg: c }));
    tl.to(frame, { autoAlpha: 1, duration: 0.3 }, tX);
    KEEP.forEach((ci) => tl.to(cards[ci].c, { autoAlpha: 0, duration: 0.3 }, tX + 0.15));
    tl.to(frame, { left: BRX, top: BRY, width: BRW, height: BRH, duration: 0.95, ease: "expo.inOut" }, tX + 0.25);
    tl.to(ftop, { autoAlpha: 1, duration: 0.3 }, tX + 0.8);
    tl.to(conns, { autoAlpha: 0, duration: 0.3 }, tX);
    const corners = [[470, 200], [1450, 200], [470, 870], [1450, 870]];
    MODS.forEach((m, i) => {
      const [cx, cy] = corners[i];
      tl.to(m.el, { x: cx - (m.x + MW / 2), y: cy - (m.y + MH / 2), scale: 0.06, autoAlpha: 0, duration: 0.8, ease: "expo.inOut" }, tX + 0.35 + i * 0.07);
      const dot = h(root, "abs", { x: cx - 11, y: cy - 11, w: 22, h: 22, r: 11, bg: C.violet, boxShadow: "0 0 24px #7B61FF, 0 0 0 4px rgba(123,97,255,.25)", z: 9 });
      gsap.set(dot, { autoAlpha: 0, scale: 0.2 });
      tl.to(dot, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(3)" }, tX + 1.0 + i * 0.07);
    });
    DR.cue("swish", tX + 0.35, 0.24);
  }

  DR.layout = DR.layout || [];
  DR.scenesOrder.push(S1, S2, S3);
})();
