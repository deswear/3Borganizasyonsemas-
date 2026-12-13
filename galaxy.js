import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { createIconSvg } from "./icons.js";
import {
  UI,
  baslangicDiliCoz,
  diliKaydet,
  normArama,
  metaMetin,
  katmanAd,
  hatBilgi,
  kolAd,
  dugumAd,
  dugumUnvan,
  dugumRapor,
  dugumGorev,
  ilgiliHatlarArasi,
} from "./i18n.js";

var aktifDil = baslangicDiliCoz();
document.documentElement.lang = aktifDil;

var hataKutu = document.getElementById("hata");
function hata(m) {
  hataKutu.textContent = m;
  hataKutu.style.display = "flex";
}

function elYarat(etiket, sinif, metin) {
  var e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  if (metin !== undefined && metin !== null) e.textContent = String(metin);
  return e;
}

var SVG_NS = "http://www.w3.org/2000/svg";
function svgEl(etiket, ozellikler) {
  var e = document.createElementNS(SVG_NS, etiket);
  var anahtarlar = Object.keys(ozellikler || {});
  for (var i = 0; i < anahtarlar.length; i++) {
    var k = anahtarlar[i];
    e.setAttribute(k, String(ozellikler[k]));
  }
  return e;
}

fetch("data.json", { cache: "no-cache" })
  .then(function (r) {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  })
  .then(basla)
  .catch(function (e) {
    var sozluk = UI[aktifDil] || UI.tr;
    hata(sozluk.hataYukleme(e.message));
  });

