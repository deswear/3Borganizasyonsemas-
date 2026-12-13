#!/usr/bin/env python3
"""Çalışma anı ve v3.3 E2E testi. playwright + chromium gerekir; klasörü kendisi sunar.
Sayaçlar data.json'dan gelir. Kenar çizilmez. Üç kod ikonu yerinde, diğerlerinde yok.
Arama (/), filtre çipleri, Fly-To odaklama, What-If boş koltuk/pasif bot simülasyonu ve TR <-> EN geçişi doğrulanır."""
import asyncio, copy, functools, http.server, json, os, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.abspath(__file__))

def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    h.log_message = lambda *a, **k: None
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s

def hesapla(D):
    t = dict(toplam=0, aktif=0, pasif=0, bos=0)
    for n in D["nodes"]:
        b = n.get("botlar")
        if b:
            t["toplam"] += b["toplam"]
            t["aktif"] += b["aktif"]
            t["pasif"] += b["pasif"]
        if n["tur"] == "bos-koltuk":
            t["bos"] += 1
    return t

async def oku(pg):
    return await pg.evaluate("""()=>Object.fromEntries([...document.querySelectorAll('#sayac [data-sayac]')].map(d=>[d.dataset.sayac, +d.querySelector('b').textContent]))""")

def izle(pg, logs):
    pg.on("console", lambda m: logs.append((m.type, m.text)) if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: logs.append(("pageerror", str(e))))
    pg.on("requestfailed", lambda r: logs.append(("requestfailed", r.url)))

