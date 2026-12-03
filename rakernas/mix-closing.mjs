#!/usr/bin/env node
// node mix-closing.mjs  ->  assets/mix/closing-bus.mp3 (musik + SFX closing dalam SATU bus) + tabel cue final, serentak, rasio VO/SFX, level per scene.
// Sama dengan mix-bus.mjs (opening) tetapi: bed = bgm-main (sumber, kunci/tempo sama) dipotong/digabung agar klimaks tepat sebelum BOOM; SFX dari data.closing.sfxCues (gainDb relatif BOOM).
//
// Urutan kerja: generate-audio.mjs -> mix-bus.mjs -> build.mjs -> render.
// Bus ini memuat semua musik dan SFX; VO tetap klip terpisah (index.html), lalu dimix + dimaster oleh render.
//   - musik: low-pass ~9 kHz, intensitas LOW-MEDIUM-HIGH (data.json > elevenlabs.music.intensity), ducking VO (cosine),
//            potongan -3 dB pada 2-4 kHz saat VO bicara (agar suara jelas), fade in/out baked
//   - SFX  : dilevelkan terhadap musik (selisih antar layer <= 3 dB; whoosh sengaja lebih lembut), fade in/out, diturunkan saat VO,
//            maksimum DUA SFX aktif bersamaan (yang berprioritas rendah dibuang)
//   - bus  : semua musik + SFX melewati SATU reverb hall (konvolusi IR sintetis, decay ~1,8 dtk, ~14% wet), limiter lembut
import { readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { analyzeTrack } from "./lib/fitmusic.mjs";

const SR = 48000;
const d = JSON.parse(readFileSync("data.json", "utf8"));
const CL = d.closing, total = CL.timing.total, N = Math.ceil(total * SR);
const tmp = mkdtempSync(join(tmpdir(), "rk-bus-"));
process.on("exit", () => { try { rmSync(tmp, { recursive: true, force: true }); } catch {} });
const MU = { targets: CL.music.targets, fadeIn: 0.3, fadeOut: 1.5 };
const CFG = { maxBoostDb: 0, lowpassHz: 9000, dipDb: -3, dipBand: [2000, 4000], reverb: { rt60: 1.8, wet: 0.14, preDelay: 0.02 }, sfxUnderVo: d.sfx.sfxUnderVo ?? 0.45, maxConcurrent: 2, ...(d.mix || {}) };

// ---------- util ----------
const ff = (args, opt = {}) => spawnSync("ffmpeg", ["-v", "error", ...args], { maxBuffer: 1 << 30, ...opt });
function decode(src, filter, secs) {
  const a = ["-i", src, ...(secs ? ["-t", String(secs)] : []), "-ac", "1", "-ar", String(SR)];
  if (filter) a.push("-af", filter);
  const r = ff([...a, "-f", "f32le", "-"]);
  if (r.status !== 0) throw new Error("decode gagal: " + src + "\n" + r.stderr);
  return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length));
}
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));
const rmsActive = (x, thr = -30) => {   // RMS (dB) pada frame aktif (di atas puncak - thr dB)
  const H = 480; const fr = []; let pk = 0;
  for (let i = 0; i + H <= x.length; i += H) { let e = 0; for (let j = 0; j < H; j++) e += x[i + j] ** 2; e /= H; fr.push(e); pk = Math.max(pk, e); }
  const lim = pk * 10 ** (thr / 10), act = fr.filter((e) => e >= lim);
  return { rms: act.length ? 10 * Math.log10(act.reduce((a, b) => a + b, 0) / act.length + 1e-12) : -99, activeSec: (() => { const lim2 = pk * 10 ** (-20 / 10); let last = 0; fr.forEach((e, i) => { if (e >= lim2) last = i + 1; }); return last * H / SR; })() };
};
const smooth = (x) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));

