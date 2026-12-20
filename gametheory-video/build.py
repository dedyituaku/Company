#!/usr/bin/env python3
"""Generate index.html for the Game Theory TikTok video.

Durations come from the real voice-over clips (assets/vo/c1..c7.mp3), so the
visual cards always match the narration. Re-run after regenerating the audio:
    python3 build.py
"""
import subprocess, html, json, pathlib

ROOT = pathlib.Path(__file__).parent
LEAD, TAIL, WIPE = 0.25, 0.30, 0.22  # VO offset in card, silence after VO, wipe half-length
END_HOLD = 0.6


def dur(i):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
         str(ROOT / f"assets/vo/c{i}.mp3")])
    return float(out)


VO = {i: dur(i) for i in range(1, 8)}
SLOT = {i: LEAD + VO[i] + TAIL + (END_HOLD if i == 7 else 0) for i in VO}
START, t = {}, 0.0
for i in range(1, 8):
    START[i] = round(t, 3)
    t += SLOT[i]
TOTAL = round(t, 3)

# (text, highlighted?) words per card -------------------------------------------------
def words(spec):
    """'KENAPA ORANG [BAIK] ...' -> html spans; [..] marks the red highlight."""
    out, hl = [], False
    for tok in spec.split(" "):
        if tok.startswith("["):
            hl = True
            tok = tok[1:]
        end = tok.endswith("]")
        if end:
            tok = tok[:-1]
        txt = html.escape(tok)
        if hl:
            out.append(f'<span class="w hl"><i class="bar"></i><b>{txt}</b></span>')
        else:
            out.append(f'<span class="w"><b>{txt}</b></span>')
        if end:
            hl = False
    return " ".join(out)


H = {
    1: "KENAPA ORANG BAIK BISA TERJEBAK [HASIL BURUK?]",
    2: "KAMU SUDAH MAIN GAME YANG [TIDAK KAMU PILIH]",
    3: "BERKHIANAT TERLIHAT UNTUNG. HASILNYA [RUGI BERDUA.]",
    4: "KALAU AKAN BERTEMU LAGI, [MENJAGA JANJI] JADI MASUK AKAL",
    5: "JANJI [BUKAN] MEKANISME",
    6: "KEKUATAN TAWARMU ADA [DI LUAR RUANGAN]",
    7: "JANGAN SALAHKAN ORANGNYA. PERIKSA [ATURAN MAINNYA.]",
}

LIGHT = {5, 7}

# extra visuals per card ----------------------------------------------------------------
EX = {}
EX[2] = '''
  <div class="tags">
    <div class="tag" id="s2t1">NEGOSIASI GAJI</div>
    <div class="tag" id="s2t2">KERJA KELOMPOK</div>
    <div class="tag" id="s2t3">KEMITRAAN</div>
  </div>
  <div class="gt" id="s2gt"><i class="bar"></i><b>GAME THEORY</b></div>'''

EX[3] = '''
  <div class="matrix" id="s3m">
    <div class="mc corner"></div>
    <div class="mc colh" id="s3ch1">REKAN<br><span>KERJA SAMA</span></div>
    <div class="mc colh" id="s3ch2">REKAN<br><span>KHIANAT</span></div>
    <div class="mc rowh" id="s3rh1">KAMU<br><span>KERJA SAMA</span></div>
    <div class="mc cell" id="s3c11"><b>3</b><em>,</em><b>3</b></div>
    <div class="mc cell" id="s3c12"><b>0</b><em>,</em><b>5</b></div>
    <div class="mc rowh" id="s3rh2">KAMU<br><span>KHIANAT</span></div>
    <div class="mc cell" id="s3c21"><b>5</b><em>,</em><b>0</b></div>
    <div class="mc cell hot" id="s3c22"><b>1</b><em>,</em><b>1</b></div>
  </div>
  <div class="note" id="s3n">* angka hanya contoh</div>'''

EX[4] = '''
  <div class="cap" id="s4cap">INTERAKSI BERULANG</div>
  <div class="steps" id="s4steps">
    <i></i><i></i><i></i><i></i><i></i><i class="open"></i>
  </div>
  <div class="gt" id="s4rep"><i class="bar"></i><b>REPUTASI</b></div>'''

EX[5] = '''
  <div class="cap" id="s5cap">KOMITMEN YANG BISA DIVERIFIKASI</div>
  <div class="list">
    <div class="li" id="s5l1"><span>01</span><b>MILESTONE</b></div>
    <div class="li" id="s5l2"><span>02</span><b>DEPOSIT</b></div>
    <div class="li" id="s5l3"><span>03</span><b>ATURAN TERTULIS</b></div>
  </div>'''

