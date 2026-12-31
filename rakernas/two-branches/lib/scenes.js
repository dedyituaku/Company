// Lima scene. Tiap fungsi membangun DOM di #sN-stage dan mendaftarkan window.__timelines.sN.
(function () {
  const T = window.TB_TIMING.scenes;
  const { person, clock, office, desk, pile, laptop, svg, idle, pose, runClock, show, R, lg, rg } = window.TB;
  const W = 1920, H = 1080;
  const full = (inner, id = "", cls = "") => `<div class="layer ${cls}" ${id ? `id="${id}"` : ""}>${inner}</div>`;
  const art = (inner, id = "", w = W) => svg(w, H, inner, "art", "").replace("<svg ", id ? `<svg id="${id}" ` : "<svg ");
  const txt = (id, cls, html, style = "") => `<div id="${id}" class="${cls}" style="${style}">${html}</div>`;
  const tag = (id, name, role, left, top) => txt(id, "tag", `<b>${name}</b><span>${role}</span>`, `left:${left}px;top:${top}px`);
  const panel = (side, inner, id = "") => `<div class="panel ${side}" ${id ? `id="${id}"` : ""}>${inner}</div>`;
  const light = (p) => `<div class="glow" id="${p}-glow"></div><div class="dim" id="${p}-dim"></div>`;
  const sharedClock = (id, h, m) => svg(240, 240, clock(120, 120, 92, h, m, id), "sharedclock");
  const bubble = (x, y, text) => `<g transform="translate(${x},${y})"><g class="bubble"><rect x="-190" y="-44" width="380" height="72" rx="34" fill="#fff"/><path d="M-20,26 L0,58 L24,26Z" fill="#fff"/><text y="4" text-anchor="middle" font-family="Inter" font-size="28" font-weight="700" fill="#22304e">${text}</text></g></g>`;
  const check = (x, y, cls = "tick") => `<g transform="translate(${x},${y})"><g class="${cls}"><circle r="22" fill="#2fa36b"/><path d="M-10,0 l7,8 l14,-15" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;

  function make(id, html, build) {
    window.__timelines = window.__timelines || {};
    const root = document.getElementById(id + "-stage"), dur = T[id].dur, tl = gsap.timeline({ paused: true });
    root.innerHTML = html + `<div class="vignette"></div><div class="fade" id="${id}-fade"></div>`;
    const q = (s) => root.querySelector(s), qa = (s) => root.querySelectorAll(s);
    tl.fromTo(q(`#${id}-fade`), { opacity: 1 }, { opacity: 0, duration: 0.8, ease: "sine.out" }, 0);
    tl.to(q(`#${id}-fade`), { opacity: 1, duration: 0.6, ease: "sine.in" }, dur - 0.6);
    build({ tl, q, qa, dur, cue: T[id].cue, root });
    idle(tl, root, dur);
    tl.set({}, {}, dur);
    window.__timelines[id] = tl;
  }
  const pop = (tl, els, at, stagger = 0.3) => { tl.set(els, { opacity: 0 }, 0); tl.fromTo(els, { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)", stagger, immediateRender: false }, at); };
  const rise = (tl, el, at, out, d = 0.9) => { tl.set(el, { opacity: 0 }, 0); tl.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: d, ease: "power2.out", immediateRender: false }, at); if (out) tl.to(el, { opacity: 0, duration: 0.6 }, out - 0.6); };
  const cam = (tl, el, from, to, at, d, origin = "50% 60%") => tl.fromTo(el, { ...from, transformOrigin: origin }, { ...to, transformOrigin: origin, duration: d, ease: "sine.inOut", immediateRender: at === 0 }, at);

  // ================= S1 · The Same Starting Line =================
  const S = {};
  S.s1 = () => {
    const team = (mgr, others, p) => office(720, "day") +
      others.map((w, i) => person(w, { x: [130, 590, 250][i], y: 960, s: 0.86, mood: "smile", turn: [0.4, -0.4, 0.2][i], pose: ["down", "cross", "hold"][i], prop: i === 2 ? "folder" : null })).join("") +
      person(mgr, { x: 400, y: 1010, s: 0.98, mood: "neutral", id: p + "-mgr" });
    const door = (p, x, mgr, others, label) => `<div class="doorway" id="${p}-door" style="left:${x}px">
        <div class="inside"><div class="pan" id="${p}-pan">${svg(720, 1080, team(mgr, others, p), "art")}</div></div>
        <div class="leaf l" id="${p}-l"><i></i></div><div class="leaf r" id="${p}-r"><i></i></div>
        <div class="sign">${label}</div></div>`;
    const wall = art(`<defs>${lg("s1w", [[0, "#1a2238"], [1, "#0a0e1a"]])}${rg("s1h", [[0, "#ffe2b0", 0.22], [1, "#ffe2b0", 0]])}</defs>${R(0, 0, W, H, "url(#s1w)")}<ellipse cx="480" cy="960" rx="520" ry="200" fill="url(#s1h)"/><ellipse cx="1440" cy="960" rx="520" ry="200" fill="url(#s1h)"/>${R(0, 960, W, 4, "#c8a45c", 0, 'opacity=".5"')}`);
    make("s1", full(full(wall) + door("a", 140, "raka", ["ayu", "bima", "sari"], "CABANG A") + door("b", 1100, "dimas", ["nia", "eko", "sari"], "CABANG B") + sharedClock("s1-clk", 8, 0), "s1-world") +
      tag("s1-ta", "Raka", "BM Cabang A", 360, 985) + tag("s1-tb", "Dimas", "BM Cabang B", 1320, 985) +
      `<div class="layer black" id="s1-title"><div class="bigclock">${svg(240, 240, clock(120, 120, 92, 7, 59, "s1-clk0"), "")}</div><div class="h1">Two Branches,<br>Two Destinies</div><div class="rule"></div></div>`,
    ({ tl, q, qa, dur, cue }) => {
      rise(tl, q("#s1-title .h1"), 1.0);
      tl.fromTo(q("#s1-title .rule"), { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: "power2.inOut" }, 1.6);
      tl.to(q("#s1-title"), { opacity: 0, duration: 1.2, ease: "sine.inOut" }, 5.2);
      runClock(tl, q("#s1-clk0"), 7, [[4.2, 1.2, 7, 59, 8, 0]]);
      runClock(tl, q("#s1-clk"), dur);
      ["a", "b"].forEach((p) => {
        tl.fromTo(q(`#${p}-l`), { rotationY: 0 }, { rotationY: 108, duration: 2.6, ease: "power2.inOut" }, 7.0);
        tl.fromTo(q(`#${p}-r`), { rotationY: 0 }, { rotationY: -108, duration: 2.6, ease: "power2.inOut" }, 7.0);
        cam(tl, q(`#${p}-pan`), { scale: 1 }, { scale: 1.12 }, 7.0, dur - 7);
      });
      cam(tl, q("#s1-world"), { scale: 1 }, { scale: 1.06 }, 7.0, dur - 7, "50% 55%");
      rise(tl, q("#s1-ta"), 11.0); rise(tl, q("#s1-tb"), 11.0);
      [q("#a-mgr"), q("#b-mgr")].forEach((m) => pose(tl, m, "cross", cue[1]));
    });
  };

  // ================= S2 · Two Different Cultures =================
  S.s2 = () => {
    const board = (x) => `<g transform="translate(${x},200)">${R(0, 0, 330, 300, "#f7f8fa", 10)}<text x="24" y="46" font-family="Inter" font-size="27" font-weight="900" fill="#1f2d47">PRIORITAS HARI INI</text>${["Janji bayar jatuh tempo", "Kunjungan terjadwal", "Tunggakan baru"].map((s, i) => `<g class="prio"><circle cx="36" cy="${100 + i * 66}" r="17" fill="#1f4e79"/><text x="36" y="${108 + i * 66}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="21" fill="#fff">${i + 1}</text><text x="68" y="${108 + i * 66}" font-family="Inter" font-size="21" font-weight="700" fill="#2b3650">${s}</text></g>`).join("")}</g>`;
    const a1 = office(960, "day") + board(12) +
      person("raka", { x: 580, y: 960, s: 0.95, pose: "point", flip: true, mood: "talk", turn: 0.3 }) +
      person("ayu", { x: 710, y: 1000, s: 0.9, mood: "neutral", turn: -0.6, pose: "hold", prop: "paper" }) +
      person("bima", { x: 820, y: 970, s: 0.92, mood: "neutral", turn: -0.6 }) +
      person("sari", { x: 900, y: 1045, s: 0.9, mood: "smile", turn: -0.6, pose: "hold", prop: "folder" });
    const b1 = office(960, "day") +
      person("nia", { x: 190, y: 980, s: 0.9, mood: "laugh", pose: "cup", prop: "cup", turn: 0.6 }) +
      person("dimas", { x: 430, y: 990, s: 0.96, mood: "smile", pose: "cup", prop: "cup", turn: 0.2, id: "s2-dim" }) +
      person("eko", { x: 650, y: 975, s: 0.92, mood: "laugh", pose: "explain", turn: -0.6 }) +
      person("sari", { x: 830, y: 995, s: 0.9, mood: "smile", pose: "cup", prop: "cup", turn: -0.6 }) +
      bubble(560, 250, "“Santai, masih pagi.”");
    const house = `<defs>${lg("s2sky", [[0, "#a9d0ef"], [1, "#f8e9cf"]])}</defs>${R(-40, -40, 1040, 960, "url(#s2sky)")}
      <circle cx="800" cy="200" r="70" fill="#fff3c4"/>${R(-40, 870, 1040, 250, "#7b7f86")}${R(-40, 860, 1040, 26, "#b9b2a4")}
      <path d="M40,330 L330,160 L620,330Z" fill="#a7503f"/>${R(80, 320, 500, 550, "#efe3cc")}${R(330, 440, 180, 430, "#7a5236", 6)}${R(342, 452, 156, 418, "#402c22")}${R(120, 450, 150, 140, "#8fb4cf", 6)}${R(192, 450, 8, 140, "#efe3cc")}
      <g transform="translate(830,840)"><circle cx="-60" cy="30" r="44" fill="#1b1f28"/><circle cx="80" cy="30" r="44" fill="#1b1f28"/><path d="M-90,10 q40,-60 90,-30 l40,-10 q50,0 60,40Z" fill="#24406a"/><path d="M40,-30 l20,-50 h26" stroke="#1b1f28" stroke-width="10" fill="none"/></g>`;
    const a2 = house + person("pak", { x: 405, y: 900, s: 0.82, mood: "smile", turn: 0.6 }) +
      person("bima", { x: 615, y: 955, s: 0.9, mood: "smile", turn: -0.7, pose: "hold", prop: "folder", badge: true });
    const b2 = office(960, "day") +
      person("nia", { x: 690, y: 960, s: 0.86, mood: "laugh", pose: "cup", prop: "cup", turn: 0.4 }) +
      person("eko", { x: 840, y: 965, s: 0.86, mood: "smile", pose: "cup", prop: "cup", turn: -0.6 }) +
      person("dimas", { x: 340, y: 1030, s: 1.02, mood: "neutral", pose: "hold", prop: "paper", turn: -0.1 }) +
      desk(340, 800, 540) + laptop(190, 795) + pile(520, 795, 5, 2);
    make("s2", panel("left", full(art(a1, "s2-a1", 960), "s2-wa1") + full(art(a2, "s2-a2", 960), "s2-wa2") + light("s2a")) +
      panel("right", full(art(b1, "s2-b1", 960), "s2-wb1") + full(art(b2, "s2-b2", 960), "s2-wb2") + light("s2b")) +
      `<div class="divider"></div>` + sharedClock("s2-clk", 8, 0) +
      txt("s2-la", "chip", "CABANG A", "left:60px;top:50px") + txt("s2-lb", "chip", "CABANG B", "right:60px;top:50px") +
      txt("s2-t1", "time", "08.00", "left:885px;top:262px") + txt("s2-t2", "time", "10.30", "left:885px;top:262px") +
      txt("s2-n1", "note", "Salam · tunjukkan identitas &amp; surat tugas", "left:150px;top:985px") +
      txt("s2-n2", "note", "10.30 — daftar baru dibuka", "left:1240px;top:985px"),
    ({ tl, q, qa, dur, cue }) => {
      const sw = 22.4;
      show(tl, q("#s2-wa1"), 0, sw + 0.8, 0.8); show(tl, q("#s2-wb1"), 0, sw + 0.8, 0.8);
      show(tl, q("#s2-wa2"), sw, null, 0.8); show(tl, q("#s2-wb2"), sw, null, 0.8);
      cam(tl, q("#s2-a1"), { scale: 1.0, x: 0 }, { scale: 1.1, x: 20 }, 0, sw + 0.8);
      cam(tl, q("#s2-b1"), { scale: 1.1, x: 0 }, { scale: 1.02, x: -10 }, 0, sw + 0.8);
      cam(tl, q("#s2-a2"), { scale: 1.02 }, { scale: 1.14 }, sw, dur - sw);
      cam(tl, q("#s2-b2"), { scale: 1.02 }, { scale: 1.14 }, sw, dur - sw);
      pop(tl, qa("#s2-a1 .prio"), 4.2, 1.7);
      pop(tl, q("#s2-b1 .bubble"), cue[1] + 2.2);
      runClock(tl, q("#s2-clk"), dur, [[sw - 2, 2.2, 8, 0, 10, 30]]);
      show(tl, q("#s2-t1"), 1, sw - 1.5); show(tl, q("#s2-t2"), sw, null);
      rise(tl, q("#s2-n1"), sw + 1.2, cue[2] + 3); rise(tl, q("#s2-n2"), sw + 2.2, cue[2] + 3);
      // "Belum." : pergeseran cahaya pertama, nyaris tak terasa
      tl.fromTo(q("#s2a-glow"), { opacity: 0 }, { opacity: 0.25, duration: 4 }, cue[3]);
      tl.fromTo(q("#s2b-dim"), { opacity: 0 }, { opacity: 0.14, duration: 4 }, cue[3]);
    });
  };

  // ================= S3 · The Gap Gets Bigger =================
  S.s3 = () => {
    const calendar = (x, y) => `<g transform="translate(${x},${y})">${R(0, 0, 280, 240, "#f7f8fa", 10)}${R(0, 0, 280, 52, "#1f4e79", 10)}<text x="140" y="36" text-anchor="middle" font-family="Inter" font-weight="900" font-size="24" fill="#fff">JANJI BAYAR</text>${Array.from({ length: 15 }, (_, i) => R(22 + (i % 5) * 50, 72 + Math.floor(i / 5) * 52, 36, 36, "#dfe4ee", 6)).join("")}${check(90, 90)}${check(190, 142)}${check(140, 194)}</g>`;
    const evalBoard = `<g transform="translate(50,190)">${R(0, 0, 360, 270, "#f7f8fa", 10)}<text x="26" y="46" font-family="Inter" font-weight="900" font-size="26" fill="#1f2d47">EVALUASI SORE</text>${[0, 1, 2].map((i) => `<path d="M80,${108 + i * 62} h${220 - i * 30}" stroke="#9aa6ba" stroke-width="12" stroke-linecap="round"/>${check(44, 108 + i * 62)}`).join("")}</g>`;
    const A = [
      office(960, "day") + calendar(90, 190) + person("raka", { x: 500, y: 980, s: 0.94, mood: "smile", turn: 0.5, pose: "explain" }) +
        person("ayu", { x: 690, y: 1030, s: 0.96, mood: "smile", pose: "phone", prop: "phone", turn: -0.3 }) + desk(690, 815, 440) + laptop(780, 810),
      office(960, "eve") + evalBoard + person("raka", { x: 620, y: 980, s: 0.95, mood: "tired", pose: "point", flip: true, turn: 0.2 }) +
        person("ayu", { x: 750, y: 1000, s: 0.9, mood: "neutral", turn: -0.6, pose: "hold", prop: "paper" }) + person("bima", { x: 875, y: 975, s: 0.92, mood: "smile", turn: -0.6 }),
      office(960, "day") + person("raka", { x: 330, y: 1000, s: 0.98, mood: "smile", turn: 0.7, pose: "explain" }) +
        person("bima", { x: 610, y: 1000, s: 0.98, mood: "smile", turn: -0.7, pose: "hold", prop: "paper" }) + desk(470, 820, 560) + laptop(470, 815) + check(720, 330, "tick big"),
    ];
    const B = [
      office(960, "day") + person("dimas", { x: 420, y: 980, s: 0.95, mood: "smile", pose: "cup", prop: "cup", turn: 0.5 }) + person("eko", { x: 600, y: 985, s: 0.92, mood: "laugh", turn: -0.6, pose: "explain" }) + desk(720, 815, 360) + pile(760, 810, 6, 1),
      office(960, "eve") + person("dimas", { x: 440, y: 1000, s: 0.96, mood: "neutral", pose: "phone", prop: "phone" }) + person("nia", { x: 250, y: 990, s: 0.9, mood: "tired", pose: "hold", prop: "folder", turn: 0.4 }) + desk(600, 815, 600) + pile(500, 810, 8, 2) + pile(660, 810, 13, 3),
      office(960, "eve") + person("dimas", { x: 380, y: 1010, s: 0.98, mood: "serious", pose: "think", turn: 0.3 }) + person("eko", { x: 180, y: 990, s: 0.9, mood: "tired", turn: 0.4 }) + desk(580, 815, 660) + pile(360, 810, 9, 1) + pile(520, 810, 17, 2) + pile(670, 810, 21, 3) + pile(820, 810, 14, 4),
    ];
    const A4 = office(960, "day") + [0, 1, 2, 3, 4].map((i) => check(180 + i * 150, 290, "rep")).join("") +
      person("sari", { x: 220, y: 980, s: 0.9, mood: "smile", pose: "hold", prop: "folder", turn: 0.3 }) + person("raka", { x: 480, y: 990, s: 0.98, mood: "smile", pose: "cross" }) + person("ayu", { x: 720, y: 985, s: 0.92, mood: "smile", pose: "phone", prop: "phone", turn: -0.3 });
    const B4 = office(960, "eve") + `<g id="s3-rush">${person("dimas", { x: 440, y: 1000, s: 0.98, mood: "serious", pose: "hold", prop: "folder", turn: -0.4 })}</g>` + person("eko", { x: 760, y: 990, s: 0.9, mood: "tired", turn: -0.5, pose: "phone", prop: "phone" }) + desk(480, 835, 760) + pile(200, 830, 16, 1) + pile(360, 830, 22, 2) + pile(640, 830, 19, 3) +
      [0, 1, 2, 3, 4].map((i) => `<g transform="translate(${150 + i * 170},${80 + (i % 2) * 60})"><g class="fly"><rect x="-34" y="-44" width="68" height="86" rx="4" fill="#efe9dc"/><path d="M-22,-24 h44 M-22,-8 h44 M-22,8 h30" stroke="#8b93a1" stroke-width="4"/></g></g>`).join("");
    // kasus sulit + kamera mundur: dunia 2x lebih lebar dari frame
    const files = [[90, 1050, 14], [260, 1010, 20], [420, 1060, 11], [1500, 1055, 17], [1660, 1000, 23], [1830, 1060, 15], [190, 660, 10], [1740, 660, 12], [330, 660, 15], [1590, 660, 8]];
    const solve = office(1920, "eve") + desk(230, 665, 440) + desk(1690, 665, 440) +
      person("dimas", { x: 800, y: 1000, s: 0.98, mood: "talk", turn: 0.7, pose: "explain", id: "s3-d" }) +
      person("bu", { x: 1120, y: 1000, s: 0.95, mood: "sad", turn: -0.7, id: "s3-bu" }) +
      person("bu", { x: 1120, y: 1000, s: 0.95, mood: "smile", turn: -0.7, pose: "shakeL", id: "s3-bu2" }) +
      desk(960, 830, 520) + `<g transform="translate(960,815)">${R(-60, -14, 120, 12, "#f7f5ef")}</g>` +
      files.map(([x, y, n], i) => pile(x, y, n, i)).join("") +
      `<g transform="translate(960,335)"><g id="s3-stamp"><rect x="-250" y="-52" width="500" height="104" rx="14" fill="#10301f" opacity=".85"/><rect x="-250" y="-52" width="500" height="104" rx="14" fill="none" stroke="#49c98a" stroke-width="6"/><text y="14" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="#8ef0bd">KASUS SULIT · TUNTAS</text></g></g>`;
    const stack = (arr, p) => arr.map((s, i) => full(art(s, `s3-${p}${i}`, 960), `s3-w${p}${i}`)).join("");
    make("s3", panel("left", stack([...A, A4], "a") + light("s3a")) + panel("right", stack([...B, B4], "b") + light("s3b")) +
      `<div class="divider"></div>` + sharedClock("s3-clk", 9, 0) +
      txt("s3-la", "chip", "CABANG A", "left:60px;top:50px") + txt("s3-lb", "chip", "CABANG B", "right:60px;top:50px") +
      ["HARI KE-3", "HARI KE-10", "HARI KE-20"].map((d, i) => txt("s3-d" + i, "day", d)).join("") +
      ["Follow-up janji bayar", "Evaluasi sore", "Coaching"].map((d, i) => txt("s3-c" + i, "note", d, "left:60px;top:985px")).join("") +
      full(art(solve, "s3-solve"), "s3-ws"),
    ({ tl, q, qa, dur, cue }) => {
      const cuts = [0, cue[1] - 0.8, cue[2] - 0.8, cue[3] - 0.8, cue[4] - 4.2];
      for (let i = 0; i < 4; i++) ["a", "b"].forEach((p) => {
        show(tl, q(`#s3-w${p}${i}`), cuts[i], cuts[i + 1] + 0.6, 0.6);
        cam(tl, q(`#s3-${p}${i}`), { scale: 1.02 }, { scale: 1.12 }, cuts[i], cuts[i + 1] - cuts[i] + 0.6);
      });
      for (let i = 0; i < 3; i++) {
        rise(tl, q("#s3-d" + i), cuts[i] + 0.3, cuts[i + 1], 0.5); rise(tl, q("#s3-c" + i), cuts[i] + 1.4, cuts[i + 1], 0.6);
        const sh = qa(`#s3-b${i} .sheet`);
        tl.set(sh, { opacity: 0 }, 0);
        tl.fromTo(sh, { opacity: 0, y: -60 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.in", stagger: Math.min(0.09, 3.6 / sh.length), immediateRender: false }, cuts[i] + 0.7);
        pop(tl, qa(`#s3-a${i} .tick`), cuts[i] + 1.8, 0.8);
      }
      pop(tl, qa("#s3-a3 .rep"), cuts[3] + 1.0, 1.4);
      qa("#s3-b3 .fly").forEach((f, i) => tl.fromTo(f, { y: -120, rotation: -30 }, { y: 1100, rotation: 90 + i * 30, duration: 3.6 + (i % 3), ease: "none", repeat: 2, transformOrigin: "50% 50%" }, cuts[3] + i * 0.5));
      tl.fromTo(q("#s3-rush"), { x: -130 }, { x: 160, duration: 2.1, ease: "sine.inOut", yoyo: true, repeat: 5 }, cuts[3]);
      runClock(tl, q("#s3-clk"), dur, [[cuts[1], 1, 9, 0, 17, 0], [cuts[2], 1, 17, 0, 10, 0], [cuts[3] + 0.5, 6.5, 10, 0, 22, 0]]);
      // jurang cahaya melebar
      [[0, 0.08, 0.1], [cuts[1], 0.3, 0.2], [cuts[2], 0.45, 0.3], [cuts[3], 0.65, 0.42]].forEach(([at, g, d]) => {
        tl.to(q("#s3a-glow"), { opacity: g, duration: 1.2 }, at); tl.to(q("#s3b-dim"), { opacity: d, duration: 1.2 }, at);
      });
      // kasus sulit
      const s0 = cuts[4];
      show(tl, q("#s3-ws"), s0, null, 0.8);
      tl.to([q(".divider"), q("#s3-la"), q("#s3-lb"), q("#s3-clk").closest("svg")], { opacity: 0, duration: 0.5 }, s0);
      show(tl, q("#s3-bu"), 0, cue[4] + 1.4, 0.5); show(tl, q("#s3-bu2"), cue[4] + 0.9, null, 0.5);
      pose(tl, q("#s3-d"), "shake", cue[4] + 1.0);
      pop(tl, q("#s3-stamp"), cue[4] + 1.9);
      tl.to(q("#s3-stamp"), { opacity: 0, duration: 0.8 }, cue[5] - 1.6);
      // kamera: dekat (brilian) -> mundur memperlihatkan berkas tak tersentuh
      tl.fromTo(q("#s3-solve"), { scale: 1.7, y: 0, transformOrigin: "50% 52%" }, { scale: 1.85, duration: cue[5] - s0 - 1.4, ease: "none", transformOrigin: "50% 52%", immediateRender: true }, s0);
      tl.to(q("#s3-solve"), { scale: 1.0, duration: 4.6, ease: "power2.inOut" }, cue[5] - 1.4);
      const dimfiles = document.createElement("div"); dimfiles.className = "dim"; q("#s3-ws").appendChild(dimfiles);
      tl.fromTo(dimfiles, { opacity: 0 }, { opacity: 0.22, duration: 4 }, cue[5]);
    });
  };

  // ================= S4 · The Results Speak =================
  S.s4 = () => {
    const dash = (p, name, ok) => {
      const c = ok ? "#35b978" : "#d2504a", hs = ok ? [120, 165, 190, 235, 270, 300] : [220, 190, 170, 130, 105, 75];
      return `<g id="s4-${p}card" transform="translate(${ok ? 130 : 1030},170)">${R(0, 0, 760, 640, "#101a30", 28)}${R(0, 0, 760, 640, "none", 28, `stroke="${c}" stroke-width="3"`)}
        <text x="48" y="78" font-family="Inter" font-weight="900" font-size="40" fill="#eef2f8">${name}</text><text x="48" y="114" font-family="Inter" font-size="28" fill="#8c9ab5">Dashboard ilustrasi</text>
        <circle cx="670" cy="84" r="36" fill="${c}"/><path d="${ok ? "M652,84 l13,14 l24,-28" : "M656,70 l28,28 M684,70 l-28,28"}" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>
        ${hs.map((h, i) => `<g class="bar">${R(70 + i * 108, 500 - h, 68, h, c, 10, `opacity="${0.55 + i * 0.09}"`)}</g>`).join("")}${R(48, 508, 664, 4, "#33415f")}
        ${[0, 1, 2].map((i) => `<circle cx="${80 + i * 230}" cy="570" r="16" fill="${c}"/>${R(108 + i * 230, 563, 130, 14, "#33415f", 7)}`).join("")}</g>`;
    };
    const bg = art(`<defs>${lg("s4bg", [[0, "#0c1224"], [1, "#05070f"]])}</defs>${R(0, 0, W, H, "url(#s4bg)")}${dash("a", "CABANG A", true)}${dash("b", "CABANG B", false)}`);
    const env = (x, y) => `<g transform="translate(${x},${y})"><g class="env"><rect x="-44" y="-28" width="88" height="56" rx="5" fill="#f3e3b5"/><path d="M-44,-26 L0,8 L44,-26" fill="none" stroke="#b89447" stroke-width="3"/><circle cy="6" r="9" fill="#b8392f"/></g></g>`;
    const win = office(1920, "day") +
      person("sari", { x: 420, y: 990, s: 0.94, mood: "laugh", pose: "cheer", turn: 0.4 }) +
      person("ayu", { x: 710, y: 1000, s: 0.96, mood: "smile", pose: "shake", turn: 0.5 }) +
      person("raka", { x: 975, y: 1000, s: 1.0, mood: "smile", pose: "shakeL", turn: -0.6 }) +
      person("bima", { x: 1240, y: 995, s: 0.96, mood: "laugh", pose: "hold", turn: -0.4 }) +
      person("pak", { x: 1500, y: 990, s: 0.92, mood: "smile", turn: -0.4 }) +
      env(820, 610) + env(1240, 600) + env(420, 250) +
      Array.from({ length: 34 }, (_, i) => `<g transform="translate(${(i * 197) % 1900},${-40 - ((i * 61) % 240)})"><rect class="conf" width="14" height="22" rx="3" fill="${["#e8c479", "#5fd09a", "#f4efe2", "#7fb2ea"][i % 4]}"/></g>`).join("");
    const slip = `<g transform="translate(1360,640) rotate(-5)"><g id="s4-slip">${R(-250, -300, 500, 600, "#fbfaf6", 14)}<text x="-200" y="-220" font-family="Inter" font-weight="900" font-size="38" fill="#22304e">SLIP BULAN INI</text>${R(-200, -188, 400, 4, "#c9ced8")}
      ${["Gaji pokok", "Tunjangan"].map((s, i) => `<text x="-200" y="${-110 + i * 90}" font-family="Inter" font-size="30" fill="#59657c">${s}</text>${R(60, -132 + i * 90, 140, 24, "#c9ced8", 8)}`).join("")}
      ${R(-220, 52, 440, 96, "#fbe4e1", 12)}<text x="-200" y="112" font-family="Inter" font-weight="900" font-size="34" fill="#b8392f">Insentif</text><text x="200" y="114" text-anchor="end" font-family="Inter" font-weight="900" font-size="46" fill="#b8392f">—</text></g></g>`;
    const lose = office(1920, "eve") +
      person("dimas", { x: 280, y: 1010, s: 1.0, mood: "sad", turn: 0.9, gaze: 1, pose: "down" }) +
      person("eko", { x: 780, y: 1120, s: 1.32, mood: "sad", turn: 0.2, pose: "hold", prop: "slip" }) + slip;
    const team = office(1920, "eve") +
      person("nia", { x: 480, y: 990, s: 0.94, mood: "sad", turn: 0.3 }) + person("eko", { x: 750, y: 1000, s: 0.96, mood: "sad", pose: "hold", prop: "slip" }) +
      person("sari", { x: 1180, y: 995, s: 0.93, mood: "tired", turn: -0.3, pose: "cross" }) + person("bima", { x: 1440, y: 990, s: 0.92, mood: "sad", turn: -0.4 }) +
      person("dimas", { x: 965, y: 1015, s: 1.02, mood: "sad" });
    make("s4", full(bg, "s4-wd") + full(art(win, "s4-win"), "s4-ww") + full(art(lose, "s4-lose") , "s4-wl") + full(art(team, "s4-team"), "s4-wt") +
      txt("s4-n1", "note", "Cabang A · insentif &amp; pengakuan", "left:700px;top:985px"),
    ({ tl, q, qa, dur, cue }) => {
      const c1 = 8.6, c2 = cue[1] - 0.6, c3 = cue[2] - 0.8;
      show(tl, q("#s4-wd"), 0, c1 + 0.8, 0.8); show(tl, q("#s4-ww"), c1, c2 + 0.8, 0.8); show(tl, q("#s4-wl"), c2, c3 + 0.8, 0.8); show(tl, q("#s4-wt"), c3, null, 0.8);
      cam(tl, q("#s4-wd svg"), { scale: 1 }, { scale: 1.07 }, 0, c1 + 0.8, "50% 45%");
      ["a", "b"].forEach((p) => tl.fromTo(qa(`#s4-${p}card .bar`), { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, transformOrigin: "50% 100%", duration: 1.1, ease: "power3.out", stagger: 0.25 }, cue[0] - 1.4));
      cam(tl, q("#s4-win"), { scale: 1.12 }, { scale: 1.0 }, c1, c2 - c1 + 0.8);
      qa("#s4-win .conf").forEach((e, i) => tl.fromTo(e, { y: 0, rotation: 0 }, { y: 1400, rotation: 360 + i * 20, duration: 4 + (i % 4) * 0.6, ease: "none", immediateRender: true }, c1 + (i % 7) * 0.2));
      pop(tl, qa("#s4-win .env"), c1 + 1.0, 0.5);
      rise(tl, q("#s4-n1"), c1 + 0.8, c2);
      cam(tl, q("#s4-lose"), { scale: 1.0 }, { scale: 1.1 }, c2, c3 - c2 + 0.8, "55% 55%");
      tl.fromTo(q("#s4-slip"), { y: 700 }, { y: 0, duration: 1.4, ease: "power2.out" }, c2 + 0.8);
      cam(tl, q("#s4-team"), { scale: 1.3 }, { scale: 1.02 }, c3, dur - c3);
    });
  };

  // ================= S5 · The Big Question =================
  S.s5 = () => {
    const reflection = `<g id="s5-refl" opacity=".55">${R(930, 130, 860, 640, "#f4b860", 0, 'opacity=".35"')}
      ${person("raka", { x: 1360, y: 790, s: 0.78, mood: "smile", pose: "explain", turn: -0.3 })}${person("ayu", { x: 1140, y: 800, s: 0.75, mood: "smile", pose: "phone", prop: "phone", turn: 0.4 })}
      ${person("bima", { x: 1590, y: 795, s: 0.76, mood: "laugh", pose: "hold", prop: "folder", turn: -0.5 })}${desk(1360, 640, 700)}${laptop(1220, 635)}${laptop(1500, 635)}
      <text x="1360" y="200" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" letter-spacing="8" fill="#ffe9c2">CABANG A</text></g>`;
    const night = `<defs>${lg("s5bg", [[0, "#0b1226"], [1, "#04060d"]])}${lg("s5gl", [[0, "#9fc4ff", 0.16], [0.5, "#9fc4ff", 0.02], [1, "#9fc4ff", 0.1]], 1, 1)}</defs>${R(-100, -100, 2120, 1280, "url(#s5bg)")}
      ${R(910, 110, 900, 680, "#232c45", 8)}${R(930, 130, 860, 640, "#0a1430")}${reflection}${R(930, 130, 860, 640, "url(#s5gl)")}${R(1356, 130, 8, 640, "#232c45")}
      <path d="M1000,130 L1100,130 L960,770 L930,770 L930,450Z" fill="#fff" opacity=".05"/>${R(-100, 900, 2120, 300, "#070a13")}`;
    const fg = desk(350, 830, 620, "#5a4232") + pile(150, 825, 18, 2) + pile(300, 825, 11, 3) + laptop(500, 825);
    const d1 = person("dimas", { x: 700, y: 1060, s: 1.12, mood: "tired", turn: 0.9, gaze: 1, id: "s5-d1" });
    const close = `<defs>${rg("s5k", [[0, "#6f97d8", 0.28], [1, "#6f97d8", 0]])}</defs><ellipse cx="1200" cy="400" rx="700" ry="600" fill="url(#s5k)"/>`;
    const c1 = person("dimas", { x: 960, y: 2520, s: 3.5, mood: "tired", turn: 0.45, gaze: 0.9, id: "s5-c1" });
    const c2 = person("dimas", { x: 960, y: 2520, s: 3.5, mood: "serious", turn: 0, gaze: 0, id: "s5-c2" });
    // tangan di gagang pintu
    const door = `<defs>${lg("s5dw", [[0, "#ffe7bd"], [1, "#d99a5b"]])}${lg("s5wd", [[0, "#2e3d5c"], [1, "#151d30"]], 1, 0)}${lg("s5mt", [[0, "#f3f4f6"], [0.5, "#aeb6c4"], [1, "#6d7586"]])}${lg("s5sl", [[0, "#8fa0c0"], [1, "#4f5d7c"]])}${lg("s5sk", [[0, "#e0ad85"], [1, "#b57c57"]])}</defs>
      ${R(-100, -100, 2120, 1280, "url(#s5wd)")}${R(1500, -100, 90, 1280, "url(#s5dw)")}${R(1590, -100, 400, 1280, "#0d1322")}
      ${R(180, 60, 1240, 1100, "none", 10, 'stroke="#41537a" stroke-width="6"')}${R(330, 140, 560, 620, "#9cc4e8", 8, 'opacity=".18"')}
      ${R(1180, 400, 120, 340, "url(#s5mt)", 30)}<circle cx="1240" cy="690" r="22" fill="#3b4254"/>${R(1236, 690, 8, 30, "#3b4254")}
      <g id="s5-lever">${R(880, 455, 400, 66, "url(#s5mt)", 33)}${R(900, 462, 340, 12, "#fff", 6, 'opacity=".6"')}</g>
      <g id="s5-hand"><path d="M-260,760 L520,520 Q700,450 820,430 L880,610 Q760,640 620,700 L-200,1140Z" fill="url(#s5sl)"/>
        <path d="M810,428 L884,612" stroke="#e8eef5" stroke-width="26" stroke-linecap="round"/>
        <path d="M838,426 Q920,388 990,398 Q1060,404 1096,438 Q1120,470 1092,486 L1096,530 Q1100,566 1064,566 L1040,560 Q1040,592 1004,588 L984,578 Q976,606 942,596 Q910,590 890,604 Z" fill="url(#s5sk)"/>
        <path d="M1090,486 Q1040,488 1010,470 M1064,562 Q1030,548 1006,524 M1004,586 Q980,566 962,540 M942,594 Q926,574 918,556" stroke="#95603f" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M900,436 Q950,500 1010,522 Q1040,540 1022,556 Q996,566 966,536 Q920,520 880,470Z" fill="#c98e68"/></g>`;
    make("s5", full(full(art(night, "s5-bg")) + full(art(d1 , "s5-mid")) + full(art(fg, "s5-fg")), "s5-wide") +
      full(art(close) + full(art(c1), "s5-wc1") + full(art(c2), "s5-wc2"), "s5-close") +
      txt("s5-q1", "quote", "<span id='s5-l1'>YOU HAVE THE SAME STARTING LINE.</span><br><span id='s5-l2'>BUT ARE YOU BUILDING THE SAME FUTURE?</span>") +
      `<div class="layer black" id="s5-black">${svg(240, 240, clock(120, 120, 92, 7, 59, "s5-clk"), "midclock")}</div>` +
      full(art(door, "s5-door"), "s5-wm") + txt("s5-q2", "quote big", "WHICH BRANCH<br>ARE YOU BUILDING?") + `<div class="layer black" id="s5-end"></div>`,
    ({ tl, q, qa, dur, cue }) => {
      const cl = cue[1] + 1.4, bk = cue[1] + 9.4, mo = bk + 3.4;
      show(tl, q("#s5-wide"), 0, cl + 1, 1);
      show(tl, q("#s5-close"), cl, bk + 0.6, 1);
      cam(tl, q("#s5-bg"), { scale: 1 }, { scale: 1.1 }, 0, cl + 1, "58% 45%");
      cam(tl, q("#s5-mid"), { scale: 1, x: 0 }, { scale: 1.24, x: 30 }, 0, cl + 1, "38% 45%");
      cam(tl, q("#s5-fg"), { scale: 1.02, x: 0 }, { scale: 1.34, x: -90 }, 0, cl + 1, "40% 60%");
      tl.fromTo(q("#s5-refl"), { opacity: 0.12 }, { opacity: 0.8, duration: 7 }, 1.5);
      show(tl, q("#s5-wc1"), 0, cl + 3.4, 0.8); show(tl, q("#s5-wc2"), cl + 2.6, null, 0.8);
      cam(tl, q("#s5-close"), { scale: 0.92 }, { scale: 1.16 }, cl, bk - cl + 0.6, "50% 34%");
      rise(tl, q("#s5-l1"), cl + 2.6); rise(tl, q("#s5-l2"), cl + 4.2);
      tl.to(q("#s5-q1"), { opacity: 0, duration: 0.5 }, bk - 0.4);
      show(tl, q("#s5-black"), bk - 0.1, mo + 1.2, 0.5);
      runClock(tl, q("#s5-clk"), dur, [[bk + 0.9, 0.5, 7, 59, 8, 0]]);
      show(tl, q("#s5-wm"), mo, null, 1.2);
      cam(tl, q("#s5-door"), { scale: 1.0 }, { scale: 1.12 }, mo, dur - mo, "55% 48%");
      tl.fromTo(q("#s5-hand"), { x: -520, y: 220 }, { x: 0, y: 0, duration: 2.4, ease: "power2.out" }, mo + 0.3);
      tl.to([q("#s5-lever"), q("#s5-hand")], { rotation: 5, svgOrigin: "1240 488", duration: 0.7, ease: "power2.inOut" }, dur - 2.6);
      show(tl, q("#s5-q2"), cue[2] - 0.2, null, 1);
      show(tl, q("#s5-end"), dur - 0.8, null, 0.8);
    });
  };
  window.TB_SCENES = S;
})();
