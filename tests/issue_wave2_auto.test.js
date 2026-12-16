const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

test("data.json and structure.json data integrity", () => {
  const data = JSON.parse(fs.readFileSync("data.json", "utf8"));
  const structure = JSON.parse(fs.readFileSync("structure.json", "utf8"));
  assert.ok(Array.isArray(data.nodes) && data.nodes.length >= 40);
  assert.equal(data.layers.dernek.ad, structure.layers.dernek.ad);
  const nodeIds = new Set(data.nodes.map((n) => n.id));
  for (const link of data.links) {
    assert.ok(nodeIds.has(link.kaynak), `Missing source node: ${link.kaynak}`);
    assert.ok(nodeIds.has(link.hedef), `Missing target node: ${link.hedef}`);
  }
});

test("i18n normalization and language fallback integrity", async () => {
  const i18n = await import("../i18n.js");
  assert.equal(i18n.normArama("İSMAİL ÖÇĞŞÜ"), "ismail ocgsu");
  assert.equal(i18n.diliKaydet("en"), "en");
  assert.equal(i18n.diliKaydet("unknown"), "tr");
  assert.ok(i18n.UI.tr.onayCumlesi.includes("Hiçbir onay adımı atlanamaz"));
  assert.ok(i18n.UI.en.onayCumlesi.includes("No approval step may be bypassed"));
});

test("i18n node localization helper mapping", async () => {
  const i18n = await import("../i18n.js");
  const data = JSON.parse(fs.readFileSync("data.json", "utf8"));
  const lumiNode = data.nodes.find((n) => n.id === "lumi");
  assert.ok(lumiNode);
  assert.equal(i18n.dugumAd(lumiNode, "tr"), "Lumi");
  assert.ok(typeof i18n.dugumGorev(lumiNode, "tr") === "string");
  assert.ok(typeof i18n.dugumGorev(lumiNode, "en") === "string");
});
