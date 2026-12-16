const test = require("node:test");
const assert = require("node:assert/strict");

function storage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => { data[key] = String(value); },
  };
}

test("baslangicDiliCoz URL dilini önceliklendirir ve geçersiz değerde kayıtlı dili korur", async () => {
  const i18n = await import("../i18n.js");
  const localStorage = storage({ regspawn_org_dil: "tr" });
  global.window = { location: { search: "?lang=EN" }, localStorage };
  assert.equal(i18n.baslangicDiliCoz(), "en");
  assert.equal(localStorage.getItem("regspawn_org_dil"), "en");

  global.window = {
    location: { search: "?lang=de" },
    localStorage: storage({ regspawn_org_dil: "en" }),
  };
  assert.equal(i18n.baslangicDiliCoz(), "en");
});

test("baslangicDiliCoz depolama hatasında güvenli varsayılana döner", async () => {
  const i18n = await import("../i18n.js");
  global.window = {
    location: { search: "" },
    get localStorage() { throw new Error("blocked"); },
  };
  assert.equal(i18n.baslangicDiliCoz(), "tr");
});

test("yerelleştirme yardımcıları eksik girdileri güvenli biçimde döndürür", async () => {
  const i18n = await import("../i18n.js");
  const data = {
    meta: { baslik: "Başlık", kaynak: "Kaynak", uyari: "Uyarı" },
    layers: {},
    lines: {},
    branches: {},
    hatlarArasi: [],
  };
  assert.deepEqual(i18n.metaMetin(data, "tr"), data.meta);
  assert.equal(i18n.katmanAd(data, "missing", "tr"), "");
  assert.equal(i18n.kolAd(data, "missing", "en"), "");
  assert.equal(i18n.hatBilgi(data, "missing", "tr"), null);
  assert.deepEqual(i18n.ilgiliHatlarArasi(data, { ad: "x", _lod: "missing" }, "tr"), []);
});