EX[6] = '''
  <div class="bars">
    <div class="bl">DI DALAM RUANGAN</div>
    <div class="bt"><i class="in" id="s6in"></i></div>
    <div class="bl">DI LUAR RUANGAN</div>
    <div class="bt"><i class="out" id="s6out"></i></div>
    <div class="cap2" id="s6cap">BARU TUNTUT KESEPAKATAN YANG LEBIH BAIK</div>
  </div>'''

EX[7] = '''
  <div class="list">
    <div class="li" id="s7l1"><span>01</span><b>INSENTIF</b></div>
    <div class="li" id="s7l2"><span>02</span><b>INFORMASI</b></div>
    <div class="li" id="s7l3"><span>03</span><b>URUTAN</b></div>
    <div class="li" id="s7l4"><span>04</span><b>HORIZON WAKTU</b></div>
  </div>
  <div class="cta" id="s7cta">COBA UNTUK SATU KEPUTUSAN MINGGU INI</div>'''

scenes, audios = [], []
for i in range(1, 8):
    cls = "scene light" if i in LIGHT else "scene"
    scenes.append(f'''
    <section id="s{i}" class="clip {cls}" data-start="{START[i]}" data-duration="{SLOT[i]:.3f}" data-track-index="1">
      <div class="idx"><u></u>{i:02d} / 07</div>
      <h1 class="h h{i}">{words(H[i])}</h1>{EX.get(i, "")}
    </section>''')
    audios.append(
        f'<audio id="vo{i}" src="assets/vo/c{i}.mp3" data-start="{START[i] + LEAD:.3f}" '
        f'data-duration="{VO[i]:.3f}" data-track-index="{10 + i}" data-volume="1"></audio>')

# GSAP timeline script ------------------------------------------------------------------
S = {i: START[i] for i in START}
js_cfg = json.dumps({"S": S, "VO": VO, "LEAD": LEAD, "WIPE": WIPE, "TOTAL": TOTAL})

