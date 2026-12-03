#!/usr/bin/env node
// Satuan: nilai mentah ditulis dalam Rp M (miliar) dengan desimal (mis. 960.165 juta = 960,165 M).
// node verify-data.mjs -> hitung ulang nilai turunan dari nilai mentah (data.json > *.raw) dan bandingkan dengan nilai tampil.
import { readFileSync } from "node:fs";
const d = JSON.parse(readFileSync("data.json", "utf8"));
const rows = []; const chk = (nama, hitung, tampil, tol) => rows.push({ nama, hitung: +hitung.toFixed(4), tampil, beda: Math.abs(hitung - tampil) <= tol ? "sama" : "BERBEDA" });
const wr = d.woRecovery.raw, b = wr.beforeSum / wr.beforeMonths, a = wr.afterSum / wr.afterMonths;
chk("WO Recovery 2025 (234,845/12, Rp M)", b, d.woRecovery.before, 0.05);
chk("WO Recovery 2026 (237,889/11, Rp M)", a, d.woRecovery.after, 0.05);
chk("WO Recovery kenaikan % (dari mentah)", (a / b - 1) * 100, d.woRecovery.chip.value, 0.05);
chk("WO Recovery YTD Rp M", wr.afterSum, d.woRecovery.sub.value, 0.05);
chk("WO Recovery YTD / budget YTD %", (wr.afterSum / wr.budgetYtd) * 100, 85, 0.5);
chk("WO In nominal YTD Rp M (853,656)", d.woIn.raw.ytd, d.woIn.sub.value, 0.05);
chk("Realisasi cost vs plan % (960.165/1.058.807)", (d.costVsPlan.raw.coc / d.costVsPlan.raw.budgetYtd) * 100, d.costVsPlan.after, 0.005);
chk("COC YTD Rp M (960,165)", d.costVsPlan.raw.coc, d.costVsPlan.sub.v1, 0.05);
chk("Budget YTD Rp M (1.058,807)", d.costVsPlan.raw.budgetYtd, d.costVsPlan.sub.v2, 0.05);
chk("Delinquency 30+ selisih pp", d.delq30.after - d.delq30.before, 0.23, 0.005);
chk("Delinquency 90+ selisih pp", d.delq90.before - d.delq90.after, 0.14, 0.005);
chk("LOR selisih pp", d.lor.before - d.lor.after, 6.24, 0.005);
chk("Share manager scene 5 (13/21 %)", (d.scene5.improved / d.scene5.recorded) * 100, d.scene5.share, 0.05);
console.table(rows);
if (rows.some((r) => r.beda !== "sama")) { console.log("ADA NILAI BERBEDA dari tabel"); process.exitCode = 2; } else console.log("Semua nilai turunan sesuai nilai mentah.");
