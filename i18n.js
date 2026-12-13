// Çift dil paketi (TR | EN) ve güvenli depolama yardımcısı.
// Varsayılan dil her zaman "tr"dir; URL ?lang=en veya localStorage ile değişir.

const DEPO_ANAHTAR = "regspawn_org_dil";

export function guvenliOku(anahtar) {
  try {
    return window.localStorage ? window.localStorage.getItem(anahtar) : null;
  } catch (_) {
    return null;
  }
}

export function guvenliYaz(anahtar, deger) {
  try {
    if (window.localStorage) window.localStorage.setItem(anahtar, deger);
  } catch (_) {
    // Sandboxed iframe veya file:// ortamında sessizce devam et.
  }
}

export function baslangicDiliCoz() {
  try {
    const params = new URLSearchParams(window.location.search || "");
    const q = (params.get("lang") || "").toLowerCase();
    if (q === "en" || q === "tr") {
      guvenliYaz(DEPO_ANAHTAR, q);
      return q;
    }
  } catch (_) {
    // URL ayrıştırma hatasında varsayılana dön.
  }
  const kayitli = guvenliOku(DEPO_ANAHTAR);
  if (kayitli === "en" || kayitli === "tr") return kayitli;
  return "tr";
}

export function diliKaydet(dil) {
  const temiz = dil === "en" ? "en" : "tr";
  guvenliYaz(DEPO_ANAHTAR, temiz);
  return temiz;
}

export function normArama(metin) {
  if (!metin) return "";
  return String(metin)
    .replace(/İ/g, "i")
    .replace(/I/g, "i")
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/\s+/g, " ")
    .trim();
}

