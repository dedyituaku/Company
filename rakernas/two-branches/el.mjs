// Klien ElevenLabs. Key dari ../.env / environment (di sesi cloud: disuntikkan proxy). Tidak pernah dicetak.
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
if (existsSync("../.env")) for (const l of readFileSync("../.env", "utf8").split(/\r?\n/)) {
  const m = /^\s*ELEVENLABS_API_KEY\s*=\s*['"]?([^'"\s]+)/.exec(l); if (m) process.env.ELEVENLABS_API_KEY ||= m[1];
}
const KEY = process.env.ELEVENLABS_API_KEY || "proxy-injected";
const tmp = mkdtempSync(join(tmpdir(), "tb-"));
process.on("exit", () => rmSync(tmp, { recursive: true, force: true }));
let n = 0;
export function api(method, path, body) {
  const out = join(tmp, `r${++n}`), bf = join(tmp, `b${n}`);
  let cfg = `url = "https://api.elevenlabs.io${path}"\nrequest = "${method}"\nheader = "xi-api-key: ${KEY}"\nwrite-out = "%{http_code}"\noutput = "${out}"\n`;
  if (body) { writeFileSync(bf, JSON.stringify(body)); cfg += `header = "Content-Type: application/json"\ndata-binary = "@${bf}"\n`; }
  const r = spawnSync("curl", ["-sS", "--max-time", "600", "-K", "-"], { input: cfg, encoding: "utf8" });
  const status = +r.stdout || 0, buf = existsSync(out) ? readFileSync(out) : Buffer.alloc(0);
  if (status !== 200) { console.error(`ElevenLabs GAGAL ${method} ${path}: HTTP ${status} ${buf.toString("utf8").slice(0, 400)} ${r.stderr}`); process.exit(2); }
  return buf;
}
export const used = () => JSON.parse(api("GET", "/v1/user/subscription")).character_count;
export const ff = (args) => { const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...args], { encoding: "utf8" }); if (r.status !== 0) throw new Error(r.stderr); };
export const dur = (f) => +spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout;
