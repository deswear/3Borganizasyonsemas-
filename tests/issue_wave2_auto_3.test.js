const test = require("node:test");
const assert = require("node:assert/strict");

test("normArama handles edge cases, numbers, and whitespace", async () => {
  const i18n = await import("../i18n.js");
  assert.equal(i18n.normArama(null), "");
  assert.equal(i18n.normArama(undefined), "");
  assert.equal(i18n.normArama(42), "42");
  assert.equal(i18n.normArama("  İSTANBUL   ŞEHİR  "), "istanbul sehir");
});

test("dugumRapor and dugumGorev handle missing properties safely", async () => {
  const i18n = await import("../i18n.js");
  const fallbackNode = { id: "non-existent-id", ad: "Test Node" };
  assert.equal(i18n.dugumRapor(fallbackNode, "tr"), "—");
  assert.equal(i18n.dugumGorev(fallbackNode, "tr"), "");
  assert.equal(i18n.dugumUnvan({ id: "x", unvan: "Bilinmeyen Ünvan" }, "en"), "Bilinmeyen Ünvan");
});