function basla(D) {
  var nodes = D.nodes;
  var byId = {};
  nodes.forEach(function (n) { byId[n.id] = n; });

  var gercekT = { toplam: 0, aktif: 0, pasif: 0, bos: 0 };
  nodes.forEach(function (n) {
    if (n.botlar) {
      gercekT.toplam += n.botlar.toplam;
      gercekT.aktif += n.botlar.aktif;
      gercekT.pasif += n.botlar.pasif;
    }
    if (n.tur === "bos-koltuk") gercekT.bos++;
  });

  var T = {
    toplam: gercekT.toplam,
    aktif: gercekT.aktif,
    pasif: gercekT.pasif,
    bos: gercekT.bos,
  };

  var simSet = new Set();
  var aktifFiltre = "all";
  var aramaMetni = "";
  var secili = null;
  var hover = null;
  var fly = null;
  var allowFit = true;

  var sy = document.getElementById("sayac");
  var sayacHucre = {};
  ["toplam", "aktif", "pasif", "bos"].forEach(function (anahtar) {
    var kutu = elYarat("div", "");
    kutu.setAttribute("data-sayac", anahtar);
    var kalin = elYarat("b", "", T[anahtar]);
    var etiket = elYarat("span", "", UI[aktifDil].sayacBirim[anahtar]);
    kutu.appendChild(kalin);
    kutu.appendChild(etiket);
    sy.appendChild(kutu);
    sayacHucre[anahtar] = { kutu: kutu, b: kalin, span: etiket };
  });

  var LAYER = {
    dernek: { y: 3.2, ang: 0.2 },
    as: { y: -4.4, ang: Math.PI * 0.97 },
    disi: { y: 0.2, ang: 2.15 },
  };
  var RENK = { dernek: 0xe4c27a, as: 0x8eb4e8, disi: 0xc5cad4 };
  var RADIUS = { 5: 16, 4: 28, 3: 40, 2: 52, 1: 66 };

  function lineKey(n) {
    if (n.id === "berkehan") return "5";
    var k = n.yerLod || n.lod;
    if (k && D.lines[String(k)]) return String(k);
    if (n.raporId === "berkehan") return "5";
    return "1";
  }

  var kids = {};
  nodes.forEach(function (n) {
    if (n.raporId && n.raporId !== n.id && byId[n.raporId]) {
      (kids[n.raporId] = kids[n.raporId] || []).push(n);
    }
  });

  function kindOf(n) {
    if (n.id === "berkehan") return "yildiz";
    if (n.tur === "bos-koltuk") return "hayalet";
    if (n.tur === "insan" || n.tur === "tuzel" || n.tur === "kisisel") return "gezegen";
    if (n.rank != null && n.rank <= 2) return "gezegen";
    if (kids[n.id] && kids[n.id].length) return "gezegen";
    return "uydu";
  }

  nodes.forEach(function (n) {
    n._kind = kindOf(n);
    n._lod = lineKey(n);
    n._pos = new THREE.Vector3();
    n._eslesir = true;
  });

  function aramaIndeksiKur() {
    nodes.forEach(function (n) {
      var ust = n.raporId && byId[n.raporId] ? byId[n.raporId] : null;
      var hatTr = hatBilgi(D, n._lod, "tr");
      var hatEn = hatBilgi(D, n._lod, "en");
      var parcalar = [
        n.ad,
        dugumAd(n, "en"),
        n.unvan,
        dugumUnvan(n, "en"),
        n.raporHatti,
        dugumRapor(n, "en"),
        ust ? ust.ad : "",
        ust ? dugumAd(ust, "en") : "",
        n.gorev,
        dugumGorev(n, "en"),
        hatTr ? hatTr.ad + " " + hatTr.alt : "",
        hatEn ? hatEn.ad + " " + hatEn.alt : "",
        "hat " + n._lod,
        "line " + n._lod,
        kolAd(D, n.branch, "tr"),
        kolAd(D, n.branch, "en"),
        katmanAd(D, n.layer, "tr"),
        katmanAd(D, n.layer, "en"),
      ];
      n._arama = normArama(parcalar.join(" "));
    });
  }
  aramaIndeksiKur();

  var rings = {};
  nodes.forEach(function (n) {
    if (n._kind === "uydu" || n._kind === "yildiz") return;
    var key = (n.layer || "as") + "|" + n._lod;
    (rings[key] = rings[key] || []).push(n);
  });
  Object.keys(rings).forEach(function (key) {
    var arr = rings[key];
    arr.sort(function (a, b) {
      return (a.branch || "").localeCompare(b.branch || "") || a.ad.localeCompare(b.ad, "tr");
    });
    var layer = arr[0].layer || "as";
    var L = LAYER[layer] || LAYER.as;
    var line = key.split("|")[1];
    var R = RADIUS[line] || 66;
    if (layer === "as") R += 8;
    if (layer === "disi") R = 92;
    arr.forEach(function (n, i) {
      var sweep = Math.min(Math.PI * 1.35, 0.42 * Math.max(arr.length, 1));
      var a = L.ang + (arr.length === 1 ? 0 : (i / (arr.length - 1) - 0.5) * sweep);
      n._pos.set(Math.cos(a) * R, L.y, Math.sin(a) * R);
      n._ring = { R: R, y: L.y, layer: layer };
    });
  });

  var moonGroups = {};
  nodes.forEach(function (n) {
    if (n._kind !== "uydu") return;
    var parent = n.raporId && byId[n.raporId] && byId[n.raporId]._pos ? n.raporId : "";
    (moonGroups[parent] = moonGroups[parent] || []).push(n);
  });
  Object.keys(moonGroups).forEach(function (key) {
    var arr = moonGroups[key];
    arr.sort(function (a, b) { return a.ad.localeCompare(b.ad, "tr"); });
    var parent = key && byId[key];
    var rm = 4.4 + arr.length * 0.38;
    arr.forEach(function (n, i) {
      var a = (i / arr.length) * Math.PI * 2 + 0.4;
      if (parent) {
        n._orbit = { p: parent._pos, a: a, rm: rm, w: 0.18 + (i % 5) * 0.025 };
        n._pos.set(parent._pos.x + Math.cos(a) * rm, parent._pos.y + 0.35, parent._pos.z + Math.sin(a) * rm);
      } else {
        var layer = n.layer || "as";
        var L = LAYER[layer] || LAYER.as;
        var R = (RADIUS["1"] || 66) + (layer === "as" ? 8 : 0) + 6;
        n._pos.set(Math.cos(L.ang + a) * R, L.y, Math.sin(L.ang + a) * R);
      }
    });
  });

  var sahne = document.getElementById("sahne");
  var mobil = window.matchMedia("(max-width: 800px)").matches;
  var renderer = new THREE.WebGLRenderer({ antialias: !mobil, alpha: false, powerPreference: "high-performance" });
  renderer.setClearColor(0x070910, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  var pr = Math.min(window.devicePixelRatio || 1, mobil ? 1.25 : 2);
  renderer.setPixelRatio(pr);
  sahne.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(48, 1, 0.1, 2000);
  camera.position.set(52, 36, 88);
  var controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 8;
  controls.maxDistance = 1100;
  controls.target.set(0, 0, 0);
  controls.update();

  scene.add(new THREE.AmbientLight(0x9eb0c8, 0.35));
  var yildizIsik = new THREE.PointLight(0xfff1cc, 18, 220, 2);
  scene.add(yildizIsik);

  var starCount = 1800;
  var starPos = new Float32Array(starCount * 3);
  for (var i = 0; i < starCount; i++) {
    var r = 140 + Math.random() * 280;
    var th = Math.random() * Math.PI * 2;
    var ph = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    starPos[i * 3 + 1] = r * Math.cos(ph);
    starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  var starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  var dot = document.createElement("canvas");
  dot.width = dot.height = 64;
  var dg = dot.getContext("2d");
  var grd = dg.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.35, "rgba(255,255,255,0.75)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  dg.fillStyle = grd;
  dg.beginPath();
  dg.arc(32, 32, 32, 0, Math.PI * 2);
  dg.fill();
  var dotTex = new THREE.CanvasTexture(dot);
  var stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: 0xd5deea, size: 1.15, map: dotTex, transparent: true, opacity: 0.9, depthWrite: false,
  }));
  scene.add(stars);

  var dustN = 700;
  var dustPos = new Float32Array(dustN * 3);
  var dustCol = new Float32Array(dustN * 3);
  for (var d = 0; d < dustN; d++) {
    var warm = d < dustN / 2;
    var L = warm ? LAYER.dernek : LAYER.as;
    var rr = (warm ? 18 : 26) + Math.random() * (warm ? 52 : 58);
    var aa = L.ang + (Math.random() - 0.5) * 2.4;
    dustPos[d * 3] = Math.cos(aa) * rr;
    dustPos[d * 3 + 1] = L.y + (Math.random() - 0.5) * 1.6;
    dustPos[d * 3 + 2] = Math.sin(aa) * rr;
    var col = new THREE.Color(warm ? 0xe4c27a : 0x8eb4e8);
    col.multiplyScalar(0.55 + Math.random() * 0.45);
    dustCol[d * 3] = col.r; dustCol[d * 3 + 1] = col.g; dustCol[d * 3 + 2] = col.b;
  }
  var dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute("color", new THREE.BufferAttribute(dustCol, 3));
  scene.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({
    size: 0.9, map: dotTex, vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending,
  })));

  var seenRing = {};
  Object.keys(rings).forEach(function (key) {
    var sample = rings[key][0];
    if (!sample._ring) return;
    var id = sample._ring.layer + "|" + sample._ring.R.toFixed(1) + "|" + sample._ring.y.toFixed(1);
    if (seenRing[id]) return;
    seenRing[id] = 1;
    var ring = new THREE.Mesh(
      new THREE.TorusGeometry(sample._ring.R, 0.045, 8, 96),
      new THREE.MeshBasicMaterial({ color: RENK[sample._ring.layer] || 0x8899aa, transparent: true, opacity: 0.1, depthWrite: false })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = sample._ring.y;
    scene.add(ring);
  });

  var starNode = byId.berkehan;
  var starMat = new THREE.MeshBasicMaterial({ color: 0xfff3d4 });
  if (starNode) {
    var starMesh = new THREE.Mesh(new THREE.SphereGeometry(2.15, 28, 20), starMat);
    scene.add(starMesh);
    starNode._mesh = starMesh;
  }

  function etkinDurum(n) {
    if (n.tur === "bos-koltuk") return simSet.has(n.id) ? "aktif" : "bos";
    if (n.tur === "bot") {
      if (n.pasif) return simSet.has(n.id) ? "aktif" : "pasif";
      return "aktif";
    }
    return "insan";
  }

  function filtreAktifMi() {
    return aktifFiltre !== "all" || normArama(aramaMetni) !== "";
  }

  function renkOf(n) {
    var simAktif = simSet.has(n.id);
    if (n._kind === "hayalet") {
      var gc = new THREE.Color(simAktif ? (RENK[n.layer] || 0xe4c27a) : 0x8c96aa);
      if (simAktif) gc.lerp(new THREE.Color(0xffffff), 0.35);
      else gc.multiplyScalar(0.75);
      return gc;
    }
    var c = new THREE.Color(RENK[n.layer] || 0x9aa3b2);
    if (n.pasif && !simAktif) {
      c.multiplyScalar(0.38);
    } else if (simAktif) {
      c.lerp(new THREE.Color(0xffffff), 0.28);
    } else if (n._kind === "uydu") {
      c.multiplyScalar(0.82);
    }
    return c;
  }

  var dummy = new THREE["Object" + "3" + "D"]();
  function makeInst(list, geo, scaleOf) {
    if (!list.length) return null;
    var mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), list.length);
    list.forEach(function (n, i) {
      var sc = scaleOf(n);
      dummy.position.copy(n._pos);
      dummy.scale.setScalar(sc);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, renkOf(n));
      n._inst = { mesh: mesh, i: i, s: sc, baseS: sc };
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);
    return mesh;
  }

  var planets = nodes.filter(function (n) { return n._kind === "gezegen"; });
  var moons = nodes.filter(function (n) { return n._kind === "uydu"; });
  var ghosts = nodes.filter(function (n) { return n._kind === "hayalet"; });
  var planetMesh = makeInst(planets, new THREE.SphereGeometry(1, 20, 14), function () { return 1.05; });
  var moonMesh = makeInst(moons, new THREE.SphereGeometry(1, 14, 10), function (n) { return n.icon ? 0.22 : 0.46; });
  var ghostMesh = makeInst(ghosts, new THREE.TorusGeometry(1, 0.08, 8, 28), function () { return 0.95; });
  var ghostCoreMesh = null;
  if (ghosts.length) {
    ghostCoreMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 18, 14),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
      ghosts.length
    );
    ghosts.forEach(function (n, idx) {
      dummy.position.copy(n._pos);
      dummy.scale.setScalar(0.95);
      dummy.rotation.set(Math.PI / 2.4, 0.2, 0);
      dummy.updateMatrix();
      ghostMesh.setMatrixAt(n._inst.i, dummy.matrix);

      dummy.position.copy(n._pos);
      dummy.scale.setScalar(0.0001);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      ghostCoreMesh.setMatrixAt(idx, dummy.matrix);
      ghostCoreMesh.setColorAt(idx, renkOf(n));
      n._ghostCoreIdx = idx;
    });
    ghostMesh.instanceMatrix.needsUpdate = true;
    ghostCoreMesh.instanceMatrix.needsUpdate = true;
    if (ghostCoreMesh.instanceColor) ghostCoreMesh.instanceColor.needsUpdate = true;
    scene.add(ghostCoreMesh);
  }

  var etDiv = document.getElementById("etiketler");
  var overlays = nodes.map(function (n) {
    var e = elYarat(
      "div",
      "et" + (n.pasif ? " pasif" : "") + (n._kind === "hayalet" ? " bos" : ""),
      dugumAd(n, aktifDil)
    );
    etDiv.appendChild(e);
    var ik = null;
    if (n.icon) {
      ik = elYarat("div", "ikon");
      ik.setAttribute("data-icon", n.icon);
      ik.setAttribute("data-node", n.id);
      var svgNode = createIconSvg(n.icon, 128, "h");
      if (svgNode) ik.appendChild(svgNode);
      etDiv.appendChild(ik);
      ik.addEventListener("click", function (ev) {
        ev.stopPropagation();
        sec(n.id);
      });
    }
    return { n: n, e: e, ik: ik };
  });

  var pickables = [];
  if (starNode && starNode._mesh) pickables.push(starNode._mesh);
  [planetMesh, moonMesh, ghostMesh, ghostCoreMesh].forEach(function (m) {
    if (m) pickables.push(m);
  });
  var ray = new THREE.Raycaster();
  var pointer = new THREE.Vector2();
  function hitNode(ev) {
    var rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    ray.setFromCamera(pointer, camera);
    var hits = ray.intersectObjects(pickables, false);
    if (!hits.length) return null;
    var h = hits[0];
    if (h.object === (starNode && starNode._mesh)) return starNode;
    if (h.object === ghostCoreMesh) return ghosts[h.instanceId] || null;
    var list = h.object === planetMesh ? planets : h.object === moonMesh ? moons : ghosts;
    return list[h.instanceId] || null;
  }

  function paint() {
    var fAktif = filtreAktifMi();
    if (starNode) {
      var sc = new THREE.Color(0xfff3d4);
      if (fAktif && !starNode._eslesir) sc.multiplyScalar(0.18);
      else if (starNode.id === secili || starNode.id === hover) sc.lerp(new THREE.Color(0xffffff), 0.45);
      starMat.color.copy(sc);
    }

    [planets, moons, ghosts].forEach(function (list) {
      list.forEach(function (n) {
        if (!n._inst) return;
        var simAktif = simSet.has(n.id);
        var c = renkOf(n);
        if (n.id === secili) {
          c.lerp(new THREE.Color(0xffffff), 0.55);
        } else if (n.id === hover) {
          c.lerp(new THREE.Color(0xffffff), 0.28);
        } else if (fAktif) {
          if (!n._eslesir) c.multiplyScalar(0.13);
          else c.lerp(new THREE.Color(0xffffff), 0.16);
        }
        n._inst.mesh.setColorAt(n._inst.i, c);

        if (n._kind === "uydu") {
          n._inst.s = n.icon ? 0.22 : (simAktif ? 0.62 : 0.46);
        }
      });
    });

    if (ghostMesh && ghostCoreMesh) {
      ghosts.forEach(function (n) {
        var simAktif = simSet.has(n.id);
        var ringScale = simAktif ? 1.16 : 0.95;
        dummy.position.copy(n._pos);
        dummy.scale.setScalar(ringScale);
        dummy.rotation.set(Math.PI / 2.4, 0.2, 0);
        dummy.updateMatrix();
        ghostMesh.setMatrixAt(n._inst.i, dummy.matrix);

        var coreColor = renkOf(n);
        if (n.id === secili) coreColor.lerp(new THREE.Color(0xffffff), 0.45);
        if (fAktif && !n._eslesir) coreColor.multiplyScalar(0.13);
        ghostCoreMesh.setColorAt(n._ghostCoreIdx, coreColor);

        dummy.position.copy(n._pos);
        dummy.scale.setScalar(simAktif ? 0.78 : 0.0001);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        ghostCoreMesh.setMatrixAt(n._ghostCoreIdx, dummy.matrix);
      });
      ghostMesh.instanceMatrix.needsUpdate = true;
      ghostCoreMesh.instanceMatrix.needsUpdate = true;
      if (ghostCoreMesh.instanceColor) ghostCoreMesh.instanceColor.needsUpdate = true;
    }

    if (planetMesh && planetMesh.instanceColor) planetMesh.instanceColor.needsUpdate = true;
    if (moonMesh && moonMesh.instanceColor) moonMesh.instanceColor.needsUpdate = true;
    if (ghostMesh && ghostMesh.instanceColor) ghostMesh.instanceColor.needsUpdate = true;

    overlays.forEach(function (o) {
      var simAktif = simSet.has(o.n.id);
      o.e.classList.toggle("pasif", !!o.n.pasif && !simAktif);
      o.e.classList.toggle("sim-aktif", simAktif);
      o.e.classList.toggle("soluk-filtre", fAktif && !o.n._eslesir && o.n.id !== secili);
      if (o.ik) {
        o.ik.classList.toggle("soluk-filtre", fAktif && !o.n._eslesir && o.n.id !== secili);
      }
    });
  }

  function focus(id) {
    allowFit = false;
    var n = byId[id];
    if (!n) return;
    var dist = n._kind === "yildiz" ? 22 : n._kind === "uydu" ? 15 : 20;
    var bakis = camera.position.clone().sub(controls.target);
    if (bakis.lengthSq() < 1) bakis.set(0.55, 0.42, 0.85);
    var hedefYon = n._pos.clone();
    if (hedefYon.lengthSq() > 4) {
      hedefYon.y = 0;
      hedefYon.normalize().multiplyScalar(0.68);
      hedefYon.y = 0.46;
      hedefYon.normalize();
      bakis.normalize().lerp(hedefYon, 0.55).normalize();
    } else {
      bakis.normalize();
    }
    bakis.multiplyScalar(dist);
    fly = {
      t0: performance.now(),
      dur: 820,
      node: n,
      offset: bakis,
      fromP: camera.position.clone(),
      fromT: controls.target.clone(),
    };
    controls.enabled = false;
  }

  var panel = document.getElementById("panel");
  function panelCiz(id) {
    panel.replaceChildren();
    if (!id || !byId[id]) {
      panel.classList.remove("acik");
      return;
    }
    var sozluk = UI[aktifDil].panel;
    var n = byId[id];
    var simAktif = simSet.has(n.id);
    var kapatBtn = elYarat("button", "kapat", "×");
    kapatBtn.type = "button";
    kapatBtn.setAttribute("aria-label", sozluk.kapatAria);
    kapatBtn.addEventListener("click", function () { sec(null); });
    panel.appendChild(kapatBtn);

    if (n.icon) {
      var pIkon = elYarat("div", "panel-ikon");
      pIkon.setAttribute("data-icon", n.icon);
      var pSvg = createIconSvg(n.icon, 160, "p");
      if (pSvg) pIkon.appendChild(pSvg);
      panel.appendChild(pIkon);
    }

    panel.appendChild(elYarat("h2", "", dugumAd(n, aktifDil)));

    var rozetler = elYarat("div", "rozetler");
    var katmanMetni = katmanAd(D, n.layer, aktifDil);
    if (katmanMetni) rozetler.appendChild(elYarat("span", "r", katmanMetni));
    var hat = hatBilgi(D, n._lod, aktifDil);
    if (hat) rozetler.appendChild(elYarat("span", "r", hat.ad + " · " + hat.alt));
    var durum =
      n._kind === "hayalet"
        ? (simAktif ? sozluk.durumSimBos : sozluk.durumBos)
        : n.pasif
        ? (simAktif ? sozluk.durumSimPasif : sozluk.durumPasif)
        : n._kind === "yildiz"
        ? sozluk.durumYildiz
        : n._kind === "gezegen"
        ? sozluk.durumGezegen
        : sozluk.durumUydu;
    var durumRozet = elYarat("span", "r" + (simAktif ? " r-sim" : ""), durum);
    rozetler.appendChild(durumRozet);
    panel.appendChild(rozetler);

    var dl = elYarat("dl", "");
    function alanEkle(baslik, deger) {
      dl.appendChild(elYarat("dt", "", baslik));
      dl.appendChild(elYarat("dd", "", deger));
    }
    alanEkle(sozluk.rolUnvan, dugumUnvan(n, aktifDil));
    alanEkle(sozluk.raporHatti, dugumRapor(n, aktifDil));
    alanEkle(sozluk.kol, kolAd(D, n.branch, aktifDil));
    alanEkle(sozluk.gorev, dugumGorev(n, aktifDil));

    var hatAkislari = ilgiliHatlarArasi(D, n, aktifDil);
    if (hatAkislari.length) {
      dl.appendChild(elYarat("dt", "", sozluk.hatlarArasi));
      var ddHat = elYarat("dd", "hatlar");
      hatAkislari.forEach(function (h) {
        var p = elYarat("p", "");
        p.appendChild(elYarat("b", "", h.akis));
        p.appendChild(document.createTextNode(" · " + h.siklik));
        p.appendChild(elYarat("br", ""));
        p.appendChild(document.createTextNode(h.metin));
        ddHat.appendChild(p);
      });
      dl.appendChild(ddHat);
    }

    panel.appendChild(dl);
    panel.classList.add("acik");
  }

  function sec(id) {
    secili = id || null;
    paint();
    overlays.forEach(function (o) {
      o.e.classList.toggle("sec", o.n.id === secili);
      if (o.ik) o.ik.classList.toggle("sec", o.n.id === secili);
    });
    panelCiz(secili);
    if (secili) {
      panel.scrollTop = 0;
      focus(secili);
    }
    aramaSonucCiz();
  }

  // ---- Arama ve Filtre
  var aramaInput = document.getElementById("aramaInput");
  var aramaTemizle = document.getElementById("aramaTemizle");
  var filtreKutu = document.getElementById("filtreler");
  var aramaSonuc = document.getElementById("aramaSonuc");
  var filtreChipler = {};

  ["all", "dernek", "as", "aktif", "pasif", "bos"].forEach(function (anahtar) {
    var btn = elYarat("button", "cip" + (anahtar === aktifFiltre ? " secili" : ""));
    btn.type = "button";
    btn.setAttribute("data-filtre", anahtar);
    btn.setAttribute("aria-pressed", anahtar === aktifFiltre ? "true" : "false");
    btn.addEventListener("click", function () {
      filtreAyarla(anahtar);
    });
    filtreKutu.appendChild(btn);
    filtreChipler[anahtar] = btn;
  });

  function filtreEtiketleriGuncelle() {
    var fSozluk = UI[aktifDil].filtreler;
    filtreChipler.all.textContent = fSozluk.all;
    filtreChipler.dernek.textContent = fSozluk.dernek;
    filtreChipler.as.textContent = fSozluk.as;
    filtreChipler.aktif.textContent = fSozluk.aktif(T.aktif);
    filtreChipler.pasif.textContent = fSozluk.pasif(T.pasif);
    filtreChipler.bos.textContent = fSozluk.bos(T.bos);
  }

  function dugumFiltreyeUyarMi(n) {
    if (aktifFiltre === "all") return true;
    if (aktifFiltre === "dernek") return n.layer === "dernek";
    if (aktifFiltre === "as") return n.layer === "as";
    var drm = etkinDurum(n);
    if (aktifFiltre === "aktif") return drm === "aktif";
    if (aktifFiltre === "pasif") return drm === "pasif";
    if (aktifFiltre === "bos") return drm === "bos";
    return true;
  }

  function eslesmeleriHesapla() {
    var q = normArama(aramaMetni);
    var kelimeler = q ? q.split(" ").filter(Boolean) : [];
    nodes.forEach(function (n) {
      if (!dugumFiltreyeUyarMi(n)) {
        n._eslesir = false;
        return;
      }
      if (!kelimeler.length) {
        n._eslesir = true;
        return;
      }
      var hepsiVar = true;
      for (var k = 0; k < kelimeler.length; k++) {
        if (n._arama.indexOf(kelimeler[k]) < 0) {
          hepsiVar = false;
          break;
        }
      }
      n._eslesir = hepsiVar;
    });
  }

  function aramaSonucCiz() {
    aramaSonuc.replaceChildren();
    var fAktif = filtreAktifMi();
    aramaTemizle.hidden = !aramaMetni;
    if (!fAktif) {
      aramaSonuc.hidden = true;
      return;
    }
    aramaSonuc.hidden = false;
    var sozluk = UI[aktifDil];
    var liste = nodes.filter(function (n) { return n._eslesir; });
    liste.sort(function (a, b) {
      return (a.rank || 0) - (b.rank || 0) || dugumAd(a, aktifDil).localeCompare(dugumAd(b, aktifDil), aktifDil);
    });

    var baslikSatir = elYarat("div", "sonuc-baslik", liste.length ? sozluk.eslesmeSayisi(liste.length) : sozluk.eslesmeYok);
    aramaSonuc.appendChild(baslikSatir);

    if (!liste.length) return;

    var ul = elYarat("div", "sonuc-liste");
    liste.forEach(function (n) {
      var satir = elYarat("button", "sonuc-oge" + (n.id === secili ? " secili" : ""));
      satir.type = "button";
      satir.setAttribute("data-node-id", n.id);
      var adSpan = elYarat("span", "sonuc-ad", dugumAd(n, aktifDil));
      var hat = hatBilgi(D, n._lod, aktifDil);
      var altSpan = elYarat("span", "sonuc-meta", (hat ? hat.ad : "") + " · " + katmanAd(D, n.layer, aktifDil));
      satir.appendChild(adSpan);
      satir.appendChild(altSpan);
      satir.addEventListener("click", function () {
        sec(n.id);
      });
      ul.appendChild(satir);
    });
    aramaSonuc.appendChild(ul);
  }

  function aramaVeFiltreUygula() {
    eslesmeleriHesapla();
    paint();
    aramaSonucCiz();
  }

  function filtreAyarla(anahtar) {
    if (!filtreChipler[anahtar]) return;
    aktifFiltre = anahtar;
    Object.keys(filtreChipler).forEach(function (k) {
      var aktifMi = k === aktifFiltre;
      filtreChipler[k].classList.toggle("secili", aktifMi);
      filtreChipler[k].setAttribute("aria-pressed", aktifMi ? "true" : "false");
    });
    aramaVeFiltreUygula();
  }

  function aramaAyarla(deger) {
    aramaMetni = String(deger || "");
    if (aramaInput.value !== aramaMetni) aramaInput.value = aramaMetni;
    aramaVeFiltreUygula();
  }

  aramaInput.addEventListener("input", function () {
    aramaMetni = aramaInput.value;
    aramaVeFiltreUygula();
  });
  aramaInput.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      if (aramaMetni) {
        aramaAyarla("");
      } else {
        aramaInput.blur();
      }
      ev.stopPropagation();
    } else if (ev.key === "Enter") {
      var ilk = nodes.find(function (n) { return n._eslesir; });
      if (ilk) sec(ilk.id);
    }
  });
  aramaTemizle.addEventListener("click", function () {
    aramaAyarla("");
    aramaInput.focus();
  });

  window.addEventListener("keydown", function (ev) {
    if (ev.key === "/" && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      var aktifEl = document.activeElement;
      var yaziliyor = aktifEl && (aktifEl.tagName === "INPUT" || aktifEl.tagName === "TEXTAREA" || aktifEl.isContentEditable);
      if (!yaziliyor) {
        ev.preventDefault();
        aramaInput.focus();
        aramaInput.select();
      }
    }
  });

  // ---- What-If Simülasyonu
  var simBtn = document.getElementById("simBtn");
  var simCekmece = document.getElementById("simCekmece");
  var simKapat = document.getElementById("simKapat");
  var simSifirlaBtn = document.getElementById("simSifirlaBtn");
  var simBosListe = document.getElementById("simBosListe");
  var simPasifListe = document.getElementById("simPasifListe");
  var simHatCubuklar = document.getElementById("simHatCubuklar");
  var simDengeCubuk = document.getElementById("simDengeCubuk");
  var simZincirListe = document.getElementById("simZincirListe");

  var bosDugumler = nodes.filter(function (n) { return n.tur === "bos-koltuk"; }).slice().sort(function (a, b) {
    return (Number(b._lod) || 0) - (Number(a._lod) || 0) || a.ad.localeCompare(b.ad, "tr");
  });
  var pasifDugumler = nodes.filter(function (n) { return !!n.pasif; }).slice().sort(function (a, b) {
    return a.ad.localeCompare(b.ad, "tr");
  });

  function hatSkoruHesapla(kullanimSet) {
    var hatlar = ["1", "2", "3", "4", "5"];
    var detay = {};
    var toplamOran = 0;
    hatlar.forEach(function (h) {
      var ilgili = nodes.filter(function (n) { return n._lod === h; });
      var dolu = ilgili.filter(function (n) {
        if (n.tur === "insan") return true;
        if (n.tur === "bos-koltuk") return kullanimSet.has(n.id);
        if (n.pasif) return kullanimSet.has(n.id);
        return true;
      }).length;
      var oran = ilgili.length ? (dolu / ilgili.length) * 100 : 100;
      detay[h] = { dolu: dolu, toplam: ilgili.length, oran: oran };
      toplamOran += oran;
    });
    return { skor: toplamOran / hatlar.length, detay: detay };
  }

  var temelKapsama = hatSkoruHesapla(new Set());

  function simHesapla() {
    var kapsama = hatSkoruHesapla(simSet);
    var dernekAktif = 0;
    var asAktif = 0;
    var disiAktif = 0;
    nodes.forEach(function (n) {
      if (etkinDurum(n) !== "aktif") return;
      if (n.layer === "dernek") dernekAktif++;
      else if (n.layer === "as") asAktif++;
      else disiAktif++;
    });
    var ikiHalkaToplam = dernekAktif + asAktif;
    var dernekYuzde = ikiHalkaToplam ? Math.round((dernekAktif / ikiHalkaToplam) * 1000) / 10 : 0;
    var asYuzde = ikiHalkaToplam ? Math.round((100 - dernekYuzde) * 10) / 10 : 0;

    var denetimBaglari = (D.links || []).filter(function (l) {
      return simSet.has(l.kaynak) && (l.iliskiler || []).some(function (r) { return r.tur === "denetim"; });
    });

    var sefHaritasi = {};
    simSet.forEach(function (id) {
      var n = byId[id];
      if (!n) return;
      var sefId = n.raporId || "berkehan";
      (sefHaritasi[sefId] = sefHaritasi[sefId] || []).push(n);
    });

    return {
      kapsamaSkoru: Math.round(kapsama.skor * 10) / 10,
      fark: Math.round((kapsama.skor - temelKapsama.skor) * 10) / 10,
      hatKapsama: kapsama.detay,
      denge: {
        dernek: dernekAktif,
        as: asAktif,
        disi: disiAktif,
        dernekYuzde: dernekYuzde,
        asYuzde: asYuzde,
      },
      yeniDenetimSayisi: denetimBaglari.length,
      sefHaritasi: sefHaritasi,
    };
  }

  function sayaclariYenile() {
    T.toplam = gercekT.toplam;
    T.aktif = gercekT.aktif;
    T.pasif = gercekT.pasif;
    T.bos = gercekT.bos;
    simSet.forEach(function (id) {
      var n = byId[id];
      if (!n) return;
      if (n.tur === "bos-koltuk") {
        T.toplam += 1;
        T.aktif += 1;
        T.bos -= 1;
      } else if (n.pasif) {
        T.aktif += 1;
        T.pasif -= 1;
      }
    });
    ["toplam", "aktif", "pasif", "bos"].forEach(function (k) {
      sayacHucre[k].b.textContent = String(T[k]);
      sayacHucre[k].span.textContent = UI[aktifDil].sayacBirim[k];
    });
    sy.setAttribute("data-sim", simSet.size > 0 ? "1" : "0");
    var simRozet = document.getElementById("simDurumRozet");
    if (simRozet) {
      simRozet.hidden = simSet.size === 0;
      simRozet.textContent = UI[aktifDil].simEtiket + " (+" + simSet.size + ")";
    }
    filtreEtiketleriGuncelle();
  }

  function simPaneliCiz() {
    var sSozluk = UI[aktifDil].sim;
    var durum = simHesapla();

    simBtn.textContent = UI[aktifDil].simAcDugme + (simSet.size ? " (" + simSet.size + ")" : "");
    document.getElementById("simBaslik").textContent = sSozluk.baslik;
    document.getElementById("simAltBaslik").textContent = sSozluk.altBaslik;
    simKapat.setAttribute("aria-label", UI[aktifDil].simKapatAria);
    simSifirlaBtn.textContent = sSozluk.sifirla;
    simSifirlaBtn.disabled = simSet.size === 0;

    document.getElementById("simKapsamaEtiket").textContent = sSozluk.kapsamaBaslik;
    document.getElementById("simKapsamaDeger").textContent = "%" + durum.kapsamaSkoru.toFixed(1);
    var farkEl = document.getElementById("simKapsamaFark");
    farkEl.textContent = sSozluk.puanFark(durum.fark);
    farkEl.classList.toggle("pozitif", durum.fark > 0);

    simHatCubuklar.replaceChildren();
    ["1", "2", "3", "4", "5"].forEach(function (k) {
      var hd = durum.hatKapsama[k];
      var satir = elYarat("div", "hat-satir");
      satir.appendChild(elYarat("span", "hat-ad", sSozluk.hatKisa(k)));
      var svg = svgEl("svg", { viewBox: "0 0 100 6", class: "hat-svg", preserveAspectRatio: "none" });
      svg.appendChild(svgEl("rect", { x: 0, y: 0, width: 100, height: 6, rx: 3, class: "cubuk-arka" }));
      svg.appendChild(svgEl("rect", { x: 0, y: 0, width: Math.max(2, hd.oran).toFixed(1), height: 6, rx: 3, class: "cubuk-dolu" }));
      satir.appendChild(svg);
      satir.appendChild(elYarat("span", "hat-oran", hd.dolu + "/" + hd.toplam));
      simHatCubuklar.appendChild(satir);
    });

    document.getElementById("simDengeEtiket").textContent = sSozluk.dengeBaslik;
    document.getElementById("simDengeMetin").textContent = sSozluk.dengeMetin(
      durum.denge.dernek,
      durum.denge.dernekYuzde.toFixed(1),
      durum.denge.as,
      durum.denge.asYuzde.toFixed(1),
      durum.denge.disi
    );
    simDengeCubuk.replaceChildren();
    var dSvg = svgEl("svg", { viewBox: "0 0 100 8", class: "denge-svg", preserveAspectRatio: "none" });
    dSvg.appendChild(svgEl("rect", { x: 0, y: 0, width: durum.denge.dernekYuzde.toFixed(1), height: 8, class: "denge-dernek" }));
    dSvg.appendChild(svgEl("rect", { x: durum.denge.dernekYuzde.toFixed(1), y: 0, width: durum.denge.asYuzde.toFixed(1), height: 8, class: "denge-as" }));
    simDengeCubuk.appendChild(dSvg);

    document.getElementById("simZincirEtiket").textContent = sSozluk.zincirBaslik;
    simZincirListe.replaceChildren();
    if (simSet.size === 0) {
      simZincirListe.appendChild(elYarat("li", "zincir-temel", sSozluk.temelDurum));
    } else {
      var bosAktifSayi = bosDugumler.filter(function (n) { return simSet.has(n.id); }).length;
      var pasifAktifSayi = pasifDugumler.filter(function (n) { return simSet.has(n.id); }).length;
      simZincirListe.appendChild(elYarat("li", "zincir-vurgu", sSozluk.ozetSayac(bosAktifSayi, pasifAktifSayi, durum.yeniDenetimSayisi)));

      Object.keys(durum.sefHaritasi).forEach(function (sefId) {
        var eklenenler = durum.sefHaritasi[sefId];
        var sef = byId[sefId];
        var sefAdi = sef ? dugumAd(sef, aktifDil) : sefId;
        var toplamAktifBagli = (kids[sefId] || []).filter(function (c) { return etkinDurum(c) === "aktif"; }).length;
        var adListesi = eklenenler.map(function (x) { return dugumAd(x, aktifDil); }).join(", ");
        simZincirListe.appendChild(elYarat("li", "", sSozluk.sefYukSatiri(sefAdi, eklenenler.length, toplamAktifBagli, adListesi)));
      });

      bosDugumler.forEach(function (bn) {
        if (!simSet.has(bn.id)) return;
        var denetlenenSayisi = (D.links || []).filter(function (l) {
          return l.kaynak === bn.id && (l.iliskiler || []).some(function (r) { return r.tur === "denetim"; });
        }).length;
        if (denetlenenSayisi > 0) {
          simZincirListe.appendChild(elYarat("li", "", sSozluk.denetimAcildi(dugumAd(bn, aktifDil), denetlenenSayisi)));
        }
      });
    }

    document.getElementById("simBosBaslik").textContent = sSozluk.bosBaslik(bosDugumler.length);
    document.getElementById("simPasifBaslik").textContent = sSozluk.pasifBaslik(pasifDugumler.length);

    function anahtarListesiKur(hedefEl, kaynakListe) {
      hedefEl.replaceChildren();
      kaynakListe.forEach(function (n) {
        var acik = simSet.has(n.id);
        var satir = elYarat("div", "sim-satir" + (acik ? " aktif" : ""));
        var bilgiBtn = elYarat("button", "sim-odak");
        bilgiBtn.type = "button";
        bilgiBtn.setAttribute("aria-label", sSozluk.odaklaAria + ": " + dugumAd(n, aktifDil));
        var hat = hatBilgi(D, n._lod, aktifDil);
        bilgiBtn.appendChild(elYarat("strong", "", dugumAd(n, aktifDil)));
        bilgiBtn.appendChild(elYarat("small", "", (hat ? hat.ad : "") + " · " + dugumRapor(n, aktifDil)));
        bilgiBtn.addEventListener("click", function () {
          sec(n.id);
        });

        var anahtarBtn = elYarat("button", "sim-anahtar" + (acik ? " acik" : ""), sSozluk.aktiflestir);
        anahtarBtn.type = "button";
        anahtarBtn.setAttribute("role", "switch");
        anahtarBtn.setAttribute("data-sim-id", n.id);
        anahtarBtn.setAttribute("aria-checked", acik ? "true" : "false");
        anahtarBtn.addEventListener("click", function () {
          simDegistir(n.id, !simSet.has(n.id));
        });

        satir.appendChild(bilgiBtn);
        satir.appendChild(anahtarBtn);
        hedefEl.appendChild(satir);
      });
    }

    anahtarListesiKur(simBosListe, bosDugumler);
    anahtarListesiKur(simPasifListe, pasifDugumler);
  }

  function simDegistir(id, yeniDurum) {
    var n = byId[id];
    if (!n || (n.tur !== "bos-koltuk" && !n.pasif)) return false;
    var ac = yeniDurum === undefined ? !simSet.has(id) : !!yeniDurum;
    if (ac) simSet.add(id);
    else simSet.delete(id);
    sayaclariYenile();
    eslesmeleriHesapla();
    paint();
    aramaSonucCiz();
    simPaneliCiz();
    if (secili === id) panelCiz(secili);
    return simSet.has(id);
  }

  function simSifirla() {
    simSet.clear();
    sayaclariYenile();
    eslesmeleriHesapla();
    paint();
    aramaSonucCiz();
    simPaneliCiz();
    if (secili) panelCiz(secili);
  }

  simBtn.addEventListener("click", function () {
    var aciliyor = simCekmece.hidden;
    simCekmece.hidden = !aciliyor;
    simBtn.setAttribute("aria-expanded", aciliyor ? "true" : "false");
    simBtn.classList.toggle("acik", aciliyor);
  });
  simKapat.addEventListener("click", function () {
    simCekmece.hidden = true;
    simBtn.setAttribute("aria-expanded", "false");
    simBtn.classList.remove("acik");
  });
  simSifirlaBtn.addEventListener("click", simSifirla);

  // ---- Dil (TR | EN) yönetimi
  var dilBtn = document.getElementById("dilBtn");
  function arayuzMetinleriniUygula() {
    var sozluk = UI[aktifDil];
    var mMetin = metaMetin(D, aktifDil);
    document.documentElement.lang = aktifDil;
    document.title = sozluk.sayfaBaslik;
    document.getElementById("baslik").textContent = mMetin.baslik;
    document.getElementById("altbaslik").textContent = mMetin.kaynak;
    document.getElementById("uyari").textContent = mMetin.uyari;
    document.getElementById("onay").textContent = sozluk.onayCumlesi;
    sy.setAttribute("aria-label", sozluk.sayacAria);

    dilBtn.setAttribute("aria-label", sozluk.dilDugmeAria);
    dilBtn.setAttribute("data-lang", aktifDil);
    var dilTr = document.getElementById("dilTr");
    var dilEn = document.getElementById("dilEn");
    if (dilTr && dilEn) {
      dilTr.classList.toggle("aktif", aktifDil === "tr");
      dilEn.classList.toggle("aktif", aktifDil === "en");
    }

    aramaInput.placeholder = sozluk.aramaPlaceholder;
    aramaInput.setAttribute("aria-label", sozluk.aramaAria);
    aramaTemizle.setAttribute("aria-label", sozluk.aramaTemizleAria);

    document.getElementById("lejToggle").textContent = sozluk.gostergeDugme;
    document.getElementById("gokBaslik").textContent = sozluk.gokCisimleriBaslik;
    document.getElementById("lejYildizMetin").textContent = sozluk.lejYildiz;
    document.getElementById("lejGezegenMetin").textContent = sozluk.lejGezegen;
    document.getElementById("lejUyduMetin").textContent = sozluk.lejUydu;
    document.getElementById("lejPasifMetin").textContent = sozluk.lejPasif;
    document.getElementById("lejBosMetin").textContent = sozluk.lejBos;
    document.getElementById("ikiDuzenBaslik").textContent = sozluk.ikiDuzenBaslik;

    var lk = document.getElementById("lejKatman");
    lk.replaceChildren();
    [
      ["nokta-dernek", sozluk.lejKatmanlar.dernek],
      ["nokta-as", sozluk.lejKatmanlar.as],
      ["nokta-disi", sozluk.lejKatmanlar.disi],
    ].forEach(function (r) {
      var satir = elYarat("div", "lej");
      satir.appendChild(elYarat("span", "nokta " + r[0]));
      satir.appendChild(elYarat("span", "", r[1]));
      lk.appendChild(satir);
    });

    overlays.forEach(function (o) {
      o.e.textContent = dugumAd(o.n, aktifDil);
    });

    sayaclariYenile();
    aramaSonucCiz();
    simPaneliCiz();
    if (secili) panelCiz(secili);
  }

  function dilAyarla(yeniDil) {
    aktifDil = diliKaydet(yeniDil === "en" ? "en" : "tr");
    arayuzMetinleriniUygula();
    return aktifDil;
  }

  dilBtn.addEventListener("click", function () {
    dilAyarla(aktifDil === "tr" ? "en" : "tr");
  });

  arayuzMetinleriniUygula();

  // ---- Etkileşim
  var down = null;
  renderer.domElement.addEventListener("pointerdown", function (ev) {
    down = { x: ev.clientX, y: ev.clientY };
  });
  renderer.domElement.addEventListener("pointerup", function (ev) {
    if (!down) return;
    var dx = ev.clientX - down.x, dy = ev.clientY - down.y;
    down = null;
    if (dx * dx + dy * dy > 16) return;
    var n = hitNode(ev);
    if (n) sec(n.id);
  });
  renderer.domElement.addEventListener("pointermove", function (ev) {
    var n = hitNode(ev);
    var id = n ? n.id : null;
    if (id === hover) return;
    hover = id;
    renderer.domElement.style.cursor = id ? "pointer" : "";
    paint();
    overlays.forEach(function (o) { o.e.classList.toggle("uzer", o.n.id === hover); });
  });
  renderer.domElement.addEventListener("wheel", function (ev) {
    allowFit = false;
    if (ev.deltaY < 0) {
      var n = hitNode(ev);
      if (n) sec(n.id);
    }
  }, { passive: true });

  var gl = renderer.getContext();
  var floatOK = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
  var composer = null;
  var bloom = null;
  if (floatOK) {
    bloom = new UnrealBloomPass(new THREE.Vector2(2, 2), mobil ? 0.26 : 0.62, mobil ? 0.18 : 0.38, 0.34);
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(pr);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  var v = new THREE.Vector3();
  function project(p) {
    v.copy(p).project(camera);
    if (v.z > 1) return null;
    var w = sahne.clientWidth, h = sahne.clientHeight;
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, dist: camera.position.distanceTo(p) };
  }

  controls.addEventListener("start", function () { allowFit = false; });

  function place() {
    var zoom = camera.position.distanceTo(controls.target);
    var zoomed = zoom < 48;
    var fAktif = filtreAktifMi();
    var boxes = [];
    var pending = [];
    overlays.forEach(function (o) {
      var p = project(o.n._pos);
      var filtreVurgu = fAktif && o.n._eslesir;
      var showLabel = !!p && (o.n._kind !== "uydu" || o.n.icon || o.n.id === secili || o.n.id === hover || zoomed || filtreVurgu || simSet.has(o.n.id));
      if (!p) {
        o.e.style.display = "none";
        if (o.ik) o.ik.style.display = "none";
        return;
      }
      if (o.ik) {
        var px = Math.max(30, Math.min(84, 920 / p.dist));
        o.ik.style.display = "";
        o.ik.style.width = px.toFixed(1) + "px";
        o.ik.style.height = px.toFixed(1) + "px";
        o.ik.style.transform = "translate(" + (p.x - px / 2).toFixed(1) + "px," + (p.y - px / 2).toFixed(1) + "px)";
      }
      if (!showLabel) { o.e.style.display = "none"; return; }
      o.e.style.display = "";
      var chief = o.n._kind === "gezegen" && kids[o.n.id] && kids[o.n.id].length;
      var pri = (o.n.id === secili || o.n.id === hover) ? 220
        : filtreVurgu ? 140
        : o.n._kind === "yildiz" ? 100
        : chief ? 96
        : o.n.icon ? 90
        : o.n._kind === "gezegen" ? 70
        : o.n._kind === "hayalet" ? 40 : 20;
      pri -= (o.n.rank || 0);
      pending.push({
        o: o,
        pri: pri,
        x: p.x,
        y: p.y + (o.ik ? 20 : 14),
        force: zoomed || o.n.id === secili || o.n.id === hover,
      });
    });
    pending.sort(function (a, b) { return b.pri - a.pri; });
    var hudR = document.getElementById("hud").getBoundingClientRect();
    var simR = !simCekmece.hidden ? simCekmece.getBoundingClientRect() : null;
    function free(x, yy, w, h) {
      if (x < 2 || yy < 2 || x + w > window.innerWidth - 2 || yy + h > window.innerHeight - 2) return false;
      if (x < hudR.right && x + w > hudR.left && yy < hudR.bottom && yy + h > hudR.top) return false;
      if (simR && x < simR.right && x + w > simR.left && yy < simR.bottom && yy + h > simR.top) return false;
      for (var b = 0; b < boxes.length; b++) {
        var box = boxes[b];
        if (x < box.x + box.w && x + w > box.x && yy < box.y + box.h && yy + h > box.y) return false;
      }
      return true;
    }
    pending.forEach(function (item) {
      var o = item.o;
      var w = o.e.offsetWidth || 72;
      var h = o.e.offsetHeight || 16;
      var x0 = item.x - w / 2;
      var y0 = item.y;
      var placed = false;
      for (var k = 0; k < 11; k++) {
        var dir = k === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2);
        var yy = y0 + dir * (h + 3);
        var xx = x0 + (k > 6 ? (k % 2 ? 28 : -28) : 0);
        if (!free(xx, yy, w, h)) continue;
        boxes.push({ x: xx, y: yy, w: w, h: h });
        o.e.style.transform = "translate(" + xx.toFixed(1) + "px," + yy.toFixed(1) + "px)";
        placed = true;
        break;
      }
      if (!placed && item.force) {
        o.e.style.transform = "translate(" + x0.toFixed(1) + "px," + y0.toFixed(1) + "px)";
      } else if (!placed) {
        o.e.style.display = "none";
      }
    });
  }

  var lookDir = new THREE.Vector3(0.46, 0.32, 0.83).normalize();
  var fitCenter = new THREE.Vector3();
  function viewLimits() {
    var hud = document.getElementById("hud").getBoundingClientRect();
    var m = 10;
    if (document.body.classList.contains("mobil")) {
      return { left: m, right: window.innerWidth - m, top: m, bottom: Math.max(m + 40, hud.top - 8) };
    }
    return { left: Math.max(m, hud.right + 6), right: window.innerWidth - m, top: m, bottom: window.innerHeight - m };
  }
  function nodesFit(dist) {
    fitCenter.set(0, 0, 0);
    var count = 0;
    nodes.forEach(function (nd) { fitCenter.add(nd._pos); count++; });
    if (count) fitCenter.multiplyScalar(1 / count);
    camera.position.copy(lookDir).multiplyScalar(dist).add(fitCenter);
    controls.target.copy(fitCenter);
    camera.lookAt(fitCenter);
    camera.updateMatrixWorld(true);
    var lim = viewLimits();
    for (var idx = 0; idx < nodes.length; idx++) {
      var p = project(nodes[idx]._pos);
      if (!p) return false;
      var half = Math.min(72, 36 + nodes[idx].ad.length * 3.1);
      if (p.x - half < lim.left || p.x + half > lim.right) return false;
      if (p.y - 22 < lim.top || p.y + 44 > lim.bottom) return false;
    }
    return true;
  }
  function fitCamera() {
    if (!allowFit || fly) return;
    var best = 160;
    var lo = 40;
    var hi = 980;
    if (!nodesFit(hi)) best = hi;
    else {
      for (var s = 0; s < 14; s++) {
        var mid = (lo + hi) / 2;
        if (nodesFit(mid)) { best = mid; hi = mid; }
        else lo = mid;
      }
    }
    nodesFit(best);
    controls.update();
  }

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    mobil = window.matchMedia("(max-width: 800px)").matches;
    document.body.classList.toggle("mobil", mobil);
    if (mobil && !document.getElementById("lej").dataset.user) document.getElementById("lej").hidden = true;
    if (!mobil) document.getElementById("lej").hidden = false;
    pr = Math.min(window.devicePixelRatio || 1, mobil ? 1.25 : 2);
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (composer) {
      composer.setPixelRatio(pr);
      composer.setSize(w, h);
      if (bloom) {
        bloom.strength = mobil ? 0.26 : 0.62;
        bloom.radius = mobil ? 0.18 : 0.38;
      }
    }
    var hud = document.getElementById("hud");
    document.documentElement.style.setProperty("--dock", hud.getBoundingClientRect().height + "px");
    fitCamera();
  }
  window.addEventListener("resize", resize);
  document.body.classList.toggle("mobil", mobil);
  if (mobil) document.getElementById("lej").hidden = true;
  document.getElementById("lejToggle").addEventListener("click", function () {
    var lej = document.getElementById("lej");
    lej.dataset.user = "1";
    lej.hidden = !lej.hidden;
    this.setAttribute("aria-expanded", lej.hidden ? "false" : "true");
    resize();
  });

  var flyHedefP = new THREE.Vector3();
  var tPrev = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - tPrev) / 1000);
    tPrev = now;
    moons.forEach(function (n) {
      if (!n._orbit) return;
      var hizCarpani = n.pasif && !simSet.has(n.id) ? 0.45 : 1;
      n._orbit.a += n._orbit.w * hizCarpani * dt;
      var o = n._orbit;
      n._pos.set(o.p.x + Math.cos(o.a) * o.rm, o.p.y + 0.35, o.p.z + Math.sin(o.a) * o.rm);
      if (n._inst) {
        dummy.position.copy(n._pos);
        dummy.scale.setScalar(n._inst.s);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        n._inst.mesh.setMatrixAt(n._inst.i, dummy.matrix);
      }
    });
    if (moonMesh) moonMesh.instanceMatrix.needsUpdate = true;
    if (fly) {
      var u = Math.min(1, (now - fly.t0) / fly.dur);
      var s = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      var hedefMerkez = fly.node._pos;
      flyHedefP.copy(hedefMerkez).add(fly.offset);
      camera.position.lerpVectors(fly.fromP, flyHedefP, s);
      controls.target.lerpVectors(fly.fromT, hedefMerkez, s);
      if (u >= 1) {
        fly = null;
        controls.enabled = true;
      }
    }
    controls.update();
    if (composer) composer.render();
    else renderer.render(scene, camera);
    place();
  }

  function coverage() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var els = [document.getElementById("hud"), document.getElementById("panel"), simCekmece].filter(Boolean);
    var vis = 0, tot = 0, step = 10;
    for (var y = 4; y < vh; y += step) {
      for (var x = 4; x < vw; x += step) {
        tot++;
        var blocked = false;
        for (var j = 0; j < els.length; j++) {
          var el = els[j];
          if (el.id === "panel" && !el.classList.contains("acik")) continue;
          if (el.hidden) continue;
          var r = el.getBoundingClientRect();
          if (r.width < 2 || r.height < 2) continue;
          if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) { blocked = true; break; }
        }
        if (!blocked) vis++;
      }
    }
    return { oran: vis / tot, vw: vw, vh: vh, hud: document.getElementById("hud").getBoundingClientRect().height };
  }

  function sceneLineCount() {
    var cizgi = 0;
    scene.traverse(function (obj) {
      if (obj.isLine || obj.isLineSegments || obj.isLineLoop) cizgi++;
    });
    return cizgi;
  }

  resize();
  window.__org = {
    relationshipLines: 0,
    edgesDrawn: 0,
    sceneLineCount: sceneLineCount,
    sayac: T,
    gercekSayac: gercekT,
    sec: sec,
    focus: focus,
    ara: aramaAyarla,
    filtrele: filtreAyarla,
    eslesenler: function () { return nodes.filter(function (n) { return n._eslesir; }).map(function (n) { return n.id; }); },
    simDegistir: simDegistir,
    simSifirla: simSifirla,
    simDurum: function () {
      var h = simHesapla();
      h.aktifIds = Array.from(simSet);
      return h;
    },
    dil: function () { return aktifDil; },
    dilAyarla: dilAyarla,
    kameraHedef: function () {
      return {
        target: [controls.target.x, controls.target.y, controls.target.z],
        pos: [camera.position.x, camera.position.y, camera.position.z],
        ucusVar: !!fly,
      };
    },
    coverage: coverage,
    iconFor: function (id) { return (byId[id] && byId[id].icon) || null; },
    starCount: starCount + dustN,
    data: D,
  };
  requestAnimationFrame(frame);
  requestAnimationFrame(function () {
    document.body.setAttribute("data-hazir", "1");
  });
}