SCRIPT = r'''
const C = __CFG__;
const tl = gsap.timeline({ paused: true });
const q = (s) => document.querySelector(s);

// ---- generic headline entrance for every card
for (let i = 1; i <= 7; i++) {
  const t0 = C.S[i] + 0.10;
  const ws = document.querySelectorAll("#s"+(i)+" .h .w");
  tl.fromTo(ws, { opacity: 0, y: 70 },
    { opacity: 1, y: 0, duration: 0.45, ease: "power3.out", stagger: 0.07, immediateRender: false }, t0);
  tl.fromTo("#s"+(i)+" .idx", { opacity: 0, x: -30 },
    { opacity: 1, x: 0, duration: 0.4, ease: "power2.out", immediateRender: false }, t0);
  const bars = document.querySelectorAll("#s"+(i)+" .h .hl .bar");
  tl.fromTo(bars, { scaleX: 0 },
    { scaleX: 1, duration: 0.45, ease: "power3.inOut", stagger: 0.12, immediateRender: false },
    t0 + 0.35 + ws.length * 0.03);
}

// ---- slow drift so no frame is ever dead
for (let i = 1; i <= 7; i++) {
  tl.fromTo("#s"+(i)+" .h", { scale: 1, transformOrigin: "0% 50%" }, { scale: 1.035, duration: C.VO[i] + 0.4, ease: "none", immediateRender: false }, C.S[i] + 0.55);
}

// ---- wipes between cards (dark red panel)
tl.set("#wipe", { x: -1080 }, 0);
for (let i = 2; i <= 7; i++) {
  const B = C.S[i];
  tl.fromTo("#wipe", { x: -1080 }, { x: 0, duration: C.WIPE, ease: "power2.in", immediateRender: false }, B - C.WIPE);
  tl.to("#wipe", { x: 1080, duration: C.WIPE, ease: "power2.out" }, B);
}

// ---- card 2: scenario tags + GAME THEORY
{
  const s = C.S[2] + C.LEAD;
  [0.0, 1.3, 2.2].forEach((d, k) =>
    tl.fromTo("#s2t"+(k + 1), { opacity: 0, x: -60 },
      { opacity: 1, x: 0, duration: 0.4, ease: "power3.out", immediateRender: false }, s + d));
  tl.fromTo("#s2gt", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out", immediateRender: false }, s + 5.9);
  tl.fromTo("#s2gt .bar", { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power3.inOut", immediateRender: false }, s + 6.0);
}

// ---- card 3: payoff matrix synced to narration
{
  const s = C.S[3] + C.LEAD;
  const m = "#s3m .mc";
  tl.fromTo(["#s3ch1", "#s3ch2", "#s3rh1", "#s3rh2"], { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", stagger: 0.12, immediateRender: false }, s + 0.2);
  tl.fromTo(["#s3c11", "#s3c12", "#s3c21", "#s3c22"], { opacity: 0, scale: 0.85 },
    { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.6)", stagger: 0.15, immediateRender: false }, s + 0.9);
  // "Berkhianat selalu tampak menguntungkan" -> betrayal cells pop
  tl.to(["#s3c12", "#s3c21"], { scale: 1.05, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.inOut" }, s + 3.3);
  // "Akhirnya keduanya dapat 1" -> 1,1 turns red
  tl.to("#s3c22", { backgroundColor: "#8b0000", color: "#ffffff", borderColor: "#8b0000", duration: 0.3, ease: "power2.out" }, s + 5.75);
  tl.fromTo("#s3c22", { scale: 1 }, { scale: 1.08, duration: 0.3, yoyo: true, repeat: 1, ease: "power2.inOut", immediateRender: false }, s + 5.75);
  // "padahal bisa 3" -> 3,3 outlined
  tl.to("#s3c11", { borderColor: "#ffffff", duration: 0.3, ease: "power2.out" }, s + 7.45);
  tl.to("#s3c11", { scale: 1.06, duration: 0.3, yoyo: true, repeat: 1, ease: "power2.inOut" }, s + 7.45);
  tl.fromTo("#s3n", { opacity: 0 }, { opacity: 1, duration: 0.4, immediateRender: false }, s + 1.8);
}

// ---- card 4: repeated interaction
{
  const s = C.S[4] + C.LEAD;
  tl.fromTo("#s4cap", { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, s + 0.1);
  tl.fromTo("#s4steps i", { opacity: 0, scale: 0.3 },
    { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)", stagger: 0.28, immediateRender: false }, s + 0.2);
  tl.fromTo("#s4rep", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out", immediateRender: false }, s + 4.6);
  tl.fromTo("#s4rep .bar", { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power3.inOut", immediateRender: false }, s + 4.7);
}

// ---- card 5: verifiable commitments
{
  const s = C.S[5] + C.LEAD;
  tl.fromTo("#s5cap", { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, s + 2.5);
  [4.75, 5.62, 6.45].forEach((d, k) =>
    tl.fromTo("#s5l"+(k + 1), { opacity: 0, x: -70 },
      { opacity: 1, x: 0, duration: 0.4, ease: "power3.out", immediateRender: false }, s + d));
}

// ---- card 6: strengthen the outside option
{
  const s = C.S[6] + C.LEAD;
  tl.fromTo("#s6in", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power3.out", immediateRender: false }, s + 2.7);
  tl.fromTo("#s6out", { scaleX: 0.12 }, { scaleX: 1, duration: 1.4, ease: "power2.inOut", immediateRender: false }, s + 5.8);
  tl.fromTo("#s6cap", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out", immediateRender: false }, s + 7.45);
}

// ---- card 7: levers + CTA
{
  const s = C.S[7] + C.LEAD;
  [0.0, 1.05, 2.05, 2.85].forEach((d, k) =>
    tl.fromTo("#s7l"+(k + 1), { opacity: 0, x: -70 },
      { opacity: 1, x: 0, duration: 0.4, ease: "power3.out", immediateRender: false }, s + d));
  tl.fromTo("#s7cta", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", immediateRender: false }, s + 8.05);
}

window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
tl.seek(0);
'''.replace("__CFG__", js_cfg)