// ---------- timeline ----------
const scenes = CL.timing.scenes, start = Object.fromEntries(scenes.map((s) => [s.id, s.start])), sdur = Object.fromEntries(scenes.map((s) => [s.id, s.end - s.start]));
const voWins = CL.vo.slots.filter((s) => s.duck !== false).map((s) => ({ a: s.start, b: s.start + s.dur }));
const ATT = d.vo.duck.attack ?? 0.2, REL = d.vo.duck.release ?? 0.8;
// S(t) in [0,1]: 1 saat VO bicara (cosine), attack selesai tepat saat VO mulai, release setelah VO selesai
const duckS = (t, att, rel) => voWins.reduce((m, w) => Math.max(m, smooth((t - (w.a - att)) / att) * (1 - smooth((t - w.b) / rel))), 0);
const RATE = 1000, M1 = Math.ceil(total * RATE) + 2;
const envMusic = new Float32Array(M1), envDip = new Float32Array(M1), envSfx = new Float32Array(M1);
const lowGain = 10 ** ((d.vo.duck.db ?? -8) / 20), dipLow = 10 ** (CFG.dipDb / 20);
for (let i = 0; i < M1; i++) { const t = i / RATE; envMusic[i] = 1 - (1 - lowGain) * duckS(t, ATT, REL); envDip[i] = 1 - (1 - dipLow) * duckS(t, ATT, REL); envSfx[i] = 1 - (1 - CFG.sfxUnderVo) * duckS(t, 0.15, 0.5); }
const envDipEv = new Float32Array(M1).fill(1);   // jeda napas musik (mis. -4 dB selama 0,5 dtk saat angka melewati 1,020)
for (const dp of CL.music.dips || []) { const c0 = start[dp.scene] + CL.audio.cues[dp.scene][dp.cue], gl = 10 ** (dp.db / 20); for (let i = 0; i < M1; i++) { const t = i / RATE, x = t - c0; if (x > -0.15 && x < dp.durSec + 0.2) envDipEv[i] = Math.min(envDipEv[i], 1 - (1 - gl) * Math.min(smooth((x + 0.15) / 0.15), 1 - smooth((x - dp.durSec) / 0.2))); } }
const at1k = (env, t) => { const p = Math.min(M1 - 2, Math.max(0, t * RATE)), i = Math.floor(p), f = p - i; return env[i] * (1 - f) + env[i + 1] * f; };