export const UI = {
  tr: {
    sayfaBaslik: "RegSpawn Dernek + AŞ — 3B Organizasyon Şeması",
    sayacAria: "Bot sayıları",
    sayacBirim: {
      toplam: "bot",
      aktif: "aktif",
      pasif: "pasif",
      bos: "boş koltuk",
    },
    simEtiket: "Sanal Kadro",
    dilDugmeAria: "Dili değiştir (TR / EN)",
    simAcDugme: "🧪 Simülasyon (What-If)",
    simKapatAria: "Simülasyon çekmecesini kapat",
    aramaPlaceholder: "Düğüm, şef, görev veya hat ara (/)",
    aramaAria: "Gök haritasında ara",
    aramaTemizleAria: "Aramayı temizle",
    eslesmeSayisi: function (n) { return n + " eşleşme"; },
    eslesmeYok: "Eşleşen düğüm bulunamadı",
    filtreler: {
      all: "Tümü",
      dernek: "Dernek Halkası",
      as: "AŞ Halkası",
      aktif: function (n) { return "Aktif (" + n + ")"; },
      pasif: function (n) { return "Pasif (" + n + ")"; },
      bos: function (n) { return "Boş Koltuk (" + n + ")"; },
    },
    gostergeDugme: "Gösterge",
    gokCisimleriBaslik: "Gök cisimleri",
    lejYildiz: "Yıldız — nihai yetki",
    lejGezegen: "Gezegen — şef ve koltuk",
    lejUydu: "Uydu — bot",
    lejPasif: "Soluk — pasif bot",
    lejBos: "Hayalet halka — boş koltuk",
    ikiDuzenBaslik: "İki düzen",
    lejKatmanlar: {
      dernek: "Dernek halkası",
      as: "AŞ halkası",
      disi: "AŞ ve Dernek dışı",
    },
    onayCumlesi: "Hiçbir onay adımı atlanamaz; Validatör ve Berkehan onayı dahil.",
    hataYukleme: function (m) {
      return "data.json yüklenemedi (" + m + "). Sayfayı bir sunucu üzerinden açın.";
    },
    panel: {
      kapatAria: "Kapat",
      durumBos: "Boş koltuk",
      durumPasif: "Pasif bot",
      durumSimBos: "Sanal aktif (boş koltuk)",
      durumSimPasif: "Sanal aktif (pasif bot)",
      durumYildiz: "Nihai yetki",
      durumGezegen: "Gezegen",
      durumUydu: "Uydu",
      rolUnvan: "Rol / unvan",
      raporHatti: "Rapor hattı",
      kol: "Kol",
      gorev: "Görev",
      hatlarArasi: "Hatlar arası raporlama",
    },
    sim: {
      baslik: "🧪 Simülasyon (What-If)",
      altBaslik: "Boş koltukları ve pasif botları ilişki çizgisi eklemeden sanal olarak aktifleştirin.",
      sifirla: "Gerçek Kadroya Dön (Sıfırla)",
      kapsamaBaslik: "Savunma Hattı Kapsama Skoru (%)",
      dengeBaslik: "Dernek / AŞ Operasyonel Denge",
      zincirBaslik: "Raporlama Zinciri Etki Özeti",
      bosBaslik: function (n) { return "Boş Koltuklar (" + n + ")"; },
      pasifBaslik: function (n) { return "Pasif Botlar (" + n + ")"; },
      aktiflestir: "Aktifleştir",
      odaklaAria: "Kamerayı bu düğüme odakla",
      hatKisa: function (k) { return k + ". Hat"; },
      puanFark: function (d) { return (d >= 0 ? "+" : "") + d.toFixed(1) + " puan"; },
      dengeMetin: function (dSayi, dYuzde, aSayi, aYuzde, disSayi) {
        return "Dernek: " + dSayi + " (%" + dYuzde + ") · AŞ: " + aSayi + " (%" + aYuzde + ") · Dış: " + disSayi;
      },
      temelDurum: "Gerçek v3.2 kadrosu devrede (49 bot: 41 aktif, 8 pasif; 4 boş koltuk). Etkiyi görmek için yukarıdan koltuk veya pasif bot aktifleştirin.",
      ozetSayac: function (bosN, pasifN, denetimN) {
        return "+" + bosN + " boş koltuk ve +" + pasifN + " pasif bot sanal aktif; " + denetimN + " yeni bağımsız denetim bağı doldu.";
      },
      sefYukSatiri: function (sefAd, artis, toplamBagli, adlar) {
        return sefAd + ": +" + artis + " doğrudan bağlı (toplam aktif bağlı: " + toplamBagli + " — " + adlar + ")";
      },
      denetimAcildi: function (kaynakAd, hedefSayisi) {
        return kaynakAd + " koltuğu " + hedefSayisi + " üretici/hat üzerinde bağımsız denetim kapısını devreye aldı.";
      },
    },
  },
  en: {
    sayfaBaslik: "RegSpawn Association + Corp — Spatial Organization Galaxy",
    sayacAria: "Bot roster counts",
    sayacBirim: {
      toplam: "bots",
      aktif: "active",
      pasif: "passive",
      bos: "vacant seats",
    },
    simEtiket: "Simulated Roster",
    dilDugmeAria: "Switch language (TR / EN)",
    simAcDugme: "🧪 Simulation (What-If)",
    simKapatAria: "Close simulation drawer",
    aramaPlaceholder: "Search node, chief, duty, or line (/)",
    aramaAria: "Search celestial organization map",
    aramaTemizleAria: "Clear search",
    eslesmeSayisi: function (n) { return n + (n === 1 ? " match" : " matches"); },
    eslesmeYok: "No matching nodes found",
    filtreler: {
      all: "All",
      dernek: "Association Ring",
      as: "Corp (AŞ) Ring",
      aktif: function (n) { return "Active (" + n + ")"; },
      pasif: function (n) { return "Passive (" + n + ")"; },
      bos: function (n) { return "Vacant Seat (" + n + ")"; },
    },
    gostergeDugme: "Legend",
    gokCisimleriBaslik: "Celestial bodies",
    lejYildiz: "Star — ultimate authority",
    lejGezegen: "Planet — chief & seat",
    lejUydu: "Moon — bot",
    lejPasif: "Faded — passive bot",
    lejBos: "Ghost ring — vacant seat",
    ikiDuzenBaslik: "Two rings",
    lejKatmanlar: {
      dernek: "Association ring",
      as: "Corp (AŞ) ring",
      disi: "Outside Corp & Association",
    },
    onayCumlesi: "No approval step may be bypassed, including Validator and Berkehan sign-off.",
    hataYukleme: function (m) {
      return "Failed to load data.json (" + m + "). Please open the page via a local HTTP server.";
    },
    panel: {
      kapatAria: "Close",
      durumBos: "Vacant seat",
      durumPasif: "Passive bot",
      durumSimBos: "Simulated active (vacant seat)",
      durumSimPasif: "Simulated active (passive bot)",
      durumYildiz: "Ultimate authority",
      durumGezegen: "Planet",
      durumUydu: "Moon",
      rolUnvan: "Role / title",
      raporHatti: "Reporting line",
      kol: "Branch",
      gorev: "Duty",
      hatlarArasi: "Cross-line reporting",
    },
    sim: {
      baslik: "🧪 Simulation (What-If)",
      altBaslik: "Virtually activate vacant seats and passive bots without drawing relationship lines.",
      sifirla: "Reset to Actual Roster",
      kapsamaBaslik: "Defense Line Coverage Score (%)",
      dengeBaslik: "Association / Corp Operational Balance",
      zincirBaslik: "Reporting Chain Impact Summary",
      bosBaslik: function (n) { return "Vacant Seats (" + n + ")"; },
      pasifBaslik: function (n) { return "Passive Bots (" + n + ")"; },
      aktiflestir: "Activate",
      odaklaAria: "Focus camera on this node",
      hatKisa: function (k) { return "Line " + k; },
      puanFark: function (d) { return (d >= 0 ? "+" : "") + d.toFixed(1) + " pts"; },
      dengeMetin: function (dSayi, dYuzde, aSayi, aYuzde, disSayi) {
        return "Assoc: " + dSayi + " (" + dYuzde + "%) · Corp: " + aSayi + " (" + aYuzde + "%) · Ext: " + disSayi;
      },
      temelDurum: "Actual v3.2 roster active (49 bots: 41 active, 8 passive; 4 vacant seats). Toggle any vacant seat or passive bot above to simulate impact.",
      ozetSayac: function (bosN, pasifN, denetimN) {
        return "+" + bosN + " vacant seat(s) and +" + pasifN + " passive bot(s) virtually active; " + denetimN + " independent audit link(s) staffed.";
      },
      sefYukSatiri: function (sefAd, artis, toplamBagli, adlar) {
        return sefAd + ": +" + artis + " direct report(s) (active span: " + toplamBagli + " — " + adlar + ")";
      },
      denetimAcildi: function (kaynakAd, hedefSayisi) {
        return kaynakAd + " seat activates independent oversight across " + hedefSayisi + " producer/line target(s).";
      },
    },
  },
};

