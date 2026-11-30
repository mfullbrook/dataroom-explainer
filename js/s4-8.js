/* Scenes 4–8, all inside the room's 3D world. */
(function () {
  "use strict";
  const { tl, h, W, S, E, hash } = DR;
  const C = DR.C, G = DR.G;
  let R, cam, world, ui;

  const camTo = (t, d, v, ease = "power3.inOut") => tl.to(cam, Object.assign({ duration: d, ease }, v), t);
  const bbPop = (b, t, o = {}) => { gsap.set(b.inner, { autoAlpha: 0, scale: o.from != null ? o.from : 0.2 }); tl.to(b.inner, { autoAlpha: 1, duration: 0.12, ease: "none" }, t); tl.to(b.inner, { scale: 1, duration: o.d || 0.55, ease: o.ease || "back.out(2.4)" }, t); return b; };
  const bbOut = (b, t, d = 0.3) => tl.to(b.inner, { autoAlpha: 0, scale: 0.6, duration: d, ease: "power2.in" }, t);
  const pathIn = (svg, d, attrs) => {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d);
    for (const k in attrs) { if (k === "opacity" || k === "autoAlpha") continue; p.setAttribute(k, attrs[k]); }
    svg.appendChild(p);
    const op = attrs.autoAlpha != null ? attrs.autoAlpha : attrs.opacity;
    if (op != null) gsap.set(p, { autoAlpha: +op });   // inline, so fades read the right start value
    return p;
  };
  /* streams of small billboard dots flowing along an arc, positioned per frame */
  function stream(o) {
    const els = [];
    for (let i = 0; i < o.n; i++) {
      const el = document.createElement("div");
      h(el, "", { position: "absolute", left: "0", top: "0", width: o.size + "px", height: o.size + "px", borderRadius: "50%", background: o.col, boxShadow: `0 0 ${o.size}px ${o.col}`, transform: "translate(-50%,-50%)" });
      el.style.position = "absolute"; el.style.left = "0"; el.style.top = "0"; el.style.transformOrigin = "0 0"; el.style.visibility = "hidden";
      world.appendChild(el); els.push(el);
    }
    const [x0, y0, z0] = o.from, [x1, y1, z1] = o.to;
    DR.onFrame((t) => {
      const on = t >= o.t0 && t <= o.t1 + o.period;
      for (let i = 0; i < o.n; i++) {
        const el = els[i];
        if (!on) { if (el.style.visibility !== "hidden") el.style.visibility = "hidden"; continue; }
        const raw = (t - o.t0) / o.period + i / o.n, u = raw % 1, born = o.t0 + (i / o.n) * -o.period;
        const cycleStart = t - u * o.period;
        if (cycleStart < o.t0 - 1e-6 || cycleStart > o.t1) { el.style.visibility = "hidden"; continue; }
        el.style.visibility = "visible";
        const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u + Math.sin(Math.PI * u) * o.lift;
        el.style.opacity = String(Math.min(1, Math.sin(Math.PI * u) * 1.6));
        el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateZ(${-cam.rz}deg) rotateX(${-cam.rx}deg)`;
      }
    });
  }
  /* a glowing token that flies along an arc as a billboard */
  function flyer(html, css, from, to, t, d, lift, o = {}) {
    const a = { x: from[0], y: from[1], z: from[2], s: o.s0 != null ? o.s0 : 1 };
    const b = R.bb(html, a, { css: Object.assign({ position: "absolute" }, css), ay: -50 });
    gsap.set(b.inner, { autoAlpha: 0 });
    tl.to(b.inner, { autoAlpha: 1, duration: 0.08, ease: "none" }, t);
    tl.to(a, { x: to[0], y: to[1], duration: d, ease: o.ease || "power2.inOut" }, t);
    tl.to(a, { keyframes: [{ z: Math.max(from[2], to[2]) + lift, duration: d / 2, ease: "power2.out" }, { z: to[2], duration: d / 2, ease: "power2.in" }] }, t);
    if (o.s1 != null) tl.to(a, { s: o.s1, duration: d, ease: "power2.inOut" }, t);
    if (!o.keep) tl.to(b.inner, { autoAlpha: 0, duration: 0.08, ease: "none" }, t + d - 0.04);
    return b;
  }

  /* ================= SCENE 4: the room ================= */
  function S4() {
    const T = S(4), w = (x, k) => W(4, x, k);
    R = DR.buildRoom(); cam = R.cam; world = R.world;
    ui = R.ui = h(R.root, "abs", { x: 0, y: 0, w: 1920, h: 1080 });
    DR.show(R.root, T - 0.03);
    DR.mood(T, 1.6, [{ r: 123, g: 97, b: 255, a: 0.36 }, { r: 41, g: 227, b: 255, a: 0.12 }, { r: 255, g: 61, b: 138, a: 0.12 }]);
    const FL = G.FL;
    // everything inside starts hidden; the browser and the corner dots carry over from scene 3
    gsap.set([R.floor, R.chat, R.pageBg, R.pHollow, R.pSolid, ...R.plates], { autoAlpha: 0 });
    gsap.set(R.edgePaths, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set([...R.store.faces, ...R.sbx.faces.filter((f) => f !== R.sbx.f.top), R.code], { autoAlpha: 0 });
    const corners = [[FL.x, FL.y], [FL.x + FL.w, FL.y], [FL.x + FL.w, FL.y + FL.h], [FL.x, FL.y + FL.h]];
    const dots = [[FL.x, FL.y], [FL.x + FL.w, FL.y], [FL.x, FL.y + FL.h], [FL.x + FL.w, FL.y + FL.h]].map(([x, y]) => { const d = h(world, "abs", { x: x - 11, y: y - 11, w: 22, h: 22, r: 11, bg: C.violet, boxShadow: "0 0 24px #7B61FF, 0 0 0 4px rgba(123,97,255,.25)" }); gsap.set(d, { z: 4 }); return d; });

    // walls trace themselves from the four corners
    const tW = T + 0.2, dW = 1.35;
    for (let i = 0; i < 4; i++) {
      DR.draw([R.edgePaths[i * 2], R.edgePaths[i * 2 + 1]], tW, dW, "power2.inOut");
      const [sx, sy] = corners[i], [ex, ey] = corners[(i + 1) % 4];
      const head = h(world, "abs", { x: sx - 20, y: sy - 20, w: 40, h: 40, r: "50%", bg: "radial-gradient(circle, #fff 0, #fff 18%, #C4B6FF 35%, rgba(123,97,255,0) 70%)" });
      gsap.set(head, { z: 5, autoAlpha: 0 });
      tl.to(head, { autoAlpha: 1, duration: 0.1 }, tW);
      tl.to(head, { x: ex - sx, y: ey - sy, duration: dW, ease: "power2.inOut" }, tW);
      tl.to(head, { autoAlpha: 0, scale: 2.2, duration: 0.3 }, tW + dW);
    }
    tl.to(dots, { scale: 1.8, autoAlpha: 0, duration: 0.4, stagger: 0.05 }, tW + dW - 0.05);
    tl.to(R.floor, { autoAlpha: 1, duration: 0.9, ease: "power2.out" }, T + 0.7);
    DR.cue("riser", T - 0.25, 0.32);

    // "Data Room is an idea for those reports." — the name arrives, then tucks onto the wall
    const title = h(world, "abs disp", { y: 36, fs: 172, c: C.text, transformStyle: "preserve-3d", transformOrigin: "0 0", letterSpacing: "-0.035em" }, "dataroom.ai");
    const tc = DR.chars(title);
    DR.layout.push(() => {
      const tw = title.offsetWidth, left0 = 960 - tw / 2; title.style.left = left0 + "px";
      const k = 0.27;
      tl.to(title, { x: FL.x - left0, y: 118 - 36, scale: k, duration: 0.85, ease: "expo.inOut" }, w("reports") - 0.05);
    });
    gsap.set(tc, { autoAlpha: 0, z: -520, rotationX: 80, y: 40, transformOrigin: "50% 100%" });
    const tT = w("data") - 0.1;
    tl.to(tc, { autoAlpha: 1, duration: 0.2, ease: "none", stagger: 0.04 }, tT);
    tl.to(tc, { z: 0, rotationX: 0, y: 0, duration: 0.95, ease: "expo.out", stagger: 0.04 }, tT);
    camTo(T + 1.3, 1.1, { s: 0.86, fy: 590 });
    DR.cue("impact", tT + 0.08, 0.42); DR.cue("shimmer", tT + 0.4, 0.2);
    camTo(w("reports") + 0.1, 1.1, { s: 0.95, fy: 532 });

    // "You build them the same way...": a conversation on the left, a page forming on the right
    tl.to(R.chat, { autoAlpha: 1, duration: 0.5 }, w("you") - 0.25);
    const bt = [w("build"), w("same"), w("describing"), w("need"), w("refining"), w("conversation")];
    bt.forEach((t, i) => {
      tl.to(R.bubbles[i], { autoAlpha: 1, duration: 0.1 }, t - 0.05);
      tl.to(R.bubbles[i], { scale: 1, duration: 0.5, ease: "back.out(2.2)" }, t - 0.05);
      DR.cue(i % 2 ? "tick" : "pop", t - 0.02, i % 2 ? 0.16 : 0.16);
    });
    tl.to(R.pageBg, { autoAlpha: 1, duration: 0.45 }, w("them") - 0.1);
    gsap.set(R.pHollow, { autoAlpha: 0 });
    tl.to(R.pHollow, { autoAlpha: 1, duration: 0.5 }, w("describing"));
    gsap.set(R.pSolid, { clipPath: "inset(100% 0% 0% 0%)" });
    gsap.set(R.barsS, { scaleY: 0 }); gsap.set(R.barsH, { scaleY: 0 });
    tl.to(R.barsH, { scaleY: (i) => R.V.v0[i], duration: 0.6, ease: "expo.out", stagger: 0.03 }, w("describing") + 0.2);
    tl.to(R.pSolid, { autoAlpha: 1, duration: 0.05 }, w("what") - 0.1);
    tl.to(R.pSolid, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power2.inOut" }, w("what") - 0.1);
    tl.to(R.barsS, { scaleY: (i) => R.V.v0[i], duration: 0.8, ease: "elastic.out(1, 0.55)", stagger: 0.04 }, w("what"));
    gsap.set(R.lineS, { strokeDasharray: 1, strokeDashoffset: 1 });
    // refining changes the page: bars re-sort and a trend line appears
    const tR = w("refining");
    tl.to([...R.barsS], { scaleY: (i) => R.V.v1[i], duration: 0.8, ease: "elastic.out(1, 0.5)", stagger: 0.035 }, tR + 0.1);
    tl.to([...R.barsH], { scaleY: (i) => R.V.v1[i], duration: 0.8, ease: "elastic.out(1, 0.5)", stagger: 0.035 }, tR + 0.1);
    tl.to(R.lineS, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" }, tR + 0.35);
    DR.cue("swish", tR + 0.1, 0.16);

    // "The work happens inside a room": the browser falls away and the room rises in 3D
    const tWk = w("work");
    tl.to(R.brTop, { y: -30, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, tWk - 0.1);
    tl.to(R.br, { autoAlpha: 0, duration: 0.6, ease: "power2.inOut" }, tWk);
    camTo(w("happens") - 0.1, 1.6, { rx: 54, rz: -32, s: 0.76, fx: 960, fy: 560 });
    // the name moves from the floor to stand above the back wall once the walls are up
    const tag = R.bb(`<span style="font:700 46px/1 var(--f-display);letter-spacing:-0.03em;color:#F4F2FF;padding-right:4px">dataroom.ai</span>`, { x: FL.x + 6, y: FL.y, z: G.WH + 14 }, { ax: 0, origin: "0% 100%" });
    gsap.set(tag.inner, { autoAlpha: 0, y: 30 });
    tl.to(title, { autoAlpha: 0, duration: 0.3 }, w("inside"));
    tl.to(tag.inner, { autoAlpha: 1, y: 0, duration: 0.5, ease: "back.out(2)" }, w("inside") + 0.25);
    R.tag = tag;
    DR.cue("zoom", w("happens") - 0.05, 0.3);
    tl.to([R.walls[0].i, R.walls[2].i], { scaleY: 1, duration: 0.7, ease: "back.out(1.5)", stagger: 0.12 }, w("inside") + 0.05);
    tl.to([R.walls[1].i, R.walls[3].i], { scaleX: 1, duration: 0.7, ease: "back.out(1.5)", stagger: 0.12 }, w("inside") + 0.11);
    tl.to([R.chatG, R.pageG], { z: 18, duration: 0.8, ease: "power2.out" }, w("inside"));
    DR.cue("walls", w("room", 2) - 0.35, 0.4);
    // "a governed space"
    DR.scramble(R.govText, "A GOVERNED SPACE", w("governed") - 0.1, 0.7);
    R.walls.forEach((wl, i) => {
      const vert = i % 2 === 1;
      const band = h(wl.i, "abs", vert ? { x: 0, y: -160, w: "100%", h: 160, bg: "linear-gradient(to bottom, transparent, rgba(255,255,255,.75), transparent)" } : { x: -200, y: 0, w: 200, h: "100%", bg: "linear-gradient(to right, transparent, rgba(255,255,255,.75), transparent)" });
      tl.to(band, vert ? { y: FL.h + 160, duration: 1.0, ease: "power1.inOut" } : { x: FL.w + 200, duration: 1.0, ease: "power1.inOut" }, w("governed") + i * 0.08);
    });
    DR.cue("scan", w("governed") - 0.05, 0.22);

    // "with its own data, code, and history": three parts drop into place
    const drop = (box, t, col, cx, cy) => {
      gsap.set(box.g, { z: 620 });
      tl.to(box.faces.filter((f) => f !== R.sbx.f.top), { autoAlpha: 1, duration: 0.1 }, t - 0.34);
      if (box === R.sbx) tl.to(R.code, { autoAlpha: 1, duration: 0.1 }, t - 0.34);
      tl.to(box.g, { z: 0, duration: 0.34, ease: "power3.in" }, t - 0.34);
      tl.to(box.g, { keyframes: [{ scaleX: 1.07, scaleY: 1.07, duration: 0.06 }, { scaleX: 1, scaleY: 1, duration: 0.4, ease: "elastic.out(1, 0.5)" }] }, t);
      R.ripple(cx, cy, t, col, 420);
      DR.shake(t, 6, 0.35); DR.cue("impact", t, 0.26);
    };
    const tDa = w("data") , tCo = w("code") + 0.02, tHi = w("history") + 0.02;
    drop(R.store, w("data", 2) + 0.02, C.tang, G.STORE.x + G.STORE.w / 2, G.STORE.y + G.STORE.h / 2);
    drop(R.sbx, tCo, C.cyan, G.SBX.x + G.SBX.w / 2, G.SBX.y + G.SBX.h / 2);
    R.lblData = R.chipBB("DATA", C.tang, { x: G.STORE.x + G.STORE.w / 2, y: G.STORE.y + 30, z: 120 });
    R.lblCode = R.chipBB("CODE", C.cyan, { x: G.SBX.x + G.SBX.w / 2, y: G.SBX.y + 30, z: 136 });
    R.lblHist = R.chipBB("HISTORY", C.violet, { x: G.CHAT.x + G.CHAT.w / 2, y: G.CHAT.y + 20, z: 96 });
    bbPop(R.lblData, w("data", 2) + 0.08); bbPop(R.lblCode, tCo + 0.06);
    R.plates.forEach((p, i) => { const k = 3 - i; gsap.set(p, { x: k * 9, y: -k * 9 }); });
    tl.to(R.plates, { autoAlpha: 1, x: 0, y: 0, duration: 0.5, ease: "back.out(2)", stagger: 0.07 }, tHi - 0.08);
    tl.to(R.chatG, { z: 38, duration: 0.5, ease: "back.out(2)" }, tHi - 0.1);
    bbPop(R.lblHist, tHi);
    DR.cue("pop", tHi, 0.26);
    // settle into the working view
    camTo(w("history") + 0.65, 1.7, DR.WV);
  }

  /* ================= SCENE 5: data fetched under your identity ================= */
  function S5() {
    const T = S(5), w = (x, k) => W(5, x, k);
    DR.mood(T, 1.5, [{ r: 123, g: 97, b: 255, a: 0.3 }, { r: 255, g: 138, b: 42, a: 0.14 }, { r: 41, g: 227, b: 255, a: 0.1 }]);
    camTo(T + 0.05, 1.5, { fx: 640, fy: 560, s: 1.02, rx: 32, rz: -6 });
    const Wh = G.WARE;
    gsap.set(R.ware.g, { z: -90 });
    tl.to(R.ware.faces, { autoAlpha: 1, duration: 0.5 }, T + 0.3);
    tl.to(R.ware.g, { z: 0, duration: 0.9, ease: "expo.out" }, T + 0.3);
    DR.cue("swish", T + 0.3, 0.2);
    const lblW = R.chipBB("WAREHOUSE", "#C9C4F0", { x: Wh.x + Wh.w / 2, y: Wh.y + 10, z: 170 });
    bbPop(lblW, T + 0.85);
    tl.to(R.gate, { autoAlpha: 0.95, duration: 0.5 }, T + 1.0);
    const reader = R.bb(`<div style="position:relative;width:70px;height:104px;border-radius:16px;background:linear-gradient(170deg,#1E1A5C,#100D36);box-shadow:inset 0 0 0 2.5px #29E3FF,0 0 30px rgba(41,227,255,.5)">
        <div class="scr" style="position:absolute;left:11px;top:12px;width:48px;height:40px;border-radius:8px;background:#07061A;overflow:hidden"><div class="ln" style="position:absolute;left:0;top:0;width:100%;height:6px;background:#29E3FF;box-shadow:0 0 10px #29E3FF"></div>
        <svg class="ok" width="48" height="40" viewBox="0 0 48 40" style="position:absolute;left:0;top:0;opacity:0;visibility:hidden"><path d="M13 21l7 7 15-15" fill="none" stroke="#07061A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <div style="position:absolute;left:23px;top:66px;width:24px;height:24px;border-radius:6px;box-shadow:inset 0 0 0 2px rgba(41,227,255,.6)"></div></div>`, { x: 394, y: 452, z: 0 });
    bbPop(reader, T + 1.2);
    const scr = reader.inner.querySelector(".scr"), sln = reader.inner.querySelector(".ln"), sok = reader.inner.querySelector(".ok");

    // "The AI finds the right data"
    const b7 = R.bubbles[6];
    tl.to(b7, { autoAlpha: 1, duration: 0.1 }, w("AI") - 0.05); tl.to(b7, { scale: 1, duration: 0.5, ease: "back.out(2.2)" }, w("AI") - 0.05);
    const beam = pathIn(R.lines, `M560 770 C 450 760 400 600 345 560`, { fill: "none", stroke: C.cyan, "stroke-width": 4, "stroke-dasharray": "3 14", "stroke-linecap": "round", autoAlpha: 0 });
    tl.to(beam, { autoAlpha: 1, duration: 0.2 }, w("find"));
    tl.fromTo(beam, { attr: { "stroke-dashoffset": 0 } }, { attr: { "stroke-dashoffset": -170 }, duration: 2.2, ease: "none", immediateRender: false }, w("find"));
    tl.to(beam, { autoAlpha: 0, duration: 0.3 }, w("requests"));
    const ret = R.bb(`<svg width="150" height="150" viewBox="0 0 150 150" style="position:static"><g fill="none" stroke="#29E3FF" stroke-width="7" stroke-linecap="round"><path d="M10 44V10h34"/><path d="M106 10h34v34"/><path d="M140 106v34h-34"/><path d="M44 140H10v-34"/></g></svg>`, { x: Wh.x + Wh.w / 2, y: Wh.y + Wh.h / 2 + 40, z: 60 }, { ay: -50, origin: "50% 50%" });
    gsap.set(ret.inner, { autoAlpha: 0, scale: 1.9, rotate: 45 });
    tl.to(ret.inner, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.5, ease: "expo.out" }, w("right") - 0.05);
    tl.to(ret.inner, { autoAlpha: 0, scale: 0.8, duration: 0.3 }, w("requests") + 0.3);
    DR.cue("tick", w("right") + 0.1, 0.3);

    // "and requests it under your identity": a query, then an identity badge clips on
    const pa = { x: 646, y: 700, z: 120, s: 1 };
    const packet = R.bb(`<div style="display:flex;align-items:center;gap:10px">
        <div style="display:flex;align-items:center;gap:10px;height:52px;padding:0 20px 0 16px;border-radius:26px;background:linear-gradient(135deg,#29E3FF,#3AA0FF);box-shadow:0 0 30px rgba(41,227,255,.7);font:700 19px/1 var(--f-mono);letter-spacing:.12em;color:#07061A"><span style="width:12px;height:12px;background:#07061A;transform:rotate(45deg);display:inline-block"></span>QUERY</div>
        <div class="badge" style="display:flex;align-items:center;gap:10px;height:52px;padding:0 16px 0 8px;border-radius:14px;background:#14113F;box-shadow:inset 0 0 0 2.5px #C6FF3A,0 0 24px rgba(198,255,58,.45);font:700 15px/1 var(--f-mono);letter-spacing:.12em;color:#C6FF3A">
          <span style="position:relative;width:36px;height:36px;border-radius:9px;background:#C6FF3A;display:inline-block"><i style="position:absolute;left:12px;top:6px;width:12px;height:12px;border-radius:50%;background:#14113F"></i><i style="position:absolute;left:7px;top:20px;width:22px;height:11px;border-radius:11px 11px 3px 3px;background:#14113F"></i></span>IDENTITY</div></div>`, pa, { ay: -50, origin: "50% 50%" });
    const badge = packet.inner.querySelector(".badge");
    bbPop(packet, w("requests") - 0.05, { from: 0.3 });
    gsap.set(badge, { autoAlpha: 0, x: 70, rotate: 12 });
    tl.to(badge, { autoAlpha: 1, duration: 0.1 }, w("identity") - 0.12);
    tl.to(badge, { x: 0, rotate: 0, duration: 0.42, ease: "back.out(2.6)" }, w("identity") - 0.12);
    DR.cue("pop", w("identity"), 0.3);
    const tGo = w("identity") + 0.4, dGo = 0.85;
    tl.to(pa, { x: 452, y: 560, duration: dGo, ease: "power2.inOut" }, tGo);
    tl.to(pa, { keyframes: [{ z: 110, duration: dGo / 2, ease: "power2.out" }, { z: 40, duration: dGo / 2, ease: "power2.in" }] }, tGo);
    tl.to(pa, { s: 0.78, duration: dGo }, tGo);
    R.ripple(470, 590, tGo + dGo * 0.62, C.cyan, 200);
    const wf = h(R.walls[3].i, "abs", { x: 0, y: 250, w: "100%", h: 200, bg: "radial-gradient(closest-side, rgba(41,227,255,.95), rgba(41,227,255,0))", op: 0 });
    tl.to(wf, { keyframes: [{ autoAlpha: 1, duration: 0.08 }, { autoAlpha: 0, duration: 0.6 }] }, tGo + dGo * 0.6);
    DR.cue("swish", tGo, 0.26);

    // "The source applies your entitlements and decides what comes back"
    const tE = w("entitlements");
    tl.to(sln, { top: 34, duration: 0.35, ease: "sine.inOut", repeat: 2, yoyo: true }, w("source"));
    DR.cue("scan", w("source"), 0.22);
    const lblE = R.chipBB("ENTITLEMENTS", C.cyan, { x: 394, y: 452, z: 168 });
    bbPop(lblE, tE - 0.05);
    tl.to(scr, { backgroundColor: C.lime, duration: 0.15 }, tE + 0.3);
    tl.to(sln, { autoAlpha: 0, duration: 0.1 }, tE + 0.3);
    tl.to(sok, { autoAlpha: 1, duration: 0.2 }, tE + 0.32);
    const gOk = h(R.gate, "abs", { x: 0, y: 0, w: "100%", h: "100%", r: 12, bg: "linear-gradient(to bottom, rgba(198,255,58,.15), rgba(198,255,58,.85), rgba(198,255,58,.15))", boxShadow: "0 0 34px rgba(198,255,58,.7)", op: 0 });
    tl.to(gOk, { autoAlpha: 1, duration: 0.3 }, tE + 0.3);
    DR.cue("chime", tE + 0.32, 0.26);
    tl.to(pa, { x: 300, duration: 0.5, ease: "power2.in" }, tE + 0.6);
    tl.to(packet.inner, { autoAlpha: 0, scale: 0.4, duration: 0.45, ease: "power2.in" }, tE + 0.6);
    // rows come back: some pass the gate, others are turned away and break up
    const PASS = [true, false, true, true, false, true], rows = [];
    PASS.forEach((ok, k) => {
      const y = 474 + k * 34, t0 = w("decides") - 0.1 + k * 0.12;
      const r = h(world, "abs", { x: 300, y, w: 64, h: 18, r: 6, bg: "linear-gradient(90deg, #FF8A2A, #FFC43D)", boxShadow: "0 0 14px rgba(255,138,42,.7)", op: 0 });
      const rb = h(r, "abs", { x: 0, y: 0, w: "100%", h: "100%", r: 6, bg: C.pink, boxShadow: "0 0 18px rgba(255,61,138,.9)", op: 0 });
      gsap.set(r, { z: 3 });
      tl.to(r, { autoAlpha: 1, duration: 0.1 }, t0);
      if (ok) {
        tl.to(r, { x: 150, duration: 0.7, ease: "power2.inOut" }, t0);
      } else {
        tl.to(r, { x: 50, duration: 0.42, ease: "power2.in" }, t0);
        tl.to(rb, { autoAlpha: 1, duration: 0.06 }, t0 + 0.42);
        tl.to(r, { x: 30, duration: 0.12, ease: "power2.out" }, t0 + 0.42);
        // break into pieces that fade out on the floor
        for (let p = 0; p < 6; p++) {
          const sh = h(world, "abs", { x: 352 + (p % 3) * 20, y: y + (p > 2 ? 9 : 0), w: 14, h: 9, r: 2, bg: C.pink, op: 0 });
          gsap.set(sh, { z: 4 });
          const ang = (p / 6) * Math.PI * 2 + k, dist = 40 + hash(p + k * 7) * 50;
          tl.to(sh, { autoAlpha: 1, duration: 0.02 }, t0 + 0.54);
          tl.to(sh, { x: Math.cos(ang) * dist - 30, y: Math.sin(ang) * dist, rotate: 200 * (hash(p) - 0.5), duration: 0.55, ease: "power3.out" }, t0 + 0.54);
          tl.to(sh, { autoAlpha: 0, duration: 0.3 }, t0 + 0.8);
        }
        tl.to(r, { autoAlpha: 0, duration: 0.05 }, t0 + 0.54);
        DR.cue("glitch", t0 + 0.42, 0.16);
      }
      rows.push({ r, ok, y });
    });
    // "comes back": the passing rows gather into one batch outside the wall
    const batch = h(world, "abs", { x: 426, y: 530, w: 34, h: 56, r: 8, bg: "linear-gradient(150deg, #FFC43D, #FF8A2A)", boxShadow: "0 0 24px rgba(255,138,42,.85)", op: 0 });
    gsap.set(batch, { z: 6 });
    const tC = w("comes");
    rows.filter((r) => r.ok).forEach((r, i) => { tl.to(r.r, { y: 556 - r.y + (i - 1.5) * 8, x: 160, scaleX: 0.5, duration: 0.4, ease: "power3.inOut" }, tC + i * 0.04); tl.to(r.r, { autoAlpha: 0, duration: 0.12 }, tC + 0.42); });
    tl.to(batch, { autoAlpha: 1, duration: 0.1 }, tC + 0.4);
    tl.to(batch, { keyframes: [{ scale: 1.3, duration: 0.08 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }] }, tC + 0.4);

    // "Large warehouse queries run in the background"
    const prog = R.bb(`<div style="display:grid;gap:10px;justify-items:start"><div style="display:flex;align-items:center;gap:10px;font:600 16px/1 var(--f-mono);letter-spacing:.16em;color:#C9C4F0"><svg class="sp" width="20" height="20" viewBox="0 0 20 20" style="position:static"><circle cx="10" cy="10" r="7.5" fill="none" stroke="rgba(170,160,255,.3)" stroke-width="3"/><path d="M10 2.5a7.5 7.5 0 0 1 7.5 7.5" fill="none" stroke="#29E3FF" stroke-width="3" stroke-linecap="round"/></svg>BACKGROUND</div>
        <div style="position:relative;width:250px;height:14px;border-radius:7px;background:rgba(170,160,255,.18);overflow:hidden"><div class="fill" style="position:absolute;inset:0;border-radius:7px;background:linear-gradient(90deg,#7B61FF,#29E3FF);transform-origin:0 50%;transform:scaleX(0)"></div></div></div>`, { x: Wh.x + Wh.w / 2, y: Wh.y + Wh.h + 60, z: 0 }, { ay: -50, origin: "50% 50%" });
    bbPop(prog, w("large") - 0.05);
    const pf = prog.inner.querySelector(".fill"), sp = prog.inner.querySelector(".sp");
    tl.to(pf, { scaleX: 1, duration: w("results") - w("large"), ease: "power1.inOut" }, w("large") + 0.1);
    tl.to(sp, { rotate: 1080, transformOrigin: "50% 50%", duration: w("results") - w("large"), ease: "none" }, w("large"));
    camTo(w("warehouse"), 2.2, { fx: 660, fy: 610, s: 0.98, rx: 34, rz: -3 }, "sine.inOut");

    // "the results land in the room's private and secure data store"
    const tL = w("results") - 0.1;
    tl.to(batch, { scale: 0.2, autoAlpha: 0, duration: 0.2 }, tL);
    R.slots.forEach((sl, i) => {
      const t0 = tL + 0.05 + i * 0.13, d = 0.62;
      flyer(`<div style="width:42px;height:42px;border-radius:9px;background:linear-gradient(150deg,#FFC43D,#FF8A2A 60%,#FF6A1A);box-shadow:0 0 22px rgba(255,138,42,.9),inset 0 2px 0 rgba(255,255,255,.4)"></div>`, {},
        [443, 558, 24], [sl.x, sl.y, G.STORE.H + 24], t0, d, 170);
      tl.to(sl.el, { autoAlpha: 1, duration: 0.05 }, t0 + d - 0.03);
      tl.to(sl.el, { scale: 1, duration: 0.4, ease: "back.out(2.4)" }, t0 + d - 0.03);
      if (i % 3 === 0) DR.cue("tick", t0 + d - 0.02, 0.18);
    });
    R.ripple(470, 590, tL + 0.25, C.tang, 200);
    const tP = w("private");
    tl.to(R.store.f.top, { boxShadow: "inset 0 0 0 4px #FFC43D, inset 0 0 60px rgba(255,138,42,.55), 0 0 90px rgba(255,138,42,.85)", duration: 0.4 }, tP);
    const lock = R.bb(`<div style="position:relative;width:76px;height:76px;border-radius:22px;background:#FF8A2A;box-shadow:0 0 36px rgba(255,138,42,.9);display:grid;place-items:center">
       <svg width="46" height="50" viewBox="0 0 46 50" style="position:static;overflow:visible"><path class="sh" d="M13 24v-8a10 10 0 0 1 20 0v8" fill="none" stroke="#07061A" stroke-width="6" stroke-linecap="round"/><rect x="7" y="23" width="32" height="24" rx="6" fill="#07061A"/></svg></div>`, { x: G.STORE.x + G.STORE.w / 2, y: G.STORE.y + G.STORE.h + 6, z: 10 });
    bbPop(lock, w("secure") - 0.1);
    const shk = lock.inner.querySelector(".sh"); gsap.set(shk, { y: -9 });
    tl.to(shk, { y: 0, duration: 0.18, ease: "power3.in" }, w("secure") + 0.15);
    DR.cue("lock", w("secure") + 0.33, 0.45);
    const ps = R.chipBB("PRIVATE · SECURE", C.tang, { x: G.STORE.x + G.STORE.w / 2, y: G.STORE.y + G.STORE.h + 90, z: 0 }, { ay: -50 });
    bbPop(ps, w("secure") + 0.2);
    tl.to(R.store.f.top, { keyframes: [{ boxShadow: "inset 0 0 0 5px #FFE1A0, inset 0 0 80px rgba(255,170,90,.7), 0 0 120px rgba(255,138,42,1)", duration: 0.12 }, { boxShadow: "inset 0 0 0 3px #FF8A2A, inset 0 0 40px rgba(255,138,42,.35), 0 0 50px -6px rgba(255,138,42,.6)", duration: 0.8 }] }, w("store"));

    // the outside clears for the next scene
    const tX = w("store") + 0.9;
    [lblW, lblE, reader, prog].forEach((b) => bbOut(b, tX));
    tl.to(R.ware.faces, { autoAlpha: 0, duration: 0.6 }, tX + 0.1);
    tl.to(R.ware.g, { z: -90, duration: 0.6, ease: "power2.in" }, tX + 0.1);
    tl.to(R.gate, { autoAlpha: 0, duration: 0.4 }, tX);
    bbOut(lock, tX + 0.4); bbOut(ps, tX + 0.4);
    camTo(tX + 0.4, 1.6, { fx: 1000, fy: 560, s: 0.95, rx: 28, rz: 0 });
  }

  /* ================= SCENE 6: python next to the data, libraries, scale, a closed network, reasoning ================= */
  function S6() {
    const T = S(6), w = (x, k) => W(6, x, k);
    const B = G.SBX, SC = [B.x + B.w / 2, B.y + B.h / 2], ST = G.STORE, STC = [ST.x + ST.w / 2, ST.y + ST.h / 2];
    DR.mood(T, 1.5, [{ r: 41, g: 140, b: 255, a: 0.26 }, { r: 123, g: 97, b: 255, a: 0.22 }, { r: 41, g: 227, b: 255, a: 0.16 }]);
    camTo(T, 1.4, { fx: 1060, fy: 660, s: 1.22, rx: 34, rz: 4 });
    // "The AI writes Python": code tokens fly from the conversation into the sandbox
    ["def", "for", "( )", "[ ]", "sum", "{ }", "="].forEach((tok, i) => {
      flyer(`<div style="padding:9px 14px;border-radius:10px;background:rgba(7,6,26,.9);box-shadow:inset 0 0 0 2px #29E3FF,0 0 20px rgba(41,227,255,.6);font:700 20px/1 var(--f-mono);color:#29E3FF">${tok}</div>`, {},
        [660, 640 - i * 18, 70], [SC[0] - 40 + (i % 3) * 40, SC[1] - 20, 60], w("writes") + i * 0.1, 0.75, 160);
    });
    DR.cue("swish", w("writes"), 0.2);
    const tC = w("analysis") - 0.1;
    tl.to(R.codeHead, { autoAlpha: 1, duration: 0.3 }, tC - 0.2);
    tl.to(R.codeLines, { width: B.w - 32, duration: 0.32, ease: "steps(16)", stagger: 0.2 }, tC);
    DR.cue("typing", tC, 0.2);
    // "the code runs inside the room": the sandbox seals
    const tS = w("runs");
    tl.to([R.sbx.f.back, R.sbx.f.front], { scaleY: 1, duration: 0.55, ease: "back.out(1.6)", stagger: 0.06 }, tS);
    tl.to([R.sbx.f.left, R.sbx.f.right], { scaleX: 1, duration: 0.55, ease: "back.out(1.6)", stagger: 0.06 }, tS + 0.03);
    tl.to(R.sbx.f.top, { autoAlpha: 1, duration: 0.4 }, w("room") - 0.25);
    R.sbx.f.top.style.overflow = "hidden";
    const shim = h(R.sbx.f.top, "abs", { x: -140, y: 0, w: 120, h: "100%", bg: "linear-gradient(90deg, transparent, rgba(255,255,255,.7), transparent)" });
    tl.to(shim, { x: B.w + 160, duration: 0.6, ease: "power2.inOut" }, w("room") - 0.1);
    R.ripple(SC[0], SC[1], w("room"), C.cyan, 420);
    DR.cue("latch", w("room") - 0.05, 0.36);
    // "next to the data": it reads straight from the store beside it
    stream({ n: 14, size: 13, col: C.tang, from: [STC[0], STC[1], ST.H + 10], to: [SC[0], SC[1], B.H - 10], lift: 80, period: 0.9, t0: w("next") - 0.1, t1: w("sandbox") + 0.1 });
    DR.cue("shimmer", w("next"), 0.14);

    // "The sandbox comes ready with common analytics libraries": a shelf opens above it and fills, one tile per name
    camTo(w("sandbox") - 0.4, 1.3, { fx: 1020, fy: 560, s: 1.0, rx: 26, rz: 0 });
    const LIBS = window.DR_LIBS, LW = 100, LG = 20, PW = 6 * LW + 5 * LG + 60, PA = { x: 1040, y: 430, z: 210, s: 1 };
    const logo = (L, px) => `<svg width="${px}" height="${px}" viewBox="${L.vb}" style="position:static;overflow:visible"><path d="${L.d}" fill="#F4F2FF"/></svg>`;
    const tileCss = "border-radius:24px;display:grid;place-items:center;background:linear-gradient(160deg,#30298F,#17134A);box-shadow:inset 0 0 0 2px rgba(41,227,255,.85),0 0 30px -6px rgba(41,227,255,.8)";
    const panel = R.bb(`<div style="width:${PW}px;padding:22px 30px 24px;border-radius:28px;background:linear-gradient(170deg,#26206E,#100D34);box-shadow:inset 0 0 0 2px rgba(41,227,255,.5),0 0 60px -14px rgba(41,227,255,.55),0 40px 60px -30px rgba(0,0,0,.9)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px"><span style="font:600 17px/1 var(--f-mono);letter-spacing:.16em;color:#29E3FF">ANALYTICS LIBRARIES</span><span style="font:600 15px/1 var(--f-mono);letter-spacing:.14em;color:#9892C9">PRE-INSTALLED</span></div>
        <div style="display:flex;gap:${LG}px">${LIBS.map((L) => `<div style="width:${LW}px;display:grid;justify-items:center;gap:12px">
          <div style="position:relative;width:${LW}px;height:${LW}px;border-radius:24px;border:2px dashed rgba(152,146,201,.38)"><div class="tl" style="position:absolute;inset:-2px;${tileCss};opacity:0;visibility:hidden">${logo(L, 58)}</div></div>
          <div class="nm" style="font:600 19px/1 var(--f-ui);letter-spacing:-.01em;color:#F4F2FF;opacity:0;visibility:hidden">${L.name}</div></div>`).join("")}</div></div>`, PA, { ay: -50, origin: "50% 50%" });
    bbPop(panel, w("analytics") - 0.15, { from: 0.5 });
    DR.cue("swish", w("analytics") - 0.15, 0.14);
    const ptiles = [...panel.inner.querySelectorAll(".tl")], pnames = [...panel.inner.querySelectorAll(".nm")];
    const FACE = { x: B.x + 21, y: B.y + B.h, z: 43, step: 44 };          // badge row on the sandbox's front panel
    LIBS.forEach((L, i) => {
      const slot = [PA.x - PW / 2 + 30 + LW / 2 + i * (LW + LG), PA.y + 2, PA.z];
      const t = w(L.id) - 0.42;
      // out of the sandbox and into its slot
      const a = { x: SC[0] + (i - 2.5) * 22, y: SC[1], z: B.H, s: 0.3 };
      const f = R.bb(`<div style="width:${LW}px;height:${LW}px;${tileCss}">${logo(L, 58)}</div>`, a, { ay: -50, origin: "50% 50%" });
      gsap.set(f.inner, { autoAlpha: 0 });
      tl.to(f.inner, { autoAlpha: 1, duration: 0.06, ease: "none" }, t);
      tl.to(a, { x: slot[0], y: slot[1], duration: 0.42, ease: "power3.out" }, t);
      tl.to(a, { keyframes: [{ z: slot[2] + 160, duration: 0.22, ease: "power2.out" }, { z: slot[2] + 4, duration: 0.2, ease: "power2.in" }] }, t);
      tl.to(a, { s: 1, duration: 0.42, ease: "power2.out" }, t);
      tl.set(f.inner, { autoAlpha: 0 }, t + 0.42);
      tl.set(ptiles[i], { autoAlpha: 1 }, t + 0.42);
      tl.to(ptiles[i], { keyframes: [{ scaleX: 1.16, scaleY: 0.84, duration: 0.07 }, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" }] }, t + 0.42);
      tl.to(pnames[i], { autoAlpha: 1, duration: 0.2 }, t + 0.42);
      tl.fromTo(pnames[i], { y: 12 }, { y: 0, duration: 0.35, ease: "back.out(2)", immediateRender: false }, t + 0.42);
      DR.cue("pop", t + 0.42, 0.12);
      // back down: each tile drops onto the sandbox's front panel as a badge
      const td = w("dask") + 0.75 + i * 0.07;
      const b2 = { x: slot[0], y: slot[1], z: slot[2] + 4, s: 1 };
      const g = R.bb(`<div style="width:${LW}px;height:${LW}px;${tileCss}">${logo(L, 58)}</div>`, b2, { ay: -50, origin: "50% 50%" });
      gsap.set(g.inner, { autoAlpha: 0 });
      tl.set(g.inner, { autoAlpha: 1 }, td); tl.set(ptiles[i], { autoAlpha: 0 }, td);
      tl.to(b2, { x: FACE.x + 17 + i * FACE.step, y: FACE.y, z: FACE.z, s: 0.34, duration: 0.55, ease: "power3.in" }, td);
      tl.set(g.inner, { autoAlpha: 0 }, td + 0.55);
      const bd = h(R.sbx.f.front, "abs", { x: 4 + i * FACE.step, y: 26, w: 34, h: 34, r: 9, bg: "#0E0C2C", display: "grid", placeItems: "center", boxShadow: "0 0 0 1.5px rgba(41,227,255,.9), 0 0 14px rgba(41,227,255,.55)" }, logo(L, 20));
      gsap.set(bd, { autoAlpha: 0, scale: 1.6 });
      tl.to(bd, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, td + 0.53);
    });
    tl.to(pnames, { autoAlpha: 0, duration: 0.2 }, w("dask") + 0.7);
    bbOut(panel, w("dask") + 1.05, 0.35);
    DR.cue("swish", w("dask") + 0.75, 0.14); DR.cue("latch", w("dask") + 1.3, 0.24);

    // "So the code can work through gigabytes of data": the full store pours into the sandbox
    const tG = w("gigabytes");
    camTo(w("so") - 0.1, 1.4, { fx: 880, fy: 590, s: 1.0, rx: 30, rz: -3 });
    stream({ n: 30, size: 12, col: C.tang, from: [STC[0], STC[1], ST.H + 10], to: [SC[0], SC[1], B.H - 10], lift: 90, period: 0.55, t0: w("work") - 0.1, t1: w("window") + 0.5 });
    const gb = R.chipBB("GIGABYTES", C.tang, { x: STC[0], y: ST.y - 6, z: 190 });
    bbPop(gb, tG - 0.05);
    tl.to(R.slots.map((s) => s.el), { keyframes: [{ scale: 0.82, duration: 0.1 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }], stagger: 0.04 }, tG - 0.1);
    tl.to(R.store.f.top, { keyframes: [{ boxShadow: "inset 0 0 0 5px #FFE1A0, inset 0 0 80px rgba(255,170,90,.7), 0 0 120px rgba(255,138,42,1)", duration: 0.15 }, { boxShadow: "inset 0 0 0 3px #FF8A2A, inset 0 0 40px rgba(255,138,42,.35), 0 0 50px -6px rgba(255,138,42,.6)", duration: 0.9 }] }, tG);
    tl.to(R.runBar, { autoAlpha: 1, duration: 0.15 }, w("work") - 0.05);
    for (let k = 1; k < 12; k++) tl.to(R.runBar, { y: (k % 6) * 30, duration: 0.12, ease: "power2.out" }, w("work") + k * 0.26);
    DR.cue("shimmer", tG - 0.1, 0.14); DR.cue("scan", w("work"), 0.14);

    // "far more than an AI could ever hold in its context window": a small window fills and overflows
    const cwA = { x: 646, y: 560, z: 230, s: 1 };
    const cw = R.bb(`<div class="cw" style="width:260px;padding:16px 18px 18px;border-radius:18px;background:#0E0C2C;box-shadow:inset 0 0 0 2px #29E3FF,0 0 40px -8px rgba(41,227,255,.8)">
        <div style="display:flex;align-items:center;justify-content:space-between"><span style="font:600 15px/1 var(--f-mono);letter-spacing:.14em;color:#29E3FF">CONTEXT WINDOW</span>
        <span class="full" style="padding:5px 8px;border-radius:6px;background:#FF3D8A;color:#fff;font:700 12px/1 var(--f-mono);letter-spacing:.1em;opacity:0;visibility:hidden">FULL</span></div>
        <div style="position:relative;margin-top:14px;height:26px;border-radius:7px;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1.5px rgba(170,160,255,.35);overflow:hidden">
          <div class="fill" style="position:absolute;left:0;top:0;bottom:0;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#FFC43D,#FF8A2A)"></div></div></div>`, cwA);
    bbPop(cw, w("AI", 2) - 0.1);
    const cwBox = cw.inner.querySelector(".cw"), fill = cw.inner.querySelector(".fill"), full = cw.inner.querySelector(".full");
    const tH = w("hold");
    for (let i = 0; i < 12; i++) {
      const t0 = tH - 0.35 + i * 0.07, over = i >= 5;
      const dx = (hash(i + 40) - 0.5) * 120;
      flyer(`<div style="width:26px;height:26px;border-radius:6px;background:linear-gradient(150deg,#FFC43D,#FF8A2A);box-shadow:0 0 16px rgba(255,138,42,.9)"></div>`, {},
        [STC[0] + (hash(i) - 0.5) * 160, STC[1], ST.H + 20], over ? [cwA.x + dx * 2.6, cwA.y + 120 + hash(i + 7) * 90, 0] : [cwA.x - 60 + i * 30, cwA.y + 10, cwA.z - 10], t0, over ? 0.95 : 0.5, over ? 260 : 120, over ? { ease: "power1.in" } : {});
    }
    tl.to(fill, { scaleX: 1, duration: 0.5, ease: "power2.in" }, tH - 0.05);
    tl.to(fill, { background: "linear-gradient(90deg,#FF7AB0,#FF3D8A)", duration: 0.2 }, w("context") - 0.1);
    tl.to(cwBox, { boxShadow: "inset 0 0 0 2px #FF3D8A, 0 0 44px -6px rgba(255,61,138,.95)", duration: 0.2 }, w("context") - 0.1);
    tl.to(full, { autoAlpha: 1, duration: 0.1 }, w("context"));
    tl.fromTo(full, { scale: 0.4 }, { scale: 1, duration: 0.35, ease: "back.out(3)", immediateRender: false }, w("context"));
    tl.to(cw.inner, { keyframes: [{ x: 7, duration: 0.04 }, { x: -6, duration: 0.04 }, { x: 4, duration: 0.04 }, { x: 0, duration: 0.05 }] }, w("context") + 0.02);
    DR.cue("swish", tH - 0.3, 0.16); DR.cue("glitch", w("context"), 0.1);
    bbOut(cw, w("only") - 0.3); bbOut(gb, w("only") - 0.3);
    tl.to(R.runBar, { autoAlpha: 0, duration: 0.3 }, w("only") - 0.3);

    // "And it can only reach a short list of approved internal services": two lines out, others stop at the firewall
    camTo(w("and", 3) - 0.25, 1.3, { fx: 1400, fy: 660, s: 0.94, rx: 32, rz: 16 });
    const fw = h(R.walls[1].i, "abs", { x: 0, y: 360, w: "100%", h: 290, op: 0, bg: "repeating-linear-gradient(45deg, rgba(41,227,255,.85) 0 14px, rgba(123,97,255,.85) 14px 28px)" });
    tl.to(fw, { autoAlpha: 1, duration: 0.4 }, w("reach") - 0.1);
    const lblF = R.chipBB("FIREWALL", C.cyan, { x: G.FL.x + G.FL.w, y: 700, z: 120 });
    bbPop(lblF, w("reach"));
    const hex = (col, fill2) => `<svg width="96" height="104" viewBox="0 0 96 104" style="position:static"><path d="M48 4 L90 28 L90 76 L48 100 L6 76 L6 28 Z" fill="#14113F" stroke="${col}" stroke-width="5"/><circle cx="48" cy="52" r="14" fill="${fill2}"/></svg>`;
    const NODE = [[1690, 598], [1690, 802]], OTHER = [[1690, 392], [1690, 1006]];
    const nodes = NODE.map(([x, y]) => R.bb(hex("#29E3FF", "#29E3FF"), { x, y, z: 0 }));
    const others = OTHER.map(([x, y]) => R.bb(hex("#5D5893", "#3A3478"), { x, y, z: 0 }));
    others.forEach((n, i) => bbPop(n, w("short") + i * 0.1));
    nodes.forEach((n, i) => bbPop(n, w("approved") - 0.1 + i * 0.12));
    const lblS = R.chipBB("APPROVED SERVICES", C.text, { x: 1790, y: 700, z: 10 }, { ax: 0, ay: -50, origin: "0% 50%" });
    bbPop(lblS, w("internal"));
    const sA = pathIn(R.lines, `M${B.x + B.w} 650 C 1520 650 1580 598 1690 598`, { fill: "none", stroke: C.cyan, "stroke-width": 5, "stroke-linecap": "round", pathLength: 1 });
    const sB = pathIn(R.lines, `M${B.x + B.w} 790 C 1520 790 1580 802 1690 802`, { fill: "none", stroke: C.cyan, "stroke-width": 5, "stroke-linecap": "round", pathLength: 1 });
    DR.draw([sA, sB], w("approved"), 0.6, "power2.out", 0.12);
    const pulses = [sA, sB].map((p) => pathIn(R.lines, p.getAttribute("d"), { fill: "none", stroke: "#fff", "stroke-width": 9, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "0.05 0.95", "stroke-dashoffset": 1, autoAlpha: 0 }));
    const tP = w("internal");
    pulses.forEach((q, i) => { tl.to(q, { autoAlpha: 1, duration: 0.1 }, tP + i * 0.2); tl.fromTo(q, { attr: { "stroke-dashoffset": 1 } }, { attr: { "stroke-dashoffset": 0 }, duration: 0.9, ease: "none", repeat: 2, immediateRender: false }, tP + i * 0.2); tl.to(q, { autoAlpha: 0, duration: 0.2 }, tP + i * 0.2 + 2.6); });
    const checks = [650, 790].map((y) => R.bb(`<div style="width:40px;height:40px;border-radius:50%;background:#C6FF3A;display:grid;place-items:center;box-shadow:0 0 20px rgba(198,255,58,.7)"><svg width="24" height="24" viewBox="0 0 24 24" style="position:static"><path d="M5 12.5l4.5 4.5 9.5-10" fill="none" stroke="#07061A" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`, { x: G.FL.x + G.FL.w, y, z: 26 }, { ay: -50, origin: "50% 50%" }));
    checks.forEach((c, i) => bbPop(c, w("approved") + 0.4 + i * 0.12));
    DR.cue("scan", w("approved"), 0.14); DR.cue("tick", w("approved") + 0.42, 0.2);
    // the others: a request leaves the sandbox, hits the firewall and stops; the route beyond stays faint and unused
    const HIT = [[1450, 470], [1450, 850]];
    const beyond = [`M1450 470 C 1540 430 1610 398 1690 392`, `M1450 850 C 1540 920 1610 990 1690 1006`];
    const xs = HIT.map(([x, y], i) => {
      const ghost = pathIn(R.lines, beyond[i], { fill: "none", stroke: "#5D5893", "stroke-width": 4, "stroke-dasharray": "0.02 0.03", "stroke-linecap": "round", pathLength: 1, autoAlpha: 0 });
      tl.to(ghost, { autoAlpha: 0.75, duration: 0.4 }, w("short") + i * 0.1);
      const tA = w("services") - 0.45 + i * 0.4;
      flyer(`<div style="width:24px;height:24px;border-radius:50%;background:#FF3D8A;box-shadow:0 0 18px #FF3D8A,0 0 0 5px rgba(255,61,138,.25)"></div>`, {},
        [SC[0] + 40, SC[1] + (i ? 60 : -60), B.H + 10], [x - 6, y, 40], tA, 0.5, 70, { ease: "power2.in" });
      const xb = R.bb(`<div style="width:46px;height:46px;border-radius:50%;background:#FF3D8A;display:grid;place-items:center;box-shadow:0 0 26px rgba(255,61,138,.8)"><svg width="22" height="22" viewBox="0 0 22 22" style="position:static"><path d="M5 5l12 12M17 5L5 17" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg></div>`, { x, y, z: 40 }, { ay: -50, origin: "50% 50%" });
      bbPop(xb, tA + 0.48, { ease: "back.out(3)" });
      R.ripple(x, y, tA + 0.48, C.pink, 150);
      tl.to(fw, { keyframes: [{ filter: "brightness(1.8)", duration: 0.06 }, { filter: "brightness(1)", duration: 0.4 }] }, tA + 0.48);
      DR.cue("blocked", tA + 0.48, 0.16);
      return { xb, ghost };
    });

    // "The AI then reasons over the results, step by step, to arrive at a conclusion": a reasoning trace in the chat
    const tR = w("AI", 3) - 0.3;
    camTo(tR, 1.5, { fx: 760, fy: 590, s: 1.5, rx: 16, rz: -3 });
    [lblF, lblS, ...nodes, ...others, ...checks, ...xs.map((x) => x.xb)].forEach((b) => bbOut(b, tR - 0.1));
    tl.to([sA, sB, fw, ...xs.map((x) => x.ghost)], { autoAlpha: 0, duration: 0.5 }, tR - 0.1);
    flyer(`<div style="display:flex;align-items:center;gap:10px;height:46px;padding:0 18px 0 14px;border-radius:23px;background:#0E0C2C;box-shadow:inset 0 0 0 2px #29E3FF,0 0 30px rgba(41,227,255,.6);font:700 16px/1 var(--f-mono);letter-spacing:.12em;color:#29E3FF"><span style="width:12px;height:12px;border-radius:50%;background:#29E3FF;box-shadow:0 0 10px #29E3FF"></span>RESULTS</div>`, {},
      [SC[0], SC[1], 90], [G.CHAT.x + G.CHAT.w / 2, G.CHAT.y + 300, 60], tR + 0.05, 0.6, 160, { s0: 0.7, s1: 1 });
    DR.cue("swish", tR + 0.05, 0.14);
    // a reasoning panel rises out of the conversation: three steps, then a conclusion
    const RA = { x: G.CHAT.x + G.CHAT.w / 2, y: G.CHAT.y + 300, z: 30, s: 0.3 };
    const rp = R.bb("", RA, { ay: -50, origin: "50% 50%" });
    const RW = 540, RH = 484;
    const rz = h(rp.inner, "", { position: "relative", w: RW, h: RH, r: 28, bg: "linear-gradient(170deg, #26206E, #100D34)", boxShadow: "inset 0 0 0 2px rgba(41,227,255,.5), 0 0 60px -14px rgba(41,227,255,.55), 0 40px 60px -30px rgba(0,0,0,.9)", whiteSpace: "nowrap" });
    gsap.set(rp.inner, { autoAlpha: 0 });
    const tRp = w("reasons") - 0.3;
    tl.to(rp.inner, { autoAlpha: 1, duration: 0.1, ease: "none" }, tRp);
    tl.to(RA, { x: 720, y: 598, z: 240, s: 1, duration: 0.75, ease: "expo.out" }, tRp);
    camTo(tR, 1.5, { fx: 720, fy: 520, s: 1.05, rx: 18, rz: -2 });
    DR.cue("swish", tRp, 0.16);
    const head = h(rz, "abs mono", { x: 30, y: 30, fs: 17, c: "#29E3FF", letterSpacing: ".2em" }, "REASONING");
    const dots = [0, 1, 2].map((k) => h(rz, "abs", { x: 172 + k * 14, y: 35, w: 7, h: 7, r: 4, bg: "#29E3FF" }));
    dots.forEach((d, k) => tl.to(d, { keyframes: [{ y: -5, duration: 0.18, ease: "power1.out" }, { y: 0, duration: 0.22, ease: "power1.in" }], repeat: 7 }, w("reasons") + k * 0.12));
    const rail = h(rz, "abs", { x: 41, y: 92, w: 3, h: 216, r: 2, bg: "rgba(41,227,255,.45)", transformOrigin: "50% 0%" });
    gsap.set(rail, { scaleY: 0 });
    const STEPS = [["OBSERVE", w("results") - 0.05], ["COMPARE", w("step")], ["TEST", w("step", 2)]];
    const glyph = [
      `<path d="M2 22V12M9 22V6M16 22V14M23 22V2" stroke="#29E3FF" stroke-width="4" stroke-linecap="round" fill="none"/>`,
      `<path d="M2 18L9 11L15 15L24 4" stroke="#29E3FF" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M2 22L24 13" stroke="#A48CFF" stroke-width="2.4" stroke-dasharray="3 4" stroke-linecap="round" fill="none"/>`,
      `<circle cx="11" cy="11" r="7.5" stroke="#29E3FF" stroke-width="3.2" fill="none"/><path d="M16.5 16.5L23 23" stroke="#29E3FF" stroke-width="3.6" stroke-linecap="round"/>`,
    ];
    STEPS.forEach(([lab, t], k) => {
      const row = h(rz, "abs", { x: 30, y: 80 + k * 76, w: RW - 60, h: 64 });
      const node = h(row, "abs", { x: 0, y: 4, w: 24, h: 24, r: 12, bg: "#0E0C2C", boxShadow: "inset 0 0 0 3.5px #29E3FF, 0 0 14px rgba(41,227,255,.7)" });
      h(row, "abs mono", { x: 44, y: 7, fs: 19, c: "#F4F2FF", fontWeight: 600, letterSpacing: ".12em" }, lab);
      h(row, "abs", { x: 44, y: 38, w: 250 - k * 30, h: 10, r: 5, bg: "rgba(200,195,255,.4)" });
      h(row, "abs", { x: 44, y: 54, w: 150 + k * 20, h: 10, r: 5, bg: "rgba(200,195,255,.22)" });
      DR.svg(row, { x: RW - 60 - 36, y: 10, w: 34, h: 34 }, `<g transform="scale(1.35)">${glyph[k]}</g>`);
      gsap.set(row, { autoAlpha: 0, x: 40 });
      tl.to(row, { autoAlpha: 1, x: 0, duration: 0.5, ease: "back.out(2)" }, t);
      tl.fromTo(node, { scale: 0.2 }, { scale: 1, duration: 0.45, ease: "back.out(3)", immediateRender: false }, t + 0.05);
      tl.to(node, { backgroundColor: "#29E3FF", duration: 0.25 }, t + 0.35);
      if (k) tl.to(rail, { scaleY: (k * 76) / 216, duration: 0.4, ease: "power2.out" }, t - 0.2);
      DR.cue("tick", t + 0.05, 0.16);
    });
    // the conclusion lands at the end of the chain
    const tK = w("conclusion") - 0.12;
    tl.to(rail, { scaleY: 1, duration: 0.35, ease: "power2.out" }, tK - 0.3);
    const con = h(rz, "abs", { x: 30, y: 318, w: RW - 60, h: 136, r: 20, bg: "linear-gradient(165deg, rgba(198,255,58,.18), rgba(198,255,58,.05))", boxShadow: "inset 0 0 0 2.5px #C6FF3A, 0 0 50px -8px rgba(198,255,58,.8)" });
    const cck = h(con, "abs", { x: 22, y: 22, w: 38, h: 38, r: 19, bg: "#C6FF3A", display: "grid", placeItems: "center" },
      `<svg width="22" height="22" viewBox="0 0 16 16" style="position:static"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="#07061A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
    h(con, "abs mono", { x: 76, y: 31, fs: 20, c: "#C6FF3A", fontWeight: 700, letterSpacing: ".14em" }, "CONCLUSION");
    h(con, "abs", { x: 22, y: 82, w: RW - 60 - 44, h: 12, r: 6, bg: "rgba(244,242,255,.75)" });
    h(con, "abs", { x: 22, y: 104, w: 250, h: 12, r: 6, bg: "rgba(244,242,255,.4)" });
    gsap.set(con, { autoAlpha: 0, scale: 0.6, y: 24, transformOrigin: "50% 0%" });
    tl.to(con, { autoAlpha: 1, duration: 0.12 }, tK);
    tl.to(con, { scale: 1, y: 0, duration: 0.6, ease: "back.out(2.2)" }, tK);
    tl.fromTo(cck, { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: 0.5, ease: "back.out(3)", immediateRender: false }, tK + 0.15);
    tl.to([head, ...dots], { autoAlpha: 0.5, duration: 0.3 }, tK);
    tl.to(rz, { boxShadow: "inset 0 0 0 2px rgba(198,255,58,.7), 0 0 80px -10px rgba(198,255,58,.6), 0 40px 60px -30px rgba(0,0,0,.9)", duration: 0.4 }, tK + 0.1);
    camTo(tK - 0.1, 1.6, { fx: 720, fy: 540, s: 1.14, rx: 18, rz: -1 }, "power2.out");
    DR.cue("chime", tK + 0.05, 0.2);
    // it settles back into the conversation
    const tBack = w("conclusion") + 1.5;
    tl.to(RA, { x: G.CHAT.x + G.CHAT.w / 2, y: G.CHAT.y + 420, z: 30, s: 0.22, duration: 0.7, ease: "power3.in" }, tBack);
    tl.to(rp.inner, { autoAlpha: 0, duration: 0.12, ease: "none" }, tBack + 0.6);
    tl.to(R.chat, { keyframes: [{ boxShadow: "inset 0 0 0 3px rgba(198,255,58,.9), 0 0 50px -6px rgba(198,255,58,.7)", duration: 0.12 }, { boxShadow: "inset 0 0 0 1.5px rgba(170,160,255,.3), 0 30px 60px -20px rgba(0,0,0,.8)", duration: 0.8 }] }, tBack + 0.66);

    // tail: the camera turns to the page
    camTo(tBack + 0.3, 1.9, { fx: 1110, fy: 460, s: 1.36, rx: 12, rz: 0 });
  }

  /* ================= SCENE 7: a page with no data ================= */
  function S7() {
    const T = S(7), w = (x, k) => W(7, x, k), P = G.PAGE;
    DR.mood(T, 1.5, [{ r: 123, g: 97, b: 255, a: 0.32 }, { r: 41, g: 227, b: 255, a: 0.14 }, { r: 198, g: 255, b: 58, a: 0.06 }]);
    camTo(T, 1.2, { fx: 1110, fy: 430, s: 1.5, rx: 10, rz: 0 });
    // "The result is a hosted page": it re-forms
    tl.to(R.pSolid, { autoAlpha: 0, duration: 0.3 }, T + 0.4);
    tl.to(R.pHollow, { autoAlpha: 0, duration: 0.3 }, T + 0.4);
    tl.to(R.pSolid, { autoAlpha: 1, duration: 0.1 }, w("result") - 0.05);
    tl.fromTo(R.barsS, { scaleY: 0 }, { scaleY: (i) => R.V.v1[i], duration: 0.8, ease: "elastic.out(1, 0.55)", stagger: 0.04, immediateRender: false }, w("result"));
    tl.fromTo(R.lineS, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut", immediateRender: false }, w("result") + 0.2);
    const hp = R.chipBB("HOSTED PAGE", C.violet, { x: P.x + 20, y: P.y - 14, z: 30 }, { ax: 0 });
    bbPop(hp, w("hosted"));
    DR.cue("swish", w("result") - 0.05, 0.18); DR.cue("tick", w("hosted"), 0.22);

    // "with no data inside it": an x-ray pass shows a hollow frame
    const scan = h(R.pageG, "abs", { x: -16, y: -30, w: P.w + 32, h: 30, r: 15, bg: "linear-gradient(to bottom, rgba(41,227,255,0), rgba(41,227,255,.95), rgba(41,227,255,0))", boxShadow: "0 0 40px rgba(41,227,255,.8)", op: 0 });
    const tX = w("no") - 0.1, dX = 0.85;
    tl.to(R.pHollow, { autoAlpha: 1, duration: 0.05 }, tX);
    tl.to(scan, { autoAlpha: 1, duration: 0.08 }, tX);
    tl.to(scan, { y: P.h + 10, duration: dX, ease: "power1.inOut" }, tX);
    tl.to(scan, { autoAlpha: 0, duration: 0.15 }, tX + dX - 0.05);
    tl.to(R.pSolid, { clipPath: "inset(100% 0% 0% 0%)", duration: dX, ease: "power1.inOut" }, tX);
    gsap.set(R.pSolid, { clipPath: "inset(0% 0% 0% 0%)" });
    tl.to(R.pageG, { keyframes: [{ x: 6, duration: 0.03 }, { x: -5, duration: 0.03 }, { x: 0, duration: 0.03 }] }, tX + 0.2);
    tl.to(DR.FX, { keyframes: [{ grainBoost: 0.1, duration: 0.05 }, { grainBoost: 0, duration: 0.4 }] }, tX + 0.2);
    DR.cue("scan", tX, 0.3); DR.cue("glitch", tX + 0.2, 0.12);
    const nd = R.chipBB("NO DATA INSIDE", C.cyan, { x: P.x + P.w - 20, y: P.y - 14, z: 30 }, { ax: -100 });
    bbPop(nd, w("inside"));

    // "It reads the computed results each time someone opens it"
    camTo(w("it", 2) - 0.1, 1.3, { fx: 1150, fy: 560, s: 1.02, rx: 18, rz: 0 });
    const wires = DR.svg(world, { x: 900, y: 390, w: 440, h: 350, world: true }, "");
    gsap.set(wires, { z: 30 });
    const WD = [`M1006 520 C 1006 600 930 600 930 690`, `M1320 410 C 1320 600 1030 590 1030 690`, `M1320 520 C 1320 640 1070 640 1070 720`];
    const wp = WD.map((d) => pathIn(wires, d, { fill: "none", stroke: C.cyan, "stroke-width": 3.5, "stroke-dasharray": "0.012 0.012", "stroke-linecap": "round", pathLength: 1 }));
    const wpd = WD.map((d) => pathIn(wires, d, { fill: "none", stroke: C.cyan, "stroke-width": 3.5, "stroke-linecap": "round", pathLength: 1, autoAlpha: 0.0 }));
    gsap.set(wp, { autoAlpha: 0 });
    tl.to(wp, { autoAlpha: 1, duration: 0.3, stagger: 0.12 }, w("reads"));
    const wpulse = WD.map((d) => pathIn(wires, d, { fill: "none", stroke: "#fff", "stroke-width": 8, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "0.08 0.92", "stroke-dashoffset": -1, autoAlpha: 0 }));
    [w("someone"), w("opens")].forEach((t, k) => {
      wpulse.forEach((q) => { tl.to(q, { autoAlpha: 1, duration: 0.05 }, t + 0.05); tl.fromTo(q, { attr: { "stroke-dashoffset": -1 } }, { attr: { "stroke-dashoffset": 0 }, duration: 0.55, ease: "power1.in", immediateRender: false }, t + 0.05); tl.to(q, { autoAlpha: 0, duration: 0.08 }, t + 0.58); });
      tl.to(R.barsH, { backgroundColor: "rgba(41,227,255,.55)", duration: 0.1, stagger: 0.02 }, t + 0.55);
      tl.to(R.barsH, { backgroundColor: "rgba(41,227,255,0)", duration: 0.4, stagger: 0.02 }, t + 0.7);
    });
    const eye = R.bb(`<div style="width:64px;height:64px;border-radius:50%;background:#14113F;box-shadow:inset 0 0 0 2.5px #F4F2FF;display:grid;place-items:center"><svg class="e" width="40" height="40" viewBox="0 0 40 40" style="position:static"><path d="M3 20c5-8 11-12 17-12s12 4 17 12c-5 8-11 12-17 12S8 28 3 20z" fill="none" stroke="#F4F2FF" stroke-width="3.5"/><circle cx="20" cy="20" r="6" fill="#29E3FF"/></svg></div>`, { x: P.x + P.w + 4, y: P.y + 60, z: 50 }, { ay: -50, origin: "50% 50%" });
    bbPop(eye, w("someone") - 0.05);
    tl.to(eye.inner.querySelector(".e"), { keyframes: [{ scaleY: 0.1, duration: 0.07 }, { scaleY: 1, duration: 0.12 }], transformOrigin: "50% 50%" }, w("opens"));
    DR.cue("tick", w("someone"), 0.2); DR.cue("pop", w("opens") + 0.05, 0.16);

    // "Before anyone else sees it": the audience waits outside, grey
    const VW = [[1590, 330], [1740, 392], [1600, 520], [1752, 600], [1612, 736], [1760, 812]];
    const viewers = VW.map(([x, y]) => R.bb(`<div class="av" style="position:relative;width:76px;height:76px;border-radius:50%;background:#2A2566;box-shadow:inset 0 0 0 3.5px #5D5893, 0 0 0px rgba(41,227,255,0)">
      <i style="position:absolute;left:26px;top:14px;width:24px;height:24px;border-radius:50%;background:#7D77B6"></i><i style="position:absolute;left:15px;top:42px;width:46px;height:22px;border-radius:23px 23px 6px 6px;background:#7D77B6"></i></div>`, { x, y, z: 0 }));
    viewers.forEach((v, i) => bbPop(v, w("anyone") - 0.1 + i * 0.09));
    DR.cue("pop", w("anyone"), 0.18);

    // "the data owner signs off what it shows and who it is for"
    const owner = R.bb(`<div style="display:grid;justify-items:center;gap:12px"><div style="position:relative;width:104px;height:104px;border-radius:50%;background:#2A2566;box-shadow:inset 0 0 0 5px #C6FF3A,0 0 40px rgba(198,255,58,.55)">
      <i style="position:absolute;left:36px;top:18px;width:32px;height:32px;border-radius:50%;background:#C6FF3A"></i><i style="position:absolute;left:20px;top:56px;width:64px;height:30px;border-radius:32px 32px 8px 8px;background:#C6FF3A"></i></div>
      <div class="lab chip" style="position:relative;color:#C6FF3A;font-size:18px">DATA OWNER</div></div>`, { x: 1660, y: 214, z: 0 });
    bbPop(owner, w("data", 2) - 0.05);
    const olab = owner.inner.querySelector(".lab"); gsap.set(olab, { autoAlpha: 0, y: -10 });
    tl.to(olab, { autoAlpha: 1, y: 0, duration: 0.35, ease: "back.out(2)" }, w("owner"));
    camTo(w("data", 2) - 0.05, 0.9, { fx: 1150, fy: 450, s: 1.26, rx: 12, rz: 0 });
    const stamp = h(R.pageG, "abs", { x: P.w / 2 - 230, y: P.h / 2 - 84, w: 460, h: 168, r: 22, display: "grid", placeItems: "center", alignContent: "center", gap: "4px",
      bg: "rgba(10,8,34,.82)", boxShadow: "inset 0 0 0 6px #C6FF3A, 0 0 60px rgba(198,255,58,.55)" },
      `<div style="font:700 70px/0.9 var(--f-display);letter-spacing:-0.03em;color:#C6FF3A">SIGNED OFF</div><div style="font:400 34px/1 var(--f-display);letter-spacing:-0.01em;color:#F4F2FF">for a named audience</div>`);
    const tSg = w("signs") + 0.37;
    gsap.set(stamp, { autoAlpha: 0, scale: 2.8, z: 380, rotate: -16 });
    tl.to(stamp, { autoAlpha: 1, duration: 0.06 }, tSg - 0.24);
    tl.to(stamp, { scale: 1, z: 4, rotate: -7, duration: 0.24, ease: "power4.in" }, tSg - 0.24);
    tl.to(stamp, { keyframes: [{ scaleX: 1.05, scaleY: 0.95, duration: 0.05 }, { scaleX: 1, scaleY: 1, duration: 0.3, ease: "elastic.out(1, 0.5)" }] }, tSg);
    tl.to(R.pageRing, { autoAlpha: 1, duration: 0.15 }, tSg);
    R.ripple(P.x + P.w / 2, P.y + P.h / 2, tSg, C.lime, 700);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, d0 = 250 + hash(i + 3) * 60;
      const dot = h(R.pageG, "abs", { x: P.w / 2 - 7, y: P.h / 2 - 7, w: 14, h: 14, r: 7, bg: C.lime, op: 0 });
      tl.to(dot, { autoAlpha: 1, duration: 0.02 }, tSg);
      tl.to(dot, { x: Math.cos(a) * d0, y: Math.sin(a) * d0 * 0.6, scale: 0.3, duration: 0.6, ease: "power3.out" }, tSg);
      tl.to(dot, { autoAlpha: 0, duration: 0.3 }, tSg + 0.35);
    }
    DR.shake(tSg, 14, 0.5); DR.flash(tSg, 0.22, 0.4, "#C6FF3A"); DR.cue("stamp", tSg, 0.62); DR.cue("impact", tSg, 0.3);
    // "and who it is for": named viewers light up, one outside the list stays grey
    camTo(w("shows"), 1.0, { fx: 1290, fy: 520, s: 1.0, rx: 16, rz: 0 });
    const invited = [0, 1, 3, 4, 5];
    invited.forEach((vi, k) => {
      const [vx, vy] = VW[vi], t0 = w("who") - 0.05 + k * 0.12;
      const ln = pathIn(R.lines, `M${P.x + P.w} ${P.y + P.h / 2} C ${P.x + P.w + 90} ${P.y + P.h / 2} ${vx - 120} ${vy} ${vx - 40} ${vy}`, { fill: "none", stroke: C.lime, "stroke-width": 4, "stroke-linecap": "round", pathLength: 1 });
      DR.draw(ln, t0, 0.4, "power2.out");
      const av = viewers[vi].inner.querySelector(".av");
      tl.to(av, { boxShadow: "inset 0 0 0 4px #29E3FF, 0 0 34px rgba(41,227,255,.8)", backgroundColor: "#1D4E7A", duration: 0.25 }, t0 + 0.35);
      tl.to(viewers[vi].inner, { keyframes: [{ scale: 1.18, duration: 0.1 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }] }, t0 + 0.35);
      invited.ln = invited.ln || []; invited.ln.push(ln);
    });
    tl.to(viewers[2].inner.querySelector(".av"), { boxShadow: "inset 0 0 0 3.5px #5D5893, 0 0 0 4px rgba(93,88,147,.35)", duration: 0.3 }, w("for", 1 + 0) + 0.1);
    DR.cue("chime", w("who"), 0.24);

    // tail: the stamp becomes a badge, the page fills again
    const tT = w("for") + 0.8;
    tl.to(stamp, { scale: 0.34, x: P.w / 2 - 100, y: -P.h / 2 + 40, rotate: 0, duration: 0.7, ease: "expo.inOut" }, tT);
    tl.to(invited.ln, { autoAlpha: 0, duration: 0.5 }, tT + 0.2);
    tl.to(wp, { autoAlpha: 0, duration: 0.5 }, tT + 0.2);
    [hp, nd, eye].forEach((b) => bbOut(b, tT));
    tl.to(R.pSolid, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power2.inOut" }, tT + 0.3);
    tl.to(R.pHollow, { autoAlpha: 0, duration: 0.3 }, tT + 1.0);
    camTo(tT + 0.4, 1.7, DR.WV);
    R.viewers = viewers; R.owner = owner; R.stamp = stamp;
  }

  /* ================= SCENE 8: refresh, audit, feedback ================= */
  function S8() {
    const T = S(8), END = E(8), w = (x, k) => W(8, x, k), P = G.PAGE, Wh = G.WARE;
    // "On the schedule the owner sets": the clock turns to the next morning
    const clock = R.bb(`<div style="display:grid;justify-items:center;gap:14px"><svg width="200" height="200" viewBox="0 0 200 200" style="position:static;overflow:visible">
        <circle cx="100" cy="100" r="92" fill="#14113F" stroke="#7B61FF" stroke-width="8"/>
        ${Array.from({ length: 12 }, (_, i) => `<line x1="100" y1="${i % 3 ? 20 : 16}" x2="100" y2="${i % 3 ? 30 : 36}" stroke="${i % 3 ? "rgba(200,195,255,.5)" : "#F4F2FF"}" stroke-width="${i % 3 ? 4 : 6}" stroke-linecap="round" transform="rotate(${i * 30} 100 100)"/>`).join("")}
        <line class="hh" x1="100" y1="100" x2="100" y2="58" stroke="#F4F2FF" stroke-width="10" stroke-linecap="round"/>
        <line class="mh" x1="100" y1="100" x2="100" y2="32" stroke="#29E3FF" stroke-width="7" stroke-linecap="round"/>
        <circle cx="100" cy="100" r="9" fill="#FF8A2A"/></svg>
        <div class="lab chip" style="position:relative;color:#C9C4F0;font-size:18px">SCHEDULE</div></div>`, { x: 960, y: 150, z: 30 });
    bbPop(clock, T + 0.7, { from: 0.3 });
    const hh = clock.inner.querySelector(".hh"), mh = clock.inner.querySelector(".mh"), clab = clock.inner.querySelector(".lab");
    gsap.set([hh, mh], { svgOrigin: "100 100" }); gsap.set(clab, { autoAlpha: 0 });
    tl.to(mh, { rotate: 1080, duration: 1.9, ease: "power2.inOut" }, T + 1.1);
    tl.to(hh, { rotate: 90, duration: 1.9, ease: "power2.inOut" }, T + 1.1);
    tl.to(clab, { autoAlpha: 1, duration: 0.3 }, w("schedule"));
    DR.cue("clock", T + 1.1, 0.34);
    DR.mood(T + 1.1, 2.2, [{ r: 255, g: 120, b: 60, a: 0.26 }, { r: 255, g: 61, b: 138, a: 0.22 }, { r: 255, g: 196, b: 61, a: 0.16 }]);
    tl.to(R.owner.inner, { keyframes: [{ scale: 1.12, duration: 0.12 }, { scale: 1, duration: 0.4, ease: "back.out(3)" }] }, w("owner"));
    const ol = pathIn(R.lines, `M1600 214 C 1400 120 1200 110 1062 140`, { fill: "none", stroke: C.lime, "stroke-width": 4, "stroke-dasharray": "0.02 0.015", "stroke-linecap": "round", pathLength: 1, autoAlpha: 0 });
    tl.to(ol, { autoAlpha: 1, duration: 0.4 }, w("owner"));
    tl.to(ol, { autoAlpha: 0, duration: 0.5 }, w("current") + 0.2);

    // "the room reruns the same queries and code"
    tl.to(DR.FX, { keyframes: [{ speed: 1, duration: 0.3 }, { speed: 1, duration: 1.8 }, { speed: 0, duration: 0.6 }] }, w("room") - 0.1);
    tl.to(R.ware.faces, { autoAlpha: 0.8, duration: 0.3 }, w("room") - 0.1);
    tl.to(R.ware.g, { z: 0, duration: 0.4, ease: "expo.out" }, w("room") - 0.1);
    DR.cue("whoosh1", w("reruns") - 0.1, 0.24);
    flyer(`<div style="height:42px;padding:0 16px;display:flex;align-items:center;border-radius:21px;background:linear-gradient(135deg,#29E3FF,#3AA0FF);box-shadow:0 0 24px rgba(41,227,255,.7);font:700 16px/1 var(--f-mono);letter-spacing:.12em;color:#07061A">QUERY</div>`, {},
      [646, 700, 120], [Wh.x + Wh.w / 2, Wh.y + Wh.h / 2, 80], w("reruns") - 0.05, 0.5, 90, { ease: "power2.in" });
    const back = [0, 3, 5, 6, 9, 11];
    back.forEach((si, i) => {
      const sl = R.slots[si], t0 = w("queries") + i * 0.09;
      flyer(`<div style="width:38px;height:38px;border-radius:8px;background:linear-gradient(150deg,#FFC43D,#FF8A2A);box-shadow:0 0 20px rgba(255,138,42,.9)"></div>`, {}, [Wh.x + Wh.w / 2, Wh.y + Wh.h / 2, 80], [sl.x, sl.y, G.STORE.H + 20], t0, 0.5, 120);
      tl.to(sl.el, { keyframes: [{ scale: 1.25, duration: 0.08 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }] }, t0 + 0.48);
    });
    DR.cue("swish", w("queries"), 0.2);
    tl.to(R.runBar, { keyframes: [0, 1, 2, 3, 4, 5].map((k) => ({ y: k * 30, duration: 0.09 })) }, w("code") - 0.1);
    DR.cue("tick", w("code"), 0.2);
    tl.to(R.ware.faces, { autoAlpha: 0, duration: 0.5 }, w("so") + 0.2);

    // "so the page stays current"
    tl.to(R.barsS, { scaleY: (i) => R.V.v2[i], duration: 0.8, ease: "elastic.out(1, 0.5)", stagger: 0.04 }, w("page") - 0.05);
    tl.to(R.barsH, { scaleY: (i) => R.V.v2[i], duration: 0.8, ease: "elastic.out(1, 0.5)", stagger: 0.04 }, w("page") - 0.05);
    tl.fromTo(R.lineS, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut", immediateRender: false }, w("page"));
    const lr = h(R.pageG, "abs", { x: P.w - 268, y: 12, h: 34, r: 17, display: "flex", alignItems: "center", gap: "10px", padding: "0 14px 0 6px", bg: "#0E0C2C", boxShadow: "inset 0 0 0 1.5px #C6FF3A", font: "700 14px/1 var(--f-mono)", letterSpacing: ".12em", c: "#C6FF3A", transformOrigin: "50% 0%" },
      `<span class="ck" style="width:24px;height:24px;border-radius:50%;background:#C6FF3A;display:grid;place-items:center"><svg width="14" height="14" viewBox="0 0 14 14" style="position:static"><path d="M3 7.5l2.6 2.6L11 4.5" fill="none" stroke="#07061A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>LAST REFRESHED`);
    gsap.set(lr, { rotationX: -90, autoAlpha: 0 });
    tl.to(lr, { autoAlpha: 1, duration: 0.1 }, w("stays") - 0.05);
    tl.to(lr, { rotationX: 0, duration: 0.6, ease: "back.out(2)" }, w("stays") - 0.05);
    const ck = lr.querySelector(".ck"); gsap.set(ck, { scale: 0 });
    tl.to(ck, { scale: 1, duration: 0.4, ease: "back.out(3)" }, w("current") - 0.05);
    DR.cue("pop", w("stays"), 0.22); DR.cue("chime", w("current"), 0.2);
    tl.to(R.stamp, { autoAlpha: 0, duration: 0.3 }, w("stays") - 0.1);

    // "Every prompt, run, sign-off and view is recorded": the conversation turns over to show its history
    camTo(w("every") - 0.55, 1.0, { fx: 660, fy: 560, s: 1.34, rx: 22, rz: 0 });
    tl.to(R.chatG, { rotationY: 180, duration: 0.7, ease: "power3.inOut" }, w("every") - 0.2);
    DR.cue("swish", w("every") - 0.2, 0.24);
    const L = R.ledger;
    h(L, "abs mono", { x: 24, y: 22, fs: 16, c: "#A48CFF", letterSpacing: ".24em" }, "HISTORY");
    h(L, "abs", { x: 46, y: 70, w: 3, h: 450, r: 2, bg: "rgba(164,140,255,.35)" });
    const ROWS = [["PROMPT", C.cyan, "prompt"], ["RUN", C.violet, "run"], ["SIGN-OFF", C.lime, "sign"], ["VIEW", C.pink, "view"]];
    const rows = ROWS.map(([lab, col, word], k) => {
      const r = h(L, "abs", { x: 30, y: 72 + k * 108, w: 232, h: 86, r: 14, bg: "rgba(255,255,255,.05)", boxShadow: "inset 0 0 0 1.5px rgba(164,140,255,.3), 0 0 0px -6px rgba(123,97,255,0)" });
      h(r, "abs", { x: 8, y: 33, w: 20, h: 20, r: 10, bg: col, boxShadow: `0 0 16px ${col}` });
      h(r, "abs mono", { x: 42, y: 22, fs: 18, c: col, fontWeight: 700, letterSpacing: ".1em" }, lab);
      h(r, "abs", { x: 42, y: 52, w: 120, h: 8, r: 4, bg: "rgba(200,195,255,.35)" });
      h(r, "abs", { x: 170, y: 52, w: 40, h: 8, r: 4, bg: "rgba(200,195,255,.2)" });
      gsap.set(r, { autoAlpha: 0, x: 40 });
      tl.to(r, { autoAlpha: 1, x: 0, duration: 0.45, ease: "back.out(2)" }, w(word) - 0.05);
      DR.cue("tick", w(word), 0.22);
      return r;
    });
    const seal = h(L, "abs", { x: 196, y: 494, w: 64, h: 64, r: 32, bg: C.violet, display: "grid", placeItems: "center", boxShadow: "0 0 30px rgba(123,97,255,.9)" },
      `<svg width="34" height="34" viewBox="0 0 34 34" style="position:static"><path d="M8 17.5l6 6 12-13" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
    gsap.set(seal, { autoAlpha: 0, scale: 2.2, rotate: -30 });
    tl.to(seal, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.3, ease: "power4.in" }, w("recorded") - 0.05);
    tl.to(rows, { boxShadow: "inset 0 0 0 2px #A48CFF, 0 0 24px -6px rgba(123,97,255,.9)", duration: 0.3, stagger: 0.05 }, w("recorded"));
    DR.cue("stamp", w("recorded") + 0.25, 0.3);

    // "so each room can be audited and reproduced": pull back to every room
    const tB = w("each") - 0.3;
    camTo(tB, 1.8, { fx: 960, fy: 640, s: 0.125, rx: 46, rz: -16 });
    DR.cue("zoom", tB, 0.4);
    // the city is built at 1/8 size and scaled up, so each room needs only a small layer
    const K = 8;
    const city = h(world, "abs", { x: 0, y: 0, w: 240, h: 135, transformStyle: "preserve-3d", transformOrigin: "0 0" });
    gsap.set(city, { scale: K });
    const TIERS = [["EXPLORE", "#9892C9"], ["TEAM", C.cyan], ["RELIED-ON", C.lime]];
    const rooms = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
      const ox = 470 + (c - 2) * 1500, oy = 200 + (r - 1) * 1150, mine = c === 2 && r === 1;
      const dist = Math.hypot(c - 2, r - 1);
      let fl = null;
      if (!mine) {
        fl = h(city, "abs", { x: ox / K, y: oy / K, w: 980 / K, h: 670 / K, r: 1, bg: "rgba(34,27,98,.55)", boxShadow: "inset 0 0 0 1.5px #7B61FF, 0 0 10px rgba(123,97,255,.45)" });
        h(fl, "abs", { x: 4.5, y: 9, w: 35, h: 70.75, r: 2, bg: "rgba(200,195,255,.16)" });
        h(fl, "abs", { x: 42, y: 9, w: 76, h: 37.5, r: 2, bg: "rgba(41,227,255,.28)" });
        h(fl, "abs", { x: 42, y: 49.5, w: 36.25, h: 30.25, r: 1.5, bg: "linear-gradient(150deg, #FFC43D, #FF8A2A)", boxShadow: "0 0 8px rgba(255,138,42,.6)" });
        h(fl, "abs", { x: 81.75, y: 49.5, w: 36.25, h: 30.25, r: 1.5, bg: "rgba(41,227,255,.4)" });
        gsap.set(fl, { autoAlpha: 0 });
        tl.to(fl, { autoAlpha: 1, duration: 0.5 }, tB + 0.5 + dist * 0.12);
      }
      const [tier, tcol] = mine ? TIERS[2] : TIERS[Math.floor(hash(c * 7 + r * 13) * 3)];
      const nv = mine ? 5 : 1 + Math.floor(hash(c + r * 5 + 2) * 5);
      const outer = document.createElement("div");
      const inner = h(outer, "", { position: "absolute", left: "0", top: "0", whiteSpace: "nowrap" },
        `<div style="display:flex;align-items:center;gap:5.5px;padding:3.75px 6.25px;border-radius:9px;background:rgba(14,12,44,.88);box-shadow:inset 0 0 0 .7px rgba(164,140,255,.4)">
          <div style="position:relative;width:15px;height:15px;border-radius:50%;background:#2A2566;box-shadow:inset 0 0 0 1.3px ${mine ? "#C6FF3A" : "#7B61FF"}"><i style="position:absolute;left:5px;top:2.75px;width:5px;height:5px;border-radius:50%;background:${mine ? "#C6FF3A" : "#A48CFF"}"></i><i style="position:absolute;left:3px;top:8.5px;width:9px;height:4px;border-radius:4.5px 4.5px 1px 1px;background:${mine ? "#C6FF3A" : "#A48CFF"}"></i></div>
          <div style="padding:2.75px 4.5px;border-radius:8px;box-shadow:inset 0 0 0 .8px ${tcol};font:700 10.5px/1 var(--f-mono);letter-spacing:.08em;color:${tcol}">${tier}</div>
          <svg width="14" height="14" viewBox="0 0 40 40" style="position:static"><circle cx="20" cy="20" r="16" fill="none" stroke="#C9C4F0" stroke-width="3.5"/><path d="M20 10v10l7 5" fill="none" stroke="#C9C4F0" stroke-width="3.5" stroke-linecap="round"/></svg>
          <div style="display:flex">${Array.from({ length: nv }, () => `<i style="width:9.5px;height:9.5px;margin-left:-2px;border-radius:50%;background:#1D4E7A;box-shadow:inset 0 0 0 .9px #29E3FF,0 0 0 1px #0E0C2C;display:block"></i>`).join("")}</div></div>`);
      DR.billboard(city, cam, outer, { x: (ox + 490) / K, y: (oy - 70) / K, z: 0 });
      gsap.set(inner, { xPercent: -50, yPercent: -100, transformOrigin: "50% 100%", autoAlpha: 0, scale: 0.5 });
      tl.to(inner, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(2)" }, tB + 0.9 + dist * 0.1);
      rooms.push({ fl, lab: { inner }, ox, oy, dist });
    }
    const head = h(ui, "abs mono", { x: 0, y: 64, w: 1920, textAlign: "center", fs: 22, c: "#C9C4F0", letterSpacing: ".3em" });
    const headS = h(head, "", { display: "inline-block" }, "", "span");
    DR.scramble(headS, "OWNER   ·   TIER   ·   LAST RUN   ·   VIEWERS", tB + 1.2, 0.8);
    // "audited": a scan passes over every room; "reproduced": they pulse in a wave
    const band = h(city, "abs", { x: -550, y: -200, w: 88, h: 775, bg: "linear-gradient(90deg, rgba(41,227,255,0), rgba(41,227,255,.4), rgba(41,227,255,0))", op: 0 });
    gsap.set(band, { z: 0.75 });
    const tA = w("audited") - 0.1;
    tl.to(band, { autoAlpha: 1, duration: 0.1 }, tA);
    tl.to(band, { x: 1350, duration: 1.1, ease: "power1.inOut" }, tA);
    tl.to(band, { autoAlpha: 0, duration: 0.1 }, tA + 1.0);
    rooms.forEach((rm) => { if (rm.fl) tl.to(rm.fl, { keyframes: [{ boxShadow: "inset 0 0 0 2px #29E3FF, 0 0 15px rgba(41,227,255,.8)", duration: 0.1 }, { boxShadow: "inset 0 0 0 1.5px #7B61FF, 0 0 10px rgba(123,97,255,.45)", duration: 0.5 }] }, tA + ((rm.ox + 4400) / 15200) * 1.1); });
    DR.cue("scan", tA, 0.28);
    rooms.forEach((rm) => tl.to(rm.lab.inner, { keyframes: [{ scale: 1.12, duration: 0.12 }, { scale: 1, duration: 0.4, ease: "back.out(3)" }] }, w("reproduced") + rm.dist * 0.08));
    DR.cue("shimmer", w("reproduced"), 0.2);

    // "Data Room is an early idea." — the closing title
    const tE = w("data") - 0.25;
    const veil = h(ui, "abs", { x: 0, y: 0, w: 1920, h: 1080, bg: "#07061A", op: 0 });
    tl.to(head, { autoAlpha: 0, duration: 0.3 }, tE - 0.4);
    camTo(tE - 0.6, 1.4, { s: 0.08, rz: -30, rx: 52 }, "power2.in");
    tl.to(veil, { autoAlpha: 0.96, duration: 0.6, ease: "power2.in" }, tE - 0.5);
    DR.vanish(R.root, tE + 0.3);
    const end = h(document.getElementById("shake"), "scene", { id: "endcard" });
    DR.show(end, tE - 0.5);
    const ep = h(end, "abs", { x: 0, y: 0, w: 1920, h: 1080, perspective: "1200px", perspectiveOrigin: "960px 420px" });
    const ev = h(ep, "abs", { x: 0, y: 0, w: 1920, h: 1080, bg: "#07061A", op: 0 });
    tl.to(ev, { autoAlpha: 0.55, duration: 0.6 }, tE - 0.5);
    tl.to(ev, { autoAlpha: 0, duration: 1.6, ease: "power2.out" }, tE + 0.3);
    const tt = h(ep, "abs disp", { y: 300, fs: 232, c: C.text, transformStyle: "preserve-3d", letterSpacing: "-0.04em" }, "dataroom.ai");
    const tch = DR.chars(tt);
    DR.layout.push(() => { tt.style.left = 960 - tt.offsetWidth / 2 + "px"; });
    tch.forEach((c, i) => gsap.set(c, { autoAlpha: 0, x: (hash(i + 1) - 0.5) * 1400, y: (hash(i + 5) - 0.5) * 700, z: -1400 + hash(i + 9) * 900, rotationY: (hash(i + 11) - 0.5) * 240, rotationX: (hash(i + 13) - 0.5) * 140 }));
    tl.to(tch, { autoAlpha: 1, duration: 0.25, stagger: 0.03, ease: "none" }, tE - 0.1);
    tl.to(tch, { x: 0, y: 0, z: 0, rotationY: 0, rotationX: 0, duration: 1.15, ease: "expo.out", stagger: 0.03 }, tE - 0.1);
    DR.flash(w("data") + 0.25, 0.28, 0.6, "#ffffff"); DR.cue("impact", w("data") + 0.25, 0.42); DR.cue("shimmer", w("data") + 0.5, 0.24);
    DR.mood(tE, 2.5, [{ r: 123, g: 97, b: 255, a: 0.42, x: 560, y: 360 }, { r: 255, g: 61, b: 138, a: 0.26, x: 1380, y: 700 }, { r: 255, g: 138, b: 42, a: 0.14, x: 1500, y: 260 }]);
    const glint = h(ep, "abs", { x: 0, y: 300, w: 1920, h: 240, overflow: "hidden" });
    const gl = h(glint, "abs", { x: -400, y: 0, w: 260, h: 240, bg: "linear-gradient(100deg, transparent, rgba(255,255,255,.35), transparent)", transform: "skewX(-20deg)" });
    tl.to(gl, { x: 2700, duration: 1.0, ease: "power2.inOut" }, w("idea") - 0.2);
    const sub = h(ep, "abs lite", { x: 0, y: 560, w: 1920, textAlign: "center", fs: 86, c: "#F4F2FF", overflow: "hidden", lineHeight: 1.2 });
    const sw = ["An", "early", "idea."].map((t) => h(sub, "", { display: "inline-block", padding: "0 .12em" }, t, "span"));
    gsap.set(sw, { yPercent: 170 });
    [["an", 0], ["early", 1], ["idea", 2]].forEach(([k, i]) => tl.to(sw[i], { yPercent: 0, duration: 0.7, ease: "expo.out" }, w(k) - 0.06));
    const fb = h(ep, "abs", { x: 0, y: 720, w: 1920, textAlign: "center", overflow: "hidden" });
    const fbs = h(fb, "disp", { display: "inline-block", fs: 60, fontWeight: 600, letterSpacing: "-0.02em", c: "#C9C4F0", padding: "0 0 .14em" }, "We would like your feedback.", "span");
    gsap.set(fbs, { yPercent: 170 });
    tl.to(fbs, { yPercent: 0, duration: 0.8, ease: "expo.out" }, w("tell") - 0.06);
    const ul = h(ep, "abs", { y: 812, h: 8, r: 4, bg: C.violet, transformOrigin: "0 50%" });
    DR.layout.push(() => { ul.style.width = fbs.offsetWidth + "px"; ul.style.left = 960 - fbs.offsetWidth / 2 + "px"; });
    gsap.set(ul, { scaleX: 0 });
    tl.to(ul, { scaleX: 1, duration: 0.9, ease: "expo.inOut" }, w("tell") + 0.4);
    DR.cue("swish", w("tell"), 0.16);
    tl.to(tt, { y: -10, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: 3 }, w("idea") + 0.8);
  }

  DR.scenesOrder = DR.scenesOrder || [];
  DR.scenesOrder.push(S4, S5, S6, S7, S8);
})();