CSS = r'''
@font-face { font-family: "Anton"; src: url("assets/fonts/anton-latin-400-normal.woff2") format("woff2"); font-weight: 400; }
@font-face { font-family: "Inter"; src: url("assets/fonts/inter-latin-600-normal.woff2") format("woff2"); font-weight: 600; }
@font-face { font-family: "Inter"; src: url("assets/fonts/inter-latin-800-normal.woff2") format("woff2"); font-weight: 800; }
:root { --ground:#0a0a0a; --paper:#f3efe6; --ink:#ffffff; --red:#8b0000; }
* { margin:0; padding:0; box-sizing:border-box; }
html, body { width:1080px; height:1920px; overflow:hidden; background:var(--ground); }
#root { position:relative; width:1080px; height:1920px; overflow:hidden; background:var(--ground); font-family:"Inter", sans-serif; }

/* every card: full frame, content kept inside TikTok safe area (top 200 / bottom 150+) */
.scene { position:absolute; inset:0; padding:250px 150px 220px 84px; display:flex; flex-direction:column; justify-content:center; background:var(--ground); color:var(--ink); }
.scene.light { background:var(--paper); color:var(--ground); }
.idx { position:absolute; left:84px; top:212px; font:800 28px/1 "Inter"; letter-spacing:.22em; display:flex; align-items:center; gap:16px; }
.idx u { width:18px; height:18px; background:var(--red); display:inline-block; }

.h { font-family:"Anton", sans-serif; font-weight:400; text-transform:uppercase; line-height:1.04; letter-spacing:.008em; font-size:128px; }
.h1 { font-size:132px; } .h2 { font-size:126px; } .h3 { font-size:104px; }
.h4 { font-size:116px; } .h5 { font-size:176px; line-height:1.0; } .h6 { font-size:120px; } .h7 { font-size:112px; }
.w { display:inline-block; position:relative; margin-right:.2em; }
.w b { position:relative; z-index:1; font-weight:400; }
.hl { padding:0 .12em; margin-left:-.02em; }
.hl .bar { position:absolute; left:0; right:0; top:.06em; bottom:-.02em; background:var(--red); transform-origin:left center; z-index:0; }
.hl b { color:#fff; }

.tags { margin-top:60px; display:flex; flex-direction:column; gap:16px; align-items:flex-start; }
.tag { font:800 38px/1 "Inter"; letter-spacing:.08em; padding:20px 28px; border:4px solid #fff; }
.gt { position:relative; margin-top:48px; align-self:flex-start; font:400 92px/1 "Anton"; padding:12px 28px; }
.gt .bar { position:absolute; inset:0; background:var(--red); transform-origin:left center; }
.gt b { position:relative; font-weight:400; color:#fff; }

.matrix { margin-top:56px; display:grid; grid-template-columns:190px 1fr 1fr; grid-auto-rows:auto; gap:14px; width:846px; }
.mc { display:flex; flex-direction:column; justify-content:center; font:800 28px/1.25 "Inter"; letter-spacing:.08em; }
.mc span { font-weight:600; letter-spacing:.05em; font-size:28px; opacity:.9; }
.colh { align-items:center; text-align:center; padding-bottom:8px; }
.rowh { align-items:flex-start; }
.cell { flex-direction:row; align-items:center; justify-content:center; gap:8px; height:215px; border:5px solid #4a4a4a; background:#161616; font:400 112px/1 "Anton"; letter-spacing:0; }
.cell em { font-style:normal; opacity:.6; }
.note { margin-top:26px; font:600 28px/1.2 "Inter"; opacity:.75; }

.cap { margin-top:60px; font:800 30px/1.2 "Inter"; letter-spacing:.2em; color:var(--red); }
.scene:not(.light) .cap { color:#fff; opacity:.8; }
.steps { margin-top:26px; display:flex; gap:16px; }
.steps i { width:104px; height:104px; background:#fff; display:block; }
.steps i.open { background:transparent; border:5px dashed #fff; }

.list { margin-top:56px; display:flex; flex-direction:column; width:846px; }
.li { display:flex; align-items:baseline; gap:28px; padding:20px 0 18px; border-top:5px solid currentColor; }
.li:last-child { border-bottom:5px solid currentColor; }
.li span { font:800 30px/1 "Inter"; letter-spacing:.12em; color:var(--red); }
.li b { font:400 78px/1 "Anton"; letter-spacing:.01em; }

.bars { margin-top:70px; width:846px; }
.bl { font:800 28px/1 "Inter"; letter-spacing:.18em; margin:0 0 14px; }
.bt { height:64px; margin-bottom:38px; border-left:5px solid rgba(255,255,255,.35); }
.bt i { display:block; height:100%; transform-origin:left center; }
.bt .in { width:26%; background:#fff; }
.bt .out { width:100%; background:var(--red); }
.cap2 { margin-top:22px; font:400 60px/1.05 "Anton"; letter-spacing:.01em; }

.cta { margin-top:56px; font:800 34px/1.3 "Inter"; letter-spacing:.1em; background:var(--ground); color:#fff; padding:26px 30px; width:846px; }

#wipe { position:absolute; left:0; top:0; width:1080px; height:1920px; background:var(--red); z-index:50; }
'''

doc = f'''<!doctype html>
<html lang="id" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>{CSS}</style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
      {''.join(scenes)}
      <div id="wipe" class="clip" data-start="0" data-duration="{TOTAL}" data-track-index="2"></div>
      {chr(10).join(audios)}
    </div>
    <script>{SCRIPT}</script>
  </body>
</html>
'''
(ROOT / "index.html").write_text(doc, encoding="utf-8")
print("total", TOTAL, "starts", START)
