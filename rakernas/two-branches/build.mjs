// node build.mjs : timing -> compositions + index.html + mix audio (assets/master.m4a)
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { ff } from "./el.mjs";
await import("./timing.mjs");
const T = JSON.parse(readFileSync("timing.json", "utf8")), S = T.scenes, ids = Object.keys(S);

for (const id of ids) writeFileSync(`compositions/${id}.html`, `<template>
  <style>#root { position: absolute; inset: 0; overflow: hidden; }</style>
  <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080"><div class="stage" id="${id}-stage"></div></div>
  <script>window.TB_SCENES.${id}();</script>
</template>
`);

const css = readFileSync("style.css", "utf8");
writeFileSync("index.html", `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><title>Two Branches, Two Destinies</title>
<style>
${css}</style>
<script src="lib/gsap.min.js"></script><script src="lib/timing.js"></script><script src="lib/art.js"></script><script src="lib/scenes.js"></script>
</head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${T.total}" data-width="1920" data-height="1080">
${ids.map((id) => `  <div id="${id}" class="clip" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${S[id].start}" data-duration="${S[id].dur}" data-track-index="1" data-width="1920" data-height="1080"></div>`).join("\n")}
  <audio id="master" src="assets/master.m4a" data-start="0" data-duration="${T.total}" data-track-index="2" data-volume="1"></audio>
</div>
<script>window.__timelines = window.__timelines || {}; window.__timelines["main"] = gsap.timeline({ paused: true });</script>
</body></html>
`);

// ---------- mix: VO -16 LUFS, musik -21 LUFS (turun 10 dB saat VO), SFX puncak rendah ----------
const SR = 48000, N = Math.ceil(T.total * SR);
const dec = (f, af) => { const r = spawnSync("ffmpeg", ["-v", "error", "-i", f, ...(af ? ["-af", af] : []), "-f", "f32le", "-ac", "2", "-ar", String(SR), "-"], { maxBuffer: 1 << 29 }); if (r.status !== 0) throw new Error(String(r.stderr)); return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length)); };
const lufs = (f) => +/I:\s+(-?[\d.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", f, "-af", "ebur128", "-f", "null", "-"], { encoding: "utf8" }).stderr.split("Summary:").pop())[1];
const peak = (x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const bus = new Float32Array(N * 2);
const add = (x, at, gain, env) => { const o = Math.round(at * SR) * 2; for (let i = 0; i < x.length && o + i < bus.length; i++) bus[o + i] += x[i] * gain * (env ? env((o + i) >> 1, i >> 1, x.length >> 1) : 1); };

for (const v of T.vo) add(dec(v.file), v.at, 10 ** ((-16 - lufs(v.file)) / 20));

// envelope ducking -10 dB
const duck = new Float32Array(N).fill(1), low = 10 ** (-10 / 20), A = 0.3, Rl = 0.7;
for (const v of T.vo) {
  const a = v.at, b = v.at + v.speech;
  for (let i = Math.max(0, Math.round((a - A) * SR)); i < Math.min(N, Math.round((b + Rl) * SR)); i++) {
    const t = i / SR, k = t < a ? (t - (a - A)) / A : t > b ? 1 - (t - b) / Rl : 1;
    duck[i] = Math.min(duck[i], 10 ** ((-10 * k) / 20));
  }
}
const music = (name, at, len, target, fin, fout) => {
  const f = `assets/music/${name}.mp3`, g = 10 ** ((target - lufs(f)) / 20), L = Math.round(len * SR);
  add(dec(f), at, g, (abs, i) => i >= L ? 0 : duck[abs] * Math.min(1, i / (fin * SR), (L - i) / (fout * SR)));
};
music("piano", 0, S.s3.start, -21, 1.5, 2.0);
music("tension", S.s3.start, S.s3.dur, -21, 1.0, 0.25);          // berhenti mendadak -> hening di S4
music("climax", S.s5.start, S.s5.dur, -18.5, 2.0, 2.0);

const sfx = (name, at, db, len) => { const x = dec(`assets/sfx/${name}.mp3`), g = 10 ** (db / 20) / peak(x), L = len ? len * SR : x.length / 2; add(x, at, g, (_, i, n) => Math.max(0, Math.min(1, i / (0.02 * SR), (Math.min(L, n) - i) / (0.4 * SR)))); };
const s = (id, t) => S[id].start + t;
sfx("tick", 0, -13); sfx("doors", s("s1", 6.9), -9); sfx("tick", s("s1", 18.5), -24);
sfx("morning", s("s2", 9.0), -17); sfx("tick", s("s2", 20.2), -18, 2.5); sfx("motor", s("s2", 23.0), -17);
const c3 = S.s3.cue;
[0.9, c3[1] - 0.1, c3[2] - 0.1].forEach((t) => sfx("paper", s("s3", t), -12));
sfx("chime", s("s3", 3.2), -16); sfx("tick", s("s3", c3[3]), -16, 6); sfx("chime", s("s3", c3[4] + 1.9), -10); sfx("paper", s("s3", c3[5] + 1.6), -14);
sfx("applause", s("s4", 9.0), -13); sfx("chime", s("s4", 9.6), -16); sfx("paper", s("s4", S.s4.cue[1] + 0.2), -15);
const bk = S.s5.cue[1] + 9.4;
sfx("tick", s("s5", 1.0), -22, 4); sfx("bell", s("s5", bk + 1.2), -7); sfx("handle", s("s5", S.s5.dur - 2.7), -8);

writeFileSync("assets/mix.f32", Buffer.from(bus.buffer));
// gain statis menuju -14 LUFS + limiter puncak (dua putaran), supaya ducking & hening tetap utuh
const master = (g) => { ff(["-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", "assets/mix.f32", "-af", `volume=${g.toFixed(2)}dB,alimiter=limit=0.82:attack=5:release=80:level=disabled`, "-c:a", "aac", "-b:a", "192k", "assets/master.m4a"]); return lufs("assets/master.m4a"); };
let gain = 0; for (let k = 0; k < 3; k++) { const I = master(gain); console.log("master", I, "LUFS"); if (Math.abs(-14 - I) < 0.3) break; gain += -14 - I; if (k === 2) master(gain); }
spawnSync("rm", ["assets/mix.f32"]);
console.log("build ok, total", T.total);
