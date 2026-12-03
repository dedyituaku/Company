// Layer cahaya global CLOSING: satu canvas yang hidup dari detik 0 sampai akhir (tidak dibuat/dihancurkan per scene).
// Semua gerak = fungsi waktu deterministik (PRNG ber-seed, tanpa Math.random). Intensitas lewat SATU timeline GSAP terpisah (terdaftar sebagai "closing-lights"),
// yang di-seek manual oleh render() sehingga hasilnya identik di preview maupun render. Waktu diambil dari data.json > closing (timing + cue VO).
(function () {
  const D = window.RAKERNAS_DATA, CL = D.closing, W = 1920, H = 1080;
  const sc = Object.fromEntries(CL.timing.scenes.map((s) => [s.id, s]));
  const cue = (id, n) => sc[id].start + CL.audio.cues[id][n];
  const TOT = CL.timing.total;
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const rnd = mulberry32(2027);

  // ---- keadaan cahaya (diatur timeline GSAP) ----
  const S = { level: 0.5, gold: 0.8, up: 0, conv: 0, ray: 0, ping: 0, boom: 0 };
  const lightTl = (function () {
    const tl = gsap.timeline({ paused: true }), E = "sine.inOut";
    tl.set(S, { level: 0.45, gold: 0.85, up: 0, conv: 0, ray: 0, ping: 0, boom: 0 }, 0);
    const to = (p, at, dur) => tl.to(S, { ...p, duration: Math.max(1.5, dur), ease: E }, at);
    to({ level: 0.6 }, 0.2, 2.5);                                                  // S1: gembok terbuka, cahaya emas
    tl.fromTo(S, { ray: 0 }, { ray: 1, duration: 1.2, ease: "sine.out", immediateRender: false }, sc.c1.start + 1.8);
    tl.to(S, { ray: 0.2, duration: 2.2, ease: E }, sc.c1.start + 3.1);
    to({ level: 0.75, gold: 0.95 }, sc.c1.end - 1.0, 2.5);                         // S2: tiga kunci, lebih terang
    tl.fromTo(S, { up: 0 }, { up: 1, duration: 2.6, ease: E, immediateRender: false }, sc.c2.end - 2.6);   // tiga berkas naik menyatu
    to({ level: 0.55 }, sc.c2.end, 2.0);                                           // S3: latar berkas cahaya
    tl.fromTo(S, { ping: 0 }, { ping: 1, duration: 1.2, ease: "sine.out", immediateRender: false }, cue("c3", "tx"));
    tl.fromTo(S, { boom: 0 }, { boom: 1, duration: 1.6, ease: "sine.out", immediateRender: false }, cue("c3", "lock"));
    tl.to(S, { up: 0.15, duration: 2.0, ease: E }, cue("c3", "lock"));
    tl.fromTo(S, { conv: 0 }, { conv: 1, duration: 2.0, ease: E, immediateRender: false }, sc.c4.start);       // S4: berkas menyatu ke logo
    to({ level: 0.7, gold: 0.9 }, sc.c4.start, 2.0);
    window.__timelines = window.__timelines || {};
    window.__timelines["closing-lights"] = tl;
    return tl;
  })();

  // ---- sumber beam (atas) dan partikel, ber-seed ----
  const tops = Array.from({ length: 9 }, (_, i) => ({ x: 200 + i * 190, ph: rnd() * 6.28, f: 0.05 + rnd() * 0.05, a: 0.05 + rnd() * 0.04, ax: 260 + i * 175 }));
  const dust = Array.from({ length: 90 }, () => ({ x: rnd() * W, y: 60 + rnd() * 940, vx: (rnd() - 0.5) * 9, vy: -3 - rnd() * 6, r: 1 + rnd() * 2, ph: rnd() * 6.28 }));
  // letupan bara cahaya saat panel membuka (waktu dari cue VO: putaran kunci + panel)
  const PANEL_X = [440, 960, 1480], PANEL_Y = 600;
  const bursts = ["k1", "k2", "k3"].map((k, i) => ({ t0: cue("c2", k) + (CL.keyTiming.panel || 0.3), x: PANEL_X[i], y: PANEL_Y, p: Array.from({ length: 46 }, () => ({ vx: (rnd() - 0.5) * 220, vy: -(90 + rnd() * 260), s: 2 + rnd() * 3.5, life: 1.6 + rnd() * 1.4 })) }));
  const mix = (a, b, k) => a + (b - a) * k;

  let cv, ctx;
  function beam(x0, y0, dx, dy, len, w0, w1, rgb, a) {
    const th = Math.atan2(-dx, dy);
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(th);
    const g = ctx.createLinearGradient(0, 0, 0, len);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.55, `rgba(${rgb},${a * 0.38})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w0 / 2, 0); ctx.lineTo(w0 / 2, 0); ctx.lineTo(w1 / 2, len); ctx.lineTo(-w1 / 2, len); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function render(t) {
    lightTl.time(Math.max(0, t), false);
    const L = Math.pow(S.level, 0.7), gold = S.gold;
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
    const bg = ctx.createRadialGradient(960, 420, 80, 960, 520, 1100);
    bg.addColorStop(0, "#10244a"); bg.addColorStop(0.55, "#0a1628"); bg.addColorStop(1, "#050c19");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // haze
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      const cx = 960 + 700 * Math.sin(2 * Math.PI * t / (28 + i * 7) + i * 1.7), cy = 380 + 150 * Math.sin(2 * Math.PI * t / (21 + i * 5) + i), r = 600 + i * 90;
      const hg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r), rg = `${Math.round(mix(70, 190, gold * 0.4))},${Math.round(mix(120, 150, gold * 0.4))},${Math.round(mix(225, 70, gold * 0.4))}`;
      hg.addColorStop(0, `rgba(${rg},${0.085 * L})`); hg.addColorStop(1, `rgba(${rg},0)`); ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
    }
    const rgb = `${Math.round(mix(125, 255, gold))},${Math.round(mix(175, 218, gold))},${Math.round(mix(255, 120, gold))}`;
    // berkas dari atas (menyatu ke logo saat conv = 1)
    tops.forEach((b, i) => {
      const sway = Math.sin(2 * Math.PI * b.f * t + b.ph) * 120, ax = mix(b.ax + sway, 960, S.conv), ay = mix(880, 470, S.conv);
      beam(b.x, -30, ax - b.x, ay + 30, mix(1100, 760, S.conv), mix(46, 30, S.conv), mix(260, 150, S.conv), rgb, Math.min(0.55, 0.62 * L * (0.5 + 0.5 * Math.sin(t * 0.4 + b.ph)) * (0.5 + 0.5 * (1 - S.up * 0.6))));
    });
    // sinar dari gembok (S1)
    if (S.ray > 0.01) for (let k = 0; k < 26; k++) { const a = (2 * Math.PI * k) / 26 + t * 0.04, len = (420 + 60 * Math.sin(k * 2.1)) * (0.4 + 0.6 * S.ray); beam(960, 430, Math.sin(-a) * -1, Math.cos(a) * -1 * -1, len, 4, 46, "255,226,150", 0.34 * S.ray); }
    // tiga berkas naik dari panel, menyatu ke atas (S2 akhir, latar S3)
    if (S.up > 0.01) PANEL_X.forEach((x) => beam(x, 880, 960 - x, -1000, 1100 * (0.35 + 0.65 * S.up), 120, 40, "255,222,140", 0.3 * S.up));
    // debu (terang bila dekat cahaya)
    dust.forEach((d) => {
      const x = ((d.x + d.vx * t) % W + W) % W, y = 60 + (((d.y - 60 + d.vy * t) % 940) + 940) % 940, tw = 0.7 + 0.3 * Math.sin(t * 1.7 + d.ph);
      ctx.fillStyle = `rgba(215,232,255,${(0.05 + 0.25 * L) * tw})`; ctx.beginPath(); ctx.arc(x, y, d.r, 0, 6.283); ctx.fill();
    });
    // bara cahaya naik (letupan per panel)
    bursts.forEach((b) => {
      const age = t - b.t0; if (age < 0 || age > 3.2) return;
      b.p.forEach((p) => { const u = age / p.life; if (u > 1) return; const x = b.x + p.vx * age, y = b.y + p.vy * age + 40 * age * age; ctx.fillStyle = `rgba(255,214,120,${(1 - u) * 0.9})`; ctx.beginPath(); ctx.arc(x, y, p.s * (1 - 0.4 * u), 0, 6.283); ctx.fill(); });
    });
    // denyut cahaya: ping saat melewati 1,020 dan boom saat mengunci
    if (S.ping > 0.01 && S.ping < 0.999) { ctx.strokeStyle = `rgba(150,235,170,${(1 - S.ping) * 0.8})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(960, 640, S.ping * 320, 0, 6.283); ctx.stroke(); }
    if (S.boom > 0.01 && S.boom < 0.999) {
      const rr = S.boom * 1250, bg2 = ctx.createRadialGradient(960, 560, Math.max(0, rr - 160), 960, 560, rr + 20);
      bg2.addColorStop(0, "rgba(150,235,170,0)"); bg2.addColorStop(0.7, `rgba(170,235,160,${(1 - S.boom) * 0.5})`); bg2.addColorStop(1, "rgba(212,165,55,0)"); ctx.fillStyle = bg2; ctx.fillRect(0, 0, W, H);
    }
    ctx.globalCompositeOperation = "source-over";
    const vg = ctx.createRadialGradient(960, 520, 420, 960, 540, 1180);
    vg.addColorStop(0, "rgba(2,5,12,0)"); vg.addColorStop(1, "rgba(2,5,12,0.82)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }
  window.CRIG = {
    init(canvas) { cv = canvas; cv.width = W; cv.height = H; ctx = cv.getContext("2d"); window.addEventListener("hf-seek", (e) => render(e.detail.time)); render(0); },
  };
})();