// ---------- 1. MUSIK: target level (LUFS, tanpa VO) per titik waktu -> gain dB otomatis, dikalibrasi iteratif ----------
// data.json > elevenlabs.music.targets: kunci {scene, t (detik | cue | "sceneEnd"), off, lufs}. Antar kunci diinterpolasi LINEAR dalam dB
// (mulus; perubahan >= 1,5 dtk). Gain = target - level alami trek (RMS 8 dtk) - gain master; per scene dikoreksi (adj) sampai
// hasil ukur ebur128 sama dengan target.
// bed closing: intro rendah -> build -> pre-drop klimaks -> (BOOM) -> resolusi pad. Dari track sumber yang sama dengan opening (kunci/tempo sama).
const srcTrack = CL.music.bedFromSource;
if (!existsSync(srcTrack)) throw new Error(srcTrack + " tidak ada (jalankan node fit-music.mjs sekali untuk menyimpan track asli)");
const lockAbs = start.c3 + CL.audio.cues.c3.lock, tB = lockAbs - CL.music.preDropSec, XF = CL.music.xfadeSec;
const sd = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-t", "5", "-i", srcTrack, "-af", "silencedetect=n=-55dB:d=0.05", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const s0 = +(/silence_start: 0[\s\S]*?silence_end: ([\d.]+)/.exec(sd)?.[1] || 0);
const an = analyzeTrack(srcTrack);   // titik penurunan klimaks (drop) pada track sumber
let dropSrc = null; for (let q = Math.floor(an.db.length * 0.75); q < an.db.length - 1; q++) if (an.db[q] - an.db[q + 1] >= 10) { dropSrc = q + 1; break; }
if (dropSrc === null) throw new Error("drop klimaks tidak ditemukan pada track sumber");
const bgm = join(tmp, "bed.wav");
const bedFc = `[0:a]atrim=start=${s0}:duration=${(tB + XF).toFixed(3)},asetpts=PTS-STARTPTS[a];[0:a]atrim=start=${(dropSrc - CL.music.preDropSec).toFixed(3)}:duration=${(total - tB + 2).toFixed(3)},asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=${XF}:c1=qsin:c2=qsin[o]`;
const bedR = ff(["-y", "-i", srcTrack, "-filter_complex", bedFc, "-map", "[o]", "-ar", String(SR), "-ac", "1", bgm]);
if (bedR.status !== 0) throw new Error("bed closing gagal: " + bedR.stderr);
console.log(`Bed closing: sumber ${srcTrack} (hening awal ${s0.toFixed(2)} dtk dilewati), drop sumber ${dropSrc} dtk -> BOOM ${lockAbs.toFixed(2)} dtk; sambungan crossfade ${XF} dtk di ${tB.toFixed(2)} dtk`);
const lp = `lowpass=f=${CFG.lowpassHz}`;
const full = decode(bgm, lp, total + 1), band = decode(bgm, `${lp},highpass=f=${CFG.dipBand[0]},lowpass=f=${CFG.dipBand[1]}`, total + 1);
const FI = MU.fadeIn ?? 2, FO = MU.fadeOut ?? 3;
const sceneOf = (t) => (scenes.find((x) => t >= x.start && t < x.end) || scenes[scenes.length - 1]).id;
const tg = MU.targets.map((k) => { const rel = k.t === "sceneEnd" ? sdur[k.scene] : typeof k.t === "number" ? k.t : CL.audio.cues[k.scene]?.[k.t]; if (rel == null) throw new Error(`musik: cue ${k.t} tidak ada di ${k.scene}`); return { t: start[k.scene] + rel + (k.off || 0), lufs: k.lufs, scene: k.scene }; }).sort((a, b) => a.t - b.t);
// level alami trek (dB RMS, jendela Hann +-2 dtk), per detik; gain dibatasi agar intro yang sangat pelan tidak dinaikkan berlebihan
const secs = Math.ceil(total) + 1, nat = new Float32Array(secs);
for (let s0 = 0; s0 < secs; s0++) { let e = 0, w = 0; const KW = s0 < 10 ? 0 : 2; for (let k = -KW; k <= KW; k++) { const sec = Math.min(secs - 2, Math.max(0, s0 + k)), a0 = sec * SR, hw = 0.5 + 0.5 * Math.cos(Math.PI * k / (KW + 1)); let p = 0; for (let i = a0; i < Math.min(full.length, a0 + SR); i += 4) p += full[i] ** 2; e += hw * p / (SR / 4); w += hw; } nat[s0] = 10 * Math.log10(e / w + 1e-10); }
const natDb = (t) => { const p = Math.min(secs - 2, Math.max(0, t)), i = Math.floor(p), f = p - i; return nat[i] * (1 - f) + nat[i + 1] * f; };
const voBus = new Float32Array(N);
for (const sl of CL.vo.slots) { const x = decode(sl.file); const o = Math.round(sl.start * SR); for (let i = 0; i < x.length && o + i < N; i++) voBus[o + i] += x[i] * (sl.gain ?? 1); }
const lufs = (arrs, a, b) => {   // arrs: [L] atau [L,R]; ebur128 stereo
  const i0 = Math.floor(a * SR), i1 = Math.min(N, Math.floor(b * SR)), n = i1 - i0, o = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { o[2 * i] = arrs[0][i0 + i]; o[2 * i + 1] = (arrs[1] || arrs[0])[i0 + i]; }
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"], { input: Buffer.from(o.buffer), encoding: "utf8", maxBuffer: 1 << 26 });
  const sum = r.stderr.slice(r.stderr.lastIndexOf("Summary:")), m = /I:\s+(-?[\d.]+|-inf) LUFS/.exec(sum);
  return m && m[1] !== "-inf" ? +m[1] : -99;
};
// ---------- 2. SFX closing: cue sheet data.closing.sfxCues (gainDb relatif BOOM = 0 dB); aturan VO; maks. 2 serentak ----------
const resolve = (e) => { const rel = typeof e.t === "number" ? e.t : e.t === "sceneEnd" ? sdur[e.scene] : CL.audio.cues[e.scene]?.[e.t]; if (rel == null) throw new Error(`SFX ${e.file}: cue ${e.t} tidak ada di ${e.scene}`); return start[e.scene] + rel + (e.off || 0); };
const PRIO = { "closing-boom": 10, "closing-lock-open": 9, "closing-key-turn": 8, "closing-riser": 7, "closing-ting-chord": 7, "closing-sub-swell": 6, "closing-bell-ping": 6, "closing-logo-chime": 6, "closing-end-chord": 6, "closing-whoosh-rev": 5, "closing-panel-open": 5, "closing-swish": 5, "closing-ticks": 4, "closing-shimmer-tail": 4 };
const SOFT = new Set(["closing-whoosh-rev", "closing-swish", "closing-key-fall"]);   // dilembutkan: low-pass 4,5 kHz
const cache = {};
const loadSfx = (name) => {
  if (cache[name]) return cache[name];
  const m = d.sfx.files[name]; if (!m || !m.file) throw new Error(`SFX ${name}: metadata tidak ada di data.json`);
  const x = decode(`assets/sfx/${m.file}`, SOFT.has(name) ? "lowpass=f=4500" : null), a = rmsActive(x);
  let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v));
  return (cache[name] = { x, meta: m, rms: a.rms, activeSec: a.activeSec, pk });
};
let voPk = 0; for (const v of voBus) voPk = Math.max(voPk, Math.abs(v));
if (process.env.DBG) console.log('DBG voPk', voPk, 'voBus@12.7', voBus.slice(Math.round(12.7*SR), Math.round(12.7*SR)+2000).reduce((a,b)=>a+Math.abs(b),0));
const boomAmp = voPk * 10 ** (-1 / 20);   // BOOM (0 dB) = puncak VO - 1 dB (jangan mendominasi loudness); sisanya relatif terhadap boom
const evs = CL.sfxCues.map((e, i) => {
  const s = loadSfx(e.file), atT = resolve(e), st = Math.max(0, atT + 1 / 30 - s.meta.peak);
  const dur = Math.min(e.dur ?? s.x.length / SR, s.x.length / SR, total - st), act = Math.min(dur, s.activeSec);
  return { i, f: e.file, scene: e.scene, t: e.t, at: atT, st, dur, act, gainDb: e.gainDb, prio: PRIO[e.file] ?? 3, note: e.note };
});
const kept = [], dropped = [];
for (const e of [...evs].sort((a, b) => b.prio - a.prio || a.st - b.st)) {
  const ov = (x) => x.st < e.st + e.act && x.st + x.act > e.st;
  let ok = true; const pts = [e.st, ...kept.filter(ov).map((x) => x.st)].filter((t) => t >= e.st && t < e.st + e.act);
  for (const t of pts) if (kept.filter((x) => x.st <= t && x.st + x.act > t).length >= CFG.maxConcurrent) { ok = false; break; }
  (ok ? kept : dropped).push(e);
}
kept.sort((a, b) => a.st - b.st);
const sfx = new Float32Array(N), sfxFree = new Float32Array(N), bal = [];
for (const e of kept) {
  const s = loadSfx(e.f), i0 = Math.round(e.st * SR), n = Math.min(Math.round(e.dur * SR), s.x.length, N - i0);
  let gain = boomAmp * 10 ** (e.gainDb / 20) / s.pk;
  // aturan VO: bila VO bicara pada jendela SFX, RMS SFX harus minimal 10 dB di bawah RMS VO
  const vseg = voBus.subarray(i0, Math.min(N, i0 + Math.round(Math.max(e.act, 0.3) * SR))), vr = rmsActive(vseg, -40).rms, vo = vr > -45;
  let sr = s.rms + db(gain), reduced = 0; if (process.env.DBG) console.log('DBG', e.f, e.at.toFixed(2), 'vr', vr.toFixed(1), 'sr', sr.toFixed(1));
  if (vo && sr > vr - 10) { reduced = sr - (vr - 10); gain *= 10 ** (-reduced / 20); sr = vr - 10; }
  const [fi, fo] = SOFT.has(e.f) ? [0.1, 0.1] : [0.005, e.f === "closing-riser" ? 0.02 : e.f === "closing-boom" ? Math.min(2.2, e.dur * 0.45) : Math.min(0.4, e.dur * 0.3)];
  for (let k = 0; k < n; k++) { const t = k / SR; let g = gain; if (t < fi) g *= t / fi; if (e.dur - t < fo) g *= Math.max(0, (e.dur - t) / fo); const v = s.x[k] * g; sfxFree[i0 + k] += v; sfx[i0 + k] += v; }
  bal.push({ file: e.f, waktu: +e.at.toFixed(2), scene: e.scene, gainDbRelBoom: e.gainDb, diturunkanKarenaVO: +reduced.toFixed(1), rmsSfx: +sr.toFixed(1), rmsVO: vo ? +vr.toFixed(1) : "-", rasioVOminusSFX: vo ? +(vr - sr).toFixed(1) : "-" });
}

