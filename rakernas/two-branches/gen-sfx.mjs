// SFX & musik ElevenLabs. File yang sudah ada tidak dibuat ulang (hemat kredit).
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { api, used, dur } from "./el.mjs";
const T = JSON.parse(readFileSync("timing.json", "utf8")), S = T.scenes;
const SFX = {
  tick: [8, "a single quiet analog wall clock ticking steadily once per second in an empty room, close and dry, nothing else"],
  doors: [3, "two heavy glass office doors unlocking and swinging open together, soft elegant whoosh, cinematic"],
  morning: [7, "small office morning ambience, ceramic coffee cups and spoons, a few colleagues laughing softly, no speech"],
  motor: [3, "a small motorcycle starting and riding away down a quiet street"],
  paper: [2, "a thick stack of paper folders dropping onto a wooden desk"],
  chime: [2, "soft warm positive chime, single glassy bell, elegant"],
  bell: [4, "one deep resonant clock tower bell chime with long decay"],
  handle: [2, "hand gripping a metal door handle and pressing it down, close up click of the latch"],
  applause: [4, "polite warm applause from a small office team"],
};
const MUSIC = {
  piano: [S.s1.dur + S.s2.dur, "Elegant emotional cinematic solo felt piano with very soft warm strings, slow 70 BPM, D minor, sparse and intimate, quiet corporate short film opening, instrumental, no vocals, no drums"],
  tension: [S.s3.dur, "Cinematic underscore with growing tension, pulsing low strings and piano ostinato in D minor, ticking percussion, steadily intensifying then stopping abruptly at the end, instrumental, no vocals"],
  climax: [S.s5.dur, "Emotional cinematic climax in D minor, begins with a lone quiet piano, strings swell and build to a powerful soaring peak in the last third, then a short resolved ending, instrumental, no vocals"],
};
const a = used();
for (const [n, [d, p]] of Object.entries(SFX)) {
  const f = `assets/sfx/${n}.mp3`; if (existsSync(f)) continue;
  writeFileSync(f, api("POST", "/v1/sound-generation?output_format=mp3_44100_128", { text: p, duration_seconds: d, prompt_influence: 0.5 }));
  console.log("sfx", n, dur(f));
}
const b = used(); console.log("kredit SFX:", b - a);
for (const [n, [d, p]] of Object.entries(MUSIC)) {
  const f = `assets/music/${n}.mp3`; if (existsSync(f)) continue;
  writeFileSync(f, api("POST", "/v1/music?output_format=mp3_44100_128", { prompt: p, music_length_ms: Math.round(d * 1000), force_instrumental: true }));
  console.log("musik", n, dur(f), "| kredit kumulatif:", used() - b);
}
console.log("kredit terpakai total saat ini:", used());
