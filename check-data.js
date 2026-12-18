#!/usr/bin/env node
// Statik kontrol: node check-data.js
// v3.2 kadro: 49 bot, 41 aktif, 8 pasif, 4 boş koltuk + v3.3 CSP / SRI / güvenli DOM / i18n.
const fs = require("fs");
const crypto = require("crypto");
const D = JSON.parse(fs.readFileSync("data.json", "utf8"));
let fail = 0;
const ok = (c, m) => { console.log((c ? "GEÇTİ  " : "KALDI  ") + m); if (!c) fail++; };

const sum = (k) => D.nodes.reduce((a, n) => a + ((n.botlar && n.botlar[k]) || 0), 0);
const T = { toplam: sum("toplam"), aktif: sum("aktif"), pasif: sum("pasif"), bos: D.nodes.filter((n) => n.tur === "bos-koltuk").length };
console.log("data.json toplamları:", JSON.stringify(T));
ok(T.toplam === T.aktif + T.pasif, "toplam = aktif + pasif");
ok(T.toplam === 49 && T.aktif === 41 && T.pasif === 8 && T.bos === 4, "v3.2 kadro 49 / 41 / 8 / 4");
ok(D.nodes.filter((n) => n.tur === "bot").every((n) => n.botlar && n.botlar.toplam === 1), "her bot düğümü tek bot sayılır");
ok(D.nodes.filter((n) => n.tur === "bos-koltuk").every((n) => !n.botlar), "boş koltuklar bot sayısına girmez");
ok(D.nodes.filter((n) => n.pasif).every((n) => n.botlar && n.botlar.pasif === 1), "pasif düğümler pasif sayılır");
const pasif = D.nodes.filter((n) => n.pasif).map((n) => n.ad).sort();
ok(JSON.stringify(pasif) === JSON.stringify(["Direkt", "Event Request Desk", "GTM Loop Closer", "Import Bot", "Office Ops Desk", "Pipeline Pulse", "dr eggbot", "tinkabot"]), "sekiz pasif bot");
const bos = D.nodes.filter((n) => n.tur === "bos-koltuk").map((n) => n.ad + "@" + n.lod).sort();
ok(JSON.stringify(bos) === JSON.stringify(["AML Uyumluluk@2", "QC botu@1", "QR botu@1", "Teftiş Kolu@3"]), "dört boş koltuk ve hatları");
const vps = ["Dernek Program Yardımcısı", "Denetim Destek Yardımcısı", "Gece Nöbeti", "Operasyon", "Not ve İletişim", "Kalite Kolu Yardımcısı"];
ok(vps.every((ad) => D.nodes.some((n) => n.ad === ad && n.raporId === "rex" && n.tur === "bot")), "Rex'in altı başkan yardımcısı dolu");

const ids = new Set(D.nodes.map((n) => n.id));
ok(D.links.every((l) => ids.has(l.kaynak) && ids.has(l.hedef)), "tüm bağlantı uçları var olan düğümler");
ok(D.links.every((l) => l.tip === "dikey" || l.tip === "yatay"), "yalnızca iki bağlantı türü: dikey, yatay");
ok(!D.links.some((l) => l.inferred), "inferred kenar yok");
const yasak = new Set([
  "lingxi-s-engineer-bot|icerik-sefi",
  "icerik-sefi|gelir-fikirleri-kesif-masasi",
  "gelir-fikirleri-kesif-masasi|planlama",
  "regspawn-sefi|lingxi-s-engineer-bot",
  "newsmatrix|distro-bot-distribution-desk",
  "distro-bot-distribution-desk|regspawn-sefi",
  "hayvanicgudu-sefi|director",
  "hayvanicgudu-sefi|lumi",
  "e-posta|regspawn-sefi",
  "basvurular|regspawn-sefi",
  "lingxi-s-engineer-bot|kisisel",
]);
ok(!D.links.some((l) => yasak.has(l.kaynak + "|" + l.hedef)), "görev metninden çıkarılan 11 kenar yok");
ok(Array.isArray(D.hatlarArasi) && D.hatlarArasi.length >= 9, "hatlar arası raporlama metin olarak duruyor");

const ikonlar = D.nodes.filter((n) => n.icon);
ok(ikonlar.length === 3, "tam üç düğümde ikon var");
ok(ikonlar.map((n) => n.icon).sort().join() === "gece-nobeti,not-ve-iletisim,operasyon", "ikonlar Gece Nöbeti, Operasyon, Not ve İletişim");
ok(D.nodes.filter((n) => !n.icon).length === D.nodes.length - 3, "diğer düğümlerde ikon yok");
ok(ikonlar.every((n) => n.icon === n.id && !/[./]/.test(n.icon)), "ikon alanı dosya yolu değil");