const adj = Object.fromEntries(scenes.map((x) => [x.id, 0]));
const targetAt = (t) => { // LUFS target (tanpa VO) pada t, interpolasi dB + koreksi per scene
  const g = (k) => k.lufs + adj[k.scene];
  if (t <= tg[0].t) return g(tg[0]); if (t >= tg[tg.length - 1].t) return g(tg[tg.length - 1]);
  for (let i = 1; i < tg.length; i++) if (t <= tg[i].t) { const a = tg[i - 1], b = tg[i]; return b.t === a.t ? g(b) : g(a) + ((g(b) - g(a)) * (t - a.t)) / (b.t - a.t); }
};
const sceneTargetMean = Object.fromEntries(scenes.map((x) => { let e = 0, n = 0; for (let t = x.start; t < x.end; t += 0.5) { e += 10 ** (targetAt0(t) / 10); n++; } return [x.id, 10 * Math.log10(e / n)]; }));
function targetAt0(t) { const g = (k) => k.lufs; if (t <= tg[0].t) return g(tg[0]); if (t >= tg[tg.length - 1].t) return g(tg[tg.length - 1]); for (let i = 1; i < tg.length; i++) if (t <= tg[i].t) { const a = tg[i - 1], b = tg[i]; return b.t === a.t ? g(b) : g(a) + ((g(b) - g(a)) * (t - a.t)) / (b.t - a.t); } }
let musicFree = new Float32Array(N), music = new Float32Array(N), G = 6, iterInfo = [];
const envInt = new Float32Array(M1);
for (let iter = 0; iter < 5; iter++) {
  for (let i = 0; i < M1; i++) { const t = i / RATE; envInt[i] = Math.min(10 ** ((targetAt(t) - G - natDb(t)) / 20), 10 ** (CFG.maxBoostDb / 20) * 10 ** ((targetAt(t) - G - Math.max(natDb(t), -42)) / 20)); }
  for (let i = 0; i < N; i++) {
    const t = i / SR, x = i < full.length ? full[i] : 0, bnd = i < band.length ? band[i] : 0;
    let g = envInt[Math.min(M1 - 1, Math.round(t * RATE))];
    if (t < FI) g *= Math.sin(Math.PI / 2 * t / FI); if (total - t < FO) g *= Math.max(0, (total - t) / FO);   // fade in kurva sinus: terdengar sejak detik pertama
    musicFree[i] = x * g;
    music[i] = (x - bnd * (1 - at1k(envDip, t))) * g * at1k(envMusic, t) * at1k(envDipEv, t);   // -3 dB pada 2-4 kHz saat VO + ducking
  }
  const mx = [new Float32Array(N), new Float32Array(N)]; for (let i = 0; i < N; i++) { mx[0][i] = music[i] + voBus[i] + sfx[i]; mx[1][i] = mx[0][i]; }
  G = -14 - lufs(mx, 0, total);
  let worst = 0;
  for (const sc of scenes) { const m = lufs([musicFree], sc.start + (sc.id === "s1" ? 0 : 0), sc.end) + G; const err = sceneTargetMean[sc.id] - m; worst = Math.max(worst, Math.abs(err)); adj[sc.id] += err * 0.9; }
  iterInfo.push({ iter, masterDb: +G.toFixed(2), maxErrDb: +worst.toFixed(2) });
  if (worst < 0.6) break;
}
console.log("Kalibrasi level musik:", JSON.stringify(iterInfo));
console.log("Intro musik (t: target LUFS / level alami dB / gain dB):", [0, 1, 2, 3, 4, 6, 8, 12].map((t) => `${t}s: ${targetAt(t).toFixed(1)} / ${natDb(t).toFixed(1)} / ${(20 * Math.log10(envInt[t * RATE])).toFixed(1)}`).join(" | "));

