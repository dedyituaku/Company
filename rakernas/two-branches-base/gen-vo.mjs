// VO per baris; voice, setting, dan pasca-proses dari ../data.json (hanya dibaca). File yang sudah ada tidak dibuat ulang.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { api, ff, used } from "../two-branches/el.mjs";
const D = JSON.parse(readFileSync("../data.json", "utf8")), V = D.voice, E = D.elevenlabs, P = V.post;
const L = JSON.parse(readFileSync("script.json", "utf8"));
const settings = { stability: V.stability, similarity_boost: V.similarityBoost, style: V.style, use_speaker_boost: V.speakerBoost, speed: V.speed };
const say = (t) => t.replace(/\bSOP\b/g, "es-o-pé");   // caption tetap "SOP"
const before = used(); let chars = 0;
for (const [i, l] of L.entries()) {
  const id = String(i + 1).padStart(2, "0"), raw = `vo/${id}.mp3`;
  if (!existsSync(raw)) {
    const body = { text: say(l.text), model_id: E.modelId, voice_settings: settings };
    if (E.dictionary?.id) body.pronunciation_dictionary_locators = [{ pronunciation_dictionary_id: E.dictionary.id, version_id: E.dictionary.versionId }];
    if (i) body.previous_text = say(L[i - 1].text);
    if (L[i + 1]) body.next_text = say(L[i + 1].text);
    const j = JSON.parse(api("POST", `/v1/text-to-speech/${V.id}/with-timestamps?output_format=${E.outputFormat}`, body));
    writeFileSync(raw, Buffer.from(j.audio_base64, "base64"));
    writeFileSync(`vo/${id}.json`, JSON.stringify(j.alignment));
    chars += body.text.length;
  }
  const de = P.deEsser, cp = P.compressor, rv = P.reverb, db = (x) => (10 ** (x / 20)).toFixed(4);
  const dry = [`rubberband=pitch=${(2 ** (-P.pitchSemitones / 12)).toFixed(5)}:tempo=1`, `highpass=f=${P.highpassHz}`, `bass=g=${P.lowShelfDb}:f=${P.lowShelfHz}:w=0.7`,
    `equalizer=f=${P.presenceHz}:t=q:w=1:g=${P.presenceDb}`, `deesser=i=${de.intensity}:m=${de.maxReduction}:f=${de.freq}`,
    `acompressor=threshold=${db(cp.thresholdDb)}:ratio=${cp.ratio}:attack=${cp.attackMs}:release=${cp.releaseMs}:makeup=${db(cp.makeupDb)}`, `apad=pad_dur=${rv.tailSec}`].join(",");
  const echo = "aecho=0.8:0.88:28|47|71|103|149|211|293|397|521|673:0.42|0.37|0.32|0.28|0.24|0.2|0.16|0.13|0.1|0.07";
  ff(["-i", raw, "-filter_complex", `[0:a]${dry},asplit=2[d][w];[w]${echo},lowpass=f=6500[wl];[d][wl]amix=inputs=2:weights=${1 - rv.wet} ${rv.wet}:normalize=0,alimiter=limit=0.95[o]`, "-map", "[o]", "-ar", "48000", `vo/${id}.wav`]);
  const A = JSON.parse(readFileSync(`vo/${id}.json`, "utf8"));
  const a = A.character_start_times_seconds[0], b = A.character_end_times_seconds.at(-1);
  console.log(id, "start", l.start, "speech", (b - a).toFixed(2), "lead", a.toFixed(2));
}
console.log("karakter dikirim:", chars, "| delta kredit (bisa terlambat):", used() - before);