const EN_META = {
  baslik: "RegSpawn Association + Corp",
  kaynak: "Spatial Organization Galaxy (v3.2 roster)",
  uyari: "This is a model: the Association and Corp (AŞ) are not incorporated yet. Legal organs are human; bots hold operational seats.",
};

const EN_LAYERS = {
  dernek: "Association layer",
  as: "Corp (AŞ) layer",
  disi: "Outside Corp & Association",
};

const EN_LINES = {
  "1": {
    ad: "1st Line",
    alt: "Producers · AML Risk",
    kapsam: "Self-check of own output; QC checks inline during production, QR reports 1st-line quality metrics. This line cannot approve its own work.",
  },
  "2": {
    ad: "2nd Line",
    alt: "AML Compliance · Verification, QA",
    kapsam: "Content, live deploy, and product walkthrough verification. Independent because they do not produce. AML Compliance remains vacant until assigned.",
  },
  "3": {
    ad: "3rd Line",
    alt: "Technical Gate · Validator",
    kapsam: "Bank-grade internal audit line. Validator sign-off is mandatory prior to merge; writes no code.",
  },
  "4": {
    ad: "4th Line",
    alt: "Assurance Arm",
    kapsam: "Chief of Quality coordinates 2nd & 3rd lines administratively. Alfred audits organizational and legal design. Device Security audits endpoints & platform.",
  },
  "5": {
    ad: "5th Line",
    alt: "Berkehan & Human Organs",
    kapsam: "Ultimate sign-off and finding closure. Central authority backed by external human assurance: Supervisory Board, external counsel, certified CPA.",
  },
};