// ---------- 3. SATU bus reverb hall ----------
const dry = new Float32Array(N); for (let i = 0; i < N; i++) { const tt = i / SR; dry[i] = (music[i] + sfx[i]) * Math.min(1, Math.max(0, (total - tt) / 1.5)); }   // fade out halus 1,5 dtk di akhir
const dryFile = join(tmp, "dry.f32"); writeFileSync(dryFile, Buffer.from(dry.buffer));
const RT = CFG.reverb;
function makeIr(seed) {   // IR sintetis: noise yang meluruh (RT60), sedikit dihaluskan (warm), pre-delay
  let s = seed >>> 0; const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 * 2 - 1; };
  const L = Math.round((RT.rt60 + RT.preDelay) * SR), ir = new Float32Array(L), pre = Math.round(RT.preDelay * SR); let lpv = 0, e = 0;
  for (let n = pre; n < L; n++) { const t = (n - pre) / SR, a = 10 ** (-3 * t / RT.rt60); lpv += 0.55 * (rnd() - lpv); ir[n] = lpv * a; }
  for (const v of ir) e += v * v; const k = 1 / Math.sqrt(e); for (let n = 0; n < L; n++) ir[n] *= k; return ir;
}
const wet = [0, 1].map((ch) => {
  const irF = join(tmp, `ir${ch}.f32`); writeFileSync(irF, Buffer.from(makeIr(1234 + ch * 777).buffer));
  const r = ff(["-f", "f32le", "-ar", String(SR), "-ac", "1", "-i", dryFile, "-f", "f32le", "-ar", String(SR), "-ac", "1", "-i", irF, "-filter_complex", "[0:a][1:a]afir=dry=0:wet=1:gtype=none:irgain=1:length=1[o]", "-map", "[o]", "-f", "f32le", "-"]);
  if (r.status !== 0) throw new Error("afir gagal: " + r.stderr);
  return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length));
});
const rms = (x) => { let e = 0; for (let i = 0; i < Math.min(N, x.length); i++) e += x[i] ** 2; return Math.sqrt(e / N); };
const wscale = rms(dry) / Math.max(rms(wet[0]), 1e-9);
const W = RT.wet, L = new Float32Array(N), R = new Float32Array(N);
for (let i = 0; i < N; i++) { L[i] = dry[i] * (1 - W) + (wet[0][i] ?? 0) * wscale * W; R[i] = dry[i] * (1 - W) + (wet[1][i] ?? 0) * wscale * W; }
const inter = new Float32Array(N * 2); for (let i = 0; i < N; i++) { inter[2 * i] = L[i]; inter[2 * i + 1] = R[i]; }
const raw = join(tmp, "bus.f32"); writeFileSync(raw, Buffer.from(inter.buffer));
mkdirSync("assets/mix", { recursive: true });
const enc = ff(["-y", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", raw, "-af", "alimiter=limit=0.89:attack=5:release=120", "-ar", "48000", "-b:a", "192k", "assets/mix/closing-bus.mp3"]);
if (enc.status !== 0) throw new Error("encode bus gagal: " + enc.stderr);

// ---------- 4. laporan ----------
const mixAll = [new Float32Array(N), new Float32Array(N)]; for (let i = 0; i < N; i++) { mixAll[0][i] = L[i] + voBus[i]; mixAll[1][i] = R[i] + voBus[i]; }
const Itot = lufs(mixAll, 0, total), master = -14 - Itot;
console.log(`Bus: musik + ${kept.length} SFX (dibuang ${dropped.length} agar maks. ${CFG.maxConcurrent} serentak), reverb hall RT60 ${RT.rt60} dtk, ${Math.round(W * 100)}% wet -> assets/mix/closing-bus.mp3 (${total} dtk)`);
console.log(`Mix penuh (VO + bus) pra-master ${Itot} LUFS -> gain master ${master.toFixed(1)} dB (target -14 LUFS)`);
const rows = scenes.map((s) => {
  const vo = CL.vo.slots.find((q) => q.id === s.id);
  const mF = lufs([musicFree], s.start, s.end), mM = lufs([music], s.start, s.end), sx = lufs([sfx], s.start, s.end), v = lufs([voBus], s.start, s.end), mx = lufs(mixAll, s.start, s.end);
  const mv = vo ? lufs([music], vo.start + 0.3, vo.start + vo.dur - 0.3) : -99;
  return { s: s.id, dur: +(s.end - s.start).toFixed(1), musikTanpaVO: +(mF + master).toFixed(1), musikTermix: +(mM + master).toFixed(1), musikSaatVO: +(mv + master).toFixed(1), sfxSaja: +(sx + master).toFixed(1), VO: +(v + master).toFixed(1), mix: +(mx + master).toFixed(1) };
});
console.log("\nLevel per scene setelah master -14 LUFS (LUFS):");
console.table(rows);
console.log("Cue SFX final (waktu aktual dalam closing, file, gain relatif BOOM, rasio VO-SFX saat VO bicara):");
console.table(bal);
let maxC = 0, maxAt = 0; for (const e of kept) { const c = kept.filter((x) => x.st <= e.st + 0.001 && x.st + x.act > e.st).length; if (c > maxC) { maxC = c; maxAt = e.st; } }
console.log(`SFX serentak maksimum: ${maxC} (pada ${maxAt.toFixed(2)} dtk)` + (dropped.length ? `; dibuang agar maks. ${CFG.maxConcurrent}: ` + dropped.map((e) => `${e.f}@${e.at.toFixed(1)}`).join(", ") : ""));
const minRatio = Math.min(...bal.filter((b) => b.rasioVOminusSFX !== "-").map((b) => b.rasioVOminusSFX));
console.log(`Rasio VO terhadap SFX saat VO bicara: minimum ${minRatio} dB (syarat >= 10 dB)`);
mkdirSync("build", { recursive: true });
CL.audio.bus = { duration: total, sfxKept: kept.length, sfxDropped: dropped.map((e) => `${e.f}@${e.at.toFixed(2)}`), masterGainDb: +master.toFixed(2), maxConcurrent: maxC, minRatioVoSfxDb: minRatio, table: rows, cues: bal };
writeFileSync("data.json", JSON.stringify(d, null, 2) + "\n");
