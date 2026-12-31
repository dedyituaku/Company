// VO per scene (voice & setting dari ../data.json, hanya dibaca), pasca-proses sama dengan film utama,
// lalu dipotong per kalimat memakai timestamp -> vo-segments.json
import { readFileSync, writeFileSync } from "node:fs";
import { api, ff, dur, used } from "./el.mjs";
const D = JSON.parse(readFileSync("../data.json", "utf8")), V = D.voice, E = D.elevenlabs, P = V.post;
const script = JSON.parse(readFileSync("vo.json", "utf8")), ids = Object.keys(script);
const strip = (s) => s.replace(/<break[^>]*\/>/g, "").trim();
const settings = { stability: V.stability, similarity_boost: V.similarityBoost, style: V.style, use_speaker_boost: V.speakerBoost, speed: V.speed };
const before = used(), segs = {};
const only = process.argv[2];
for (const [i, id] of ids.entries()) {
  const parts = script[id], text = parts.join(" ");
  const body = { text, model_id: E.modelId, voice_settings: settings };
  if (E.dictionary?.id) body.pronunciation_dictionary_locators = [{ pronunciation_dictionary_id: E.dictionary.id, version_id: E.dictionary.versionId }];
  if (i) body.previous_text = strip(script[ids[i - 1]].join(" ")).slice(-300);
  if (ids[i + 1]) body.next_text = strip(script[ids[i + 1]].join(" ")).slice(0, 300);
  const raw = `assets/vo/raw/${id}.mp3`, alf = `assets/vo/raw/${id}.json`;
  if (!only || only === id) {
    const j = JSON.parse(api("POST", `/v1/text-to-speech/${V.id}/with-timestamps?output_format=${E.outputFormat}`, body));
    writeFileSync(raw, Buffer.from(j.audio_base64, "base64"));
    writeFileSync(alf, JSON.stringify(j.alignment));
  }
  const A = JSON.parse(readFileSync(alf, "utf8"));
  // rantai pasca-proses = generate-audio.mjs > postVo
  const de = P.deEsser, cp = P.compressor, rv = P.reverb, db = (x) => (10 ** (x / 20)).toFixed(4);
  const dry = [`rubberband=pitch=${(2 ** (-P.pitchSemitones / 12)).toFixed(5)}:tempo=1`, `highpass=f=${P.highpassHz}`, `bass=g=${P.lowShelfDb}:f=${P.lowShelfHz}:w=0.7`,
    `equalizer=f=${P.presenceHz}:t=q:w=1:g=${P.presenceDb}`, `deesser=i=${de.intensity}:m=${de.maxReduction}:f=${de.freq}`,
    `acompressor=threshold=${db(cp.thresholdDb)}:ratio=${cp.ratio}:attack=${cp.attackMs}:release=${cp.releaseMs}:makeup=${db(cp.makeupDb)}`, `apad=pad_dur=${rv.tailSec}`].join(",");
  const echo = "aecho=0.8:0.88:28|47|71|103|149|211|293|397|521|673:0.42|0.37|0.32|0.28|0.24|0.2|0.16|0.13|0.1|0.07";
  const full = `assets/vo/raw/${id}-post.wav`;
  ff(["-i", raw, "-filter_complex", `[0:a]${dry},asplit=2[d][w];[w]${echo},lowpass=f=6500[wl];[d][wl]amix=inputs=2:weights=${1 - rv.wet} ${rv.wet}:normalize=0,alimiter=limit=0.95[o]`, "-map", "[o]", "-ar", "48000", full]);
  // posisi tiap segmen dalam alignment (cocokkan karakter non-spasi di luar tag break)
  const chars = A.characters.join(""), keep = []; let inTag = false;
  for (let k = 0; k < chars.length; k++) { if (chars[k] === "<") inTag = true; if (!inTag && !/\s/.test(chars[k])) keep.push(k); if (chars[k] === ">") inTag = false; }
  const counts = parts.map((p) => strip(p).replace(/\s/g, "").length);
  if (keep.length !== counts.reduce((a, b) => a + b)) throw new Error(`alignment ${id} tidak cocok: ${keep.length}`);
  let c = 0; const span = counts.map((n) => { const a = A.character_start_times_seconds[keep[c]], b = A.character_end_times_seconds[keep[c + n - 1]]; c += n; return [a, b]; });
  const total = dur(full);
  segs[id] = span.map(([a, b], k) => {
    const from = k ? (span[k - 1][1] + a) / 2 : 0, to = k < span.length - 1 ? (b + span[k + 1][0]) / 2 : total;
    const lead = k ? Math.max(from, a - 0.12) : 0, end = k < span.length - 1 ? Math.min(to, b + 0.45) : total;
    const file = `assets/vo/${id}-${k + 1}.wav`, d = end - lead;
    ff(["-ss", lead.toFixed(3), "-t", d.toFixed(3), "-i", full, "-af", `afade=t=in:d=0.03,afade=t=out:st=${(d - 0.12).toFixed(3)}:d=0.12`, file]);
    // speech = lama ucapan (tanpa ekor reverb)
    return { file, dur: +d.toFixed(3), speech: +(b - lead).toFixed(3), text: strip(parts[k]) };
  });
  console.log(id, segs[id].map((s) => s.speech.toFixed(2)).join(" "), "| total", total.toFixed(2));
}
writeFileSync("vo-segments.json", JSON.stringify(segs, null, 1));
console.log("kredit VO:", used() - before);
