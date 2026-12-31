window.RAKERNAS_DATA = {
  "_catatan": "SUMBER TUNGGAL angka & teks yang bisa diganti. Setelah edit jalankan: node build.mjs (data.js, sinkron audio, ducking musik). Scene 3 dan 4 memakai DATA AKTUAL (lihat meta.source); scene 5 (KPI manager & insentif) masih DUMMY. better = arah yang dianggap perbaikan (down/up). chip.mode: budget (amber netral) | vsBudget | delta | pct.",
  "meta": {
    "showDummyMarkers": true,
    "dummyBadgeText": "DATA DUMMY",
    "yearBefore": "2025",
    "yearAfter": "2026*",
    "footnote": "*Performance YTD {m} 2026. 2025 = posisi Des 2025.",
    "logoText": "BFI",
    "logoNote": "LOGO PLACEHOLDER",
    "logoFile": "assets/logo/bfi-logo.png",
    "tagline": "Closing 2026 Strong, making 2027 even stronger!",
    "taglineIsDummy": false,
    "ytdMonth": "November",
    "dummyScenes": [],
    "source": {
      "file": "COC 202611",
      "sheet": "BFI_ALL",
      "cutoff": "Nov-26",
      "unit": "Rp juta",
      "baseline": "baseline OKR",
      "catatan": "Sumber scene 3-4: COC 202611, sheet BFI_ALL, cutoff Nov-26, satuan Rp juta. 2025 = posisi Des 2025; 2026* = performa YTD November 2026. Angka rupiah YTD (11 bulan) tidak dibandingkan langsung dengan 2025 (12 bulan): dipakai rasio atau rata-rata per bulan. Satuan M = miliar rupiah. Scene 5: lihat scene5.source. Cek ulang data H-1."
    },
    "logoExists": true
  },
  "delq30": {
    "label": "Delinquency 30+",
    "before": 3.44,
    "after": 3.67,
    "unit": "%",
    "budget": 3.75,
    "better": "down",
    "chip": {
      "mode": "vsBudget"
    }
  },
  "delq90": {
    "label": "Delinquency 90+",
    "before": 1.41,
    "after": 1.27,
    "unit": "%",
    "better": "down",
    "chip": {
      "mode": "delta"
    }
  },
  "woIn": {
    "label": "WO In (% ENR, YTD)",
    "before": 3.23,
    "after": 3.49,
    "unit": "%",
    "budget": 3.68,
    "better": "down",
    "chip": {
      "mode": "vsBudget"
    },
    "sub": {
      "tpl": "Rp{v} M YTD",
      "value": 853.7
    },
    "raw": {
      "ytd": 853.656
    }
  },
  "woRecovery": {
    "label": "WO Recovery (rata-rata/bulan)",
    "before": 19.6,
    "after": 21.6,
    "unit": "Rp M",
    "better": "up",
    "chip": {
      "mode": "pct",
      "value": 10.5
    },
    "sub": {
      "tpl": "YTD Rp{v} M",
      "value": 237.9
    },
    "raw": {
      "beforeSum": 234.845,
      "beforeMonths": 12,
      "afterSum": 237.889,
      "afterMonths": 11,
      "budgetYtd": 278.6
    }
  },
  "lor": {
    "label": "LOR Selling (YTD)",
    "before": 14.04,
    "after": 7.8,
    "unit": "%",
    "better": "down",
    "chip": {
      "mode": "delta"
    }
  },
  "costVsPlan": {
    "label": "Realisasi Cost vs Plan",
    "after": 90.68,
    "unit": "%",
    "target": 100,
    "better": "down",
    "sub": {
      "tpl": "COC YTD Rp{v1} M vs budget Rp{v2} M",
      "v1": 960.2,
      "v2": 1058.8
    },
    "decimals": 0,
    "raw": {
      "coc": 960.165,
      "budgetYtd": 1058.807
    }
  },
  "initiatives2027": [
    {
      "title": "Collection Effectiveness Transformation",
      "tagline": "Improve how we collect",
      "keywords": [
        "Scored Allocation",
        "Single-source Datamart & Customer 360",
        "Segment Turnaround",
        "Channel Mix Optimization"
      ]
    },
    {
      "title": "Recovery Resolution & Acceleration",
      "tagline": "Improve how we recover and resolve",
      "keywords": [
        "Debt Sale & Auction",
        "Segment-based NPL-WO Execution",
        "Legal Action as Resolution Lever",
        "Asset Selling Channels (HETO & IMS)"
      ]
    },
    {
      "title": "Collection Productivity & Capability Transformation",
      "tagline": "Improve who executes and how efficiently",
      "keywords": [
        "Productivity & Incentive Refinement",
        "Dynamic Capacity Management",
        "Capability Development",
        "New Product Readiness"
      ]
    }
  ],
  "timing": {
    "_catatan": "Detik pada timeline utama. Ubah juga data-start/data-duration host di index.html jika durasi scene diubah.",
    "total": 206.6,
    "scenes": [
      {
        "id": "s1",
        "start": 0,
        "end": 12.69
      },
      {
        "id": "s2",
        "start": 12.69,
        "end": 30.78
      },
      {
        "id": "s3",
        "start": 30.78,
        "end": 88.73
      },
      {
        "id": "s4",
        "start": 88.73,
        "end": 116.22
      },
      {
        "id": "s5",
        "start": 116.22,
        "end": 137.99
      },
      {
        "id": "s6",
        "start": 137.99,
        "end": 151.3
      },
      {
        "id": "s7",
        "start": 151.3,
        "end": 197.18
      },
      {
        "id": "s8",
        "start": 197.18,
        "end": 206.6
      }
    ],
    "flashAt": [
      12.69,
      30.78,
      88.73,
      116.22,
      137.99,
      151.3,
      197.18
    ]
  },
  "vo": {
    "_catatan": "Slot VO per scene diisi otomatis oleh generate-audio.mjs. duck: musik turun 'db' dB saat VO (attack/release dtk, kurva cosine halus). fadeIn/fadeOut = fade tiap klip VO.",
    "slots": [
      {
        "scene": 1,
        "file": "assets/vo/scene1.mp3",
        "start": 5.5,
        "dur": 6.792,
        "lufs": -23.2,
        "gain": 0.813
      },
      {
        "scene": 2,
        "file": "assets/vo/scene2.mp3",
        "start": 13.19,
        "dur": 17.189,
        "lufs": -27.6,
        "gain": 1.349
      },
      {
        "scene": 3,
        "file": "assets/vo/scene3.mp3",
        "start": 31.28,
        "dur": 57.051,
        "lufs": -26.3,
        "gain": 1.161
      },
      {
        "scene": 4,
        "file": "assets/vo/scene4.mp3",
        "start": 89.23,
        "dur": 26.593,
        "lufs": -28.9,
        "gain": 1.567
      },
      {
        "scene": 5,
        "file": "assets/vo/scene5.mp3",
        "start": 116.72,
        "dur": 20.872,
        "lufs": -24.3,
        "gain": 0.923
      },
      {
        "scene": 6,
        "file": "assets/vo/scene6.mp3",
        "start": 138.39,
        "dur": 12.513,
        "lufs": -25,
        "gain": 1
      },
      {
        "scene": 7,
        "file": "assets/vo/scene7.mp3",
        "start": 151.8,
        "dur": 44.983,
        "lufs": -25.7,
        "gain": 1.084
      },
      {
        "scene": 8,
        "file": "assets/vo/scene8.mp3",
        "start": 198.18,
        "dur": 8.02,
        "lufs": -23.2,
        "gain": 0.813
      }
    ],
    "duck": {
      "high": 1,
      "db": -8,
      "attack": 0.2,
      "release": 0.8
    },
    "fadeIn": 0.15,
    "fadeOut": 0.3
  },
  "sfx": {
    "_catatan": "SFX: file API ElevenLabs (assets/sfx/NAMA.mp3, dibuat generate-audio.mjs) bila ada; kalau tidak, build.mjs memakai placeholder sintetis lewat 'fallback'. Event: scene + t (nama cue di data.audio.cues atau detik di dalam scene) + off (offset detik); puncak bunyi jatuh 1 frame setelah momen visual. vol = data-volume (dijaga rendah agar tidak menutup VO). SFX yang bertumpuk VO otomatis diturunkan (sfxUnderVo) oleh build.mjs.",
    "files": {
      "whoosh-a": {
        "dur": 0.9,
        "peak": 0.49
      },
      "whoosh-b": {
        "dur": 0.8,
        "peak": 0.39
      },
      "boom": {
        "dur": 1.8,
        "peak": 0.03
      },
      "riser": {
        "file": "riser.mp3",
        "dur": 3.03,
        "peak": 1.76
      },
      "tick-run": {
        "file": "tick-run.mp3",
        "dur": 2.142,
        "peak": 0.44
      },
      "chime": {
        "file": "chime.mp3",
        "dur": 2.56,
        "peak": 0.02
      },
      "swell": {
        "dur": 4.62,
        "peak": 2.34
      },
      "opening-hit": {
        "file": "opening-hit.mp3",
        "dur": 8.568,
        "peak": 0.44
      },
      "initiatives-2027-hit": {
        "file": "initiatives-2027-hit.mp3",
        "dur": 7.576,
        "peak": 0.38
      },
      "whoosh": {
        "file": "whoosh.mp3",
        "dur": 1.646,
        "peak": 0.26
      },
      "logo-swell": {
        "file": "logo-swell.mp3",
        "dur": 7.079,
        "peak": 1.8
      },
      "sparkle": {
        "file": "sparkle.mp3",
        "dur": 1.855,
        "peak": 0.02
      },
      "card-swell": {
        "file": "card-swell.mp3",
        "dur": 3.344,
        "peak": 0.68
      },
      "fanfare": {
        "file": "fanfare.mp3",
        "dur": 5.695,
        "peak": 1.14
      },
      "timpani-roll": {
        "file": "timpani-roll.mp3",
        "dur": 5.042,
        "peak": 2.12
      },
      "applause": {
        "file": "applause.mp3",
        "dur": 6.635,
        "peak": 3.56
      },
      "closing-whoosh-rev": {
        "file": "closing-whoosh-rev.wav",
        "dur": 0.8,
        "peak": 0.38
      },
      "closing-lock-creak": {
        "file": "closing-lock-creak.wav",
        "dur": 1,
        "peak": 0.38
      },
      "closing-lock-open": {
        "file": "closing-lock-open.wav",
        "dur": 2,
        "peak": 0.66
      },
      "closing-shimmer-tail": {
        "file": "closing-shimmer-tail.wav",
        "dur": 2.48,
        "peak": 0.58
      },
      "closing-glint-1": {
        "file": "closing-glint-1.wav",
        "dur": 1.48,
        "peak": 0.14
      },
      "closing-glint-2": {
        "file": "closing-glint-2.wav",
        "dur": 1.48,
        "peak": 0.14
      },
      "closing-glint-3": {
        "file": "closing-glint-3.wav",
        "dur": 1.48,
        "peak": 0.12
      },
      "closing-key-fall": {
        "file": "closing-key-fall.wav",
        "dur": 0.8,
        "peak": 0.22
      },
      "closing-key-slide": {
        "file": "closing-key-slide.wav",
        "dur": 0.6,
        "peak": 0.48
      },
      "closing-key-turn": {
        "file": "closing-key-turn.wav",
        "dur": 1.6,
        "peak": 0.06
      },
      "closing-panel-open": {
        "file": "closing-panel-open.wav",
        "dur": 1.48,
        "peak": 0.5
      },
      "closing-ting-1": {
        "file": "closing-ting-1.wav",
        "dur": 1.2,
        "peak": 0.02
      },
      "closing-ting-2": {
        "file": "closing-ting-2.wav",
        "dur": 1.2,
        "peak": 0.02
      },
      "closing-ting-3": {
        "file": "closing-ting-3.wav",
        "dur": 1.195,
        "peak": 0.02
      },
      "closing-ting-chord": {
        "file": "closing-ting-chord.wav",
        "dur": 1.2,
        "peak": 0.02
      },
      "closing-sub-swell": {
        "file": "closing-sub-swell.wav",
        "dur": 2,
        "peak": 1.2
      },
      "closing-riser": {
        "file": "closing-riser.wav",
        "dur": 3,
        "peak": 1.9
      },
      "closing-bell-ping": {
        "file": "closing-bell-ping.wav",
        "dur": 1.48,
        "peak": 0.02
      },
      "closing-boom": {
        "file": "closing-boom.wav",
        "dur": 5,
        "peak": 1
      },
      "closing-swish": {
        "file": "closing-swish.wav",
        "dur": 1,
        "peak": 0.56
      },
      "closing-logo-chime": {
        "file": "closing-logo-chime.wav",
        "dur": 2,
        "peak": 0.08
      },
      "closing-end-chord": {
        "file": "closing-end-chord.wav",
        "dur": 5,
        "peak": 2.5
      },
      "closing-ticks": {
        "file": "closing-ticks.wav",
        "dur": 5.136,
        "peak": 0
      }
    },
    "events": [
      {
        "f": "riser",
        "scene": "s1",
        "t": 5,
        "vol": 0.26,
        "note": "naik sebelum konvergensi lampu scene 1"
      },
      {
        "f": "opening-hit",
        "scene": "s1",
        "t": 5,
        "vol": 0.34,
        "note": "impact konvergensi + teks 3 Key Initiatives"
      },
      {
        "f": "whoosh",
        "scene": "s2",
        "t": 0,
        "vol": 0.12,
        "note": "flash putih / transisi scene"
      },
      {
        "f": "whoosh",
        "scene": "s3",
        "t": 0,
        "vol": 0.12,
        "note": "flash putih / transisi scene"
      },
      {
        "f": "whoosh",
        "scene": "s4",
        "t": 0,
        "vol": 0.12,
        "note": "flash putih / transisi scene"
      },
      {
        "f": "whoosh",
        "scene": "s5",
        "t": 0,
        "vol": 0.12,
        "note": "flash putih / transisi scene"
      },
      {
        "f": "whoosh",
        "scene": "s6",
        "t": 0,
        "vol": 0.12,
        "note": "flash putih / transisi scene"
      },
      {
        "f": "whoosh",
        "scene": "s7",
        "t": 0,
        "vol": 0.12,
        "note": "flash putih / transisi scene"
      },
      {
        "f": "whoosh",
        "scene": "s8",
        "t": 0,
        "vol": 0.12,
        "note": "flash putih / transisi scene"
      },
      {
        "f": "riser",
        "scene": "s6",
        "t": "r",
        "vol": 0.26,
        "note": "naik menuju Ready for New Challenges"
      },
      {
        "f": "initiatives-2027-hit",
        "scene": "s6",
        "t": "r",
        "vol": 0.3,
        "note": "READY FOR NEW CHALLENGES 2027 muncul"
      },
      {
        "f": "tick-run",
        "scene": "s3",
        "t": "m1",
        "vol": 0.1,
        "note": "counter berjalan - s3 kartu 1",
        "dur": 1.5
      },
      {
        "f": "chime",
        "scene": "s3",
        "t": "m1",
        "vol": 0.14,
        "note": "nilai akhir tercapai - s3 kartu 1",
        "off": 1.5
      },
      {
        "f": "tick-run",
        "scene": "s3",
        "t": "m2",
        "vol": 0.1,
        "note": "counter berjalan - s3 kartu 2",
        "dur": 1.5
      },
      {
        "f": "chime",
        "scene": "s3",
        "t": "m2",
        "vol": 0.14,
        "note": "nilai akhir tercapai - s3 kartu 2",
        "off": 1.5
      },
      {
        "f": "tick-run",
        "scene": "s3",
        "t": "m3",
        "vol": 0.1,
        "note": "counter berjalan - s3 kartu 3",
        "dur": 1.5
      },
      {
        "f": "chime",
        "scene": "s3",
        "t": "m3",
        "vol": 0.14,
        "note": "nilai akhir tercapai - s3 kartu 3",
        "off": 1.5
      },
      {
        "f": "tick-run",
        "scene": "s3",
        "t": "m4",
        "vol": 0.1,
        "note": "counter berjalan - s3 kartu 4",
        "dur": 1.5
      },
      {
        "f": "chime",
        "scene": "s3",
        "t": "m4",
        "vol": 0.14,
        "note": "nilai akhir tercapai - s3 kartu 4",
        "off": 1.5
      },
      {
        "f": "tick-run",
        "scene": "s3",
        "t": "m5",
        "vol": 0.1,
        "note": "counter berjalan - s3 kartu 5",
        "dur": 1.5
      },
      {
        "f": "chime",
        "scene": "s3",
        "t": "m5",
        "vol": 0.14,
        "note": "nilai akhir tercapai - s3 kartu 5",
        "off": 1.5
      },
      {
        "f": "tick-run",
        "scene": "s4",
        "t": "m",
        "vol": 0.1,
        "note": "counter berjalan - s4 rasio cost",
        "dur": 1.8
      },
      {
        "f": "chime",
        "scene": "s4",
        "t": "m",
        "vol": 0.14,
        "note": "nilai akhir tercapai - s4",
        "off": 1.9
      },
      {
        "f": "logo-swell",
        "scene": "s8",
        "t": 2.8,
        "vol": 0.24,
        "note": "logo muncul"
      },
      {
        "f": "chime",
        "scene": "s8",
        "t": 2.4,
        "vol": 0.14,
        "note": "tagline muncul"
      },
      {
        "f": "whoosh",
        "scene": "s2",
        "t": "c1",
        "vol": 0.07,
        "note": "kartu prioritas muncul: whoosh lembut",
        "off": -0.1
      },
      {
        "f": "sparkle",
        "scene": "s2",
        "t": "c1",
        "vol": 0.12,
        "note": "kartu prioritas: sparkle kecil",
        "off": 0.25
      },
      {
        "f": "whoosh",
        "scene": "s2",
        "t": "c2",
        "vol": 0.07,
        "note": "kartu prioritas muncul: whoosh lembut",
        "off": -0.1
      },
      {
        "f": "sparkle",
        "scene": "s2",
        "t": "c2",
        "vol": 0.12,
        "note": "kartu prioritas: sparkle kecil",
        "off": 0.25
      },
      {
        "f": "whoosh",
        "scene": "s2",
        "t": "c3",
        "vol": 0.07,
        "note": "kartu prioritas muncul: whoosh lembut",
        "off": -0.1
      },
      {
        "f": "sparkle",
        "scene": "s2",
        "t": "c3",
        "vol": 0.12,
        "note": "kartu prioritas: sparkle kecil",
        "off": 0.25
      },
      {
        "f": "card-swell",
        "scene": "s7",
        "t": "c1",
        "vol": 0.18,
        "note": "kartu 2027: swell"
      },
      {
        "f": "sparkle",
        "scene": "s7",
        "t": "c1",
        "vol": 0.12,
        "note": "kartu 2027: sparkle",
        "off": 0.4
      },
      {
        "f": "card-swell",
        "scene": "s7",
        "t": "c2",
        "vol": 0.18,
        "note": "kartu 2027: swell"
      },
      {
        "f": "sparkle",
        "scene": "s7",
        "t": "c2",
        "vol": 0.12,
        "note": "kartu 2027: sparkle",
        "off": 0.4
      },
      {
        "f": "card-swell",
        "scene": "s7",
        "t": "c3",
        "vol": 0.18,
        "note": "kartu 2027: swell"
      },
      {
        "f": "sparkle",
        "scene": "s7",
        "t": "c3",
        "vol": 0.12,
        "note": "kartu 2027: sparkle",
        "off": 0.4
      },
      {
        "f": "timpani-roll",
        "scene": "s5",
        "t": "sceneEnd",
        "vol": 0.2,
        "note": "timpani halus: build menuju S6",
        "off": -3.8
      },
      {
        "f": "applause",
        "scene": "s6",
        "t": "end",
        "vol": 0.14,
        "note": "tepuk tangan halus (API) di akhir S6",
        "off": 0.4
      },
      {
        "f": "applause",
        "scene": "s8",
        "t": "end",
        "vol": 0.14,
        "note": "tepuk tangan halus (API) di akhir S8",
        "off": 0.3
      },
      {
        "f": "tick-run",
        "scene": "s5",
        "t": "m",
        "vol": 0.1,
        "note": "ring terisi saat angka disebut",
        "dur": 2
      },
      {
        "f": "chime",
        "scene": "s5",
        "t": "m",
        "vol": 0.14,
        "note": "ring mencapai nilai akhir",
        "off": 2
      },
      {
        "f": "opening-hit",
        "scene": "s7",
        "t": 0.05,
        "vol": 0.28,
        "note": "hit pembuka scene 7"
      }
    ],
    "fallback": {
      "sparkle": "chime",
      "card-swell": "swell",
      "fanfare": "boom",
      "timpani-roll": "boom",
      "applause": "swell",
      "opening-hit": "boom",
      "initiatives-2027-hit": "boom",
      "whoosh": "whoosh-a",
      "riser": "riser",
      "chime": "chime",
      "logo-swell": "swell"
    },
    "sfxUnderVo": 0.45
  },
  "elevenlabs": {
    "modelId": "eleven_multilingual_v2",
    "languageCode": "id",
    "outputFormat": "mp3_44100_128",
    "gapAfterVo": 0.4,
    "_catatan": "Konfigurasi generate-audio.mjs. Ganti voiceId/voiceName untuk mengganti suara narator (daftar: GET /v1/voices), lalu: node generate-audio.mjs --only=vo && node build.mjs. Pengaturan SFX/musik juga bisa diubah di sini (sfx[], music[]).",
    "sfx": [
      {
        "name": "opening-hit",
        "duration": 6,
        "prompt": "epic cinematic orchestral hit, deep sub boom, brass stab, cymbal swell, long reverb tail"
      },
      {
        "name": "initiatives-2027-hit",
        "duration": 5,
        "prompt": "heroic cinematic impact with rising shimmer"
      },
      {
        "name": "whoosh",
        "duration": 1.2,
        "prompt": "smooth cinematic whoosh transition, short airy sweep"
      },
      {
        "name": "riser",
        "duration": 3,
        "prompt": "cinematic tension riser building to a hit, rising synth and noise swell"
      },
      {
        "name": "chime",
        "duration": 1.5,
        "prompt": "soft bright positive success chime, single glassy bell with gentle shimmer"
      },
      {
        "name": "logo-swell",
        "duration": 5,
        "prompt": "uplifting cinematic logo reveal swell, warm rising pad with shimmer resolving gently"
      },
      {
        "name": "sparkle",
        "duration": 1.2,
        "prompt": "small soft magical sparkle chime, glittering twinkle, short"
      },
      {
        "name": "card-swell",
        "duration": 2.5,
        "prompt": "soft cinematic swell rising gently, warm and elegant, short"
      },
      {
        "name": "timpani-roll",
        "duration": 4,
        "prompt": "soft orchestral timpani roll crescendo building anticipation"
      },
      {
        "name": "applause",
        "duration": 6,
        "prompt": "gentle polite audience applause in a ballroom, soft and natural"
      },
      {
        "name": "tick-run",
        "duration": 2,
        "prompt": "soft subtle rapid digital ticking counter, quiet clicks"
      }
    ],
    "music": {
      "_catatan": "SATU bed kontinu (assets/music/bgm-main.mp3: satu track Music API, satu kunci D minor, ~95 BPM, tanpa brass; diperpanjang di klimaks lewat loop di batas bar). targets = level musik TANPA VO (LUFS akhir) per titik waktu (lantai: S1 -24, S2 -22, S3-4 -20, S5 -18, S6 -15, S7 -14; sedikit dinaikkan agar ducking tetap > -30 LUFS). mix-bus.mjs mengkalibrasi gain otomatis.",
      "name": "bgm-main",
      "level": 1.15,
      "crossfade": 4,
      "stemSeconds": 30,
      "fadeIn": 2,
      "fadeOut": 3,
      "prompts": {
        "open": "dark cinematic ambient build, low drone and slow strings rising in tension, instrumental, no vocals, no melody, no drums",
        "calm": "ambient corporate inspiring background music, soft warm synth pad and light piano, gentle pulse around 95 BPM, instrumental, no vocals, no drums, no dominant melody, leaves space for narration",
        "build": "cinematic rising tension, strings and soft percussion building anticipation, instrumental, no vocals, steadily growing",
        "heroic": "heroic triumphant orchestral music, powerful brass and strings, building to a climax, instrumental, no vocals",
        "resolve": "calm resolving cinematic ambient pad, warm strings fading gently, hopeful, instrumental, no vocals, no drums"
      },
      "apiPrompt": "Cinematic corporate awards ceremony orchestral instrumental, constant tempo 95 BPM, single key D minor throughout. Starts very quietly and sparsely with a deep low drone and a soft heartbeat pulse, then warm pads and low strings enter, gentle soft timpani and subtle rhythm around 95 BPM, builds gradually and steadily with rising strings and soft timpani toward a full powerful orchestral climax in the final third, then resolves to a soft pad ending. No brass, no trumpets, no vocals, no lead melody competing with narration, no key changes, no tempo changes, smooth continuous flow, leaves space for a voice-over.",
      "bpm": 95,
      "targets": [
        {
          "scene": "s1",
          "t": 0,
          "lufs": -23.5
        },
        {
          "scene": "s1",
          "t": "sceneEnd",
          "lufs": -22,
          "off": -1
        },
        {
          "scene": "s2",
          "t": 1.5,
          "lufs": -20
        },
        {
          "scene": "s2",
          "t": "sceneEnd",
          "lufs": -20,
          "off": -1
        },
        {
          "scene": "s3",
          "t": 1.5,
          "lufs": -19
        },
        {
          "scene": "s4",
          "t": "sceneEnd",
          "lufs": -19,
          "off": -1
        },
        {
          "scene": "s5",
          "t": 1.5,
          "lufs": -18
        },
        {
          "scene": "s5",
          "t": "sceneEnd",
          "lufs": -18,
          "off": -9
        },
        {
          "scene": "s5",
          "t": "sceneEnd",
          "lufs": -15,
          "off": -1
        },
        {
          "scene": "s6",
          "t": 1.5,
          "lufs": -14.2
        },
        {
          "scene": "s6",
          "t": "sceneEnd",
          "lufs": -14.2,
          "off": -1
        },
        {
          "scene": "s7",
          "t": 1.5,
          "lufs": -13.2
        },
        {
          "scene": "s7",
          "t": "sceneEnd",
          "lufs": -13.2,
          "off": -1
        },
        {
          "scene": "s8",
          "t": 1.5,
          "lufs": -20
        },
        {
          "scene": "s8",
          "t": "sceneEnd",
          "lufs": -23,
          "off": -1
        }
      ]
    },
    "pronunciation": [
      {
        "from": "Lor",
        "alias": "lor"
      }
    ],
    "_pronunciation": "Dictionary ElevenLabs (alias). WO/NPL-WO/KPI diganti di teks TTS lewat vo.txt [PRONUNCIATION] (wé-o, en-pe-el wé-o, ka-pe-i); 'Lor' dibaca sebagai kata.",
    "dictionary": {
      "id": "NcnDWbttHoO3LFpXv4Pi",
      "versionId": "pMaHh8zGdeF04ttUMXRG",
      "hash": "b6daf33597"
    }
  },
  "audio": {
    "_catatan": "Diisi otomatis oleh generate-audio.mjs (generated=true). Nilai awal di bawah = timing brief lama agar proyek tetap bisa dirender sebelum audio dibuat. cues = detik DI DALAM scene tempat kata penanda [[...]] di vo.txt diucapkan; dipakai compositions/sN.html.",
    "generated": true,
    "lead": {
      "s1": 5.5,
      "s2": 0.5,
      "s3": 0.5,
      "s4": 0.5,
      "s5": 0.5,
      "s6": 0.4,
      "s7": 0.5,
      "s8": 1
    },
    "dur": {
      "s1": 12.69,
      "s2": 18.09,
      "s3": 57.95,
      "s4": 27.49,
      "s5": 21.77,
      "s6": 13.31,
      "s7": 45.88,
      "s8": 9.42
    },
    "cues": {
      "s1": {
        "y": 5.5,
        "k": 8.112,
        "end": 10.469
      },
      "s2": {
        "c1": 6.932,
        "c2": 10.252,
        "c3": 12.586,
        "end": 15.872
      },
      "s3": {
        "c1": 4.552,
        "m1": 6.409,
        "c2": 10.705,
        "m2": 16.487,
        "c3": 19.482,
        "m3": 26.239,
        "c4": 35.911,
        "m4": 36.48,
        "c5": 43.097,
        "m5": 47.231,
        "f": 50.029,
        "end": 55.717
      },
      "s4": {
        "p": 4.912,
        "m": 7.617,
        "b": 10.833,
        "mc": 15.627,
        "end": 25.252
      },
      "s5": {
        "k": 4.227,
        "m": 10.415,
        "c": 13.863,
        "end": 19.54
      },
      "s6": {
        "y": 0.4,
        "r": 6.031,
        "end": 11.081
      },
      "s7": {
        "c1": 6.154,
        "c2": 18.159,
        "c3": 33.473,
        "end": 43.643
      },
      "s8": {
        "end": 7.177
      }
    },
    "script": {
      "s1": "dua ribu dua puluh enam. Three key initiatives.",
      "s2": "Di awal tahun dua ribu dua puluh enam, kita menetapkan tiga prioritas utama. Meningkatkan efektivitas collection. Mengoptimalkan cost. Dan memperkuat kapabilitas manpower.",
      "s3": "Pertama. Collection Effectiveness. Delinquency tiga puluh plus berada di tiga koma enam tujuh persen, di bawah budget. Delinquency sembilan puluh plus, membaik, dari satu koma empat satu persen, menjadi satu koma dua tujuh persen. Rata-rata WO Recovery per bulan, naik, dari sembilan belas koma enam, menjadi dua puluh satu koma enam miliar rupiah, dengan akumulasi dua ratus tiga puluh tujuh koma sembilan miliar rupiah sampai November. WO In delapan ratus lima puluh tiga koma tujuh miliar rupiah, di bawah budget. Dan Lor, membaik, dari empat belas persen, menjadi tujuh koma delapan persen. Seluruh angka dua ribu dua puluh enam adalah performa sampai November.",
      "s4": "Kedua. Collection Cost Optimization. Realisasi cost sampai November berada di sembilan puluh satu persen dari plan, dan cost of credit turun, dari empat koma tiga dua persen, menjadi tiga koma sembilan dua persen. Cost terealisasi sesuai plan, secara efektif dan efisien.",
      "s5": "Ketiga. Manpower Capability. Dari manager dengan KPI di bawah dua koma dua lima pada dua ribu dua puluh lima, tiga belas manager, atau enam puluh dua persen, kini membaik dan keluar dari zona merah. Data sampai September.",
      "s6": "dua ribu dua puluh enam, telah kita selesaikan. Siap menghadapi tantangan, dua ribu dua puluh tujuh.",
      "s7": "Dan kini. Key Initiatives dua ribu dua puluh tujuh. Pertama, Collection Effectiveness Transformation. Meningkatkan cara kita menagih, melalui scored allocation, datamart terpadu, segment turnaround, dan channel mix. Kedua, Recovery Resolution and Acceleration. Mempercepat pemulihan dan penyelesaian, melalui debt sale, eksekusi NPL-WO, legal action, dan optimalisasi channel penjualan aset. Ketiga, Collection Productivity and Capability Transformation. Memperkuat siapa yang mengeksekusi, dan seberapa efisien.",
      "s8": "Bersama, kita melangkah, menuju dua ribu dua puluh tujuh."
    },
    "sources": {
      "sfx": {
        "opening-hit": "elevenlabs",
        "initiatives-2027-hit": "elevenlabs",
        "whoosh": "elevenlabs",
        "riser": "elevenlabs",
        "chime": "elevenlabs",
        "logo-swell": "elevenlabs",
        "sparkle": "elevenlabs",
        "card-swell": "elevenlabs",
        "fanfare": "elevenlabs",
        "timpani-roll": "elevenlabs",
        "applause": "elevenlabs",
        "tick-run": "elevenlabs",
        "closing-whoosh-rev": "elevenlabs-api (AI, placeholder)",
        "closing-lock-creak": "elevenlabs-api (AI, placeholder)",
        "closing-lock-open": "elevenlabs-api (AI, placeholder)",
        "closing-shimmer-tail": "elevenlabs-api (AI, placeholder)",
        "closing-glint-1": "elevenlabs-api (AI, placeholder; interval minor triad)",
        "closing-glint-2": "elevenlabs-api (AI, placeholder; interval minor triad)",
        "closing-glint-3": "elevenlabs-api (AI, placeholder; interval minor triad)",
        "closing-key-fall": "elevenlabs-api (AI, placeholder)",
        "closing-key-slide": "elevenlabs-api (AI, placeholder)",
        "closing-key-turn": "elevenlabs-api (AI, placeholder)",
        "closing-panel-open": "elevenlabs-api (AI, placeholder)",
        "closing-ting-1": "elevenlabs-api (AI, placeholder; interval minor triad)",
        "closing-ting-2": "elevenlabs-api (AI, placeholder; interval minor triad)",
        "closing-ting-3": "elevenlabs-api (AI, placeholder; interval minor triad)",
        "closing-ting-chord": "elevenlabs-api (AI, placeholder; interval minor triad)",
        "closing-sub-swell": "elevenlabs-api (AI, placeholder)",
        "closing-riser": "elevenlabs-api (AI, placeholder)",
        "closing-bell-ping": "elevenlabs-api (AI, placeholder)",
        "closing-boom": "elevenlabs-api (AI, placeholder)",
        "closing-swish": "elevenlabs-api (AI, placeholder)",
        "closing-logo-chime": "elevenlabs-api (AI, placeholder)",
        "closing-end-chord": "elevenlabs-api (AI, placeholder)",
        "closing-ticks": "SINTESIS Node (placeholder; ganti SFX berlisensi)"
      },
      "music": {
        "bgm-main": "elevenlabs-music-api (satu track)"
      }
    },
    "voDur": {
      "s1": 6.792,
      "s2": 17.189,
      "s3": 57.051,
      "s4": 26.593,
      "s5": 20.872,
      "s6": 12.513,
      "s7": 44.983,
      "s8": 8.02
    },
    "chars": {
      "vo": 2875,
      "ttsSent": 1292
    },
    "voice": {
      "id": "I7sakys8pBZ1Z5f0UhT9",
      "name": "Putri Maharani (My Voices)",
      "model": "eleven_multilingual_v2"
    },
    "notes": [],
    "musicStems": [
      "assets/music/stems/stem01-open.mp3",
      "assets/music/stems/stem02-calm.mp3",
      "assets/music/stems/stem03-calm.mp3",
      "assets/music/stems/stem03-calm.mp3",
      "assets/music/stems/stem02-calm.mp3",
      "assets/music/stems/stem04-build.mp3",
      "assets/music/stems/stem05-heroic.mp3",
      "assets/music/stems/stem07-resolve.mp3"
    ],
    "musicDur": {
      "bgm-main": 207.65
    },
    "voLufsTarget": -25,
    "consistency": {
      "metrics": {
        "s1": {
          "rawDur": 5.02,
          "lufs": -23.2,
          "f0": 186,
          "rate": 9.49,
          "map": "dengan-tag"
        },
        "s2": {
          "rawDur": 15.41,
          "lufs": -27.6,
          "f0": 177.8,
          "rate": 11.27,
          "map": "dengan-tag"
        },
        "s3": {
          "rawDur": 55.25,
          "lufs": -26.3,
          "f0": 181.8,
          "rate": 11.24,
          "map": "dengan-tag"
        },
        "s4": {
          "rawDur": 24.79,
          "lufs": -28.9,
          "f0": 181.8,
          "rate": 10.55,
          "map": "dengan-tag"
        },
        "s5": {
          "rawDur": 19.07,
          "lufs": -24.3,
          "f0": 186,
          "rate": 11.67,
          "map": "dengan-tag"
        },
        "s6": {
          "rawDur": 10.71,
          "lufs": -25,
          "f0": 210.5,
          "rate": 9.76,
          "map": "dengan-tag"
        },
        "s7": {
          "rawDur": 43.18,
          "lufs": -25.7,
          "f0": 190.5,
          "rate": 11.78,
          "map": "dengan-tag"
        },
        "s8": {
          "rawDur": 6.22,
          "lufs": -23.2,
          "f0": 195.1,
          "rate": 9.58,
          "map": "-"
        }
      },
      "retried": [],
      "outliersAfter": [],
      "takes": []
    },
    "musicFit": {
      "loopSec": 17.81,
      "bpm": 94.33,
      "originalDropSec": 179
    },
    "bus": {
      "duration": 206.6,
      "sfxKept": 42,
      "sfxDropped": [
        "applause@s6:end"
      ],
      "masterGainDb": 8.2,
      "table": [
        {
          "s": "s1",
          "dur": 12.7,
          "musikTanpaVO": -23,
          "musikTermix": -25.9,
          "musikSaatVO": -31,
          "sfxSaja": -31,
          "VO": -13.8,
          "mix": -17.3,
          "status": "ok"
        },
        {
          "s": "s2",
          "dur": 18.1,
          "musikTanpaVO": -20.4,
          "musikTermix": -28.3,
          "musikSaatVO": -28.3,
          "sfxSaja": -40.5,
          "VO": -13.9,
          "mix": -13.8,
          "status": "ok"
        },
        {
          "s": "s3",
          "dur": 58,
          "musikTanpaVO": -19.4,
          "musikTermix": -27.4,
          "musikSaatVO": -27.4,
          "sfxSaja": -42.1,
          "VO": -13.8,
          "mix": -13.7,
          "status": "ok"
        },
        {
          "s": "s4",
          "dur": 27.5,
          "musikTanpaVO": -19.3,
          "musikTermix": -27.2,
          "musikSaatVO": -27.3,
          "sfxSaja": -42.2,
          "VO": -13.8,
          "mix": -13.8,
          "status": "ok"
        },
        {
          "s": "s5",
          "dur": 21.8,
          "musikTanpaVO": -17.5,
          "musikTermix": -25.4,
          "musikSaatVO": -25.5,
          "sfxSaja": -41.4,
          "VO": -13.8,
          "mix": -13.9,
          "status": "ok"
        },
        {
          "s": "s6",
          "dur": 13.3,
          "musikTanpaVO": -14.5,
          "musikTermix": -22.4,
          "musikSaatVO": -22.7,
          "sfxSaja": -37.6,
          "VO": -13.9,
          "mix": -15.4,
          "status": "ok"
        },
        {
          "s": "s7",
          "dur": 45.9,
          "musikTanpaVO": -13.6,
          "musikTermix": -21.6,
          "musikSaatVO": -21.6,
          "sfxSaja": -39.6,
          "VO": -13.8,
          "mix": -13.8,
          "status": "ok"
        },
        {
          "s": "s8",
          "dur": 9.4,
          "musikTanpaVO": -20.8,
          "musikTermix": -28.2,
          "musikSaatVO": -28.5,
          "sfxSaja": -40.1,
          "VO": -13.9,
          "mix": -14.1,
          "status": "ok"
        }
      ]
    }
  },
  "voice": {
    "_catatan": "Narator (pembacaan anugerah: berwibawa, dalam, meriah). Ganti id/speed di sini lalu: node generate-audio.mjs --only=vo && node build.mjs. id kosong = skrip berhenti. Model: eleven_multilingual_v2 saja. Pasca-proses: pitch turun <= 1 semitone (tempo tetap), EQ, de-esser, kompresor 3:1, reverb hall pendek.",
    "id": "I7sakys8pBZ1Z5f0UhT9",
    "name": "Putri Maharani (My Voices)",
    "speed": 0.85,
    "stability": 0.35,
    "similarityBoost": 0.8,
    "style": 0.55,
    "speakerBoost": true,
    "post": {
      "highpassHz": 70,
      "lowShelfDb": 3,
      "lowShelfHz": 150,
      "presenceDb": 1.5,
      "presenceHz": 3000,
      "pitchSemitones": 0.7,
      "deEsser": {
        "intensity": 0.3,
        "maxReduction": 0.5,
        "freq": 0.5
      },
      "compressor": {
        "thresholdDb": -20,
        "ratio": 3,
        "attackMs": 20,
        "releaseMs": 250,
        "makeupDb": 2
      },
      "reverb": {
        "tailSec": 1.2,
        "wet": 0.12
      }
    },
    "overrides": {
      "s2": {
        "stability": 0.55,
        "similarityBoost": 0.8,
        "style": 0.3,
        "speed": 0.9,
        "speakerBoost": true
      }
    },
    "takeB": {
      "scene": 2,
      "stability": 0.6,
      "similarityBoost": 0.8,
      "style": 0.2,
      "speed": 0.9,
      "speakerBoost": true
    }
  },
  "cocYtd": {
    "label": "COC YTD",
    "before": 4.32,
    "after": 3.92,
    "unit": "%",
    "better": "down"
  },
  "scene3": {
    "_catatan": "Urutan kartu = urutan disebut di VO (vo.txt scene 3): 30+ pertama, lalu 90+, WO Recovery, WO In, LOR.",
    "order": [
      "delq30",
      "delq90",
      "woRecovery",
      "woIn",
      "lor"
    ]
  },
  "scene5": {
    "_catatan": "Scene 5 DATA AKTUAL. Kohort = manager dengan rata-rata KPI < threshold pada Jan-Sep 2025. share = improved/recorded. Template teks memakai {t} threshold, {y} tahun pembanding, {ya} tahun 2026*, {n} improved, {p} share dibulatkan, {r} recorded, {m} missing.",
    "source": "Rekap KPI Incentive 202501-202610, rata-rata KPI per manager Jan-Sep",
    "threshold": 2.25,
    "cohort": 25,
    "recorded": 21,
    "improved": 13,
    "missing": 4,
    "notImproved": 8,
    "share": 61.9,
    "dataUntil": "September",
    "title": "Manager dengan KPI < {t} pada {y}",
    "subtitle": "Membaik dan keluar dari zona merah pada {ya}",
    "ringLabel": "Zona merah: KPI < {t}",
    "chip": "{n} manager atau sebesar {p}% membaik",
    "footnote": "*Rata-rata KPI per manager, Jan-Sep 2025 vs Jan-Sep 2026. Dari {r} manager yang tercatat di 2026; {m} manager lainnya tidak ada di data MAM 2026.",
    "notes": [
      "Denominator: 21 manager tercatat di data 2026 (kohort awal 25 manager dengan rata-rata KPI < 2,25 pada Jan-Sep 2025); 13 membaik dan kini di atas 2,25, 8 belum membaik. 4 manager tidak ada di data MAM 2026; alasannya belum diverifikasi (cek HR).",
      "PERINGATAN: jumlah manager dengan KPI < 2,25 secara keseluruhan NAIK dari 25 (dari 150 manager) pada 2025 menjadi 63 (dari 155 manager) pada 2026. Jangan menyatakan bahwa kelompok KPI rendah mengecil.",
      "Satu manager hanya sedikit di atas ambang (2,258).",
      "Rata-rata KPI nasional Jan-Sep turun dari 2,64 ke 2,37; penyebabnya belum diverifikasi."
    ]
  },
  "notes": {
    "s3": [
      "Sumber: COC 202611, sheet BFI_ALL, cutoff Nov-26, satuan Rp juta.",
      "Delinquency 30+ masih naik 0,23 pp dibanding Des 2025 (3,44% ke 3,67%), tetapi di bawah budget 3,75%.",
      "WO In (% ENR) naik dari 3,23% ke 3,49% tetapi di bawah budget 3,68%.",
      "WO Recovery YTD Rp237,9 M baru 85% dari budget YTD Rp278,6 M: jangan diklaim melampaui plan.",
      "LOR YTD 7,80%, naik tipis dari 7,44% (Okt) karena LOR bulan November 11,28%; tetap membaik dibanding Des 2025 (14,04%)."
    ],
    "s4": [
      "Sumber: COC 202611, sheet BFI_ALL, cutoff Nov-26, satuan Rp juta.",
      "Realisasi cost vs plan 90,68% (COC YTD 960.165 / budget YTD 1.058.807), tampil 91%.",
      "COC YTD 3,92% sama dengan posisi Oktober."
    ]
  }
};