async def main():
    srv = serve()
    base = f"http://127.0.0.1:{srv.server_address[1]}/index.html"
    D = json.load(open(os.path.join(ROOT, "data.json"), encoding="utf-8"))
    fail = 0
    def ok(c, m):
        nonlocal fail
        print(("GEÇTİ  " if c else "KALDI  ") + m)
        fail += (not c)
    uc = "3" + "D"
    eski = "regspawn-org-" + "3d"
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--no-sandbox", "--disable-dev-shm-usage"])
        pg = await b.new_page(viewport={"width": 1400, "height": 800})
        logs = []
        izle(pg, logs)
        await pg.goto(base)
        await pg.wait_for_selector("body[data-hazir='1']", timeout=30000)

        # 1) Temel v3.2 mimari değişmezler
        got, exp = await oku(pg), hesapla(D)
        ok(got == exp, f"gerçek data.json: ekran {got} == hesaplanan {exp}")
        ok(logs == [], f"ilk yükleme konsol/CSP hatası yok {logs}")
        body = await pg.inner_text("body")
        ok(uc not in body, "ekran metninde " + uc + " yok")
        ok(eski not in body, "ekran metninde eski depo adı yok")
        ok("Hiçbir onay adımı atlanamaz; Validatör ve Berkehan onayı dahil." in body, "onay cümlesi görünür")
        info = await pg.evaluate("""() => ({
          lines: window.__org.relationshipLines,
          edges: window.__org.edgesDrawn,
          sceneLines: window.__org.sceneLineCount(),
          svg: document.querySelectorAll('svg line').length,
          icons: [...document.querySelectorAll('.ikon')].map(e => e.dataset.icon).sort(),
          stars: window.__org.starCount
        })""")
        ok(info["lines"] == 0 and info["edges"] == 0 and info["sceneLines"] == 0 and info["svg"] == 0, f"ilişki çizgisi yok {info}")
        ok(info["icons"] == ["gece-nobeti", "not-ve-iletisim", "operasyon"], f"üç ikon {info['icons']}")
        ok(info["stars"] <= 3000, f"yıldız alanı sınırda {info['stars']}")

        await pg.evaluate("() => window.__org.sec('gece-nobeti')")
        await pg.wait_for_selector("#panel.acik .panel-ikon svg")
        ok(await pg.evaluate("() => document.querySelector('#panel .panel-ikon').dataset.icon === 'gece-nobeti'"), "Gece Nöbeti paneli ikonlu")
        await pg.evaluate("() => window.__org.sec('lumi')")
        await pg.wait_for_selector("#panel.acik h2")
        ok(await pg.evaluate("() => !document.querySelector('#panel .panel-ikon')"), "ikonu olmayan düğümde ikon yok")
        await pg.click("#panel .kapat")

        # 2) v3.3 Canlı Arama (/ kısayolu), Filtre Çipleri, Solma ve Fly-To Kamera Odaklama
        await pg.keyboard.press("/")
        odak_id = await pg.evaluate("() => document.activeElement && document.activeElement.id")
        ok(odak_id == "aramaInput", f"'/' kısayolu arama kutusuna odaklandı ({odak_id})")

        await pg.fill("#aramaInput", "Teftiş")
        eslesen_arama = await pg.evaluate("() => window.__org.eslesenler()")
        soluk_sayisi = await pg.evaluate("() => document.querySelectorAll('.et.soluk-filtre').length")
        ok("teftis-kolu" in eslesen_arama and len(eslesen_arama) <= 4 and soluk_sayisi >= 45,
           f"arama ('Teftiş') eşleşti {eslesen_arama}, eşleşmeyenler soldu ({soluk_sayisi})")

        await pg.click("#aramaTemizle")
        ok(await pg.input_value("#aramaInput") == "", "arama temizleme düğmesi çalıştı")

        cip_metinleri = await pg.evaluate("() => [...document.querySelectorAll('#filtreler .cip')].map(b => b.textContent)")
        ok(cip_metinleri == ["Tümü", "Dernek Halkası", "AŞ Halkası", "Aktif (41)", "Pasif (8)", "Boş Koltuk (4)"],
           f"altı filtre çipi doğru: {cip_metinleri}")

        await pg.click("#filtreler [data-filtre='aktif']")
        ok(await pg.evaluate("() => window.__org.eslesenler().length") == 41, "Aktif (41) filtresi tam 41 bot eşleştirdi")
        await pg.click("#filtreler [data-filtre='pasif']")
        ok(await pg.evaluate("() => window.__org.eslesenler().length") == 8, "Pasif (8) filtresi tam 8 bot eşleştirdi")
        await pg.click("#filtreler [data-filtre='bos']")
        ok(await pg.evaluate("() => window.__org.eslesenler().length") == 4, "Boş Koltuk (4) filtresi tam 4 koltuk eşleştirdi")

        once_hedef = await pg.evaluate("() => window.__org.kameraHedef().target")
        await pg.click("#aramaSonuc [data-node-id='teftis-kolu']")
        await pg.wait_for_selector("#panel.acik h2")
        await pg.wait_for_timeout(920)
        sonra_hedef = await pg.evaluate("() => window.__org.kameraHedef().target")
        panel_baslik = await pg.inner_text("#panel h2")
        hedef_fark = sum(abs(a - c) for a, c in zip(once_hedef, sonra_hedef))
        ok(panel_baslik == "Teftiş Kolu" and hedef_fark > 5.0,
           f"Fly-To kamera geçişi ve ayrıntı paneli çalıştı (panel={panel_baslik}, Δtarget={hedef_fark:.2f})")

        await pg.click("#filtreler [data-filtre='all']")

        # 3) v3.3 What-If Boş Koltuk & Pasif Bot Simülasyonu (İlişki Çizgisi Çizmeden!)
        await pg.click("#simBtn")
        await pg.wait_for_selector("#simCekmece:not([hidden])")
        temel_sim = await pg.evaluate("() => window.__org.simDurum()")
        ok(len(temel_sim["aktifIds"]) == 0 and 80.0 <= temel_sim["kapsamaSkoru"] <= 90.0,
           f"What-If başlangıç skoru hesaplandı (%{temel_sim['kapsamaSkoru']})")

        await pg.click("#simCekmece [data-sim-id='teftis-kolu']")
        await pg.click("#simCekmece [data-sim-id='aml-uyumluluk']")
        await pg.click("#simCekmece [data-sim-id='tinkabot']")

        sim_sayac = await oku(pg)
        aktif_sim = await pg.evaluate("() => window.__org.simDurum()")
        sim_cizgiler = await pg.evaluate("""() => ({
          rel: window.__org.relationshipLines,
          edges: window.__org.edgesDrawn,
          sceneLines: window.__org.sceneLineCount(),
          svgLines: document.querySelectorAll('svg line').length
        })""")
        zincir_metin = await pg.inner_text("#simZincirListe")
        denge_metin = await pg.inner_text("#simDengeMetin")

        ok(sim_sayac == {"toplam": 51, "aktif": 44, "pasif": 7, "bos": 2},
           f"What-If sanal aktivasyon sayaçları doğru {sim_sayac}")
        ok(aktif_sim["kapsamaSkoru"] > temel_sim["kapsamaSkoru"] and aktif_sim["fark"] > 0,
           f"Savunma Hattı Kapsama Skoru yükseldi: %{temel_sim['kapsamaSkoru']} -> %{aktif_sim['kapsamaSkoru']} (+{aktif_sim['fark']})")
        ok("Dernek:" in denge_metin and "AŞ:" in denge_metin and "Kalite & Otomasyon Şefi" in zincir_metin,
           f"Operasyonel Denge ve Raporlama Zinciri Etki Özeti canlı güncellendi")
        ok(sim_cizgiler == {"rel": 0, "edges": 0, "sceneLines": 0, "svgLines": 0},
           f"What-If sırasında 3B sahnede kesinlikle ilişki çizgisi çizilmedi {sim_cizgiler}")

        await pg.click("#simSifirlaBtn")
        sifir_sayac = await oku(pg)
        ok(sifir_sayac == exp, f"Gerçek Kadroya Dön (Sıfırla) ile orijinal 49/41/8/4 kadrosuna dönüldü {sifir_sayac}")

        # 4) v3.3 TR <-> EN Çift Dil Paketi
        await pg.click("#dilBtn")
        html_lang = await pg.get_attribute("html", "lang")
        en_body = await pg.inner_text("body")
        en_cipler = await pg.evaluate("() => [...document.querySelectorAll('#filtreler .cip')].map(b => b.textContent)")
        ok(html_lang == "en", f"dil düğmesi html lang='en' yaptı ({html_lang})")
        ok("No approval step may be bypassed, including Validator and Berkehan sign-off." in en_body, "İngilizce onay cümlesi görünür")
        ok(en_cipler == ["All", "Association Ring", "Corp (AŞ) Ring", "Active (41)", "Passive (8)", "Vacant Seat (4)"],
           f"İngilizce filtre çipleri doğru: {en_cipler}")
        ok(uc not in en_body and eski not in en_body, "İngilizce ekranda da yasaklı kısaltma/depo adı yok")

        await pg.click("#dilBtn")
        tr_lang = await pg.get_attribute("html", "lang")
        tr_body = await pg.inner_text("body")
        ok(tr_lang == "tr" and "Hiçbir onay adımı atlanamaz; Validatör ve Berkehan onayı dahil." in tr_body,
           "EN -> TR geri geçişi Türkçe onay cümlesini geri getirdi")
        ok(logs == [], f"E2E etkileşimleri boyunca konsol/CSP/pageerror sıfır {logs}")
        await pg.close()

        # 5) ?lang=en URL parametresiyle doğrudan İngilizce açılış testi
        pg_en = await b.new_page(viewport={"width": 1280, "height": 760})
        logs_en = []
        izle(pg_en, logs_en)
        await pg_en.goto(base + "?lang=en")
        await pg_en.wait_for_selector("body[data-hazir='1']", timeout=30000)
        ok(await pg_en.get_attribute("html", "lang") == "en", "?lang=en parametresi doğrudan İngilizce açıldı")
        ok("No approval step may be bypassed, including Validator and Berkehan sign-off." in await pg_en.inner_text("#onay"),
           "?lang=en onay cümlesi İngilizce")
        ok(logs_en == [], f"?lang=en açılışında konsol/CSP hatası yok {logs_en}")
        await pg_en.close()

        # 6) Değiştirilmiş data.json dinamik sayaç testi
        D2 = copy.deepcopy(D)
        D2["nodes"].append(dict(id="test-pasif", ad="Test Pasif", layer="as", branch="urun", tur="bot", unvan="uzman (pasif)", rank=4, lod=None, pasif=True,
                                raporHatti="Lingxi", gorev="test", botlar=dict(toplam=1, aktif=0, pasif=1)))
        D2["nodes"].append(dict(id="test-bos", ad="Test Boş", layer="dernek", branch="yk", tur="bos-koltuk", unvan="Üye", rank=4, lod="5", raporHatti="-", gorev="test"))
        pg2 = await b.new_page(viewport={"width": 1400, "height": 800})
        logs2 = []
        izle(pg2, logs2)
        async def rota(route):
            await route.fulfill(status=200, content_type="application/json", body=json.dumps(D2))
        await pg2.route("**/data.json", rota)
        await pg2.goto(base)
        await pg2.wait_for_selector("body[data-hazir='1']", timeout=30000)
        got2, exp2 = await oku(pg2), hesapla(D2)
        ok(got2 == exp2 and got2 != exp, f"değiştirilmiş veri: ekran {got2} == hesaplanan {exp2} (gerçekten değişti: {got2 != exp})")
        ok(logs2 == [], f"değiştirilmiş veri konsol/CSP hatası yok {logs2}")
        await b.close()
    srv.shutdown()
    sys.exit(1 if fail else 0)

asyncio.run(main())