function walk(v, keys, strs) {
  if (typeof v === "string") strs.push(v);
  else if (Array.isArray(v)) v.forEach((x) => walk(x, keys, strs));
  else if (v && typeof v === "object") {
    for (const k of Object.keys(v)) {
      keys.push(k);
      walk(v[k], keys, strs);
    }
  }
}
const keys = [], strs = [];
walk(D, keys, strs);
const joined = strs.join("\n");
ok(!keys.some((k) => /^(kimlik|uuid|botId)$/i.test(k)), "kimlik / uuid alanı yok");
ok(!/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(joined), "UUID yok");
ok(!/(?<![#\w])(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{8}\b/i.test(joined), "8 karakterlik kimlik yok");
ok(!new RegExp("ID-" + "SILINDI").test(joined), "silinmiş kimlik işareti yok");
ok(!/\d+\s*bot/i.test(joined), "metinde sabit bot sayısı yok");

const html = fs.readFileSync("index.html", "utf8");
const sabit = html.match(/>\s*(42|34)\s*<|"(42|34)"|\b(42|34)\s+bot\b|toplam\s*[:=]\s*[1-9]\d*/g);
ok(!sabit, "index.html içinde sabit yazılmış 42/34 ya da toplam sayısı yok" + (sabit ? " -> " + sabit.join(" | ") : ""));
ok(/integrity="sha384-[A-Za-z0-9+/=]+"/.test(html) && /crossorigin="anonymous"/.test(html), "yerel betikte SRI ve crossorigin var");
ok(!/unpkg|jsdelivr|cdn\./i.test(html), "CDN yok");
ok(/src="galaxy\.js"/.test(html), "çizim yerel galaxy.js");
ok(!/\/workspace|file:\/\/|C:\\/.test(html), "index.html içinde mutlak yol yok");
ok(/fetch\("data\.json"/.test(fs.readFileSync("galaxy.js", "utf8")), "veri göreli yoldan (data.json) okunuyor");

const uiDosya = ["index.html", "galaxy.js", "icons.js", "i18n.js", "README.md"];
const ucD = "3" + "D";
const eski = "regspawn-org-" + "3d";
for (const f of uiDosya) {
  const t = fs.readFileSync(f, "utf8");
  ok(!t.includes(ucD), f + " içinde " + ucD + " yok");
  ok(!t.includes(eski), f + " içinde eski depo adı yok");
}

const sums = fs.readFileSync("vendor/three/SHA384SUMS", "utf8").trim().split("\n");
let sumFail = 0;
for (const line of sums) {
  const m = line.match(/^(\S+)\s+(.+)$/);
  if (!m) { sumFail++; continue; }
  const digest = crypto.createHash("sha384").update(fs.readFileSync(m[2])).digest("base64");
  if (digest !== m[1]) sumFail++;
}
ok(sumFail === 0 && sums.length > 5, "vendor sha384 doğrulandı (" + sums.length + " dosya)");

for (const jsDosya of ["galaxy.js", "icons.js", "i18n.js"]) {
  const d384 = crypto.createHash("sha384").update(fs.readFileSync(jsDosya)).digest("base64");
  ok(html.includes("sha384-" + d384), jsDosya + " SRI dosyayla aynı");
}

// v3.3 CSP, güvenli DOM, .nojekyll, Pages URL ve i18n kontrolleri
ok(fs.existsSync(".nojekyll"), ".nojekyll mevcut");
const readme = fs.readFileSync("README.md", "utf8");
const eskiPages = "berkehanbudak1-byte.github.io/regspawn-org-3b";
const yeniPages = "https://deswear.github.io/orbital-governance-3d/";
ok(readme.includes(yeniPages) && !readme.includes(eskiPages), "README.md güncel deswear Pages adresini kullanıyor");
ok(html.includes(yeniPages) && !html.includes(eskiPages), "index.html güncel deswear canonical adresini kullanıyor");

const cspMatch = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
ok(!!cspMatch, "index.html içinde Content-Security-Policy meta etiketi var");
const csp = cspMatch ? cspMatch[1] : "";
ok(
  csp.includes("default-src 'none'") &&
  csp.includes("base-uri 'none'") &&
  csp.includes("form-action 'none'") &&
  !/unsafe-inline|unsafe-eval/i.test(csp),
  "CSP katı: default-src/base-uri/form-action 'none', unsafe-inline ve unsafe-eval yok"
);

const normHtml = html.replace(/\r\n/g, "\n");
const styleBlocks = [...normHtml.matchAll(/<style>([\s\S]*?)<\/style>/g)];
const inlineScripts = [...normHtml.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)];
ok(
  styleBlocks.length > 0 &&
  styleBlocks.every((m) => csp.includes("'sha256-" + crypto.createHash("sha256").update(m[1], "utf8").digest("base64") + "'")),
  "tüm satır içi <style> blokları LF-normalize SHA-256 CSP özetiyle eşleşiyor"
);
ok(
  inlineScripts.length > 0 &&
  inlineScripts.every((m) => csp.includes("'sha256-" + crypto.createHash("sha256").update(m[1], "utf8").digest("base64") + "'")),
  "tüm satır içi <script> blokları LF-normalize SHA-256 CSP özetiyle eşleşiyor"
);

ok(!/\son[a-z]+\s*=/i.test(html), "index.html içinde satır içi on*= olay özniteliği yok");
ok(!/\sstyle\s*=/i.test(html), "index.html içinde satır içi style= özniteliği yok");

const tehlikeliDom = /\b(innerHTML|outerHTML|insertAdjacentHTML)\b|document\.write\s*\(|\beval\s*\(|new\s+Function\b/;
for (const kodDosya of ["index.html", "galaxy.js", "icons.js", "i18n.js"]) {
  const icerik = fs.readFileSync(kodDosya, "utf8");
  ok(!tehlikeliDom.test(icerik), kodDosya + " içinde innerHTML/outerHTML/eval/new Function yok");
}

const galText = fs.readFileSync("galaxy.js", "utf8");
ok(!/\b(LineSegments|LineLoop|LineBasicMaterial|LineDashedMaterial)\b|THREE\.Line\b/.test(galText), "galaxy.js içinde THREE.Line / LineSegments çizimi yok");

const i18nText = fs.readFileSync("i18n.js", "utf8");
ok(/try\s*\{[\s\S]*?localStorage[\s\S]*?\}\s*catch/.test(i18nText), "i18n.js localStorage erişimi try/catch korumalı");
ok(i18nText.includes("Hiçbir onay adımı atlanamaz; Validatör ve Berkehan onayı dahil."), "i18n.js Türkçe onay cümlesini birebir koruyor");
ok(i18nText.includes("No approval step may be bypassed, including Validator and Berkehan sign-off."), "i18n.js İngilizce onay cümlesini içeriyor");

function rasterVar(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => /\.(webp|png|jpe?g|gif)$/i.test(f));
}
ok(rasterVar("assets/icons").length === 0, "assets/icons altında raster yok");
ok(!/webp|image\/png|\.png|\.jpe?g/i.test(fs.readFileSync("icons.js", "utf8")), "ikon üreteci raster istemiyor");

const dosyalar = ["index.html", "galaxy.js", "icons.js", "i18n.js", "data.json", "structure.json", "build-data.js", "check-data.js", "runtime_test.py", "README.md"].filter((f) => fs.existsSync(f));
const kalip = {
  "UUID": /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i,
  "8 karakterlik kimlik": /(?<![#\w])(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{8}\b/i,
  "e-posta": /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}\b/,
  "telefon": /(\+90|\b0)\s?\(?[1-9]\d{2}\)?[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}\b|\+\d{1,3}[\s-]?\d{2,4}[\s-]?\d{3}[\s-]?\d{2,4}/,
  "11 haneli sayı (TC no)": /(?<!\d)\d{11}(?!\d)/,
  "silinmiş-kimlik işareti": new RegExp("ID-" + "SILINDI"),
  "sosyal hesap (@ad)": /(^|[\s"'(>])@(?!font-face\b|media\b|import\b|keyframes\b|supports\b)[A-Za-z0-9_]{3,}/,
  "şifre/anahtar/token": /(password|passwd|api[_-]?key|secret|token)\s*[:=]\s*\S+|sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}/i,
  "banka verisi": new RegExp("\\bI" + "NG\\b"),
  "IBAN": /\bTR\d{2}\s?\d{4}/,
};
for (const f of dosyalar) {
  const t = fs.readFileSync(f, "utf8");
  const bulunan = Object.entries(kalip).filter(([, re]) => re.test(t)).map(([k]) => k);
  ok(bulunan.length === 0, `kişisel veri taraması: ${f}` + (bulunan.length ? " -> " + bulunan.join(", ") : ""));
}
process.exit(fail ? 1 : 0);
