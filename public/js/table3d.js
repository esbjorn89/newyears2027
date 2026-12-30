// Langbordet i 3D: 5 på hver langside, 1 for hver ende. Mål i meter.
import * as T from "./vendor/three.js";

const PITCH = 0.78, LEN = 4.7, WID = 1.4, TOP = 0.75;
const GOLD = 0xc8a45a, IVORY = 0xf2ead9;
const CARD_W = 0.42, CARD_H = 0.27;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Plads i → hvor sidder man, og hvilken vej peger ind mod bordet
function seatPose(i) {
  if (i === 0) return { x: -LEN / 2, z: 0, ix: 1, iz: 0 };
  if (i === 6) return { x: LEN / 2, z: 0, ix: -1, iz: 0 };
  if (i < 6) return { x: (i - 3) * PITCH, z: -WID / 2, ix: 0, iz: 1 };
  return { x: (9 - i) * PITCH, z: WID / 2, ix: 0, iz: -1 };
}

const canvasTex = (w, h, paint) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  paint(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

// Trinhjørner som på et deco-kort
function decoShape(w, h, n) {
  const s = new T.Shape(), x = w / 2, y = h / 2;
  [[-x + n, -y], [x - n, -y], [x - n, -y + n], [x, -y + n], [x, y - n], [x - n, y - n], [x - n, y], [-x + n, y], [-x + n, y - n], [-x, y - n], [-x, -y + n], [-x + n, -y + n]]
    .forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
  s.closePath();
  return s;
}

const nameFont = (px) => `800 ${px}px "Bodoni Moda", Didot, serif`;

// Alle navne har samme størrelse: den største, hvor også det længste navn kan være der
function commonSize(names, W, H) {
  const g = document.createElement("canvas").getContext("2d");
  g.font = nameFont(100);
  const widest = Math.max(...names.map((n) => g.measureText(n).width));
  return Math.min(H * 0.42, (100 * W * 0.86) / widest);
}

function paintCard(g, W, H, text, mine, size) {
  const ink = "#f8f0de", gold = "#d9b468";
  g.fillStyle = "#0b0a08";
  g.fillRect(0, 0, W, H);
  // dobbelt guldkant, der følger trinhjørnerne
  const n = W * 0.075;
  for (const [m, lw] of [[W * 0.03, 7], [W * 0.05, 2.5]]) {
    g.strokeStyle = gold; g.lineWidth = lw; g.beginPath();
    [[m + n, m], [W - m - n, m], [W - m - n, m + n], [W - m, m + n], [W - m, H - m - n], [W - m - n, H - m - n], [W - m - n, H - m], [m + n, H - m], [m + n, H - m - n], [m, H - m - n], [m, m + n], [m + n, m + n]]
      .forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath(); g.stroke();
  }
  // vifte foroven
  g.lineWidth = 4;
  const fx = W / 2, fy = H * 0.24;
  for (let k = 0; k <= 8; k++) {
    const a = Math.PI + (k / 8) * Math.PI, r = H * (k % 2 ? 0.09 : 0.125);
    g.beginPath(); g.moveTo(fx + Math.cos(a) * H * 0.035, fy + Math.sin(a) * H * 0.035);
    g.lineTo(fx + Math.cos(a) * r, fy + Math.sin(a) * r); g.stroke();
  }
  g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.font = nameFont(size);
  g.fillText(text, W / 2, H * 0.605);
  g.strokeStyle = ink; g.lineWidth = 3; g.strokeText(text, W / 2, H * 0.605); // tynde streger skal kunne ses på afstand
  g.fillStyle = gold;
  if (mine) { // eget skilt: guldbånd med "Din plads"
    g.fillRect(W * 0.27, H * 0.765, W * 0.46, H * 0.14);
    g.fillStyle = "#0b0a08";
    g.font = `600 ${H * 0.115}px Jost, sans-serif`;
    g.fillText("Din plads", W / 2, H * 0.874);
    return;
  }
  g.fillRect(W * 0.36, H * 0.775, W * 0.28, 3);
  g.font = `500 ${H * 0.095}px Jost, sans-serif`;
  g.fillText("2027", W / 2, H * 0.875);
}

export async function createTable({ canvas, stage, seats, myId, name, onPick, onMove }) {
  await Promise.all([document.fonts.load('800 90px "Bodoni Moda"'), document.fonts.load('500 30px "Jost"')]).catch(() => {});

  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;

  const scene = new T.Scene();
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.42;
  pm.dispose();
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 60);

  // ── Materialer
  const std = (o) => new T.MeshStandardMaterial(o);
  const gold = std({ color: GOLD, metalness: 1, roughness: 0.24 });
  const china = std({ color: IVORY, roughness: 0.22 });
  const velvet = std({ color: 0x1b1916, roughness: 0.9 });
  const wax = std({ color: 0xf4ecda, roughness: 0.6, emissive: 0x5a3a14, emissiveIntensity: 0.5 });
  const glass = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.03, envMapIntensity: 3, side: T.DoubleSide, depthWrite: false });
  const fizz = std({ color: 0xe9c46a, transparent: true, opacity: 0.75, roughness: 0.2, emissive: 0x7a5312, emissiveIntensity: 0.5 });
  const napkin = std({ color: 0x15130f, roughness: 0.85 });

  const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  // Samme del på alle pladser tegnes i ét hug
  const dummy = new T.Object3D();
  const many = (geo, mat, poses, shadow = true) => {
    const m = new T.InstancedMesh(geo, mat, poses.length);
    poses.forEach(([x, y, z, ry = 0, rx = 0], i) => {
      dummy.position.set(x, y, z); dummy.rotation.set(rx, ry, 0, "YXZ"); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
    });
    m.castShadow = shadow; m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  const lathe = (pts, seg = 40) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg);

  // ── Gulv, der toner ud i sidens sorte
  const floorFade = canvasTex(512, 512, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, "#fff"); r.addColorStop(0.45, "#777"); r.addColorStop(1, "#000");
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
  const floor = add(new T.CircleGeometry(4.6, 64), std({ color: 0x2b241a, roughness: 0.42, metalness: 0.2, transparent: true, alphaMap: floorFade }));
  floor.rotation.x = -Math.PI / 2; floor.castShadow = false;

  // ── Bord med mørk dug, guldkant og løber
  const top = new T.Shape();
  { const a = LEN / 2, b = WID / 2, r = 0.1;
    top.moveTo(-a + r, -b); top.lineTo(a - r, -b); top.quadraticCurveTo(a, -b, a, -b + r); top.lineTo(a, b - r); top.quadraticCurveTo(a, b, a - r, b);
    top.lineTo(-a + r, b); top.quadraticCurveTo(-a, b, -a, b - r); top.lineTo(-a, -b + r); top.quadraticCurveTo(-a, -b, -a + r, -b); }
  const damask = canvasTex(256, 256, (g, w) => {
    g.fillStyle = "#2a251e"; g.fillRect(0, 0, w, w);
    g.strokeStyle = "#3d3426"; g.lineWidth = 3;
    for (const [cx, cy] of [[128, 256], [0, 128], [256, 128], [128, 0]])
      for (let r = 26; r <= 128; r += 34) { g.beginPath(); g.arc(cx, cy, r, Math.PI, 2 * Math.PI); g.stroke(); }
  });
  damask.wrapS = damask.wrapT = T.RepeatWrapping; damask.repeat.set(4.5, 4.5);
  const cloth = std({ map: damask, roughness: 0.62 });
  const tableTop = add(new T.ExtrudeGeometry(top, { depth: 0.34, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 4, curveSegments: 12 }), cloth, 0, TOP - 0.012, 0);
  tableTop.rotation.x = Math.PI / 2;
  const hem = add(new T.ExtrudeGeometry(top, { depth: 0.014, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.002, curveSegments: 12 }), gold, 0, TOP - 0.335, 0);
  hem.rotation.x = Math.PI / 2;
  for (const x of [-1.35, 1.35]) add(new T.CylinderGeometry(0.09, 0.3, TOP - 0.33, 32), velvet, x, (TOP - 0.33) / 2, 0);
  const runner = canvasTex(2048, 200, (g, w, h) => {
    g.fillStyle = "#0b0a08"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#c8a45a";
    for (const [y, l] of [[8, 5], [20, 2], [h - 8, 5], [h - 20, 2]]) { g.lineWidth = l; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.lineWidth = 2;
    for (let x = 0; x < w; x += 128) for (let r = 16; r <= 64; r += 16) { g.beginPath(); g.arc(x + 64, h - 30, r, Math.PI, 0); g.stroke(); }
  });
  const run = add(new T.PlaneGeometry(LEN - 0.9, 0.3), std({ map: runner, roughness: 0.55, metalness: 0.25 }), 0, TOP + 0.002, 0);
  run.rotation.x = -Math.PI / 2; run.castShadow = false;

  // ── Kuverter og stole
  const poses = Array.from({ length: 12 }, (_, i) => seatPose(i));
  // (ind, side) i pladsens eget koordinatsystem → verden
  const at = (p, inn, side, y, extra = 0) => [p.x + p.ix * inn - p.iz * side, y, p.z + p.iz * inn + p.ix * side, Math.atan2(p.ix, p.iz) + extra];
  const each = (inn, side, y, extra) => poses.map((p) => at(p, inn, side, y, extra));
  many(lathe([[0, 0], [0.13, 0], [0.155, 0.009], [0.158, 0.012], [0.13, 0.006], [0, 0.006]]), gold, each(0.19, 0, TOP + 0.001));
  many(lathe([[0, 0.008], [0.085, 0.008], [0.128, 0.022], [0.13, 0.025], [0.088, 0.013], [0, 0.013]]), china, each(0.19, 0, TOP + 0.001));
  const rim = lathe([[0.125, 0.0232], [0.131, 0.0262], [0.128, 0.0272]]);
  many(rim, gold, each(0.19, 0, TOP + 0.001), false);
  // serviet foldet som vifte
  { const s = new T.Shape(); s.moveTo(0, 0);
    for (let k = 0; k <= 12; k++) { const a = 0.55 + (k / 12) * (Math.PI - 1.1), r = k % 2 ? 0.098 : 0.112; s.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    s.closePath();
    many(new T.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false }), napkin, each(0.13, 0, TOP + 0.022).map((v) => [...v, -Math.PI / 2 + Math.PI]), false);
    many(new T.CylinderGeometry(0.014, 0.014, 0.012, 20), gold, each(0.15, 0, TOP + 0.027)); }
  // bestik
  const tool = (w, l) => new T.BoxGeometry(w, 0.004, l);
  many(tool(0.008, 0.19), gold, [...each(0.19, 0.185, TOP + 0.005), ...each(0.19, -0.185, TOP + 0.005), ...each(0.19, -0.205, TOP + 0.005)]);
  many(tool(0.02, 0.06), gold, [...each(0.255, 0.185, TOP + 0.005), ...each(0.255, -0.205, TOP + 0.005)]);
  many(tool(0.013, 0.11), gold, each(0.245, -0.185, TOP + 0.005));
  // glas
  const wine = lathe([[0.034, 0], [0.034, 0.002], [0.004, 0.006], [0.004, 0.085], [0.03, 0.105], [0.04, 0.135], [0.037, 0.17], [0.032, 0.195]], 28);
  const flute = lathe([[0.03, 0], [0.03, 0.002], [0.004, 0.006], [0.004, 0.09], [0.014, 0.105], [0.022, 0.15], [0.021, 0.225]], 24);
  many(wine, glass, each(0.37, 0.2, TOP), false);
  many(flute, glass, each(0.32, 0.262, TOP), false);
  many(lathe([[0, 0.1], [0.012, 0.106], [0.02, 0.15], [0.0195, 0.195], [0, 0.195]], 20), fizz, each(0.32, 0.262, TOP), false);
  // stole
  { const back = new T.Shape(); const w = 0.21, h = 0.5;
    back.moveTo(-w, 0); back.lineTo(-w, h * 0.55); back.absarc(0, h * 0.55, w, Math.PI, 0, true); back.lineTo(w, 0); back.closePath();
    const o = { depth: 0.04, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 3, curveSegments: 20 };
    many(new T.ExtrudeGeometry(back, o), velvet, each(-0.43, 0, 0.47));
    const edge = new T.Shape(); edge.moveTo(-w - 0.022, 0); edge.lineTo(-w - 0.022, h * 0.55); edge.absarc(0, h * 0.55, w + 0.022, Math.PI, 0, true); edge.lineTo(w + 0.022, 0); edge.closePath();
    many(new T.ExtrudeGeometry(edge, { depth: 0.012, bevelEnabled: false, curveSegments: 20 }), gold, each(-0.417, 0, 0.47));
    many(new T.CylinderGeometry(0.225, 0.215, 0.07, 32), velvet, each(-0.2, 0, 0.46));
    many(new T.CylinderGeometry(0.228, 0.228, 0.014, 32), gold, each(-0.2, 0, 0.42));
    many(new T.CylinderGeometry(0.011, 0.007, 0.42, 10), gold, [[-0.36, 0.15], [-0.36, -0.15], [-0.05, 0.15], [-0.05, -0.15]].flatMap(([a, b]) => each(a, b, 0.21)));
  }

  // ── Midten: lysestager og guldkugler
  const stick = lathe([[0, 0], [0.05, 0], [0.05, 0.008], [0.012, 0.022], [0.008, 0.06], [0.016, 0.075], [0.008, 0.09], [0.008, 1], [0.02, 1.012], [0.02, 1.03], [0, 1.03]], 28);
  const glow = canvasTex(128, 128, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, "rgba(255,225,160,.9)"); r.addColorStop(0.18, "rgba(255,180,80,.35)"); r.addColorStop(1, "rgba(255,140,40,0)");
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
  const flameGeo = lathe([[0, 0], [0.007, 0.008], [0.0085, 0.017], [0.005, 0.034], [0, 0.05]], 14);
  const flameMat = new T.MeshBasicMaterial({ color: 0xffdf9e, toneMapped: false });
  const flames = [];
  for (const cx of [-1.17, 1.17])
    for (const [dx, dz, h] of [[-0.1, 0.035, 0.11], [0, -0.03, 0.18], [0.1, 0.035, 0.08]]) {
      const s = add(stick, gold, cx + dx, TOP, dz); s.scale.y = h; s.scale.x = s.scale.z = 0.9;
      const y = TOP + h * 1.03;
      add(new T.CylinderGeometry(0.0095, 0.0105, 0.15, 16), wax, cx + dx, y + 0.075, dz);
      const f = add(flameGeo, flameMat, cx + dx, y + 0.153, dz); f.castShadow = f.receiveShadow = false;
      const halo = new T.Sprite(new T.SpriteMaterial({ map: glow, blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
      halo.scale.setScalar(0.2); halo.position.copy(f.position).y += 0.02; scene.add(halo);
      flames.push({ f, halo, seed: flames.length * 1.7 });
    }
  const lamps = [-1.17, 1.17].map((x) => { const l = new T.PointLight(0xffb45e, 1.3, 3.2, 1.8); l.position.set(x, TOP + 0.48, 0); scene.add(l); return l; });
  // faste "tilfældige" kugler, så bordet altid ser ens ud
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const balls = { g: [], b: [] };
  for (const cx of [-1.62, 0, 1.62]) for (let k = 0; k < (cx ? 6 : 28); k++) {
    const r = 0.016 + rnd() * 0.026;
    balls[k % 3 ? "g" : "b"].push([cx + (rnd() - 0.5) * (cx ? 0.2 : 1.5), r, (rnd() - 0.5) * 0.17]);
  }
  const shiny = std({ color: 0x0c0b0a, roughness: 0.12, metalness: 0.4 });
  for (const [list, mat] of [[balls.g, gold], [balls.b, shiny]])
    for (const [x, r, z] of list) add(new T.SphereGeometry(r, 24, 16), mat, x, TOP + r, z);

  // ── Navneskilte
  const shape = decoShape(CARD_W, CARD_H, 0.022);
  const plate = new T.ExtrudeGeometry(shape, { depth: 0.008, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.003, bevelSegments: 2 });
  plate.translate(0, 0, -0.004);
  const face = new T.ShapeGeometry(shape);
  { const p = face.attributes.position, uv = face.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / CARD_W + 0.5, p.getY(i) / CARD_H + 0.5); }
  const footGeo = lathe([[0, 0], [0.055, 0], [0.055, 0.006], [0.012, 0.014], [0.006, 0.02], [0.006, 0.085], [0, 0.085]], 28);
  const hitGeo = new T.BoxGeometry(CARD_W * 1.25, CARD_H * 1.6, 0.1);
  const hitMat = new T.MeshBasicMaterial({ visible: false });
  const TW = 1024, TH = Math.round((TW * CARD_H) / CARD_W), size = commonSize(seats.map(name), TW, TH);
  const cards = new Map(), hits = [];
  for (const id of seats) {
    const g = new T.Group(), swing = new T.Group();
    add(footGeo, gold, 0, 0, 0, g).scale.set(0.8, 1, 0.8);
    swing.position.y = 0.08 + CARD_H / 2; g.add(swing);
    add(plate, gold, 0, 0, 0, swing);
    const tex = canvasTex(TW, TH, (c, w, h) => paintCard(c, w, h, name(id), id === myId, size));
    // lyser mest af sig selv, så stearinlysene ikke brænder navnet væk
    const mat = std({ map: tex, color: 0x4a4a4a, roughness: 0.8, envMapIntensity: 0.5, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.9 });
    add(face, mat, 0, 0, 0.0076, swing).castShadow = false;
    const hit = add(hitGeo, hitMat, 0, 0, 0, swing); hit.castShadow = false; hit.userData.id = id; hits.push(hit);
    scene.add(g);
    cards.set(id, { g, swing, mat, seat: -1, from: new T.Vector3(), to: new T.Vector3(), t: 1, lift: 0 });
  }
  const cardSpot = (i) => { const p = poses[i]; const [x, , z] = at(p, 0.4, 0, 0); return new T.Vector3(x, TOP, z); };

  // ── Lys
  const key = new T.SpotLight(0xffe2b0, 60, 14, 0.62, 0.8, 1.7);
  key.position.set(-1.6, 5.2, 2.6); key.target.position.set(0, 0.6, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  key.shadow.camera.near = 2; key.shadow.camera.far = 10;
  const back = new T.SpotLight(0xffc67a, 30, 14, 0.7, 1, 1.7);
  back.position.set(2.4, 3.8, -3.6); back.target.position.set(0, 0.6, 0);
  scene.add(key, key.target, back, back.target, new T.HemisphereLight(0xffe9c8, 0x120d06, 0.5));

  // ── Guldstøv i luften
  const dustPos = []; for (let i = 0; i < 90; i++) dustPos.push((rnd() - 0.5) * 6, 0.9 + rnd() * 1.6, (rnd() - 0.5) * 3.4);
  const dustGeo = new T.BufferGeometry(); dustGeo.setAttribute("position", new T.Float32BufferAttribute(dustPos, 3));
  const dust = new T.Points(dustGeo, new T.PointsMaterial({ map: glow, color: 0xffdf9a, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending }));
  scene.add(dust);

  // ── Kamera: vinkel om bordet, højde, afstand og fokuspunkt, som glider mod målet
  const cur = { a: 0, e: 0.6, d: 8, x: 0, y: TOP, z: 0 }, goal = { ...cur };
  let cardScale = 1, homeView = { ...cur }, moved = false, chosen = null;
  const place = (v) => {
    camera.position.set(v.x + Math.sin(v.a) * Math.cos(v.e) * v.d, v.y + Math.sin(v.e) * v.d, v.z + Math.cos(v.a) * Math.cos(v.e) * v.d);
    camera.lookAt(v.x, v.y, v.z);
    camera.updateMatrixWorld();
  };
  // Find den korteste afstand, hvor hele bordet er med
  const corners = []; for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [0.05, 1.0]) corners.push(new T.Vector3(x * (LEN / 2 + 0.42), y, z * (WID / 2 + 0.42)));
  const v3 = new T.Vector3();
  function fit(view) {
    const v = { ...view };
    for (v.d = 6; v.d < 24; v.d += 0.1) {
      let lo = 9, hi = -9, side = 0;
      place(v);
      for (const c of corners) { v3.copy(c).project(camera); lo = Math.min(lo, v3.y); hi = Math.max(hi, v3.y); side = Math.max(side, Math.abs(v3.x)); }
      v.y = Math.min(1.6, Math.max(-0.6, v.y + ((lo + hi) / 2) * v.d * 0.2)); // hold bordet midt i billedet
      if (side < (camera.aspect < 1.05 ? 1.12 : 1) && hi - lo < 1.9 && Math.abs(lo + hi) < 0.1) break;
    }
    return v;
  }
  const near = (a, to) => to + Math.round((a - to) / (2 * Math.PI)) * 2 * Math.PI; // korteste vej rundt
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const tall = w / h < 1.05; // stående skærm: se bordet på langs
    cardScale = tall ? 1.02 : 0.74;
    homeView = fit(tall ? { a: Math.PI / 2 - 0.1, e: 0.92, x: 0, y: TOP, z: 0 } : { a: 0.2, e: 0.66, x: 0, y: TOP, z: 0 });
    if (chosen !== null) fly(chosen); else if (!moved) Object.assign(goal, homeView);
    place(cur);
  }
  function fly(i) {
    const c = cardSpot(i), p = poses[i];
    // kig på pladsen inde fra bordet, lidt fra siden
    const a = Math.atan2(p.ix, p.iz) + 0.42;
    // er skærmen lav eller smal, skal gæstekortet nedenunder have plads
    Object.assign(goal, { a: near(cur.a, a), e: 0.6, d: camera.aspect < 1.05 ? 2.7 : 2.3, x: c.x, y: TOP + 0.02, z: c.z });
  }
  function goHome() { moved = false; Object.assign(goal, homeView, { a: near(cur.a, homeView.a) }); }

  // ── Dreje, zoome, trykke
  const ptr = new Map(); let travel = 0, pinch = 0;
  const ray = new T.Raycaster(), m2 = new T.Vector2();
  const hitAt = (e) => {
    const r = canvas.getBoundingClientRect();
    m2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(m2, camera);
    const h = ray.intersectObjects(hits, false)[0];
    return h ? cards.get(h.object.userData.id).seat : null;
  };
  const clampZoom = (d) => Math.min(homeView.d * 1.15, Math.max(1.6, d));
  const nudged = () => { moved = true; onMove?.(); };
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 1) travel = 0; else travel = 99;
    pinch = 0;
  });
  canvas.addEventListener("pointermove", (e) => {
    const last = ptr.get(e.pointerId);
    if (!last) { if (e.pointerType === "mouse") canvas.classList.toggle("is-hot", hitAt(e) !== null); return; }
    const dx = e.clientX - last[0], dy = e.clientY - last[1];
    ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 2) {
      const [p, q] = [...ptr.values()], dist = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (pinch) { goal.d = clampZoom((goal.d * pinch) / dist); nudged(); }
      pinch = dist; return;
    }
    travel += Math.abs(dx) + Math.abs(dy);
    if (travel < 6) return;
    goal.a -= dx * 0.006;
    if (e.pointerType === "mouse") goal.e = Math.min(1.35, Math.max(0.22, goal.e + dy * 0.005));
    nudged();
  });
  const up = (e) => {
    if (!ptr.delete(e.pointerId)) return;
    pinch = 0;
    if (e.type === "pointerup" && travel < 6) { const i = hitAt(e); if (i !== null) onPick(i); }
  };
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("keydown", (e) => {
    const k = { ArrowLeft: ["a", -0.2], ArrowRight: ["a", 0.2], "+": ["d", -0.6], "-": ["d", 0.6] }[e.key];
    if (!k) return;
    e.preventDefault();
    goal[k[0]] = k[0] === "d" ? clampZoom(goal.d + k[1]) : goal.a + k[1];
    nudged();
  });

  // ── Tegneløkke, kun mens bordet er på skærmen
  let last = 0, running = false, visible = false;
  function frame(ms) {
    if (!visible || document.hidden) { running = false; return; }
    const t = ms / 1000, dt = Math.min(0.05, t - last || 0.016); last = t;
    const k = still ? 1 : 1 - Math.exp(-dt * 4.2);
    for (const q in cur) cur[q] += (goal[q] - cur[q]) * k;
    place(cur);
    for (const c of cards.values()) {
      if (c.t < 1) {
        c.t = still ? 1 : Math.min(1, c.t + dt / 0.9);
        const s = c.t * c.t * (3 - 2 * c.t);
        c.g.position.lerpVectors(c.from, c.to, s); c.g.position.y += Math.sin(s * Math.PI) * c.arc;
      }
      // skiltene drejer sig, så navnet altid kan læses
      c.swing.rotation.y = cur.a;
      c.swing.scale.setScalar(cardScale);
      const on = chosen !== null && c.seat === chosen;
      c.lift += ((on ? 0.05 : 0) - c.lift) * k;
      c.swing.position.y = 0.08 + (CARD_H * cardScale) / 2 + c.lift;
      c.mat.emissiveIntensity += ((chosen === null ? 0.9 : on ? 1 : 0.5) - c.mat.emissiveIntensity) * k;
    }
    if (!still) {
      for (const { f, halo, seed } of flames) {
        const w = Math.sin(t * 9 + seed) * 0.5 + Math.sin(t * 23 + seed * 3) * 0.3;
        f.scale.set(1, 1 + w * 0.12, 1); halo.material.opacity = 0.85 + w * 0.12;
      }
      lamps.forEach((l, i) => { l.intensity = 1.3 + Math.sin(t * 7 + i * 2) * 0.1 + Math.sin(t * 17 + i) * 0.07; });
      dust.position.y = Math.sin(t * 0.25) * 0.1; dust.rotation.y = Math.sin(t * 0.05) * 0.2;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  const start = () => { if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(frame); } };
  new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; start(); }).observe(canvas);
  document.addEventListener("visibilitychange", start);
  new ResizeObserver(resize).observe(stage);

  resize();
  Object.assign(cur, homeView, still ? {} : { a: homeView.a - 0.7, d: homeView.d * 1.25 }); // glid ind første gang
  Object.assign(goal, homeView);

  return {
    setSeats(list, animate = true) {
      list.forEach((id, i) => {
        const c = cards.get(id);
        if (c.seat === i) return;
        c.seat = i; c.from.copy(c.g.position); c.to.copy(cardSpot(i));
        c.arc = 0.35 + (i % 2) * 0.25; c.t = animate ? 0 : 1;
        if (!animate) c.g.position.copy(c.to);
      });
    },
    select(i, { fly: f = true } = {}) { const was = chosen; chosen = i; if (i !== null && f) fly(i); else if (i === null && was !== null && f) goHome(); },
    home: goHome,
  };
}