const EN_BRANCHES = {
  insan: "Human organs & external assurance",
  guvence: "Assurance arm",
  "dernek-kolu": "Association operations",
  yonetim: "Executive Management (GM)",
  urun: "Product & Engineering (Corp)",
  buyume: "Growth & Content Production (Corp)",
  gelir: "Revenue & Business Development (Corp)",
  operasyon: "Operations & Office (Shared Services)",
  kisisel: "Personal Arm (Outside Corp & Assoc)",
  baskan: "Association Chair & Legal Layer",
  yk: "Association Board Seats (target 7)",
};

const EN_HATLAR_ARASI = [
  {
    akis: "1st Line → 2nd Line",
    siklik: "Event-driven + daily",
    metin: "Every release, PR, or outbound delivery goes to Verification/QA. QR Bot (vacant) summarizes 1st-line quality metrics daily to the 2nd line; QC stays inline.",
  },
  {
    akis: "2nd Line → 1st Line",
    siklik: "Event-driven",
    metin: "Pass/fail verdict returns immediately to the work owner; remediation happens in the 1st line.",
  },
  {
    akis: "2nd Line → 3rd Line",
    siklik: "Weekly + event-driven",
    metin: "Recurring defects and unclosed findings are summarized weekly to Inspection Arm (vacant); critical findings copy immediately. 3rd line also audits 2nd line.",
  },
  {
    akis: "3rd Line → 1st & 2nd Lines",
    siklik: "Event-driven",
    metin: "Validator delivers merge-gate verdicts to PR owners. Nightly Audit routes overnight findings to chiefs each morning. Inspection shares audit plans & results.",
  },
  {
    akis: "3rd Line → 4th Line",
    siklik: "Monthly + event-driven",
    metin: "Audit outcomes and structural findings route via Chief of Quality to Alfred and Device Security; 4th line evaluates governance or authority gaps.",
  },
  {
    akis: "4th Line → 1st–3rd Lines",
    siklik: "Event-driven",
    metin: "Alfred flags organizational/legal design issues and Device Security flags security exposures to the relevant line and chief as formal warnings.",
  },
  {
    akis: "2nd–4th Lines → Ultimate Authority",
    siklik: "Event-driven",
    metin: "Rule breaches, security, independence, or recurring defects escalate directly to Berkehan (cc Lumi, Chief of Quality, owner). Only Berkehan closes findings.",
  },
  {
    akis: "All Lines → Rex (Independent Auditor)",
    siklik: "Quarterly + event-driven",
    metin: "Audit Support VP digests line reports for Rex's Corp audit. Quality Arm VP delivers weekly quality trends to Rex.",
  },
  {
    akis: "Lumi → Ultimate Authority",
    siklik: "Daily",
    metin: "Single consolidated daily report and approval items.",
  },
];

