// node build.mjs : VO + caption + ducking di atas ../base/202612311351.mp4 (gambar dasar tidak diubah selain caption)
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { ff, dur } from "../two-branches/el.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const SRC = "../base/202612311351.mp4", OUT = "../preview/two-branches-base-v1.mp4", SR = 48000;
const L = JSON.parse(readFileSync("script.json", "utf8"));
// penempatan final (detik) dan tempo per baris
const AT = [0.8, 8.5, 16.5, 21.6, 26.25, 31.25, 36.4, 41.35, 46.55, 49.15, 54.3], TEMPO = { 5: 1.06 };
mkdirSync("tmp", { recursive: true });
const run = (args, opt = {}) => spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 1 << 29, ...opt });
const speechEnd = (f) => { const s = [...run(["-i", f, "-af", "silencedetect=noise=-38dB:d=0.2", "-f", "null", "-"]).stderr.matchAll(/silence_start: ([\d.]+)/g)]; return s.length ? +s.at(-1)[1] : dur(f); };
const lufs = (f) => +/I:\s+(-?[\d.]+) LUFS/.exec(run(["-i", f, "-vn", "-af", "ebur128", "-f", "null", "-"]).stderr.split("Summary:").pop())[1];
const dec = (f, af) => { const r = spawnSync("ffmpeg", ["-v", "error", "-i", f, "-vn", ...(af ? ["-af", af] : []), "-f", "f32le", "-ac", "2", "-ar", String(SR), "-"], { maxBuffer: 1 << 29 }); return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length)); };

const total = dur(SRC), bus = dec(SRC), N = bus.length / 2;
const vo = new Float32Array(bus.length), duck = new Float32Array(N).fill(1), cues = [];
L.forEach((l, i) => {
  const id = String(i + 1).padStart(2, "0"), tempo = TEMPO[i] || 1, at = AT[i];
  const end = speechEnd(`vo/${id}.mp3`) / tempo, clip = end + 0.4;
  const A = JSON.parse(readFileSync(`vo/${id}.json`, "utf8")), text = A.characters.join("");
  const x = dec(`vo/${id}.wav`, `atempo=${tempo},atrim=0:${clip.toFixed(3)},afade=t=out:st=${(clip - 0.15).toFixed(3)}:d=0.15`);
  const g = 10 ** ((-16 - lufs(`vo/${id}.wav`)) / 20), o = Math.round(at * SR) * 2;
  for (let k = 0; k < x.length && o + k < vo.length; k++) vo[o + k] += x[k] * g;
  // ducking -10 dB, turun 0,25 dtk sebelum ucapan, naik 0,6 dtk sesudahnya
  for (let n = Math.max(0, Math.round((at - 0.25) * SR)); n < Math.min(N, Math.round((at + end + 0.6) * SR)); n++) {
    const t = n / SR, k = t < at ? (t - at + 0.25) / 0.25 : t > at + end ? 1 - (t - at - end) / 0.6 : 1;
    duck[n] = Math.min(duck[n], 10 ** (-10 * k / 20));
  }
  // satu caption per kalimat, waktunya dari timestamp ElevenLabs
  const parts = l.text.match(/[^.]+\./g).map((s) => s.trim()); let from = 0;
  parts.forEach((p, k) => {
    const pos = text.indexOf(p.split(" ")[0], from); from = pos + 1;
    const start = at + (k ? A.character_start_times_seconds[pos] / tempo - 0.08 : 0);
    cues.push({ start, end: at + end + 0.35, text: p });
  });
});
cues.forEach((c, i) => { if (cues[i + 1]) c.end = Math.min(c.end, cues[i + 1].start); c.end = Math.min(c.end, total); });
for (let n = 0; n < N; n++) { bus[2 * n] = bus[2 * n] * duck[n] + vo[2 * n]; bus[2 * n + 1] = bus[2 * n + 1] * duck[n] + vo[2 * n + 1]; }
writeFileSync("tmp/mix.f32", Buffer.from(bus.buffer));
const master = (g) => { ff(["-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", "tmp/mix.f32", "-af", `volume=${g.toFixed(2)}dB,alimiter=limit=0.82:attack=5:release=80:level=disabled`, "-c:a", "aac", "-b:a", "192k", "tmp/mix.m4a"]); return lufs("tmp/mix.m4a"); };
for (let k = 0, g = 0; k < 3; k++) { const I = master(g); if (Math.abs(-14 - I) < 0.3) break; g += -14 - I; if (k === 2) master(g); }

// caption: PNG transparan 1280x720, margin aman 8% kiri-kanan dan 7% bawah
const fdir = "/root/.cache/hyperframes/fonts/inter";
const faces = readdirSync(fdir).filter((f) => f.startsWith("700-normal")).map((f) => `@font-face{font-family:C;font-weight:700;src:url(data:font/woff2;base64,${readFileSync(`${fdir}/${f}`).toString("base64")})}`).join("");
const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1280, height: 720 } });
for (const [i, c] of cues.entries()) {
  await page.setContent(`<style>${faces}body{margin:0;width:1280px;height:720px;font-family:C,Inter,sans-serif}div{position:absolute;left:100px;right:100px;bottom:50px;text-align:center}span{display:inline-block;max-width:100%;background:rgba(0,0,0,.66);color:#fff;font-weight:700;font-size:40px;line-height:1.3;padding:10px 24px;border-radius:12px;text-wrap:balance}</style><div><span>${c.text}</span></div>`);
  await page.evaluate(() => document.fonts.ready);
  c.lines = Math.round((await page.$eval("span", (e) => e.offsetHeight) - 20) / 52);
  if (c.lines > 2) throw new Error("caption > 2 baris: " + c.text);
  await page.screenshot({ path: `tmp/c${i}.png`, omitBackground: true });
}
await b.close();
const t = (s) => new Date(s * 1000).toISOString().slice(11, 23).replace(".", ",");
writeFileSync("captions.srt", cues.map((c, i) => `${i + 1}\n${t(c.start)} --> ${t(c.end)}\n${c.text}\n`).join("\n"));
const graph = cues.map((c, i) => `${i ? `[v${i - 1}]` : "[0:v]"}[${i + 2}:v]overlay=0:0:enable='between(t,${c.start.toFixed(3)},${(c.end - 0.001).toFixed(3)})'[v${i}]`).join(";");
ff(["-i", SRC, "-i", "tmp/mix.m4a", ...cues.flatMap((_, i) => ["-i", `tmp/c${i}.png`]), "-filter_complex", graph, "-map", `[v${cues.length - 1}]`, "-map", "1:a", "-fps_mode", "passthrough",
  "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", OUT]);
console.log(cues.map((c) => `${c.start.toFixed(2)}-${c.end.toFixed(2)} [${c.lines}] ${c.text}`).join("\n"));
console.log("loudness", lufs(OUT), "LUFS");
