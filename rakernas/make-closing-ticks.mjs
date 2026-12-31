// node make-closing-ticks.mjs -> assets/sfx/closing-ticks.wav (SINTESIS / PLACEHOLDER untuk uji timing; ganti SFX berlisensi dengan nama file sama)
// Tick halus seperti jam, mengikuti kurva hitung mundur COC scene 3: cepat di awal (~14 tick/dtk), melambat mendekati 1,020, berhenti saat melewati 1,020;
// pitch naik ~4 semitone. Kurva: v(t) = end + (start-end) * (1 - tau)^k, k dihitung agar nilai = threshold tepat pada cue x.
import { readFileSync, writeFileSync } from "node:fs";
const d = JSON.parse(readFileSync("data.json", "utf8")), C = d.closing, K = C.coc, cues = C.audio.cues.c3, SR = 48000;
const t0 = K.t0, tx = cues.tx, tEnd = cues.lock;
const fstar = (K.threshold - K.end) / (K.start - K.end), tau_x = (tx - t0) / (tEnd - t0), k = Math.log(fstar) / Math.log(1 - tau_x);
const tickAt = (i) => { const f = 1 - (K.start - 0.01 * i - K.end) / (K.start - K.end); return t0 + (tEnd - t0) * (1 - Math.pow(1 - f, 1 / k)); };   // waktu saat v turun i*0,01
const N = Math.ceil((tx - t0 + 0.2) * SR), buf = new Float32Array(N); let n = 0;
for (let i = 1; ; i++) {
  const t = tickAt(i); if (t >= tx - 0.02) break; const tau = (t - t0) / (tEnd - t0), f = 1500 * 2 ** (4 * tau / 12), s0 = Math.round((t - t0) * SR);
  for (let j = 0; j < 0.012 * SR && s0 + j < N; j++) { const e = Math.exp(-j / (0.0025 * SR)); buf[s0 + j] += Math.sin(2 * Math.PI * f * j / SR) * e * (j < 8 ? j / 8 : 1); }
  n++;
}
let pk = 0; for (const v of buf) pk = Math.max(pk, Math.abs(v)); const g = 0.7 / (pk || 1);   // puncak -3 dBFS
const pcm = Buffer.alloc(44 + N * 2); pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + N * 2, 4); pcm.write("WAVEfmt ", 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write("data", 36); pcm.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, buf[i] * g)) * 32767), 44 + i * 2);
writeFileSync("assets/sfx/closing-ticks.wav", pcm);
d.sfx.files["closing-ticks"] = { file: "closing-ticks.wav", dur: +(N / SR).toFixed(3), peak: 0.0 };
d.audio.sources.sfx["closing-ticks"] = "SINTESIS Node (placeholder; ganti SFX berlisensi)";
d.closing.coc.curveK = +k.toFixed(3);
writeFileSync("data.json", JSON.stringify(d, null, 2) + "\n");
console.log(`closing-ticks.wav: ${n} tick, ${(N / SR).toFixed(2)} dtk (t0 ${t0} -> tx ${tx.toFixed(2)}, k=${k.toFixed(2)}, kunci waktu ${tEnd.toFixed(2)})`);