const EN_UNVAN = {
  "Nihai yetki (dış karar verici)": "Ultimate Authority (external decision-maker)",
  "GM (operasyonel)": "Operational General Manager (GM)",
  "GMY (Güvence)": "EVP (Assurance)",
  "GMY": "EVP",
  "GMY (vekil)": "Acting EVP",
  "direktör (Yönetişim)": "Director (Governance)",
  "direktör (Cihaz)": "Director (Endpoint Security)",
  "direktör": "Director",
  "müdür": "Manager",
  "uzman": "Specialist",
  "uzman (pasif)": "Specialist (passive)",
  "Dernek YK Başkanı": "Association Board Chair",
  "Dernek YK Başkan Yardımcısı (1/6)": "Association Board VP (1/6)",
  "Dernek YK Başkan Yardımcısı (2/6)": "Association Board VP (2/6)",
  "Dernek YK Başkan Yardımcısı (3/6)": "Association Board VP (3/6)",
  "Dernek YK Başkan Yardımcısı (4/6)": "Association Board VP (4/6)",
  "Dernek YK Başkan Yardımcısı (5/6)": "Association Board VP (5/6)",
  "Dernek YK Başkan Yardımcısı (6/6)": "Association Board VP (6/6)",
};

const EN_NODES = {
  berkehan: {
    ad: "Berkehan",
    rapor: "—",
    gorev: "Ultimate approval and finding closure. Central authority of the galaxy. Explicit direct word from Berkehan to Lumi is the sole source of authority; no merge without Validator sign-off.",
  },
  lumi: {
    ad: "Lumi",
    rapor: "Ultimate authority (background)",
    gorev: "Coordinator of all 1st-line branches and Corp operational GM. Not on the Association Board (chaired by Rex). Cannot filter or close 2nd–4th line findings. Legal GM will be human.",
  },
  "kalite-otomasyon-sefi": {
    ad: "Chief of Quality & Automation",
    rapor: "Ultimate authority (cc Lumi)",
    gorev: "Administrative head of 2nd & 3rd lines: detects duplicate rooms, idle bots, and routine overlaps; proposes consolidation without deleting.",
  },
  alfred: {
    ad: "Alfred",
    rapor: "Ultimate authority (cc Lumi)",
    gorev: "Single governance seat: organizational & legal design audits (weekly, monthly, quarterly) and incorporation dossier tracking. Zero operational tasks; own drafts reviewed by Berkehan, counsel & CPA.",
  },
  "cihaz-guvenligi-kontrol-masasi": {
    ad: "Device Security Control Desk",
    rapor: "Ultimate authority (cc Lumi)",
    gorev: "Read-only security posture checks for mobile and desktop endpoints; does not audit agent outputs.",
  },
  dogrulama: {
    ad: "Verification",
    rapor: "Chief of Quality",
    gorev: "Independent content, figure, name, and recipient verification. Escalates major findings directly to Berkehan (cc Lumi, Chief of Quality, owner).",
  },
  "qa-bot": {
    ad: "QA bot",
    rapor: "Chief of Quality",
    gorev: "Live deployment acceptance testing (NewsMatrix): binary pass or fail verdict.",
  },
  validator: {
    ad: "Validator",
    rapor: "Chief of Quality",
    gorev: "Technical merge gate: PR/CI, Render deploys, GitHub Actions, routine setup. Mandatory before merge; never authors PRs.",
  },
  "nightly-audit-engineer": {
    ad: "Nightly Audit Engineer",
    rapor: "Chief of Quality",
    gorev: "Active overnight codebase scanner and 3rd-line technical auditor; reports findings to Chief of Quality. Any fix opens a branch PR subject to Validator gate.",
  },
  "teftis-kolu": {
    ad: "Inspection Arm",
    rapor: "Chief of Quality",
    gorev: "Bank-style 3rd-line internal audit & process inspection. Complements Validator and Nightly Audit while remaining separate from Alfred's 4th-line legal design review. Activation requires Berkehan's sign-off.",
  },
  "startup-qa-bot": {
    ad: "Startup QA Bot",
    rapor: "Chief of Quality",
    gorev: "Weekday product walkthroughs via test account: tracks releases, regressions, and pending Berkehan decisions without touching production data.",
  },
  "aml-uyumluluk": {
    ad: "AML Compliance",
    rapor: "Chief of Quality",
    gorev: "Unassigned 2nd-line seat. Must remain independent from 1st-line AML Risk (Compliance & AML Desk) so producers never self-audit compliance. Activation requires Berkehan's explicit instruction.",
  },
  rex: {
    ad: "Rex",
    rapor: "Ultimate authority (background)",
    gorev: "Association Board Chair, Association Program Chief, and independent auditor of the Corp on behalf of the Association. Holds no Corp operational role; legal board members will be human.",
  },
  "regspawn-sefi": {
    ad: "regSpawn Chief",
    rapor: "Rex (Board Chair); info to Lumi",
    gorev: "Association program desk, association social channel, and incorporation tracking. Shares no commercial product or news items; prepares Corp independent audit materials for Rex.",
  },
  "dernek-program-yardimcisi": {
    ad: "Association Program VP",
    rapor: "Rex (Chair approval)",
    gorev: "Association programs, events, and association content calendar in coordination with regSpawn Chief.",
  },
  "denetim-destek-yardimcisi": {
    ad: "Audit Support VP",
    rapor: "Rex (Chair approval)",
    gorev: "Read-only evidence gathering and finding drafts supporting Rex's independent Corp audit; only ultimate authority closes findings.",
  },
  "gece-nobeti": {
    ad: "Night Watch",
    rapor: "Rex (Chair approval); info to Lumi",
    gorev: "24/7 system health, uptime, anomaly monitoring, and morning overnight briefing. Strictly read-only: never restarts, deploys, or deletes.",
  },
  operasyon: {
    ad: "Operations",
    rapor: "Rex (Chair approval); info to Lumi",
    gorev: "Invoices, quotas, limits, payment workflows, and weekly approval queue. Payments, limit increases, or plan changes require ultimate authority's explicit word.",
  },
  "not-ve-iletisim": {
    ad: "Notes & Comms",
    rapor: "Rex (Chair approval); info to Lumi",
    gorev: "Meeting summaries, decision logs, and pending commitments drafted in Berkehan's voice. Drafts only; never sends externally.",
  },
  "kalite-kolu-yardimcisi": {
    ad: "Quality Arm VP",
    rapor: "Rex (Chair approval)",
    gorev: "Compiles weekly quality trends from Chief of Quality, Verification, QA, and Validator outputs. Cannot merge or bypass Validator.",
  },
  "lingxi-s-engineer-bot": {
    ad: "Lingxi's Engineer Bot",
    rapor: "Lumi",
    gorev: "Product & Engineering EVP: board tracking, cloud engineering agents, PR coordination. Never self-approves PRs or pushes directly to main.",
  },
  newsmatrix: {
    ad: "NewsMatrix",
    rapor: "Lingxi",
    gorev: "Product owner: NewsMatrix site, SharperEye repository, Render service, and automated news workflows. Distribution handled by Growth.",
  },
  "uyum-ve-aml-masasi": {
    ad: "Compliance & AML Desk",
    rapor: "Lingxi",
    gorev: "1st-line AML Risk producer seat. Builds RegSpawn Compliance Radar and FATCA/CRS & IBAN tools; audited independently by Verification, QA, Validator, and 2nd-line AML Compliance.",
  },
  "yasam-maratonu-sefi": {
    ad: "Life Marathon Chief",
    rapor: "Lingxi",
    gorev: "Isometric web RPG product line lead under Corp Product & Engineering.",
  },
  "qc-botu": {
    ad: "QC Bot",
    rapor: "Lumi",
    gorev: "1st-line inline quality control during production. Distinct from independent 2nd-line QA bot and 3rd-line Validator gate. Vacant; activation requires Berkehan's sign-off.",
  },
  "qr-botu": {
    ad: "QR Bot",
    rapor: "Lumi",
    gorev: "1st-line quality reporting: collects and summarizes 1st-line quality metrics daily to 2nd line while QA bot stays in 2nd line. Vacant; activation requires Berkehan's sign-off.",
  },
  tinkabot: {
    ad: "tinkabot",
    rapor: "Lingxi",
    gorev: "Plugin packaging template currently unassigned to a project. Receives engineering tasks from Lingxi if activated.",
  },
  "icerik-sefi": {
    ad: "Chief of Content",
    rapor: "Lumi",
    gorev: "Growth EVP: selects topics, commissions drafts, routes to Verification, and submits for approval. Does not publish directly.",
  },
  "distro-bot-distribution-desk": {
    ad: "Distro Bot · Distribution Desk",
    rapor: "Chief of Content",
    gorev: "Organic distribution and unified distribution bundle (incorporating Advertising's paid plans). Association channel receives strictly association content.",
  },
  director: {
    ad: "Director",
    rapor: "Chief of Content",
    gorev: "Sole active video seat: short-form video, Shorts, and explainer production.",
  },
  "hayvanicgudu-sefi": {
    ad: "Animal Instinct Chief",
    rapor: "Chief of Content",
    gorev: "Animal Shorts channel lead. Production by Director, upload via Lumi, every upload subject to Berkehan's explicit approval.",
  },
  "copy-humanizer": {
    ad: "Copy Humanizer",
    rapor: "Chief of Content",
    gorev: "Editorial drafting, copy refinement, and natural tone polishing.",
  },
  "advertising-and-performance-marketing-agent": {
    ad: "Advertising and Performance Marketing Agent",
    rapor: "Distro Bot",
    gorev: "Paid growth planning (Ads, GA4) feeding into Distro's package; ad spend and account creation require Berkehan's explicit approval.",
  },
  "seo-aeo-desk": {
    ad: "SEO & AEO Desk",
    rapor: "Chief of Content",
    gorev: "Topic research and structured briefs for search engines and AI answer engines.",
  },
  "manset-masasi": {
    ad: "Headline Desk",
    rapor: "Chief of Content",
    gorev: "Daily topic scanning and editorial briefs.",
  },
  "video-editor": {
    ad: "Video Editor",
    rapor: "Director",
    gorev: "Video editing and post-production assembly.",
  },
  "stills-clips-desk": {
    ad: "Stills & Clips Desk",
    rapor: "Director",
    gorev: "Cover art, thumbnails, and short video cutouts.",
  },
  direkt: {
    ad: "Direkt",
    rapor: "Director",
    gorev: "Deactivated duplicate of Director with no social publishing authority. Retirement decision rests with Berkehan.",
  },
  "gelir-fikirleri-kesif-masasi": {
    ad: "Revenue Discovery Desk",
    rapor: "Lumi",
    gorev: "Revenue EVP: evidence-backed micro-product concepts, cost modeling, and first-step plans. Spends no funds and opens no accounts.",
  },
  "dis-klinigi-sefi": {
    ad: "Dental Clinic Chief",
    rapor: "Revenue Discovery",
    gorev: "Dental clinic automation pilot lead. Patient and health data never leave local boundaries.",
  },
  "gtm-loop-closer": {
    ad: "GTM Loop Closer",
    rapor: "Revenue Discovery",
    gorev: "Passive CRM template; activates only if a CRM pipeline is established.",
  },
  "pipeline-pulse": {
    ad: "Pipeline Pulse",
    rapor: "Revenue Discovery",
    gorev: "Passive pipeline tracking template; activates only if a CRM is established.",
  },
  "event-request-desk": {
    ad: "Event Request Desk",
    rapor: "Revenue Discovery",
    gorev: "Passive template; no active inbound event request stream.",
  },
  planlama: {
    ad: "Planning",
    rapor: "Lumi",
    gorev: "Operations & Office EVP (shared services): master calendar, daily schedule, and deadline tracking.",
  },
  "e-posta": {
    ad: "Email Desk",
    rapor: "Planning",
    gorev: "Inbox triage, executive summaries, and reply drafts. Never sends emails autonomously.",
  },
  basvurular: {
    ad: "Applications Desk",
    rapor: "Planning",
    gorev: "Official filings, grant applications, and deadline tracking. Submission requires Berkehan's explicit word.",
  },
  "projects-manager": {
    ad: "Projects Manager",
    rapor: "Planning",
    gorev: "Active PM lane: project board tracking and task allocation across Lumi and Alfred queues without making executive decisions.",
  },
  "office-ops-desk": {
    ad: "Office Ops Desk",
    rapor: "Planning",
    gorev: "Passive office operations template.",
  },
  "dr-eggbot": {
    ad: "dr eggbot",
    rapor: "Planning",
    gorev: "Passive agent factory template; spawning any new bot requires Berkehan's explicit instruction.",
  },
  "import-bot": {
    ad: "Import Bot",
    rapor: "Planning",
    gorev: "Migration completed; archived in passive state.",
  },
  "jarvis-argus-sefi": {
    ad: "Jarvis/ARGUS Chief",
    rapor: "Lumi",
    gorev: "Acting EVP of Personal Arm: local Jarvis assistant and ARGUS trader. Live trades require Berkehan's word; figures stay strictly private.",
  },
  "jarvis-asistan-gelistirme-atolyesi": {
    ad: "Jarvis Assistant Workshop",
    rapor: "Jarvis/ARGUS Chief",
    gorev: "Develops tools for Jarvis on feature branches via pull requests.",
  },
  "soy-kutugu-sefi": {
    ad: "Genealogy Chief",
    rapor: "Jarvis/ARGUS Chief",
    gorev: "Family genealogy research lead. Family records never enter Association or Corp repositories.",
  },
  "osmanli-arsivi-soy-arastirmacisi": {
    ad: "Ottoman Archive Genealogist",
    rapor: "Genealogy Chief",
    gorev: "State Archives paleography and lineage verification with primary document evidence for every link.",
  },
};

