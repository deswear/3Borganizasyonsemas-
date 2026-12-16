const test = require("node:test");
const assert = require("node:assert/strict");

test("normArama handles edge cases, numbers, and whitespace", async () => {
  const i18n = await import("../i18n.js");
  assert.equal(i18n.normArama(null), "");
  assert.equal(i18n.normArama(undefined), "");
  assert.equal(i18n.normArama(42), "42");
  assert.equal(i18n.normArama("  İSTANBUL   ŞEHİR  "), "istanbul sehir");
});

test("iconSvg generates valid SVG string for valid IDs and empty for unknown", async () => {
  const icons = await import("../icons.js");
  assert.equal(icons.iconSvg("unknown-icon"), "");
  const svg = icons.iconSvg("operasyon", 128);
  assert.ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(svg.includes('width="128"'));
  assert.ok(svg.includes('id="ikoperasyon"'));
});

test("dugumRapor and dugumGorev handle missing properties safely", async () => {
  const i18n = await import("../i18n.js");
  const fallbackNode = { id: "non-existent-id", ad: "Test Node" };
  assert.equal(i18n.dugumRapor(fallbackNode, "tr"), "—");
  assert.equal(i18n.dugumGorev(fallbackNode, "tr"), "");
  assert.equal(i18n.dugumUnvan({ id: "x", unvan: "Bilinmeyen Ünvan" }, "en"), "Bilinmeyen Ünvan");
});
