# Two Branches, Two Destinies

Film pendek ±3 menit (1920x1080, 30 fps). Project HyperFrames terpisah; tidak mengubah opening/closing.

| File | Isi |
|---|---|
| `vo.json` | Naskah VO per scene (voice & setting dibaca dari `../data.json`) |
| `timing.mjs` | Jeda visual per scene; durasi mengikuti panjang VO |
| `lib/art.js`, `lib/scenes.js`, `style.css` | Ilustrasi dan animasi S1-S5 |
| `gen-vo.mjs`, `gen-sfx.mjs` | ElevenLabs (memakai kredit; SFX/musik yang sudah ada tidak dibuat ulang) |
| `build.mjs` | Menulis `index.html`, `compositions/`, dan mix `assets/master.m4a` (-14 LUFS, ducking -10 dB) |

`compositions/` dan `index.html` dibuat oleh `build.mjs`, jadi jangan diedit langsung.

    node build.mjs
    npx --yes hyperframes@0.8.227 check
    npx --yes hyperframes@0.8.227 render --quality draft -o /tmp/raw.mp4
    node ../finalize-video.mjs /tmp/raw.mp4 ../preview/two-branches-v1.mp4 --height=720

Render 1080p (setelah disetujui): `--quality high`, lalu `--height=1080`.