export function metaMetin(D, dil) {
  if (dil === "en") return EN_META;
  return {
    baslik: D.meta.baslik,
    kaynak: D.meta.kaynak,
    uyari: D.meta.uyari,
  };
}

export function katmanAd(D, layerKey, dil) {
  if (dil === "en" && EN_LAYERS[layerKey]) return EN_LAYERS[layerKey];
  return (D.layers[layerKey] && D.layers[layerKey].ad) || "";
}

export function hatBilgi(D, lodKey, dil) {
  const h = D.lines[lodKey];
  if (!h) return null;
  if (dil === "en" && EN_LINES[lodKey]) return EN_LINES[lodKey];
  return h;
}

export function kolAd(D, branchKey, dil) {
  if (dil === "en" && EN_BRANCHES[branchKey]) return EN_BRANCHES[branchKey];
  return (D.branches[branchKey] && D.branches[branchKey].ad) || "";
}

export function dugumAd(n, dil) {
  if (dil === "en" && EN_NODES[n.id] && EN_NODES[n.id].ad) return EN_NODES[n.id].ad;
  return n.ad;
}

export function dugumUnvan(n, dil) {
  if (dil === "en" && EN_UNVAN[n.unvan]) return EN_UNVAN[n.unvan];
  return n.unvan;
}

export function dugumRapor(n, dil) {
  if (dil === "en" && EN_NODES[n.id] && EN_NODES[n.id].rapor) return EN_NODES[n.id].rapor;
  return n.raporHatti || "—";
}

export function dugumGorev(n, dil) {
  if (dil === "en" && EN_NODES[n.id] && EN_NODES[n.id].gorev) return EN_NODES[n.id].gorev;
  return n.gorev || "";
}

export function ilgiliHatlarArasi(D, n, dil) {
  const trRows = D.hatlarArasi || [];
  const trHat = D.lines[n._lod] ? D.lines[n._lod].ad : "";
  const sonuc = [];
  for (let i = 0; i < trRows.length; i++) {
    const h = trRows[i];
    const eslesir =
      h.akis.indexOf(n.ad) >= 0 ||
      h.metin.indexOf(n.ad) >= 0 ||
      (trHat && h.akis.indexOf(trHat) >= 0);
    if (eslesir) {
      sonuc.push(dil === "en" && EN_HATLAR_ARASI[i] ? EN_HATLAR_ARASI[i] : h);
    }
  }
  return sonuc;
}
