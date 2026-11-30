/* The room: one 3D world shared by scenes 4–8 (floor, walls, panels, store, sandbox, outside parties). */
(function () {
  "use strict";
  const { h, hash } = DR;
  const shakeEl = document.getElementById("shake");
  const FL = { x: 470, y: 200, w: 980, h: 670 }, WH = 92;
  const G = (DR.G = {
    FL, WH,
    BR: { x: 490, y: 214, w: 940, h: 640 },
    CHAT: { x: 506, y: 272, w: 280, h: 566 },
    PAGE: { x: 806, y: 272, w: 608, h: 300 },
    STORE: { x: 806, y: 596, w: 290, h: 242, H: 62 },
    SBX: { x: 1124, y: 596, w: 290, h: 242, H: 86 },
    WARE: { x: 90, y: 400, w: 250, h: 290, H: 130 },
  });
  DR.WV = { fx: 960, fy: 548, s: 0.9, rx: 26, rz: 0 };   // the working view used between scenes

  function box3d(parent, b, o) {
    const g = h(parent, "abs", { x: b.x, y: b.y, w: b.w, h: b.h, transformStyle: "preserve-3d" });
    const H = b.H, f = {};
    f.top = h(g, "abs", { x: 0, y: 0, w: b.w, h: b.h, r: o.r || 10, bg: o.top, boxShadow: o.topShadow || "none" });
    gsap.set(f.top, { z: H });
    f.back = h(g, "abs", { x: 0, y: -H, w: b.w, h: H, bg: o.side }); gsap.set(f.back, { transformOrigin: "50% 100%", rotationX: -90 });
    f.left = h(g, "abs", { x: -H, y: 0, w: H, h: b.h, bg: o.sideL || o.side }); gsap.set(f.left, { transformOrigin: "100% 50%", rotationY: 90 });
    f.right = h(g, "abs", { x: b.w, y: 0, w: H, h: b.h, bg: o.sideR || o.side }); gsap.set(f.right, { transformOrigin: "0% 50%", rotationY: -90 });
    f.front = h(g, "abs", { x: 0, y: b.h - H, w: b.w, h: H, bg: o.front || o.side }); gsap.set(f.front, { transformOrigin: "50% 100%", rotationX: -90 });
    return { g, f, faces: [f.top, f.back, f.left, f.right, f.front], sides: [f.back, f.left, f.right, f.front] };
  }
  DR.box3d = box3d;

  DR.buildRoom = function () {
    const root = h(shakeEl, "scene", { id: "room" });
    const persp = h(root, "abs", { x: 0, y: 0, w: 1920, h: 1080, perspective: "1800px", perspectiveOrigin: "960px 540px" });
    const world = h(persp, "abs", { x: 0, y: 0, w: 1920, h: 1080, transformStyle: "preserve-3d" });
    const cam = DR.rig(world, { fx: 960, fy: 540, s: 1, rx: 0, rz: 0 });
    const R = (DR.R = { root, world, cam });
    R.bb = function (html, anchor, o = {}) {
      const outer = document.createElement("div"), inner = h(outer, o.cls || "", o.css || {}, html);
      inner.style.position = "absolute"; inner.style.left = "0"; inner.style.top = "0"; inner.style.whiteSpace = "nowrap";
      DR.billboard(world, cam, outer, anchor);
      gsap.set(inner, { xPercent: o.ax != null ? o.ax : -50, yPercent: o.ay != null ? o.ay : -100, transformOrigin: o.origin || "50% 100%" });
      return { outer, inner, a: anchor };
    };
    R.chipBB = (txt, col, anchor, o = {}) => R.bb(txt, anchor, Object.assign({ cls: "chip", css: { position: "absolute", color: col, fontSize: (o.fs || 18) + "px" } }, o));

    // floor, drawn walls, standing walls
    R.floor = h(world, "abs", { x: FL.x, y: FL.y, w: FL.w, h: FL.h, r: 4, bg: "radial-gradient(120% 100% at 50% 0%, rgba(123,97,255,.22), rgba(34,27,98,.42) 55%, rgba(16,13,50,.75))" });
    h(R.floor, "abs", { x: 0, y: 0, w: "100%", h: "100%", backgroundImage: "linear-gradient(rgba(170,160,255,.09) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(170,160,255,.09) 1.5px, transparent 1.5px)", backgroundSize: "49px 49px", backgroundPosition: "-1px -1px" });
    R.lines = DR.svg(world, { x: 330, y: 90, w: 1460, h: 800, world: true }, "");
    gsap.set(R.lines, { z: 1 });
    const edges = [`M${FL.x} ${FL.y} H${FL.x + FL.w}`, `M${FL.x + FL.w} ${FL.y} V${FL.y + FL.h}`, `M${FL.x + FL.w} ${FL.y + FL.h} H${FL.x}`, `M${FL.x} ${FL.y + FL.h} V${FL.y}`];
    R.outline = DR.svg(world, { x: FL.x - 24, y: FL.y - 24, w: FL.w + 48, h: FL.h + 48, world: true }, edges.map((d) => `<path d="${d}" fill="none" stroke="#7B61FF" stroke-opacity=".35" stroke-width="22" stroke-linecap="round" pathLength="1"/><path d="${d}" fill="none" stroke="#A48CFF" stroke-width="7" stroke-linecap="round" pathLength="1"/>`).join(""));
    gsap.set(R.outline, { z: 2 });
    R.edgePaths = [...R.outline.querySelectorAll("path")];
    const wallGrad = (dir) => `linear-gradient(${dir}, rgba(214,204,255,1) 0, rgba(214,204,255,1) 5px, rgba(140,116,255,.62) 5px, rgba(123,97,255,.16) 100%)`;
    const mkWall = (b, set, dir, origin) => {
      const o = h(world, "abs", { x: b.x, y: b.y, w: b.w, h: b.h }); gsap.set(o, set);
      const i = h(o, "abs", { x: 0, y: 0, w: "100%", h: "100%", bg: wallGrad(dir), transformOrigin: origin, overflow: "hidden" });
      return { o, i };
    };
    R.walls = [
      mkWall({ x: FL.x, y: FL.y - WH, w: FL.w, h: WH }, { transformOrigin: "50% 100%", rotationX: -90 }, "to bottom", "50% 100%"),
      mkWall({ x: FL.x + FL.w, y: FL.y, w: WH, h: FL.h }, { transformOrigin: "0% 50%", rotationY: -90 }, "to left", "0% 50%"),
      mkWall({ x: FL.x, y: FL.y + FL.h - WH, w: FL.w, h: WH }, { transformOrigin: "50% 100%", rotationX: -90 }, "to bottom", "50% 100%"),
      mkWall({ x: FL.x - WH, y: FL.y, w: WH, h: FL.h }, { transformOrigin: "100% 50%", rotationY: 90 }, "to right", "100% 50%"),
    ];
    gsap.set([R.walls[0].i, R.walls[2].i], { scaleY: 0 }); gsap.set([R.walls[1].i, R.walls[3].i], { scaleX: 0 });
    R.govText = h(R.walls[2].i, "abs mono", { x: 0, y: (WH - 30) / 2, w: "100%", textAlign: "center", fs: 30, c: "#F4F2FF", letterSpacing: ".42em" });

    // browser frame (scene 4 opening, matches scene 3's last frame)
    R.br = h(world, "glass", { x: G.BR.x, y: G.BR.y, w: G.BR.w, h: G.BR.h, r: 22 });
    R.brTop = h(R.br, "abs", { x: 0, y: 0, w: "100%", h: 46, bg: "rgba(10,8,34,.55)", borderBottom: "1px solid rgba(170,160,255,.18)", r: "22px 22px 0 0" });
    ["#FF3D8A", "#FFC43D", "#C6FF3A"].forEach((c, i) => h(R.brTop, "abs", { x: 20 + i * 22, y: 17, w: 12, h: 12, r: 6, bg: c }));

    // history: plates under the chat
    R.plates = [3, 2, 1].map((k) => h(world, "abs", { x: G.CHAT.x - k * 9, y: G.CHAT.y + k * 9, w: G.CHAT.w, h: G.CHAT.h, r: 16, bg: "rgba(123,97,255,.10)", boxShadow: "inset 0 0 0 1.5px rgba(164,140,255,.45)" }));
    // chat (front) with the ledger on its back
    R.chatG = h(world, "abs", { x: G.CHAT.x, y: G.CHAT.y, w: G.CHAT.w, h: G.CHAT.h, transformStyle: "preserve-3d" });
    R.chat = h(R.chatG, "abs", { x: 0, y: 0, w: "100%", h: "100%", r: 16, bg: "linear-gradient(175deg, #1E1A5C, #120F3C)", boxShadow: "inset 0 0 0 1.5px rgba(170,160,255,.3), 0 30px 60px -20px rgba(0,0,0,.8)", backfaceVisibility: "hidden" });
    R.ledger = h(R.chatG, "abs", { x: 0, y: 0, w: "100%", h: "100%", r: 16, bg: "linear-gradient(175deg, #241E6E, #15113F)", boxShadow: "inset 0 0 0 2px #7B61FF, 0 0 50px -10px rgba(123,97,255,.8)", backfaceVisibility: "hidden" });
    gsap.set(R.ledger, { rotationY: 180 });
    const bub = (y, w, hh, user) => {
      const b = h(R.chat, "abs", { x: user ? G.CHAT.w - 16 - w : 16, y, w, h: hh, r: user ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
        bg: user ? "linear-gradient(135deg, #29E3FF, #3AA0FF)" : "rgba(255,255,255,.07)", boxShadow: user ? "0 10px 24px -10px rgba(41,227,255,.7)" : "inset 0 0 0 1px rgba(170,160,255,.25)" });
      const n = Math.max(1, Math.round((hh - 20) / 18));
      for (let i = 0; i < n; i++) h(b, "abs", { x: 14, y: 14 + i * 18, w: (w - 28) * (i === n - 1 && n > 1 ? 0.6 : 1), h: 8, r: 4, bg: user ? "rgba(7,6,26,.45)" : "rgba(200,195,255,.42)" });
      return b;
    };
    R.bubbles = [[18, 200, 50, 1], [82, 228, 84, 0], [180, 178, 50, 1], [244, 236, 70, 0], [328, 168, 46, 1], [388, 214, 66, 0], [468, 236, 82, 0]].map((b) => bub(b[0], b[1], b[2], b[3]));
    gsap.set(R.bubbles, { autoAlpha: 0, scale: 0.5, transformOrigin: "50% 100%" });

    // the page: a solid layer over a hollow (outline) twin
    const P = G.PAGE;
    R.pageG = h(world, "abs", { x: P.x, y: P.y, w: P.w, h: P.h, transformStyle: "preserve-3d" });
    R.pageBg = h(R.pageG, "abs", { x: 0, y: 0, w: "100%", h: "100%", r: 16, bg: "linear-gradient(175deg, #1E1A5C, #120F3C)", boxShadow: "inset 0 0 0 1.5px rgba(170,160,255,.3), 0 30px 60px -20px rgba(0,0,0,.8)" });
    R.pHollow = h(R.pageG, "abs", { x: 0, y: 0, w: "100%", h: "100%" });
    R.pSolid = h(R.pageG, "abs", { x: 0, y: 0, w: "100%", h: "100%" });
    const dash = "2px dashed rgba(41,227,255,.7)";
    const frames = [[20, 50, 360, 228], [400, 50, 188, 106], [400, 172, 188, 106]];
    frames.forEach(([x, y, w, hh]) => {
      h(R.pSolid, "abs", { x, y, w, h: hh, r: 12, bg: "rgba(10,8,34,.55)", boxShadow: "inset 0 0 0 1px rgba(170,160,255,.2)" });
      h(R.pHollow, "abs", { x, y, w, h: hh, r: 12, border: dash });
    });
    h(R.pSolid, "abs", { x: 22, y: 20, w: 170, h: 12, r: 6, bg: "rgba(200,195,255,.6)" });
    h(R.pHollow, "abs", { x: 22, y: 20, w: 170, h: 12, r: 6, border: "2px dashed rgba(41,227,255,.6)" });
    R.V = { v0: [], v1: [], v2: [] };
    R.barsS = []; R.barsH = [];
    for (let i = 0; i < 9; i++) {
      const v0 = 0.25 + 0.65 * hash(i + 31), v1 = 0.3 + 0.62 * ((i * 0.37 + 0.2) % 1), v2 = 0.28 + 0.66 * hash(i + 71);
      R.V.v0.push(v0); R.V.v1.push(v1); R.V.v2.push(v2);
      const x = 40 + i * 37;
      R.barsS.push(h(R.pSolid, "abs", { x, y: 92, w: 24, h: 170, r: "5px 5px 2px 2px", bg: i === 6 ? "linear-gradient(to top, #7B61FF, #B4A4FF)" : "linear-gradient(to top, #29E3FF, #9BF2FF)", transformOrigin: "50% 100%" }));
      R.barsH.push(h(R.pHollow, "abs", { x, y: 92, w: 24, h: 170, r: "5px 5px 2px 2px", border: dash, transformOrigin: "50% 100%" }));
    }
    gsap.set(R.barsS, { scaleY: (i) => R.V.v0[i] }); gsap.set(R.barsH, { scaleY: (i) => R.V.v0[i] });
    const dR = 34, dL = 2 * Math.PI * dR;
    R.donutS = DR.svg(R.pSolid, { x: 418, y: 64, w: 80, h: 80 }, `<circle cx="40" cy="40" r="${dR}" fill="none" stroke="rgba(170,160,255,.18)" stroke-width="11"/><circle cx="40" cy="40" r="${dR}" fill="none" stroke="#29E3FF" stroke-width="11" pathLength="1" stroke-dasharray="0.62 1" transform="rotate(-90 40 40)"/><circle cx="40" cy="40" r="${dR}" fill="none" stroke="#7B61FF" stroke-width="11" pathLength="1" stroke-dasharray="0.26 1" stroke-dashoffset="-0.62" transform="rotate(-90 40 40)"/>`);
    DR.svg(R.pHollow, { x: 418, y: 64, w: 80, h: 80 }, `<circle cx="40" cy="40" r="${dR}" fill="none" stroke="rgba(41,227,255,.7)" stroke-width="2" stroke-dasharray="5 6"/>`);
    for (let i = 0; i < 2; i++) { h(R.pSolid, "abs", { x: 512, y: 84 + i * 24, w: 56 - i * 16, h: 9, r: 5, bg: i ? "#7B61FF" : "#29E3FF" }); h(R.pHollow, "abs", { x: 512, y: 84 + i * 24, w: 56 - i * 16, h: 9, r: 5, border: "1.5px dashed rgba(41,227,255,.6)" }); }
    let ld = ""; for (let i = 0; i <= 8; i++) ld += (i ? "L" : "M") + (14 + i * 20) + " " + (70 - 50 * (0.3 + 0.6 * Math.abs(Math.sin(i * 0.8 + 0.6)))).toFixed(1);
    R.lineS = DR.svg(R.pSolid, { x: 400, y: 186, w: 188, h: 86 }, `<path d="${ld}" fill="none" stroke="#29E3FF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>`).querySelector("path");
    DR.svg(R.pHollow, { x: 400, y: 186, w: 188, h: 86 }, `<path d="${ld}" fill="none" stroke="rgba(41,227,255,.7)" stroke-width="2" stroke-dasharray="5 6"/>`);
    R.pageRing = h(R.pageG, "abs", { x: -3, y: -3, w: P.w + 6, h: P.h + 6, r: 18, boxShadow: "0 0 0 4px #C6FF3A, 0 0 50px rgba(198,255,58,.55)", op: 0 });

    // data store: a locked box that always carries the data colour
    const S = G.STORE;
    R.store = box3d(world, S, { top: "linear-gradient(170deg, #2A1A3A, #1A1030)", topShadow: "inset 0 0 0 3px #FF8A2A, inset 0 0 40px rgba(255,138,42,.35), 0 0 50px -6px rgba(255,138,42,.6)",
      side: "linear-gradient(to bottom, rgba(255,170,90,.95), rgba(255,138,42,.55))", sideL: "linear-gradient(to right, rgba(255,170,90,.9), rgba(255,138,42,.45))", sideR: "linear-gradient(to left, rgba(255,170,90,.9), rgba(255,138,42,.45))" });
    R.slots = [];
    for (let i = 0; i < 12; i++) {
      const c = i % 4, r = Math.floor(i / 4);
      const t = h(R.store.f.top, "abs", { x: 21 + c * 64, y: 22 + r * 68, w: 56, h: 58, r: 8, bg: "linear-gradient(150deg, #FFC43D, #FF8A2A 60%, #FF6A1A)", boxShadow: "0 0 18px rgba(255,138,42,.75), inset 0 2px 0 rgba(255,255,255,.4)" });
      R.slots.push({ el: t, x: S.x + 21 + c * 64 + 28, y: S.y + 22 + r * 68 + 29 });
    }
    gsap.set(R.slots.map((s) => s.el), { autoAlpha: 0, scale: 1.6 });

    // python sandbox: glass box, code on its floor, a lid that seals it
    const B = G.SBX;
    R.sbx = box3d(world, B, { top: "rgba(41,227,255,.10)", topShadow: "inset 0 0 0 2.5px rgba(41,227,255,.9), 0 0 40px -6px rgba(41,227,255,.6)",
      side: "linear-gradient(to bottom, rgba(120,240,255,.55), rgba(41,227,255,.12))", sideL: "linear-gradient(to right, rgba(120,240,255,.5), rgba(41,227,255,.1))", sideR: "linear-gradient(to left, rgba(120,240,255,.5), rgba(41,227,255,.1))" });
    R.code = h(R.sbx.g, "abs", { x: 0, y: 0, w: B.w, h: B.h, r: 10, bg: "rgba(7,6,26,.92)", boxShadow: "inset 0 0 0 1.5px rgba(41,227,255,.55)" });
    gsap.set(R.code, { z: 1 });
    const CODE = [["import", " duckdb, polars as pl"], ["t", " = duckdb.sql(query).arrow()"], ["df", " = pl.from_arrow(t)"], ["g", " = df.group_by(\"month\")"], ["stats", " = g.agg(pl.all().sum())"], ["return", " stats"]];
    R.codeLines = CODE.map(([a, b], i) => {
      const ln = h(R.code, "abs", { x: 16, y: 44 + i * 30, w: B.w - 32, h: 24, overflow: "hidden" });
      h(ln, "", { font: "500 14px/24px var(--f-mono)", whiteSpace: "nowrap", c: "#C9C4F0" }, `<span style="color:${i === 0 || i === 5 ? "#FF3D8A" : "#29E3FF"}">${a}</span>${b.replace(/"([^"]*)"/, '<span style="color:#FFC43D">"$1"</span>')}`);
      return ln;
    });
    R.codeHead = h(R.code, "abs mono", { x: 16, y: 14, fs: 14, c: "#29E3FF", letterSpacing: ".2em" }, "PYTHON");
    R.runBar = h(R.code, "abs", { x: 8, y: 42, w: B.w - 16, h: 28, r: 6, bg: "rgba(41,227,255,.16)", boxShadow: "inset 3px 0 0 #29E3FF", op: 0 });
    R.code.insertBefore(R.runBar, R.code.firstChild);
    gsap.set(R.codeLines, { width: 0 });
    gsap.set(R.codeHead, { autoAlpha: 0 });
    gsap.set([R.sbx.f.back, R.sbx.f.front], { scaleY: 0.3 }); gsap.set([R.sbx.f.left, R.sbx.f.right], { scaleX: 0.3 });   // sides start low; they rise when the code runs
    gsap.set(R.sbx.f.top, { autoAlpha: 0 });

    // outside: the warehouse with its gate
    const Wh = G.WARE;
    R.ware = box3d(world, Wh, { top: "linear-gradient(170deg, #2C2770, #1D1950)", topShadow: "inset 0 0 0 2px rgba(170,160,255,.5)", side: "linear-gradient(to bottom, #3B3590, #221E5E)", sideL: "linear-gradient(to right, #3B3590, #221E5E)", sideR: "linear-gradient(to left, #3B3590, #221E5E)", r: 12 });
    for (let i = 0; i < 7; i++) h(R.ware.f.top, "abs", { x: 20, y: 24 + i * 36, w: Wh.w - 40, h: 18, r: 5, bg: i % 3 === 1 ? "rgba(255,138,42,.55)" : "rgba(255,138,42,.28)" });
    gsap.set(R.ware.faces, { autoAlpha: 0 });
    R.gate = h(world, "abs", { x: 382, y: 430, w: 24, h: 250, r: 12, bg: "linear-gradient(to bottom, rgba(41,227,255,.15), rgba(41,227,255,.7), rgba(41,227,255,.15))", boxShadow: "0 0 30px rgba(41,227,255,.6)", op: 0 });
    gsap.set(R.gate, { z: 2 });

    // a ring that ripples across the floor wherever something lands or crosses
    R.ripple = (x, y, t, col = "#A48CFF", size = 180) => {
      const r = h(world, "abs", { x: x - size / 2, y: y - size / 2, w: size, h: size, r: "50%", boxShadow: `inset 0 0 0 4px ${col}, 0 0 30px ${col}`, op: 0 });
      gsap.set(r, { z: 3, scale: 0.2 });
      DR.tl.to(r, { keyframes: [{ autoAlpha: 1, duration: 0.03 }, { autoAlpha: 0, duration: 0.7, ease: "power2.out" }] }, t);
      DR.tl.to(r, { scale: 1.6, duration: 0.73, ease: "power2.out" }, t);
    };
    return R;
  };
})();
