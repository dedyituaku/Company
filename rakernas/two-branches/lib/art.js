// Pustaka ilustrasi 2.5D "Two Branches". Semua SVG, deterministik, gerak hanya lewat timeline GSAP (seek-safe).
(function () {
  let uid = 0;
  const nid = (p) => p + ++uid;
  const lg = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a ?? 1}"/>`).join("")}</linearGradient>`;
  const rg = (id, stops) => `<radialGradient id="${id}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a ?? 1}"/>`).join("")}</radialGradient>`;
  const R = (x, y, w, h, f, r = 0, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${extra}/>`;
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join(""); };

  // ---------- KARAKTER ---------- origin = telapak kaki (0,0), tinggi ~660
  const CAST = {
    raka: { skin: "#c68e68", hair: "#17120f", style: "side", shirt: "#e8eef5", pants: "#1f2d47", tie: "#1f4e79", glasses: false },
    dimas: { skin: "#d29c74", hair: "#2a1a12", style: "swept", shirt: "#7d8fb0", pants: "#2c2c34", stubble: true },
    ayu: { skin: "#d6a27c", hair: "#241712", style: "hijab", scarf: "#24566b", shirt: "#dfe6ec", pants: "#283750", female: true },
    bima: { skin: "#b47d58", hair: "#14100d", style: "crop", shirt: "#c9d6e4", pants: "#28303f", vest: "#24406a" },
    sari: { skin: "#cf9873", hair: "#20130e", style: "bob", shirt: "#b8c7d9", pants: "#31364a", female: true },
    nia: { skin: "#dbab86", hair: "#1c1210", style: "pony", shirt: "#d9cfc4", pants: "#33384a", female: true },
    eko: { skin: "#bd8660", hair: "#18120f", style: "crop", shirt: "#a9b4c6", pants: "#2e3340" },
    pak: { skin: "#b9805a", hair: "#8d8883", style: "side", shirt: "#8a6a4e", pants: "#3b342e", glasses: true },
    bu: { skin: "#c99572", hair: "#20130e", style: "hijab", scarf: "#7a4b5c", shirt: "#c9b39b", pants: "#4a3b3b", female: true },
  };
  const POSE = {
    down: [7, -5, -7, 5], cross: [14, -108, -14, 108], hold: [20, -100, -20, 100], cup: [7, -5, -14, 122],
    point: [7, -5, -96, -14], phone: [7, -5, -36, 184], type: [26, -66, -26, 66], explain: [34, -112, -40, 66],
    door: [7, -5, -72, -8], shake: [7, -5, -18, -44], shakeL: [18, 44, -7, 5], cheer: [150, 20, -150, -20], think: [20, -100, -22, 158],
  };
  const MOUTH = {
    neutral: "M-10,0 Q0,3 10,0", smile: "M-13,-3 Q0,9 13,-3", laugh: "M-13,-4 Q0,18 13,-4 Z", serious: "M-9,1 L9,1",
    tired: "M-10,3 Q0,-2 10,3", sad: "M-11,5 Q0,-5 11,5", talk: "M-9,-1 Q0,10 9,-1 Q0,-4 -9,-1 Z",
  };
  const BROW = { neutral: [0, 0], smile: [-1, 0], laugh: [-3, 0], serious: [3, 3], tired: [0, -3], sad: [0, -6], talk: [-2, 0] };

  function face(c, mood, turn, gaze) {
    const dx = turn * 8, sk = c.skin, dk = shade(sk, -0.28), [by, tilt] = BROW[mood] || [0, 0];
    const lid = mood === "tired" ? 4.6 : mood === "laugh" ? 6 : mood === "sad" ? 3 : 1.2;
    const eye = (x) => `<g transform="translate(${x + dx},0)">
      <path d="M-9,0 Q0,-7 9,0 Q0,6 -9,0Z" fill="#f4efe9"/>
      <g class="iris"><circle cx="${gaze * 3}" cy="0" r="4.1" fill="#35231a"/><circle cx="${gaze * 3}" cy="0" r="1.9" fill="#0c0807"/><circle cx="${gaze * 3 + 1.4}" cy="-1.5" r="1.1" fill="#fff"/></g>
      <path d="M-10,0 Q0,-8 10,0 L10,${-7} L-10,-7Z" fill="${sk}" transform="translate(0,${lid - 1.2})" opacity="${lid > 2 ? 1 : 0}"/>
      <path d="M-10,${lid * 0.35 - 0.5} Q0,${-8 + lid} 10,${lid * 0.35 - 0.5}" fill="none" stroke="#2b1a12" stroke-width="2.2" stroke-linecap="round"/></g>`;
    const brow = (x, s) => `<path d="M${x + dx - 11},${-13 + by + s * tilt * 0.5} Q${x + dx},${-18 + by} ${x + dx + 11},${-13 + by - s * tilt * 0.5}" fill="none" stroke="${c.hair}" stroke-width="${c.female ? 2.8 : 4.2}" stroke-linecap="round"/>`;
    const open = mood === "laugh" || mood === "talk";
    return `${brow(-18, -1)}${brow(18, 1)}${eye(-18)}${eye(18)}
      <path d="M${dx + turn * 5 + 1},-2 q${3 + turn * 4},14 ${-2},20 q-3,2 -7,0" fill="none" stroke="${dk}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
      <g class="mouth" transform="translate(${dx},31)"><path d="${MOUTH[mood] || MOUTH.neutral}" fill="${open ? "#5a2524" : "none"}" stroke="${c.female ? "#9b4a48" : "#7c3f36"}" stroke-width="${c.female ? 3.4 : 2.8}" stroke-linecap="round" stroke-linejoin="round"/>
      ${mood === "laugh" ? `<path d="M-9,-1.5 Q0,3 9,-1.5" stroke="#f6eee6" stroke-width="3.2" fill="none"/>` : ""}</g>
      ${mood === "tired" ? `<path d="M${dx - 26},10 q8,4 16,0 M${dx + 10},10 q8,4 16,0" stroke="${dk}" stroke-width="1.6" fill="none" opacity=".55"/>` : ""}
      ${c.stubble ? `<path d="M-34,20 Q-28,50 0,56 Q28,50 34,20 Q22,44 0,42 Q-22,44 -34,20Z" fill="${c.hair}" opacity=".16"/>` : ""}
      ${c.glasses ? `<g fill="none" stroke="#2a2a30" stroke-width="2.2"><rect x="${dx - 31}" y="-9" width="26" height="18" rx="6"/><rect x="${dx + 5}" y="-9" width="26" height="18" rx="6"/><path d="M${dx - 5},-2 h10"/></g>` : ""}`;
  }

  function head(c, mood, turn, gaze, gSkin) {
    const h = c.hair;
    const back = { bob: `<path d="M-50,-20 Q-58,-74 0,-72 Q58,-74 50,-20 L54,44 Q36,56 26,40 L-26,40 Q-36,56 -54,44Z" fill="${h}"/>`,
      pony: `<path d="M26,-48 Q86,-34 62,62 Q52,30 36,6Z" fill="${h}"/>`,
      hijab: `<path d="M-54,-8 Q-60,-76 0,-76 Q60,-76 54,-8 Q52,44 76,90 Q40,112 0,104 Q-40,112 -76,90 Q-52,44 -54,-8Z" fill="${c.scarf}"/>` }[c.style] || "";
    const front = {
      side: `<path d="M-43,-6 Q-52,-64 -6,-66 Q46,-70 45,-8 Q40,-30 30,-37 Q4,-30 -12,-46 Q-24,-34 -36,-32 Q-41,-20 -43,-6Z" fill="${h}"/><path d="M-12,-46 Q10,-60 34,-46" stroke="${shade(h, 0.22)}" stroke-width="3" fill="none"/>`,
      swept: `<path d="M-44,-4 Q-56,-58 -20,-68 Q4,-86 34,-68 Q58,-56 44,-6 Q40,-30 28,-38 Q16,-48 -6,-44 Q-28,-40 -34,-28 Q-41,-18 -44,-4Z" fill="${h}"/><path d="M-20,-52 Q2,-72 32,-62 M-10,-48 Q10,-60 34,-52" stroke="${shade(h, 0.25)}" stroke-width="2.6" fill="none"/>`,
      crop: `<path d="M-43,-10 Q-48,-62 0,-62 Q48,-62 43,-10 Q38,-38 24,-42 Q0,-48 -24,-42 Q-38,-38 -43,-10Z" fill="${h}"/>`,
      bob: `<path d="M-46,2 Q-52,-66 4,-66 Q52,-64 46,4 Q40,-24 34,-34 Q4,-32 -14,-46 Q-26,-28 -40,-22Z" fill="${h}"/>`,
      pony: `<path d="M-44,-4 Q-50,-64 0,-64 Q50,-64 44,-4 Q38,-36 20,-44 Q-6,-30 -38,-28Z" fill="${h}"/>`,
      hijab: `<path d="M-42,4 Q-50,-56 0,-56 Q50,-56 42,4 Q48,-70 0,-72 Q-48,-70 -42,4Z" fill="${shade(c.scarf || "#000000", 0.08)}"/><path d="M-41,-4 Q-44,-52 0,-53 Q44,-52 41,-4 Q34,-40 0,-42 Q-34,-40 -41,-4Z" fill="${shade(c.scarf || "#000000", -0.25)}"/>`,
    }[c.style];
    const jaw = c.female ? "M-39,-14 Q-42,-54 0,-54 Q42,-54 39,-14 Q38,26 20,44 Q0,60 -20,44 Q-38,26 -39,-14Z" : "M-41,-14 Q-44,-56 0,-56 Q44,-56 41,-14 Q42,24 28,43 Q14,57 0,57 Q-14,57 -28,43 Q-42,24 -41,-14Z";
    const ears = c.style === "hijab" || c.style === "bob" ? "" : `<ellipse cx="-42" cy="2" rx="8" ry="13" fill="${c.skin}"/><ellipse cx="42" cy="2" rx="8" ry="13" fill="${shade(c.skin, -0.12)}"/>`;
    return `${back}${ears}<path d="${jaw}" fill="url(#${gSkin})"/>${face(c, mood, turn, gaze)}${front}`;
  }

  function prop(kind) {
    if (kind === "cup") return `<g><path d="M-13,-16 h26 l-3,30 q-10,5 -20,0Z" fill="#f1ece4"/><path d="M13,-10 q14,3 0,16" fill="none" stroke="#f1ece4" stroke-width="5"/><ellipse cx="0" cy="-16" rx="13" ry="4" fill="#5b3a26"/><path class="steam" d="M-4,-24 q-8,-12 0,-22 M6,-24 q-8,-12 0,-22" stroke="#fff" stroke-width="2.5" fill="none" opacity=".45"/></g>`;
    if (kind === "paper") return `<g><rect x="-30" y="-36" width="50" height="66" rx="3" fill="#f7f5ef"/><path d="M-22,-24 h34 M-22,-12 h34 M-22,0 h34 M-22,12 h22" stroke="#9aa4b4" stroke-width="3"/></g>`;
    if (kind === "folder") return `<g><rect x="-34" y="-28" width="62" height="48" rx="4" fill="#c99a4a"/><rect x="-34" y="-36" width="28" height="12" rx="3" fill="#c99a4a"/><rect x="-28" y="-20" width="50" height="34" rx="2" fill="#e8c479"/></g>`;
    if (kind === "phone") return `<g><rect x="-10" y="-30" width="20" height="40" rx="5" fill="#111722" stroke="#6b7689" stroke-width="2"/></g>`;
    if (kind === "slip") return `<g><rect x="-24" y="-40" width="48" height="70" rx="2" fill="#fbfaf6"/><path d="M-16,-28 h32 M-16,-18 h24" stroke="#8b93a1" stroke-width="3"/><path d="M-16,-2 h32" stroke="#c9ced8" stroke-width="2"/><path d="M-14,14 h28" stroke="#c4483f" stroke-width="5"/></g>`;
    return "";
  }

  // person("raka", {x,y,s,pose,mood,turn,gaze,prop,id,flip,badge,jacket})
  function person(who, o = {}) {
    const c = CAST[who], { x = 0, y = 0, s = 1, pose = "down", mood = "neutral", turn = 0, gaze = turn, id = nid("p") } = o;
    const [a1, b1, a2, b2] = POSE[pose];
    const gS = nid("sk"), gT = nid("sh"), gP = nid("pn");
    const top = c.vest || c.shirt, sleeve = c.shirt, sw = c.female ? 56 : 66, w = c.female ? 46 : 56;
    const arm = (side, a, b, held) => {
      const sx = side * (sw - 6);
      return `<g class="arm${side < 0 ? "L" : "R"}" transform="translate(${sx},-508) rotate(${a})">
        <path d="M-17,-8 Q0,-22 17,-8 L12,118 Q0,128 -12,118Z" fill="${side < 0 ? sleeve : shade(sleeve, -0.14)}"/>
        <g class="fore" transform="translate(0,116) rotate(${b})">
          <path d="M-12,-6 Q0,-12 12,-6 L8,92 L-8,92Z" fill="${side < 0 ? sleeve : shade(sleeve, -0.14)}"/>
          <rect x="-9" y="84" width="18" height="9" rx="3" fill="${shade(sleeve, -0.25)}"/>
          <path d="M-9,92 Q-13,112 -4,120 Q8,124 10,108 L9,92Z" fill="${c.skin}"/>
          ${held ? `<g transform="translate(0,108) rotate(${-(a + b)})">${prop(held)}</g>` : ""}
        </g></g>`;
    };
    const leg = (side) => `<path d="M${side * 4},-330 L${side * (w - 2)},-330 L${side * 40},-24 L${side * 14},-24 L${side * 6},-250Z" fill="url(#${gP})"/>
      <path d="M${side * 12},-26 h${side * 30} q${side * 24},6 ${side * 22},22 l${side * -52},2Z" fill="#111319"/>`;
    return `<g id="${id}" class="person" transform="translate(${x},${y}) scale(${o.flip ? -s : s},${s})">
      <defs>${rg(gS, [[0, shade(c.skin, 0.1)], [0.62, c.skin], [1, shade(c.skin, -0.2)]])}${lg(gT, [[0, shade(top, 0.08)], [0.55, top], [1, shade(top, -0.3)]], 1, 0.25)}${lg(gP, [[0, c.pants], [1, shade(c.pants, -0.35)]])}</defs>
      <ellipse cx="0" cy="-2" rx="96" ry="13" fill="#000" opacity=".28"/>
      ${leg(-1)}${leg(1)}
      <g class="upper">
        <path d="M-12,-556 h24 v34 h-24Z" fill="${shade(c.skin, -0.18)}"/>
        <path d="M-${sw},-512 Q-${sw - 16},-536 -15,-538 Q0,-522 15,-538 Q${sw - 16},-536 ${sw},-512 Q${sw - 4},-430 ${w - 8},-392 L${w},-322 Q0,-308 -${w},-322 L-${w - 8},-392 Q-${sw - 4},-430 -${sw},-512Z" fill="url(#${gT})"/>
        ${c.vest ? `<path d="M-17,-537 L0,-470 L17,-537 Q0,-520 -17,-537Z" fill="${c.shirt}"/>` : ""}
        <path d="M-15,-540 L0,-516 L-20,-502 L-27,-530Z M15,-540 L0,-516 L20,-502 L27,-530Z" fill="${shade(c.shirt, 0.25)}"/>
        ${c.tie ? `<path d="M-6,-516 h12 l5,120 l-11,16 l-11,-16Z" fill="${c.tie}"/>` : `<path d="M0,-515 L0,-322" stroke="${shade(top, -0.3)}" stroke-width="2.5"/>`}
        ${o.badge ? `<path d="M-22,-532 L14,-440 M22,-532 L14,-440" stroke="#c4483f" stroke-width="3" fill="none"/><rect x="0" y="-442" width="30" height="40" rx="3" fill="#f5f5f2"/><rect x="6" y="-434" width="18" height="16" fill="#8ea2bf"/><path d="M6,-412 h18" stroke="#444" stroke-width="2.5"/>` : ""}
        <rect x="-${w}" y="-334" width="${w * 2}" height="14" rx="3" fill="#15171e"/>
        ${c.style === "hijab" ? `<path d="M-40,-552 Q0,-530 40,-552 Q56,-496 70,-486 Q0,-448 -70,-486 Q-56,-496 -40,-552Z" fill="${c.scarf}"/>` : ""}
        ${arm(-1, a1, b1, o.propL)}
        <g class="headpos" transform="translate(0,-592)"><g class="head">${head(c, mood, turn, gaze, gS)}</g></g>
        ${arm(1, a2, b2, o.prop)}
      </g></g>`;
  }

  // ---------- JAM DINDING (motif split screen) ----------
  function clock(x, y, r, h, m, id) {
    const ticks = Array.from({ length: 12 }, (_, i) => `<line x1="0" y1="${-r * 0.84}" x2="0" y2="${-r * (i % 3 ? 0.76 : 0.68)}" stroke="#1a2236" stroke-width="${r * (i % 3 ? 0.025 : 0.05)}" transform="rotate(${i * 30})"/>`).join("");
    return `<g id="${id}" transform="translate(${x},${y})"><circle r="${r * 1.14}" cy="${r * 0.08}" fill="#000" opacity=".3"/><circle r="${r * 1.1}" fill="#c8a45c"/><circle r="${r}" fill="#f6f2e8"/>${ticks}
      <g class="hh" transform="rotate(${(h % 12) * 30 + m * 0.5})"><rect x="${-r * 0.045}" y="${-r * 0.5}" width="${r * 0.09}" height="${r * 0.58}" rx="${r * 0.04}" fill="#111a2e"/></g>
      <g class="mh" transform="rotate(${m * 6})"><rect x="${-r * 0.03}" y="${-r * 0.74}" width="${r * 0.06}" height="${r * 0.86}" rx="${r * 0.03}" fill="#111a2e"/></g>
      <g class="sh" transform="rotate(0)"><line x1="0" y1="${r * 0.18}" x2="0" y2="${-r * 0.8}" stroke="#b8392f" stroke-width="${r * 0.018}"/></g><circle r="${r * 0.07}" fill="#c8a45c"/></g>`;
  }

  // ---------- LATAR ----------
  // office(w, {mode:"day"|"eve"|"night"}) -> latar kantor selebar w, lantai di y=900
  function office(w, mode = "day") {
    const g1 = nid("w"), g2 = nid("sky"), g3 = nid("fl"), g4 = nid("ray");
    const sky = { day: ["#bcd9f2", "#f6e7cd"], eve: ["#40477a", "#f0a262"], night: ["#060b1c", "#1b2b4f"] }[mode];
    const wall = { day: ["#4d5d78", "#37435c"], eve: ["#433f5c", "#2b2a42"], night: ["#141b2d", "#0b101d"] }[mode];
    const win = (x, ww) => {
      let s = R(x - 10, 150, ww + 20, 470, "#1a2236", 6) + R(x, 160, ww, 450, `url(#${g2})`);
      for (let i = 0; i < Math.ceil(ww / 62); i++) { const bh = 90 + ((i * 73 + x) % 170), bw = Math.min(52, ww - i * 62); s += R(x + i * 62, 610 - bh, bw, bh, mode === "night" ? "#0a1228" : "#7f93b0", 0, `opacity="${mode === "night" ? 1 : 0.55}"`);
        if (mode !== "day") for (let k = 0; k < 4; k++) if ((i * 7 + k * 5 + x) % 3) s += R(x + i * 62 + 8 + (k % 2) * 22, 622 - bh + Math.floor(k / 2) * 26, 10, 12, "#ffd98a", 0, `opacity=".65"`); }
      for (let i = 1; i < 3; i++) s += R(x + (ww / 3) * i - 3, 160, 6, 450, "#1a2236");
      return s + R(x, 160, ww, 40, "#d7dde8", 0, `opacity=".5"`);
    };
    const plant = (x) => `<g transform="translate(${x},900)">${[-60, -30, 0, 34, 62].map((a, i) => `<path d="M0,-80 q-26,-60 0,-${130 + (i % 2) * 40} q26,60 0,${130 + (i % 2) * 40}Z" fill="${i % 2 ? "#2f6b55" : "#3b8266"}" transform="rotate(${a * 0.7},0,-80)"/>`).join("")}<path d="M-36,-84 h72 l-10,84 h-52Z" fill="#b9774c"/></g>`;
    return `<defs>${lg(g1, [[0, wall[0]], [1, wall[1]]])}${lg(g2, [[0, sky[0]], [1, sky[1]]])}${lg(g3, [[0, shade(wall[1], -0.15)], [1, shade(wall[1], -0.65)]])}${lg(g4, [[0, "#fff1cf", mode === "night" ? 0.05 : 0.2], [1, "#fff1cf", 0]], 0.4, 1)}</defs>
      ${R(-80, -40, w + 160, 940, `url(#${g1})`)}
      ${win(w * 0.05, w * 0.28)}${win(w * 0.67, w * 0.28)}
      ${R(w * 0.385, 330, w * 0.23, 260, "#e9edf2", 8, `opacity="${mode === "night" ? 0.14 : 0.92}"`)}
      ${[0, 1, 2, 3].map((i) => `<path d="M${w * 0.405},${380 + i * 48} h${w * 0.11 - i * 12}" stroke="#5b6b86" stroke-width="7" stroke-linecap="round" opacity="${mode === "night" ? 0.2 : 0.7}"/><circle cx="${w * 0.585}" cy="${380 + i * 48}" r="8" fill="#c8a45c" opacity="${mode === "night" ? 0.2 : 1}"/>`).join("")}
      ${R(-80, 900, w + 160, 260, `url(#${g3})`)}${R(-80, 894, w + 160, 8, "#111827")}
      ${plant(w * 0.025)}${plant(w * 0.975)}
      <path d="M${w * 0.07},160 L${w * 0.32},160 L${w * 0.62},1080 L${w * 0.2},1080Z" fill="url(#${g4})"/>`;
  }
  function desk(x, y, w, c = "#8a6347") {
    return `<g transform="translate(${x},${y})">${R(-w / 2 + 16, 0, 18, 190, "#1a1f2c")}${R(w / 2 - 34, 0, 18, 190, "#1a1f2c")}${R(-w / 2, -6, w, 28, c, 5)}${R(-w / 2, -6, w, 7, shade(c, 0.25), 3)}${R(-w / 2 + 34, 22, w - 68, 110, shade(c, -0.35), 3)}</g>`;
  }
  // tumpukan berkas; tiap lembar class="sheet" supaya bisa dimunculkan bertahap
  function pile(x, y, n, seed = 1) {
    let s = `<g transform="translate(${x},${y})">`;
    for (let i = 0; i < n; i++) { const j = ((i * 37 + seed * 11) % 17) - 8; s += `<g class="sheet">${R(-60 + j, -14 * (i + 1), 120, 12, ["#efe9dc", "#d9b56c", "#cfd6e0"][(i + seed) % 3], 2)}${R(-60 + j, -14 * (i + 1) + 9, 120, 3, "#000", 0, `opacity=".22"`)}</g>`; }
    return s + "</g>";
  }
  const laptop = (x, y) => `<g transform="translate(${x},${y})"><path d="M-58,-6 h116 l-8,-78 h-100Z" fill="#293246"/><circle cx="0" cy="-45" r="8" fill="#8fa3c2" opacity=".6"/>${R(-68, -8, 136, 9, "#9aa6ba", 3)}</g>`;

  const svg = (w, h, inner, cls = "", style = "") => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" style="${style}">${inner}</svg>`;

  // ---------- helper animasi ----------
  // napas + kedip halus untuk semua karakter di dalam root (deterministik)
  function idle(tl, root, total) {
    root.querySelectorAll(".person").forEach((p, i) => {
      const up = p.querySelector(".upper"), hd = p.querySelector(".head"), d = 2.1 + (i % 4) * 0.27;
      tl.fromTo(up, { y: 0 }, { y: -4, duration: d, ease: "sine.inOut", yoyo: true, repeat: Math.ceil(total / d) }, -(i % 3) * 0.5 < 0 ? (i % 3) * 0.35 : 0);
      tl.fromTo(hd, { rotation: -1.3, svgOrigin: "0 40" }, { rotation: 1.5, svgOrigin: "0 40", duration: d * 1.6, ease: "sine.inOut", yoyo: true, repeat: Math.ceil(total / (d * 1.6)) }, 0);
      const iris = p.querySelectorAll(".iris");
      for (let t = 1.3 + (i % 5) * 0.6; t < total; t += 3.4 + (i % 3) * 0.5) {
        tl.set(iris, { scaleY: 0.08, transformOrigin: "50% 50%" }, t).set(iris, { scaleY: 1 }, t + 0.12);
      }
    });
  }
  function pose(tl, el, name, at, d = 0.8) {
    const [a1, b1, a2, b2] = POSE[name];
    const set = (sel, side, a, b) => {
      const sw = 60;
      const arm = el.querySelector(sel); if (!arm) return;
      const cur = arm.getAttribute("transform").match(/translate\(([-\d.]+),([-\d.]+)\)/);
      tl.to(arm, { attr: { transform: `translate(${cur ? cur[1] : side * sw},-508) rotate(${a})` }, duration: d, ease: "power2.inOut" }, at);
      tl.to(arm.querySelector(".fore"), { attr: { transform: `translate(0,116) rotate(${b})` }, duration: d, ease: "power2.inOut" }, at);
    };
    set(".armL", -1, a1, b1); set(".armR", 1, a2, b2);
  }
  // jarum jam: dari (h,m) ke (h2,m2) antara t0..t1, jarum detik berdetak tiap detik
  function runClock(tl, el, total, moves = []) {
    el.querySelectorAll(".sh").forEach((sh) => { for (let t = 0; t < total; t++) tl.set(sh, { attr: { transform: `rotate(${(t * 6) % 360})` } }, t); });
    moves.forEach(([at, d, h, m, h2, m2]) => {
      const a = (h % 12) * 30 + m * 0.5, b = (h2 % 12) * 30 + m2 * 0.5, mins = (h2 - h) * 60 + (m2 - m);
      el.querySelectorAll(".hh").forEach((e) => tl.fromTo(e, { attr: { transform: `rotate(${a})` } }, { attr: { transform: `rotate(${b})` }, duration: d, ease: "power2.inOut", immediateRender: false }, at));
      el.querySelectorAll(".mh").forEach((e) => tl.fromTo(e, { attr: { transform: `rotate(${m * 6})` } }, { attr: { transform: `rotate(${m * 6 + mins * 6})` }, duration: d, ease: "power2.inOut", immediateRender: false }, at));
    });
  }
  // tampil/sembunyi layer (opacity) dengan cross-fade
  function show(tl, el, from, to, f = 0.6) {
    tl.set(el, { opacity: 0 }, 0);
    tl.to(el, { opacity: 1, duration: f, ease: "sine.inOut" }, Math.max(0, from));
    if (to != null) tl.to(el, { opacity: 0, duration: f, ease: "sine.inOut" }, to - f);
  }
  window.TB = { person, clock, office, desk, pile, laptop, svg, idle, pose, runClock, show, R, lg, rg, nid, shade, POSE };
})();
