/* Player: the audio is the clock; the timeline follows it. Chapters, scrubbing, wheel scrub, captions, transcript, keys. */
(function () {
  "use strict";
  const D = window.DR_DATA, TOTAL = D.total;
  const $ = (id) => document.getElementById(id);
  const frame = $("frame"), stage = $("stage"), audio = $("audio");
  const qs = new URLSearchParams(location.search);
  const STILL = qs.has("still");
  const fmt = (t) => { t = Math.max(0, t); const m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ":" + String(s).padStart(2, "0"); };
  const chapterAt = (t) => { let k = 0; D.scenes.forEach((s, i) => { if (t >= s.start - 1e-3) k = i; }); return k; };
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- stage scale ---------- */
  function fit() {
    const w = frame.clientWidth, h = frame.clientHeight;
    const k = Math.min(w / 1920, h / 1080);
    DR.stageScale = k;
    const gr = document.getElementById("grain"); if (gr) gr.style.display = k < 0.45 ? "none" : "";   // grain tiles show as a grid when very small
    stage.style.transform = `translate(${(w - 1920 * k) / 2}px, ${(h - 1080 * k) / 2}px) scale(${k})`;
  }
  new ResizeObserver(fit).observe(frame);
  fit();

  /* ---------- clock ---------- */
  let playing = false, cur = 0, base = 0, perf0 = 0, rate = 1, audioOk = true, ended = false;
  audio.addEventListener("error", () => { audioOk = false; });
  function clock() {
    if (!playing) return cur;
    const est = base + ((performance.now() - perf0) / 1000) * rate;
    if (audioOk && !audio.paused) {
      const at = audio.currentTime;
      if (Math.abs(at - est) > 0.09) { base = at; perf0 = performance.now(); return at; }
    }
    return est;
  }
  function play() {
    if (cur >= TOTAL - 0.05) cur = 0;
    ended = false; playing = true; base = cur; perf0 = performance.now();
    frame.classList.add("playing"); $("bigplay").hidden = true;
    if (audioOk) { try { audio.currentTime = cur; } catch (e) {} audio.playbackRate = rate; const p = audio.play(); if (p && p.catch) p.catch(() => { /* blocked or missing: visuals keep time on their own */ }); }
    poke();
  }
  function pause() {
    if (!playing) return;
    cur = clock(); playing = false; frame.classList.remove("playing");
    try { audio.pause(); } catch (e) {}
    showChrome();
  }
  function toggle() { playing ? pause() : play(); flashIcon(playing); }
  function seek(t, keepPlaying) {
    cur = Math.max(0, Math.min(TOTAL, t)); ended = false;
    if (playing) { base = cur; perf0 = performance.now(); }
    if (audioOk) { try { audio.currentTime = cur; } catch (e) {} }
    if (!keepPlaying && playing) {}
    DR.render(cur, true); ui(cur);
  }

  /* ---------- scrubber ---------- */
  const segs = $("segs"), bar = $("bar"), thumb = $("thumb");
  const segEls = D.scenes.map((s) => {
    const el = document.createElement("div"); el.className = "seg"; el.style.flex = String(s.dur);
    el.innerHTML = "<u></u><i></i>"; segs.appendChild(el);
    return { el, fill: el.querySelector("i"), hov: el.querySelector("u"), s };
  });
  function barT(clientX) { const r = bar.getBoundingClientRect(); return Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * TOTAL; }
  function paintBar(t) {
    const w = bar.clientWidth;
    segEls.forEach((g) => {
      const p = Math.max(0, Math.min(1, (t - g.s.start) / g.s.dur));
      g.fill.style.transform = `scaleX(${p})`;
      g.fill.style.setProperty("--gw", w + "px"); g.fill.style.backgroundPosition = -g.el.offsetLeft + "px 0";
    });
    thumb.style.left = (t / TOTAL) * 100 + "%";
    bar.setAttribute("aria-valuenow", Math.round(t)); bar.setAttribute("aria-valuetext", fmt(t));
  }
  function hoverBar(t) {
    segEls.forEach((g) => { const p = Math.max(0, Math.min(1, (t - g.s.start) / g.s.dur)); g.hov.style.transform = `scaleX(${p})`; });
    const k = chapterAt(t), r = bar.getBoundingClientRect(), x = (t / TOTAL) * r.width;
    const tip = $("tip"); tip.style.left = Math.max(80, Math.min(r.width - 80, x)) + "px";
    $("tip-t").textContent = fmt(t); $("tip-c").textContent = String(k + 1).padStart(2, "0") + " · " + D.scenes[k].title;
  }
  bar.setAttribute("aria-valuemax", Math.round(TOTAL));
  let dragging = false, wasPlaying = false;
  bar.addEventListener("pointermove", (e) => hoverBar(barT(e.clientX)));
  bar.addEventListener("pointerleave", () => segEls.forEach((g) => (g.hov.style.transform = "scaleX(0)")));
  bar.addEventListener("pointerdown", (e) => {
    dragging = true; wasPlaying = playing; if (playing) pause();
    bar.setPointerCapture(e.pointerId); bar.classList.add("drag"); seek(barT(e.clientX)); hoverBar(barT(e.clientX));
  });
  bar.addEventListener("pointermove", (e) => { if (dragging) { seek(barT(e.clientX)); } });
  const endDrag = () => { if (!dragging) return; dragging = false; bar.classList.remove("drag"); if (wasPlaying) play(); };
  bar.addEventListener("pointerup", endDrag); bar.addEventListener("pointercancel", endDrag);
  bar.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { seek(cur - 5); e.preventDefault(); e.stopPropagation(); }
    if (e.key === "ArrowRight") { seek(cur + 5); e.preventDefault(); e.stopPropagation(); }
  });

  /* ---------- wheel scrub over the picture ---------- */
  let hudTimer = 0, audioSeekTimer = 0;
  frame.addEventListener("wheel", (e) => {
    if (e.target.closest(".menu")) return;
    e.preventDefault();
    if (playing) pause();
    const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    const unit = e.deltaMode === 1 ? 0.25 : 0.006;
    cur = Math.max(0, Math.min(TOTAL, cur + d * unit));
    DR.render(cur, true); ui(cur);
    const k = chapterAt(cur), hud = $("scrubhud");
    hud.innerHTML = fmt(cur) + "<em>" + String(k + 1).padStart(2, "0") + " · " + D.scenes[k].title + "</em>";
    hud.classList.add("on"); clearTimeout(hudTimer); hudTimer = setTimeout(() => hud.classList.remove("on"), 900);
    clearTimeout(audioSeekTimer); audioSeekTimer = setTimeout(() => { if (audioOk) try { audio.currentTime = cur; } catch (err) {} }, 120);
    showChrome();
  }, { passive: false });

  /* ---------- chrome visibility ---------- */
  let idleTimer = 0;
  function showChrome() { frame.classList.remove("idle"); clearTimeout(idleTimer); if (playing) idleTimer = setTimeout(() => { if (playing && !menuOpen()) frame.classList.add("idle"); }, 2400); }
  const poke = showChrome;
  frame.addEventListener("pointermove", showChrome);
  frame.addEventListener("pointerdown", showChrome);
  function flashIcon(isPlaying) {
    const f = $("cflash");
    f.innerHTML = isPlaying ? '<svg viewBox="0 0 24 24"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/></svg>' : '<svg viewBox="0 0 24 24"><rect x="5.5" y="4" width="4.5" height="16" rx="1.2"/><rect x="14" y="4" width="4.5" height="16" rx="1.2"/></svg>';
    f.classList.remove("go"); void f.offsetWidth; f.classList.add("go");
  }
  // click on the picture toggles playback (not on controls)
  stage.addEventListener("click", () => { closeMenus(); toggle(); });
  stage.addEventListener("dblclick", () => fullscreen());
  $("bigplay").addEventListener("click", () => { play(); flashIcon(true); });

  /* ---------- buttons ---------- */
  $("b-play").addEventListener("click", toggle);
  $("b-back").addEventListener("click", () => seek(cur - 10));
  $("b-fwd").addEventListener("click", () => seek(cur + 10));
  const setMute = (m) => { audio.muted = m; $("b-mute").classList.toggle("on", m); $("vol-path").setAttribute("d", m ? "M4 9v6h4l5 4V5L8 9H4zm12.6 3l2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z" : "M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"); };
  $("b-mute").addEventListener("click", () => setMute(!audio.muted));
  $("vol").addEventListener("input", (e) => { audio.volume = +e.target.value; setMute(+e.target.value === 0); });
  const ccOn = (on) => { frame.classList.toggle("cc-on", on); $("b-cc").classList.toggle("on", on); store.set("dr-cc", on ? "1" : "0"); };
  $("b-cc").addEventListener("click", () => ccOn(!frame.classList.contains("cc-on")));
  ccOn(qs.get("cc") === "1" || store.get("dr-cc") === "1");
  function fullscreen() {
    const doc = document;
    if (doc.fullscreenElement || frame.classList.contains("theater")) {
      if (doc.fullscreenElement) doc.exitFullscreen().catch(() => {});
      frame.classList.remove("theater"); return;
    }
    const req = frame.requestFullscreen ? frame.requestFullscreen() : null;
    if (req && req.catch) req.catch(() => frame.classList.add("theater")); else if (!req) frame.classList.add("theater");
  }
  $("b-fs").addEventListener("click", fullscreen);
  document.addEventListener("fullscreenchange", fit);

  /* ---------- menus ---------- */
  const mChap = $("m-chap"), mSpeed = $("m-speed");
  const menuOpen = () => !mChap.hidden || !mSpeed.hidden;
  function closeMenus() { mChap.hidden = true; mSpeed.hidden = true; }
  D.scenes.forEach((s, i) => {
    const b = document.createElement("button");
    b.innerHTML = `<span class="n">${String(i + 1).padStart(2, "0")}</span><span class="tt">${s.title}</span><span class="tm">${fmt(s.start)}</span>`;
    b.addEventListener("click", () => { goChapter(i); closeMenus(); });
    mChap.appendChild(b);
  });
  [0.75, 1, 1.25, 1.5].forEach((r) => {
    const b = document.createElement("button");
    b.innerHTML = `<span class="tt">${r}×</span>`; b.dataset.r = r;
    b.addEventListener("click", () => { rate = r; if (playing) { base = clock(); perf0 = performance.now(); } audio.playbackRate = r; $("b-speed").textContent = r + "×"; [...mSpeed.children].forEach((c) => c.classList.toggle("cur", +c.dataset.r === r)); closeMenus(); });
    mSpeed.appendChild(b);
  });
  [...mSpeed.children].forEach((c) => c.classList.toggle("cur", +c.dataset.r === 1));
  $("b-chap").addEventListener("click", (e) => { e.stopPropagation(); const o = mChap.hidden; closeMenus(); mChap.hidden = !o; showChrome(); });
  $("b-list").addEventListener("click", (e) => { e.stopPropagation(); const o = mChap.hidden; closeMenus(); mChap.hidden = !o; showChrome(); });
  $("b-speed").addEventListener("click", (e) => { e.stopPropagation(); const o = mSpeed.hidden; closeMenus(); mSpeed.hidden = !o; showChrome(); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".menu") && !e.target.closest("#b-chap,#b-list,#b-speed")) closeMenus(); });
  function goChapter(i) { seek(D.scenes[i].start + (i === 0 ? 0 : 0.02)); if (!playing) { play(); } }

  /* ---------- chapter rail ---------- */
  const rail = $("chlist");
  const railItems = D.scenes.map((s, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<button><div class="top"><b>${String(i + 1).padStart(2, "0")}</b><span>${fmt(s.start)} · ${Math.round(s.dur)} s</span></div><h3>${s.title}</h3><p>${s.sub}</p><span class="pg"></span></button>`;
    li.querySelector("button").addEventListener("click", () => { goChapter(i); frame.scrollIntoView({ behavior: "smooth", block: "center" }); });
    rail.appendChild(li);
    return { li, pg: li.querySelector(".pg") };
  });

  /* ---------- transcript and captions ---------- */
  const tx = $("tx"), words = [];
  D.scenes.forEach((s, i) => {
    const sec = document.createElement("section");
    sec.innerHTML = `<h4><b>${String(i + 1).padStart(2, "0")}</b>${s.title}</h4><p></p>`;
    tx.appendChild(sec);
    const p = sec.querySelector("p"), end = s.start + s.dur;
    D.captions.forEach((g) => g.forEach((w) => {
      if (w[1] >= s.start && w[1] < end) {
        const sp = document.createElement("span"); sp.textContent = w[0];
        sp.addEventListener("click", () => { seek(w[1] - 0.05); frame.scrollIntoView({ behavior: "smooth", block: "center" }); });
        p.appendChild(sp); p.appendChild(document.createTextNode(" "));
        words.push({ el: sp, t: w[1], e: w[2] });
      }
    }));
  });
  const cc = $("cc");
  let ccGroup = -1, lastWord = -1;
  function captions(t) {
    let gi = -1;
    for (let i = 0; i < D.captions.length; i++) {
      const g = D.captions[i], st = g[0][1], en = g[g.length - 1][2], nx = D.captions[i + 1];
      if (t >= st - 0.05 && t < Math.min(en + 0.7, nx ? nx[0][1] - 0.05 : en + 0.7)) { gi = i; break; }
    }
    if (gi !== ccGroup) {
      ccGroup = gi;
      cc.innerHTML = gi < 0 ? "" : `<span class="line">${D.captions[gi].map((w) => `<span>${w[0]}</span>`).join(" ")}</span>`;
    }
    if (gi >= 0) { const sp = cc.querySelectorAll(".line > span"); D.captions[gi].forEach((w, k) => { sp[k].className = t >= w[2] ? "on" : t >= w[1] ? "now" : ""; }); }
    let wi = -1; for (let i = 0; i < words.length; i++) { if (words[i].t <= t) wi = i; else break; }
    if (wi !== lastWord) {
      const lo = Math.min(wi, lastWord), hi = Math.max(wi, lastWord);
      for (let i = Math.max(0, lo); i <= hi && i < words.length; i++) words[i].el.className = i < wi ? "on" : i === wi && t < words[i].e + 0.2 ? "now" : i === wi ? "on" : "";
      lastWord = wi;
    } else if (wi >= 0) words[wi].el.className = t < words[wi].e + 0.2 ? "now" : "on";
  }

  /* ---------- ui per frame ---------- */
  let lastK = -1;
  function ui(t) {
    paintBar(t);
    $("t-now").textContent = fmt(t);
    const k = chapterAt(t);
    if (k !== lastK) {
      lastK = k;
      $("chap-n").textContent = String(k + 1).padStart(2, "0"); $("chap-t").textContent = D.scenes[k].title;
      railItems.forEach((r, i) => r.li.classList.toggle("cur", i === k));
      [...mChap.children].forEach((c, i) => c.classList.toggle("cur", i === k));
    }
    railItems.forEach((r, i) => { const s = D.scenes[i]; r.pg.style.transform = `scaleX(${Math.max(0, Math.min(1, (t - s.start) / s.dur))})`; });
    captions(t);
  }

  /* ---------- keys ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("input")) return;
    const onButton = e.target.closest && e.target.closest("button");
    const k = e.key;
    if ((k === " " || k === "Enter") && onButton) return;
    if (k === " " || k === "k" || k === "K") { toggle(); e.preventDefault(); }
    else if (k === "j" || k === "J") seek(cur - 10);
    else if (k === "l" || k === "L") seek(cur + 10);
    else if (k === "ArrowLeft") { seek(cur - 5); e.preventDefault(); }
    else if (k === "ArrowRight") { seek(cur + 5); e.preventDefault(); }
    else if (k === ",") { if (playing) pause(); seek(cur - 1 / 30); }
    else if (k === ".") { if (playing) pause(); seek(cur + 1 / 30); }
    else if (k === "Home") seek(0);
    else if (k === "End") seek(TOTAL - 0.01);
    else if (/^[1-8]$/.test(k)) goChapter(+k - 1);
    else if (k === "c" || k === "C") ccOn(!frame.classList.contains("cc-on"));
    else if (k === "m" || k === "M") setMute(!audio.muted);
    else if (k === "f" || k === "F") fullscreen();
    else if (k === "Escape") { closeMenus(); frame.classList.remove("theater"); }
    else return;
    showChrome();
  });

  /* ---------- loop ---------- */
  function loop() {
    if (playing) {
      cur = clock();
      if (cur >= TOTAL) { cur = TOTAL; playing = false; ended = true; frame.classList.remove("playing"); try { audio.pause(); } catch (e) {} showEnd(); }
      DR.render(cur); ui(cur);
    }
    requestAnimationFrame(loop);
  }
  function showEnd() {
    const bp = $("bigplay"); bp.hidden = false; bp.setAttribute("aria-label", "Play again");
    $("bigplay-lbl").innerHTML = "<b>Play again</b> · or pick a chapter below";
    showChrome();
  }

  /* ---------- boot ---------- */
  async function start() {
    const faces = ['800 120px "Bricolage Grotesque"', '600 60px "Bricolage Grotesque"', '400 80px "Instrument Serif"', 'italic 400 80px "Instrument Serif"', '500 20px "Geist Mono"', '700 20px "Geist Mono"', '500 20px "Geist"', '600 20px "Geist"'];
    try { await Promise.race([Promise.all(faces.map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 3500))]); await document.fonts.ready; } catch (e) {}
    fit();
    DR.boot();
    $("t-dur").textContent = fmt(Math.round(TOTAL));
    let t0 = 0;
    const m = /^#(?:ch-(\d)|t-(\d+(?:-\d+)?))$/.exec(location.hash);
    if (m) t0 = m[1] ? D.scenes[Math.max(0, Math.min(7, +m[1] - 1))].start : parseFloat(m[2].replace("-", "."));
    if (qs.has("t")) t0 = parseFloat(qs.get("t"));
    cur = Math.max(0, Math.min(TOTAL, t0));
    if (STILL) { frame.classList.add("theater"); $("chrome").style.display = "none"; $("bigplay").hidden = true; fit(); }
    DR.render(cur, true); ui(cur);
    window.DR_PLAYER = { play, pause, seek, get t() { return cur; } };
    window.__ready = true;
    requestAnimationFrame(loop);
  }
  start();
})();
