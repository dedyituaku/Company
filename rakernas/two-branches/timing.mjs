// Timeline: durasi scene diturunkan dari panjang VO + jeda visual. plan = [hold sebelum segmen 1, hold antar segmen..., hold akhir]
import { readFileSync, writeFileSync } from "node:fs";
const S = JSON.parse(readFileSync("vo-segments.json", "utf8"));
const plan = {
  s1: [9.5, 1.6, 2.6, 6.5],
  s2: [3.0, 3.2, 12.5, 2.2, 5.0],
  s3: [1.4, 6.2, 6.0, 5.6, 7.0, 3.6, 8.0],
  s4: [3.5, 8.0, 3.2, 8.5],
  s5: [6.0, 1.8, 14.0, 7.5],
};
let t = 0; const scenes = {}, vo = [];
for (const [id, holds] of Object.entries(plan)) {
  let x = holds[0]; const cue = [];
  S[id].forEach((g, i) => { cue.push(+x.toFixed(2)); vo.push({ file: g.file, at: +(t + x).toFixed(3), speech: g.speech }); x += g.speech + holds[i + 1]; });
  scenes[id] = { start: +t.toFixed(2), dur: +x.toFixed(2), cue, voEnd: cue.map((c, i) => +(c + S[id][i].speech).toFixed(2)) };
  t = +(t + scenes[id].dur).toFixed(2);
}
const out = { total: t, scenes, vo };
writeFileSync("timing.json", JSON.stringify(out, null, 1));
writeFileSync("lib/timing.js", "window.TB_TIMING=" + JSON.stringify(out) + ";\n");
console.log(t, Object.entries(scenes).map(([k, v]) => `${k}:${v.dur} cue ${v.cue}`).join(" | "));
