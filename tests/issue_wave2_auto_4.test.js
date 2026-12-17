const test = require("node:test");
const assert = require("node:assert/strict");

test("createIconSvg returns null for unknown icon IDs and exports valid ICON_IDS", async () => {
  const icons = await import("../icons.js");
  assert.equal(icons.createIconSvg("unknown-icon"), null);
  assert.equal(icons.createIconSvg(""), null);
  assert.deepEqual(icons.ICON_IDS, ["gece-nobeti", "operasyon", "not-ve-iletisim"]);
});

test("guvenliOku and guvenliYaz handle missing window gracefully", async () => {
  const i18n = await import("../i18n.js");
  const oldWindow = global.window;
  delete global.window;
  assert.equal(i18n.guvenliOku("test_key"), null);
  assert.doesNotThrow(() => i18n.guvenliYaz("test_key", "val"));
  global.window = oldWindow;
});

test("ilgiliHatlarArasi matches by line name or node ad", async () => {
  const i18n = await import("../i18n.js");
  const sampleData = {
    lines: { "1": { ad: "Test Line" } },
    hatlarArasi: [{ akis: "Test Line -> Audit", siklik: "Daily", metin: "Info" }]
  };
  const matchingNode = { ad: "Other Node", _lod: "1" };
  const result = i18n.ilgiliHatlarArasi(sampleData, matchingNode, "tr");
  assert.equal(result.length, 1);
  assert.equal(result[0].metin, "Info");

  const unmatchingNode = { ad: "Other Node", _lod: "99" };
  assert.deepEqual(i18n.ilgiliHatlarArasi(sampleData, unmatchingNode, "tr"), []);
});

test("metaMetin and kolAd localized fallback", async () => {
  const i18n = await import("../i18n.js");
  const data = { meta: { baslik: "TR Title", kaynak: "TR Source", uyari: "TR Warning" }, branches: { yk: { ad: "YK Kolu" } } };
  const metaTr = i18n.metaMetin(data, "tr");
  assert.equal(metaTr.baslik, "TR Title");
  const metaEn = i18n.metaMetin(data, "en");
  assert.ok(typeof metaEn.baslik === "string" && metaEn.baslik.length > 0);

  assert.equal(i18n.kolAd(data, "yk", "tr"), "YK Kolu");
  assert.equal(i18n.kolAd(data, "yk", "en"), "Association Board Seats (target 7)");
  assert.equal(i18n.kolAd(data, "missing_branch", "en"), "");
  assert.equal(i18n.kolAd(data, "missing_branch", "tr"), "");
});
