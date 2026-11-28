// "שוד הסופגניות" v2: the game behind the reel's CTA, restyled to the reel's look.
// Savta Rachel (82) robbed Moshe's bakery and flees the police on her red mobility scooter through Tel Aviv at
// night. 3 lanes, swipe to dodge, jump, duck. Collect sufganiyot, light all 8 candles (one district per night).
// A small knock and the patrol cars close in; a second knock within 6 seconds and she is arrested. Driving into a
// patrol car or the frying pot ends the mission. Sprites and facades are cut from the reel's own frames.
import * as THREE from "three";
import * as sfx from "/play/sufganiyot/sfx.js";

const Q = new URLSearchParams(location.search);
const API = "https://orciai.vercel.app/api/site/game";
const TRACK = "https://orciai.vercel.app/api/site/track";
const ON_SITE = /orciai\.app$|orci-ai-site\.vercel\.app$/.test(location.hostname);
const ASSETS = "/play/sufganiyot/assets/";
const LANES = [-1.25, 0, 1.25];
const $ = (id) => document.getElementById(id);
let CFG = { board: false };
try { CFG = { ...CFG, ...(await (await fetch("/play/sufganiyot/config.json", { cache: "no-cache" })).json()) }; } catch { /* defaults */ }

// seeded randomness (?seed=N) so a recorded run can be replayed exactly
function mulberry32(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let rnd = Q.has("seed") ? mulberry32(Number(Q.get("seed")) || 1) : Math.random;
const pick = (a) => a[(rnd() * a.length) | 0];

// ---------- renderer, night sky, lights ----------
const renderer = new THREE.WebGLRenderer({ canvas: $("gl"), antialias: true, preserveDrawingBuffer: Q.has("rec") });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
const FOG = 0x0d1426; scene.fog = new THREE.FogExp2(FOG, 0.026);
scene.background = (() => {
  const c = document.createElement("canvas"); c.width = 4; c.height = 256; const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#03050b"); gr.addColorStop(0.55, "#0c1430"); gr.addColorStop(0.82, "#1c2342"); gr.addColorStop(1, "#3a2c34");
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const camera = new THREE.PerspectiveCamera(62, 1, 0.05, 220);
scene.add(camera);
scene.add(new THREE.HemisphereLight(0x5a6fb0, 0x3a2a22, 0.9));
const moon = new THREE.DirectionalLight(0x9fb2ff, 0.35); moon.position.set(-5, 10, 2); scene.add(moon);
const glow = new THREE.PointLight(0xffb066, 7, 12, 1.6); scene.add(glow);                     // sodium light travelling with you
const siren = new THREE.PointLight(0xff2a2a, 0, 9, 1.6); scene.add(siren);                       // red / blue wash when the police close in

// ---------- textures ----------
const loader = new THREE.TextureLoader();
const loadTex = (n) => new Promise((res) => loader.load(ASSETS + n, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; res(t); }, undefined, () => res(null)));
const [T_PLAYER, T_POL_L, T_POL_R, T_DOUGH, T_BAKERY, T_APTS, T_SKY] = await Promise.all(["player.webp", "police_l.webp", "police_r.webp", "sufganiya.webp", "facade_bakery.webp", "facade_apts.webp", "skyline.webp"].map(loadTex));
const aspect = (t, d = 1) => (t?.image ? t.image.width / t.image.height : d);
function canvasTex(w, h, paint, repeat) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const T_GLOW = canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.18, "rgba(255,255,255,.55)"); r.addColorStop(0.5, "rgba(255,255,255,.12)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const T_ASPHALT = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = "#24262b"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const v = 26 + Math.random() * 30; g.fillStyle = `rgba(${v},${v},${v + 4},.55)`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
  for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(10,12,16,${0.15 + Math.random() * 0.2})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 50, 8 + Math.random() * 20, Math.random() * 3, 0, 7); g.fill(); }
}, [1, 6]);
const T_TILES = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = "#6f7177"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = 112 + Math.random() * 26; g.fillStyle = `rgb(${v},${v},${v + 3})`; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); }
}, [1, 12]);
const T_JAM = canvasTex(128, 128, (g, w) => { g.fillStyle = "rgba(0,0,0,0)"; g.fillRect(0, 0, w, w); for (let i = 0; i < 9; i++) { g.fillStyle = "rgba(200,20,60,.95)"; g.beginPath(); g.ellipse(64 + (Math.random() - 0.5) * 50, 64 + (Math.random() - 0.5) * 40, 18 + Math.random() * 22, 12 + Math.random() * 16, Math.random() * 3, 0, 7); g.fill(); } g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(50, 52, 10, 4, 0.4, 0, 7); g.fill(); });
const T_STRIPES = canvasTex(256, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f2f2f2" : "#d81e2a"; g.beginPath(); g.moveTo(i * 32, h); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 64, 0); g.lineTo(i * 32 + 32, h); g.fill(); } });
function signTex(text, { w = 768, h = 192, fs = 96, fg = "#ffffff", bg = "#1d4fa0", border = "#ffffff" } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
  const paint = (s) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.lineWidth = 8; g.strokeStyle = border; g.strokeRect(10, 10, w - 20, h - 20); } g.fillStyle = fg; g.font = `800 ${fs}px Heebo, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "rtl"; g.fillText(s, w / 2, h / 2 + 4); };
  paint(text); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return { t, draw: (s) => { paint(s); t.needsUpdate = true; } };
}

// ---------- materials and builders ----------
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.05, ...o });
const photo = (map, o = {}) => new THREE.MeshBasicMaterial({ map, toneMapped: false, ...o });
const UNIT = new THREE.BoxGeometry(1, 1, 1);
const box = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(UNIT, typeof m === "number" ? std(m) : m); o.scale.set(w, h, d); o.position.set(x, y, z); p.add(o); return o; };
const cyl = (r1, r2, h, m, x, y, z, p, seg = 10) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), typeof m === "number" ? std(m) : m); o.position.set(x, y, z); p.add(o); return o; };
const GLOWMATS = {};
function glowSprite(color, size, x, y, z, p, opacity = 1) {
  const key = color + ":" + opacity; GLOWMATS[key] ??= new THREE.SpriteMaterial({ map: T_GLOW, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity });
  const s = new THREE.Sprite(GLOWMATS[key]); s.scale.set(size, size, 1); s.position.set(x, y, z); p.add(s); return s;
}
const POOL_GEO = new THREE.PlaneGeometry(1, 1);
function pool(color, r, x, z, p, opacity = 0.35) { const m = new THREE.Mesh(POOL_GEO, new THREE.MeshBasicMaterial({ map: T_GLOW, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.scale.set(r * 2, r * 2, 1); m.position.set(x, 0.02, z); p.add(m); return m; }
// a flat cut-out from the reel, standing on the ground and facing the chase camera
function cutout(tex, h, mat) { const w = h * aspect(tex, 1); const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0); return new THREE.Mesh(geo, mat || photo(tex, { transparent: true, alphaTest: 0.35 })); }

// ---------- the street: recycled chunks of Florentin ----------
const CH = 24, NCH = 7;
const M_ROAD = std(0xffffff, { map: T_ASPHALT, roughness: 0.32, metalness: 0.15 });
const M_WALK = std(0xffffff, { map: T_TILES, roughness: 0.85 });
const M_DASH = std(0xdfe3ea, { roughness: 0.5, emissive: 0x222222 });
const M_RED = std(0xc0262e), M_WHITE = std(0xe8e8e8);
const M_PLASTER = new THREE.MeshBasicMaterial({ color: 0x15181f }), M_ROOF = new THREE.MeshBasicMaterial({ color: 0x0b0d12 });
const FACADES = [
  { tex: T_BAKERY, L: 3.6, mats: [0, 1].map((flip) => { const t = T_BAKERY.clone(); t.needsUpdate = true; if (flip) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; } return photo(t); }), warm: true },
  { tex: T_APTS, L: 2.5, mats: [0, 1].map((flip) => { const t = T_APTS.clone(); t.needsUpdate = true; if (flip) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; } return photo(t); }), warm: false },
];
const BULB_COLORS = [0xfff1c0, 0x6fa8ff, 0xffffff, 0x6fa8ff];
const bulbGeo = new THREE.SphereGeometry(0.05, 6, 4);
const BULB_M = BULB_COLORS.map((c) => new THREE.MeshBasicMaterial({ color: c }));
const chunks = [];
function makeChunk() {
  const g = new THREE.Group();
  const road = new THREE.Mesh(new THREE.PlaneGeometry(4.6, CH), M_ROAD); road.rotation.x = -Math.PI / 2; g.add(road);
  for (let z = -CH / 2 + 1; z < CH / 2; z += 3) { box(0.07, 0.01, 1.4, M_DASH, -0.625, 0.006, z, g); box(0.07, 0.01, 1.4, M_DASH, 0.625, 0.006, z, g); }
  [-1, 1].forEach((s) => {
    const walk = new THREE.Mesh(new THREE.PlaneGeometry(2.4, CH), M_WALK); walk.rotation.x = -Math.PI / 2; walk.position.set(s * 3.5, 0.16, 0); g.add(walk);
    for (let z = -CH / 2; z < CH / 2; z += 1) box(0.14, 0.16, 0.5, z % 2 ? M_WHITE : M_RED, s * 2.32, 0.08, z + 0.25, g);   // Tel Aviv red-white curb
  });
  g.userData.deco = new THREE.Group(); g.add(g.userData.deco);
  scene.add(g); return g;
}
function decorate(g, idx) {
  const d = g.userData.deco; d.clear();
  [-1, 1].forEach((s) => {
    let z = -CH / 2;
    while (z < CH / 2) {                                                                   // a row of buildings with photo facades
      const f = rnd() < 0.42 ? FACADES[0] : FACADES[1];
      const H = f.L / aspect(f.tex, 1), floors = f === FACADES[1] && rnd() < 0.5 ? 2 : 1;
      const mats = [M_PLASTER, M_PLASTER, M_ROOF, M_ROOF, M_PLASTER, M_PLASTER];
      mats[s < 0 ? 0 : 1] = f.mats[rnd() < 0.5 ? 1 : 0];
      const yaw = s < 0 ? -0.28 : 0.28, setback = rnd() * 0.5;   // faces turned a little toward the oncoming camera, so the photo reads instead of smearing
      for (let fl = 0; fl < floors; fl++) { const b = new THREE.Mesh(UNIT, mats); b.scale.set(3, H, f.L); b.rotation.y = yaw; b.position.set(s * (6.2 + setback), H / 2 + fl * H + 0.16, z + f.L / 2); d.add(b); }   // apartment blocks stack a second copy
      if (f.warm) { glowSprite(0xffa24a, 2.6, s * 4.55, 1.2, z + f.L / 2, d, 0.55); pool(0xff9a3c, 1.6, s * 3.6, z + f.L / 2, d, 0.28); }
      z += f.L + 0.05;
    }
    for (let lz = -CH / 2 + (s < 0 ? 3 : 9); lz < CH / 2; lz += 12) {                     // sodium street lamps
      cyl(0.045, 0.06, 3.3, 0x2a2d33, s * 2.6, 1.65, lz, d, 6); box(0.55, 0.05, 0.08, 0x2a2d33, s * 2.35, 3.28, lz, d); box(0.22, 0.06, 0.16, 0x1c1d20, s * 2.1, 3.24, lz, d);
      glowSprite(0xffa040, 2.0, s * 2.1, 3.15, lz, d, 0.9); glowSprite(0xfff0c0, 0.35, s * 2.1, 3.17, lz, d); pool(0xff9a3c, 2.4, s * 1.6, lz, d, 0.42);
    }
  });
  // Hanukkah string lights across the street, sagging a little; a blue Star of David hangs on some
  [-6, 6].forEach((z0, k) => {
    for (let i = 0; i <= 12; i++) {
      const x = -3.4 + (i / 12) * 6.8, y = 4.3 - Math.sin((i / 12) * Math.PI) * 0.5, c = BULB_COLORS[(i + idx + k) % BULB_COLORS.length];
      const b = new THREE.Mesh(bulbGeo, BULB_M[(i + idx + k) % BULB_M.length]); b.position.set(x, y, z0); d.add(b); glowSprite(c, 0.45, x, y, z0, d, 0.8);
    }
    if ((idx + k) % 2 === 0) glowSprite(0x4f8dff, 0.9, 0, 3.8, z0, d, 0.9);
  });
}
for (let i = 0; i < NCH; i++) { const c = makeChunk(); c.position.z = -i * CH; decorate(c, i); chunks.push(c); }
// the city skyline far ahead, riding with the camera
const sky = new THREE.Mesh(new THREE.PlaneGeometry(130, 130 / aspect(T_SKY, 1.36)), photo(T_SKY, { fog: false, transparent: true, opacity: 0.4, depthWrite: false }));
sky.position.set(0, 14, -95); camera.add(sky);

// ---------- one district per night: a light arch with a blue street sign ----------
const DISTRICTS = ["פלורנטין", "נווה צדק", "שוק הכרמל", "רוטשילד", "דיזנגוף", "הנמל", "יפו", "כיכר רבין"];
const NIGHTS = ["נר ראשון", "נר שני", "נר שלישי", "נר רביעי", "נר חמישי", "נר שישי", "נר שביעי", "נר שמיני"];
const nightName = (n) => (n <= 8 ? NIGHTS[n - 1] : `בונוס ${n - 8}`);
const district = (n) => DISTRICTS[(n - 1) % DISTRICTS.length];
const SIGN_EVERY = 160;
const gantry = new THREE.Group(); scene.add(gantry);
cyl(0.07, 0.07, 4.4, 0x2a2d33, -2.4, 2.2, 0, gantry, 6); cyl(0.07, 0.07, 4.4, 0x2a2d33, 2.4, 2.2, 0, gantry, 6);
for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI, x = -2.4 * Math.cos(a), y = 4.4 + Math.sin(a) * 0.6; const b = new THREE.Mesh(bulbGeo, BULB_M[i % 2 ? 1 : 0]); b.position.set(x, y, 0); gantry.add(b); glowSprite(i % 2 ? 0x6fa8ff : 0xffd27a, 0.55, x, y, 0, gantry, 0.85); }
const signT = signTex("נווה צדק");
const signM = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.58), new THREE.MeshBasicMaterial({ map: signT.t, toneMapped: false })); signM.position.set(0, 3.75, 0.05); gantry.add(signM);

// ---------- you: Savta Rachel on her red mobility scooter, cut from the reel ----------
const rider = new THREE.Group(); scene.add(rider);
const body = cutout(T_PLAYER, 1.55); rider.add(body);
const shadow = new THREE.Mesh(POOL_GEO, new THREE.MeshBasicMaterial({ map: T_GLOW, color: 0x000000, transparent: true, opacity: 0.6, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.scale.set(0.9, 1.3, 1); shadow.position.y = 0.03; rider.add(shadow);
glowSprite(0xff2a2a, 0.22, -0.13, 0.36, 0.04, rider, 0.5); glowSprite(0xff2a2a, 0.22, 0.13, 0.36, 0.04, rider, 0.5);
const RIDER_H = 1.0, DUCK_H = 0.55;

// the patrol cars that close in after a knock
const M_POL_L = photo(T_POL_L, { transparent: true, alphaTest: 0.35 }), M_POL_R = photo(T_POL_R, { transparent: true, alphaTest: 0.35 });
function patrol(side) {
  const g = new THREE.Group(); const car = cutout(side < 0 ? T_POL_L : T_POL_R, 0.95, side < 0 ? M_POL_L : M_POL_R); car.position.x = side < 0 ? -0.1 : 0.1; g.add(car);
  g.userData.lights = [glowSprite(0xff2a2a, 1.1, -0.25 * side, 0.98, 0.02, g, 0.95), glowSprite(0x2a6bff, 1.1, 0.25 * side, 0.98, 0.02, g, 0.95)];
  return g;
}
const chasers = [patrol(-1), patrol(1)]; chasers.forEach((c) => scene.add(c));
const puffs = []; const puffGeo = new THREE.IcosahedronGeometry(0.12, 0);
function puff(p, s = 1, c = 0xffffff) { const m = new THREE.Mesh(puffGeo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.7 })); m.position.copy(p); m.userData = { t: 0, s }; scene.add(m); puffs.push(m); }

// ---------- obstacles on a Tel Aviv street at night ----------
//   fatal: head-on ends it · slip: jam, jump it · soft: slows you · cam: the camera takes 10 · v: drives along z
const HAG = signTex("חג שמח!", { w: 1024, h: 140, fs: 96, fg: "#1d4fa0", bg: "#ffffff", border: "#f5b83d" }).t;
const M_GREEN = std(0x2f7d3b, { roughness: 0.55 }), M_LID = std(0x1d3d22), M_CONE = std(0xff5a00, { roughness: 0.5 }), M_BAR = std(0xffffff, { map: T_STRIPES, roughness: 0.5 });
const KINDS = {
  police: { y0: 0, y1: 1.0, hw: 0.5, hl: 1.0, fatal: true, build(g, lane) { const side = lane === 0 ? -1 : lane === 2 ? 1 : rnd() < 0.5 ? -1 : 1; const p = patrol(side); g.add(p); g.userData.lights = p.userData.lights; } },
  cruiser: { y0: 0, y1: 1.0, hw: 0.5, hl: 1.0, fatal: true, v: -5, build(g, lane) { const p = patrol(lane === 0 ? -1 : 1); g.add(p); g.userData.lights = p.userData.lights; } },
  bins: { y0: 0, y1: 0.75, hw: 0.42, hl: 0.3, build(g) { [-0.2, 0.2].forEach((x) => { box(0.36, 0.62, 0.38, M_GREEN, x, 0.31, 0, g); box(0.38, 0.05, 0.42, M_LID, x, 0.645, 0, g); }); } },
  barrier: { y0: 0, y1: 0.6, hw: 0.55, hl: 0.15, build(g) { box(1.1, 0.16, 0.05, M_BAR, 0, 0.5, 0, g); [-0.45, 0.45].forEach((x) => { const l = box(0.05, 0.56, 0.05, 0x9a9a9a, x, 0.28, 0, g); l.rotation.z = x > 0 ? -0.12 : 0.12; }); glowSprite(0xff9a1a, 0.4, -0.5, 0.62, 0.03, g); glowSprite(0xff9a1a, 0.4, 0.5, 0.62, 0.03, g); } },
  cones: { y0: 0, y1: 0.45, hw: 0.45, hl: 0.15, build(g) { [-0.3, 0, 0.3].forEach((x) => { cyl(0.02, 0.11, 0.42, M_CONE, x, 0.21, 0, g, 10); cyl(0.065, 0.08, 0.06, M_WHITE, x, 0.24, 0, g, 10); }); } },
  jam: { y0: 0, y1: 0.05, hw: 0.45, hl: 0.45, slip: true, build(g) { const m = new THREE.Mesh(POOL_GEO, new THREE.MeshStandardMaterial({ map: T_JAM, transparent: true, roughness: 0.15, metalness: 0.2, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.scale.set(1.05, 0.9, 1); m.position.y = 0.012; g.add(m); } },
  pot: { y0: 0, y1: 0.5, hw: 0.44, hl: 0.44, fatal: true, build(g) { cyl(0.44, 0.4, 0.46, std(0x2c3036, { metalness: 0.7, roughness: 0.35 }), 0, 0.23, 0, g, 22); cyl(0.41, 0.41, 0.02, new THREE.MeshBasicMaterial({ color: 0xe0a52a }), 0, 0.45, 0, g, 22); glowSprite(0xffa020, 1.4, 0, 0.55, 0, g, 0.6); [[-0.15, 0.1], [0.14, -0.08], [0.05, 0.18]].forEach(([x, z]) => { const s = cutout(T_DOUGH, 0.2); s.position.set(x, 0.42, z); g.add(s); }); } },
  banner: { y0: 0.45, y1: 1.1, hw: 2.1, hl: 0.12, fatal: true, build(g) {
    [-2.3, 2.3].forEach((x) => cyl(0.05, 0.05, 1.3, 0x2a2d33, x, 0.65, 0, g, 6));
    const b = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.5), new THREE.MeshBasicMaterial({ map: HAG, side: THREE.DoubleSide, toneMapped: false })); b.position.set(0, 0.8, 0); g.add(b);
    for (let i = 0; i < 10; i++) glowSprite(i % 2 ? 0x6fa8ff : 0xfff1c0, 0.35, -2.2 + i * 0.49, 1.09, 0.02, g, 0.9);
  } },
  bump: { y0: 0, y1: 0.08, hw: 2.2, hl: 0.15, soft: true, build(g) { for (let i = 0; i < 11; i++) box(0.4, 0.07, 0.3, i % 2 ? 0x1a1a1a : 0xe8c23a, -2.0 + i * 0.4, 0.035, 0, g); } },
  cam: { y0: -1, y1: -1, hw: 0.6, hl: 0.4, cam: true, build(g) { cyl(0.05, 0.05, 2.6, 0x8a8f99, 0.8, 1.3, 0, g, 6); box(0.9, 0.06, 0.06, 0x8a8f99, 0.38, 2.55, 0, g); box(0.42, 0.28, 0.32, 0x3a3f48, 0, 2.38, 0, g); g.userData.flash = glowSprite(0xffffff, 0.1, 0, 2.38, 0.2, g); } },
};
const FATAL_MSG = { police: "נכנסת בניידת", cruiser: "נכנסת בניידת", pot: "נפלת לסיר הטיגון", banner: "נתקעת בשלט חג שמח" };
const SMALL_MSG = { bins: "פחי אשפה", barrier: "מחסום משטרה", cones: "קונוסים" };
const obs = [];
function spawn(kind, lane, z) {
  const k = KINDS[kind], g = new THREE.Group(); k.build(g, lane);
  g.position.set(k.hw > 2 ? 0 : LANES[lane], 0, z);
  g.userData = { ...g.userData, kind, k, hit: false };
  scene.add(g); obs.push(g); return g;
}
// sufganiyot: the reel's own doughnut, bobbing; the rare ריבת חלב one glows gold and is worth 5
const coins = [];
const M_DOUGH = photo(T_DOUGH, { transparent: true, alphaTest: 0.3 }), M_GOLD = photo(T_DOUGH, { transparent: true, alphaTest: 0.3, color: 0xffd060 });
function sufganiya(gold) { const g = new THREE.Group(); const s = cutout(T_DOUGH, gold ? 0.5 : 0.4, gold ? M_GOLD : M_DOUGH); g.add(s); if (gold) glowSprite(0xffc030, 1.0, 0, 0.25, 0.02, g, 0.7); g.userData.gold = gold; g.userData.s = s; return g; }
function coinRow(lane, z, n = 4, arc = false) { for (let i = 0; i < n; i++) { const c = sufganiya(rnd() < 0.05); c.position.set(LANES[lane], 0.25 + (arc ? Math.sin((i / (n - 1)) * Math.PI) * 1.1 : 0), z - i * 1.6); c.userData.y = c.position.y; scene.add(c); coins.push(c); } }
const stageOfZ = (z) => Math.max(0, Math.floor(-z / SIGN_EVERY));
const shuffled = () => { const a = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// one row of the street; later nights bring more roadblocks, two-lane blocks, combos and moving patrol cars
function spawnRow(z) {
  const s = stageOfZ(z), r = rnd(), into = -z - s * SIGN_EVERY;
  if (into < 18 && s > 0) { coinRow((rnd() * 3) | 0, z, 5, rnd() < 0.5); return; }
  if (s >= 1 && r < 0.08) { spawn("banner", 1, z); coinRow((rnd() * 3) | 0, z + 2, 3); return; }
  if (r < 0.13) { spawn("bump", 1, z); coinRow((rnd() * 3) | 0, z + 0.8, 4, true); return; }
  if (s >= 1 && r < 0.19) { const l = (rnd() * 3) | 0; spawn("cam", l, z); coinRow((l + 1) % 3, z + 2, 4); return; }
  const easy = ["jam", "police", "bins", "cones", "barrier"];
  const mid = ["jam", "police", "police", "bins", "pot", "barrier", "cones", "jam"];
  const hard = [...mid, "cruiser", "cruiser", "police", "pot"];
  const kinds = s === 0 ? easy : s === 1 ? mid : hard;
  const lanes = shuffled(), n = s === 0 ? 1 : s === 1 ? (rnd() < 0.45 ? 2 : 1) : rnd() < 0.7 ? 2 : 1;
  for (let i = 0; i < n; i++) spawn(pick(kinds), lanes[i], z);
  if (s >= 3 && n === 2 && rnd() < 0.5) spawn(pick(["cones", "jam", "pot", "bins"]), lanes[2], z - 1.2);
  else if (rnd() < 0.75) coinRow(lanes[n], z + 3, 4, rnd() < 0.25);
  if (s >= 2 && rnd() < 0.35) { const l2 = shuffled(); spawn(pick(["jam", "cones", "pot", "bins"]), l2[0], z - 5); if (s >= 4) spawn(pick(["cones", "jam", "pot"]), l2[1], z - 5); }
}

// ---------- HUD ----------
const st = { on: false, z: 0, lane: 1, x: 0, t: 0, speed: 11, sf: 0, air: 0, slide: 0, lastHit: -99, slow: 0, guard: 14, nextRow: -30, why: "", night: 1, nextSign: -SIGN_EVERY, stage: 0 };
const HANUK = $("hanuk");
HANUK.innerHTML = [1, 2, 3, 4, 0, 5, 6, 7, 8].map((n) => `<i class="${n ? "" : "sh on"}" data-n="${n}"></i>`).join("");
$("wanted").innerHTML = Array.from({ length: 5 }, () => `<img src="${ASSETS}sufganiya.webp" alt="" />`).join("");
const WANT = [...$("wanted").querySelectorAll("img")];
const shekel = (n) => "₪" + n.toLocaleString("en-US");
function showNight() { $("nightn").textContent = nightName(st.night); HANUK.querySelectorAll("i[data-n]").forEach((i) => { const n = +i.dataset.n; if (n) i.classList.toggle("on", n <= st.night); }); $("place").textContent = `${district(st.night)}, תל אביב`; }
let toastT = 0, gainT = 0, areaT = 0;
function toast(msg, t = 1.8) { $("toast").textContent = msg; $("toast").hidden = false; toastT = t; }
function objective(html) { $("objective").innerHTML = html; }
function area(name) { const a = $("area"); a.hidden = true; void a.offsetWidth; a.textContent = name; a.hidden = false; areaT = 2.6; }
function gain(txt) { $("gain").textContent = txt; $("gain").hidden = false; gainT = 1.2; }
const mm = $("minimap"), mg = mm.getContext("2d");
function drawMap() {
  const W = mm.width, H = mm.height, off = (-st.z * 9) % 60;
  mg.fillStyle = "#e2d8c2"; mg.fillRect(0, 0, W, H);
  mg.fillStyle = "#78b6d6"; mg.fillRect(0, 0, 26, H);                                         // the sea, west
  mg.fillStyle = "#cdbfa5"; for (let y = -60; y < H + 60; y += 60) for (let x = 40; x < W; x += 62) mg.fillRect(x, y + off + 8, 46, 38);
  mg.strokeStyle = "#fbfaf5"; mg.lineWidth = 9; for (let y = -60; y < H + 60; y += 60) { mg.beginPath(); mg.moveTo(26, y + off); mg.lineTo(W, y + off - 6); mg.stroke(); }
  for (let x = 34; x < W; x += 62) { mg.beginPath(); mg.moveTo(x, 0); mg.lineTo(x - 8, H); mg.stroke(); }
  mg.strokeStyle = "#f5b83d"; mg.lineWidth = 7; mg.beginPath(); mg.moveTo(W / 2, H - 30); mg.lineTo(W / 2, 0); mg.stroke();
  const close = st.guard < 12 && st.on ? 1 - st.guard / 12 : 0;
  if (close > 0) { mg.fillStyle = `rgba(225,60,70,${0.18 + close * 0.2})`; mg.beginPath(); mg.arc(W / 2, H - 30, 26 + close * 30, 0, 7); mg.fill(); [[-14, 1], [14, -1]].forEach(([dx, k]) => { mg.fillStyle = (Math.floor(st.t * 6) + (k > 0 ? 0 : 1)) % 2 ? "#3c78ff" : "#eb3c46"; mg.beginPath(); mg.arc(W / 2 + dx, H - 30 + (1 - close) * 30 + 8, 7, 0, 7); mg.fill(); }); }
  mg.fillStyle = "#1e222c"; mg.beginPath(); mg.arc(W / 2, H - 30, 15, 0, 7); mg.fill();
  mg.fillStyle = "#fff"; mg.beginPath(); mg.moveTo(W / 2, H - 41); mg.lineTo(W / 2 - 9, H - 20); mg.lineTo(W / 2, H - 26); mg.lineTo(W / 2 + 9, H - 20); mg.closePath(); mg.fill();
}
function hud() {
  const close = st.guard < 12 ? 1 - st.guard / 12 : 0;
  const level = Math.min(5, 1 + Math.floor(st.stage / 2) + (close > 0.3 ? 1 : 0));
  WANT.forEach((w, i) => w.classList.toggle("on", i < level)); $("wanted").classList.toggle("flash", close > 0.3);
  $("money").textContent = shekel(st.sf * 6); $("sfn").textContent = st.sf;
  $("bars").querySelector(".life b").style.width = `${Math.round(100 - close * 85)}%`;
  $("bars").querySelector(".sugar b").style.width = `${Math.min(100, Math.round(st.sf))}%`;
  $("bars").querySelector(".calm b").style.width = `${Math.round(100 - close * 100)}%`;
  drawMap();
}

function reset() {
  if (Q.has("seed")) rnd = mulberry32(Number(Q.get("seed")) || 1);
  Object.assign(st, { on: false, z: 0, lane: 1, x: 0, t: 0, speed: 11, sf: 0, air: 0, slide: 0, lastHit: -99, slow: 0, guard: 14, nextRow: -30, why: "", night: 1, nextSign: -SIGN_EVERY, stage: 0 });
  [...obs, ...coins].forEach((o) => scene.remove(o)); obs.length = 0; coins.length = 0;
  chunks.forEach((c, i) => { c.position.z = -i * CH; decorate(c, i); });
  gantry.position.z = st.nextSign; signT.draw(district(2)); showNight();
  $("gl").classList.remove("dead"); $("busted").hidden = true;
}

// ---------- input: swipes + arrows ----------
function act(a) {
  if (!st.on) return;
  if (a === "L" && st.lane > 0) { st.lane--; sfx.play("lane"); }
  if (a === "R" && st.lane < 2) { st.lane++; sfx.play("lane"); }
  if (a === "U" && st.air <= 0) { sfx.play("jump"); st.air = 0.7; st.slide = 0; for (let i = 0; i < 6; i++) puff(rider.position.clone().add(new THREE.Vector3((rnd() - 0.5) * 0.4, 0.05, 0.3)), 1, 0x8a8f99); }
  if (a === "D") { sfx.play("duck", { gap: 0.3 }); if (st.air > 0) st.air = Math.min(st.air, 0.1); st.slide = 0.6; }
}
let sx = 0, sy = 0, swiped = false;
$("gl").addEventListener("pointerdown", (e) => { sfx.unlock(); sx = e.clientX; sy = e.clientY; swiped = false; });
$("gl").addEventListener("pointermove", (e) => {
  if (swiped || !e.buttons) return; const dx = e.clientX - sx, dy = e.clientY - sy;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  swiped = true; act(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "L" : "R") : dy < 0 ? "U" : "D");
});
addEventListener("keydown", (e) => { sfx.unlock(); const m = { ArrowLeft: "L", ArrowRight: "R", ArrowUp: "U", ArrowDown: "D", " ": "U" }[e.key]; if (m) { e.preventDefault(); act(m); } });

// ---------- autopilot (?bot=1): plays on its own, for recording gameplay ----------
let BOT = Q.has("bot");
function bot() {
  const ahead = (lane, from, to) => obs.filter((o) => { const u = o.userData, k = u.k; if (u.hit || k.cam || k.soft) return false; const dz = st.z - o.position.z; if (dz < from || dz > to) return false; return k.hw > 2 || Math.abs(o.position.x - LANES[lane]) < k.hw + 0.4; });
  const near = ahead(st.lane, -0.6, 7.5);
  if (!near.length) {
    const want = coins.filter((c) => st.z - c.position.z > 1 && st.z - c.position.z < 9).sort((a, b) => b.position.z - a.position.z)[0];
    if (want) { const l = LANES.indexOf(want.position.x); if (l >= 0 && l !== st.lane && !ahead(l, -0.6, 7).length && Math.abs(l - st.lane) === 1 && rnd() < 0.08) act(l < st.lane ? "L" : "R"); }
    return;
  }
  const o = near.sort((a, b) => b.position.z - a.position.z)[0], k = o.userData.k, dz = st.z - o.position.z;
  const free = [st.lane - 1, st.lane + 1].filter((l) => l >= 0 && l <= 2 && !ahead(l, -1.4, 6.5).length);
  if (k.hw < 2 && free.length && dz < 7) return act(free[0] < st.lane ? "L" : "R");
  if (k.y0 > 0.3 && dz < 2.4 && st.slide <= 0) return act("D");
  if ((k.y1 <= 0.95 || k.slip) && dz < 2.6 + st.speed * 0.02 && dz > 0.6 && st.air <= 0) return act("U");
}

// ---------- the loop ----------
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 0.8 ? 70 : 56; camera.updateProjectionMatrix(); }
addEventListener("resize", resize); resize();
function hit(o, side) {
  o.userData.hit = true;
  const k = o.userData.k;
  if (k.fatal && !side) return end(FATAL_MSG[o.userData.kind] || "התרסקת", "crash");
  if (st.t - st.lastHit < 6) return end("הניידות סגרו עלייך", "caught");
  sfx.play("scrape"); sfx.play("siren", { gap: 1 }); st.lastHit = st.t; st.slow = 1.0; st.guard = 2.4;
  toast(side ? "💥 נשפשפת! הניידות מתקרבות" : `💥 ${SMALL_MSG[o.userData.kind] || "אאוץ'"}! הניידות מתקרבות`);
  objective("<b>הניידות</b> מאחורייך! אל תיתקלי בכלום");
}
function step(dt) {
  st.t += dt;
  const s = stageOfZ(st.z); st.stage = s;
  const into = (-st.z - s * SIGN_EVERY) / SIGN_EVERY;
  st.speed = Math.min(30, 11 + Math.min(s, 4) * 2.2 + Math.max(0, s - 4) * 0.9 + into * 1.0) * (st.slow > 0 ? 0.65 : 1); if (st.slow > 0) st.slow -= dt;
  st.z -= st.speed * dt;
  const changing = Math.abs(LANES[st.lane] - st.x) > 0.3;
  st.x += (LANES[st.lane] - st.x) * Math.min(1, dt * 14);
  if (st.air > 0) { st.air = Math.max(0, st.air - dt); if (st.air === 0) sfx.play("land"); } if (st.slide > 0) st.slide = Math.max(0, st.slide - dt);
  const h = st.air > 0 ? Math.sin((1 - st.air / 0.7) * Math.PI) * 1.2 : 0;
  const top = h + (st.slide > 0 ? DUCK_H : RIDER_H);
  rider.position.set(st.x, h, st.z);
  body.rotation.z = (LANES[st.lane] - st.x) * -0.22 + Math.sin(st.t * 9) * 0.008;
  body.scale.set(1, st.slide > 0 ? 0.62 : 1, 1); body.position.y = Math.abs(Math.sin(st.t * 14)) * 0.012;
  shadow.material.opacity = 0.6 * (1 - h / 1.5); shadow.position.y = 0.03 - h;
  if (BOT) bot();

  chunks.forEach((c) => { if (c.position.z > st.z + CH) { c.position.z -= NCH * CH; decorate(c, Math.round(-c.position.z / CH)); } });
  if (st.z < st.nextSign + 1) {                                                          // a new district: the next candle lights
    st.night++; showNight(); sfx.play("stage"); area(district(st.night));
    if (st.night === 8) { toast("🕎 נר שמיני! עוד רגע שרדת את כל חנוכה"); }
    if (st.night === 9) { objective("שרדת את כל <b>חנוכה</b>! תמשיכי לברוח"); toast("✨ המשימה הושלמה! מכאן זה בונוס"); }
    st.nextSign -= SIGN_EVERY; gantry.position.z = st.nextSign; signT.draw(district(st.night + 1));
  }
  while (st.nextRow > st.z - 70) { spawnRow(st.nextRow); st.nextRow -= Math.max(7, 15 - stageOfZ(st.nextRow) * 1.3) + rnd() * 3; }

  for (let i = obs.length - 1; i >= 0; i--) {
    const o = obs[i], u = o.userData, k = u.k;
    if (k.v) o.position.z += k.v * dt;
    if (u.lights) { const on = Math.floor(st.t * 7) % 2 === 0; u.lights[0].visible = on; u.lights[1].visible = !on; }
    if (u.flash) u.flash.scale.setScalar(Math.max(0.1, u.flash.scale.x * (1 - dt * 6)));
    if (o.position.z > st.z + 6) { scene.remove(o); obs.splice(i, 1); continue; }
    if (!u.heard && st.z - o.position.z < 24) { u.heard = true; if ((u.kind === "police" || u.kind === "cruiser") && rnd() < 0.5) sfx.play("siren", { gap: 2.5 }); }
    if (u.hit) continue;
    const dz = Math.abs(st.z - o.position.z), dx = Math.abs(st.x - o.position.x);
    if (dz > k.hl + 0.45 || dx > k.hw + 0.22) continue;
    if (k.cam) { u.hit = true; sfx.play("camera"); if (u.flash) u.flash.scale.setScalar(4); st.sf = Math.max(0, st.sf - 10); st.slow = 0.8; toast("📸 מצלמת אכיפה! לקחו לך 10 סופגניות"); continue; }
    if (k.soft) { if (h < 0.1) { u.hit = true; sfx.play("bump"); st.slow = 0.8; st.guard = Math.min(st.guard, 5); toast("⚠️ פס האטה! הניידות מתקרבות"); } continue; }
    if (k.slip) { if (h < 0.05 && dz < k.hl) { for (let j = 0; j < 5; j++) puff(rider.position.clone(), 0.6, 0xd4213d); if (st.t - st.lastHit < 6) st.why = "החלקת על ריבה, והניידות סגרו עלייך"; hit(o, false); if (!st.on) return; toast("🍓 החלקת על ריבה! הניידות מתקרבות"); } continue; }
    if (top > k.y0 + 0.02 && h < k.y1 - 0.02) { hit(o, changing && dz < k.hl); if (!st.on) return; }
  }
  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i]; c.position.y = c.userData.y + Math.sin(st.t * 4 + c.position.z) * 0.06; c.userData.s.scale.x = 0.82 + Math.abs(Math.cos(st.t * 2.5 + c.position.z)) * 0.18;
    if (c.position.z > st.z + 4) { scene.remove(c); coins.splice(i, 1); continue; }
    if (Math.abs(st.z - c.position.z) < 0.55 && Math.abs(st.x - c.position.x) < 0.5 && Math.abs(h + 0.3 - c.position.y) < 0.75) {
      const gold = c.userData.gold; st.sf += gold ? 5 : 1; sfx.play("coin", { rate: gold ? 0.8 : 0.95 + rnd() * 0.15, gap: 0.03 }); gain(gold ? "+5 ריבת חלב" : `+${shekel(6)}`);
      if (gold) toast("✨ סופגניית ריבת חלב! +5");
      scene.remove(c); coins.splice(i, 1);
    }
  }
  // the patrol cars close in after a knock, then fall back if you ride clean
  const hot = st.t - st.lastHit < 6;
  st.guard += ((hot ? 2.6 : 14) - st.guard) * Math.min(1, dt * (hot ? 3 : 0.5));
  if (!hot && st.lastHit > 0 && st.guard > 12.5) { st.lastHit = -99; objective("תתחמקי מה<b>משטרה</b>"); }
  chasers.forEach((c, i) => { c.position.set(st.x * 0.6 + (i ? 1.0 : -1.0), 0, st.z + st.guard + i * 0.8); c.visible = st.guard < 12; const on = Math.floor(st.t * 7) % 2 === 0; c.userData.lights[0].visible = on; c.userData.lights[1].visible = !on; });
  siren.intensity = st.guard < 12 ? (1 - st.guard / 12) * 30 : 0; siren.color.setHex(Math.floor(st.t * 7) % 2 ? 0x2a5bff : 0xff2a2a); siren.position.set(st.x, 1.6, st.z + 1.5);
}

// ---------- start: the reel's logo + map entrance, then the mission card ----------
let missionT = 0, introOn = false;
function playIntro() {
  const v = $("introv"); introOn = true; $("intro").hidden = false; $("skip").hidden = false;
  v.currentTime = 0; v.muted = sfx.isMuted();
  v.onended = finishIntro; v.onerror = finishIntro;
  v.play().catch(() => { v.muted = true; v.play().catch(finishIntro); });
}
function finishIntro() { if (!introOn) return; introOn = false; $("intro").hidden = true; $("skip").hidden = true; $("introv").pause(); begin(); }
$("skip").addEventListener("click", (e) => { e.stopPropagation(); finishIntro(); });
function begin() {
  rider.position.set(0, 0, 0); st.on = true; $("hud").hidden = false; sfx.play("start");
  objective("תתחמקי מה<b>משטרה</b>"); area(district(1));
  $("swipehint").hidden = Q.has("rec"); setTimeout(() => ($("swipehint").hidden = true), 3400);
  // the area name first, then the mission card (they share the top of a phone screen)
  const m = $("card"); clearTimeout(missionT);
  missionT = setTimeout(() => { if (!st.on) return; m.classList.remove("out"); m.hidden = false; missionT = setTimeout(() => { m.classList.add("out"); setTimeout(() => (m.hidden = true), 400); }, 3600); }, 2300);
}
let seenIntro = false;
function start() {
  reset(); $("start").hidden = true; $("over").hidden = true; $("rank").hidden = true; $("send").disabled = false;
  if (!seenIntro && !Q.has("autostart") && !Q.has("rec")) { seenIntro = true; playIntro(); return; }
  begin();
}
function best() { try { return JSON.parse(localStorage.getItem("sufganiyot-best2") || "null"); } catch { return null; } }
function showBest() { const b = best(); $("best").hidden = !b; if (b) $("best").textContent = `🏅 השיא שלך: ${b.sf} סופגניות · ${shekel(b.sf * 6)} · ${nightName(b.night)}`; }
function end(why, how) {
  st.on = false; st.why = st.why || why;
  sfx.engineHum(false); sfx.play(how === "caught" ? "caught" : why.includes("סיר") ? "pit" : "crash");
  $("hud").hidden = true; $("swipehint").hidden = true; $("card").hidden = true;
  $("gl").classList.add("dead");
  const bt = $("bt"); bt.textContent = how === "caught" ? "נעצרת" : "המשימה נכשלה"; bt.classList.toggle("red", how !== "caught");
  $("why").textContent = st.why; $("busted").hidden = false;
  const b = best(), rec = !b || st.sf > b.sf;
  if (rec) try { localStorage.setItem("sufganiyot-best2", JSON.stringify({ sf: st.sf, night: st.night })); } catch {}
  $("osf").textContent = st.sf; $("omoney").textContent = shekel(st.sf * 6);
  $("onight").textContent = st.night > 8 ? "🕎 שרדת את כל חנוכה! המשימה הושלמה" : `הגעת עד ${district(st.night)} · ${nightName(st.night)} 🕯️`;
  $("obest").textContent = rec ? "🏅 שיא אישי חדש!" : `השיא שלך: ${b.sf} סופגניות`;
  try { $("handle").value = localStorage.getItem("sufganiyot-handle") || ""; } catch {}
  setTimeout(() => { if (!st.on) $("over").hidden = Q.has("rec") && Q.has("nosheet"); }, Q.has("rec") ? 0 : 1600);
  if (CFG.board) loadTop("top2");
}

const camPos = new THREE.Vector3(), look = new THREE.Vector3();
let last = performance.now();
const FIXED = Q.has("rec") ? 1 / 30 : 0;                                                  // ?rec: fixed 30 fps steps so a capture plays at real speed
function frame(now) {
  const dt = FIXED || Math.min(0.05, (now - last) / 1000); last = now;
  if (st.on) step(dt);
  sfx.engineHum(st.on, st.speed);
  for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.userData.t += dt; p.scale.setScalar(p.userData.s * (1 + p.userData.t * 3)); p.material.opacity = Math.max(0, 0.7 - p.userData.t * 1.2); if (p.userData.t > 0.6) { scene.remove(p); puffs.splice(i, 1); } }
  if (toastT > 0 && (toastT -= dt) <= 0) $("toast").hidden = true;
  if (gainT > 0 && (gainT -= dt) <= 0) $("gain").hidden = true;
  if (areaT > 0 && (areaT -= dt) <= 0) $("area").hidden = true;
  camPos.set(st.x * 0.6, 1.9, st.z + 3.9); camera.position.lerp(camPos, st.on ? 0.18 : 0.06);
  look.set(st.x * 0.6, 0.95, st.z - 6); camera.lookAt(look);
  glow.position.set(rider.position.x, 3.2, rider.position.z - 5);
  if (st.on) hud();
  renderer.render(scene, camera);
  if (!FIXED) requestAnimationFrame(frame);
}
// ?rec drives frames from outside (window.__tick) so a headless browser can capture every frame
if (Q.has("rec")) window.__tick = (n = 1) => { for (let i = 0; i < n; i++) frame(performance.now()); };

$("go").addEventListener("click", () => { sfx.unlock(); start(); });
$("again").addEventListener("click", () => { sfx.unlock(); start(); });
const muteBtn = $("mute");
const showMute = () => { muteBtn.textContent = sfx.isMuted() ? "🔇" : "🔊"; muteBtn.setAttribute("aria-label", sfx.isMuted() ? "הפעלת סאונד" : "השתקת סאונד"); };
muteBtn.addEventListener("click", (e) => { e.stopPropagation(); sfx.unlock(); sfx.setMuted(!sfx.isMuted()); $("introv").muted = sfx.isMuted(); showMute(); muteBtn.blur(); }); showMute();
$("share").addEventListener("click", () => {
  const text = `סבתא רחל ברחה עם ${st.sf} סופגניות עד ${district(st.night)} 🍩🚓 נסו לעקוף אותי:`;
  const url = ON_SITE ? location.origin + "/sufganiyot?src=share" : location.href;
  const copy = () => navigator.clipboard?.writeText(text + " " + url).then(() => ($("share").textContent = "הקישור הועתק ✓")).catch(() => {});
  if (navigator.share) navigator.share({ title: "שוד הסופגניות", text, url }).catch((e) => { if (e?.name !== "AbortError") copy(); });
  else copy();
});

// ---------- leaderboard (off until the CRM table knows about this game: config.json "board") ----------
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
let myHandle = ""; try { myHandle = localStorage.getItem("sufganiyot-handle") || ""; } catch {}
async function loadTop(id) {
  const el = $(id);
  try {
    const j = await (await fetch(API + "?game=sufganiyot&day=today", { cache: "no-store" })).json();
    el.innerHTML = (j.top || []).length ? j.top.map((r, i) => `<li class="${r.handle === myHandle ? "me" : ""}"><span>${i + 1}. <span class="h">@${esc(r.handle)}</span></span><span class="s">${Number(r.coins ?? r.score)} סופגניות</span></li>`).join("") : '<li class="muted">עוד אין שיאים היום. תהיו הראשונים!</li>';
  } catch { el.innerHTML = '<li class="muted">הטבלה תעלה עוד רגע</li>'; }
}
$("sub").addEventListener("submit", async (e) => {
  e.preventDefault();
  const handle = $("handle").value.trim().replace(/^@/, "").toLowerCase();
  if (!/^[a-z0-9._]{1,30}$/.test(handle)) { $("rank").hidden = false; $("rank").textContent = "שם משתמש באנגלית, מספרים, נקודה או קו תחתון"; return; }
  myHandle = handle; try { localStorage.setItem("sufganiyot-handle", handle); } catch {}
  $("send").disabled = true;
  const seconds = Math.max(1, Math.round(st.t));
  try {
    const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ game: "sufganiyot", id: uuid(), vid: visitor(), handle, seconds, coins: Math.min(st.sf, seconds * 6), night: st.night }) });
    $("rank").hidden = false;
    if (r.status === 200) { const j = await r.json(); $("rank").textContent = `🏆 מקום ${j.rank} היום!`; }
    else { $("rank").textContent = "התוצאה לא נשמרה. נסו משחק נוסף 🙏"; $("send").disabled = false; }
  } catch { $("rank").hidden = false; $("rank").textContent = "לא הצלחנו לשמור. נסו שוב בעוד רגע"; $("send").disabled = false; }
  loadTop("top2");
});
if (!CFG.board) { $("boardA").hidden = true; $("boardB").hidden = true; $("sub").hidden = true; }

// ---------- measurement (same anonymous ids as the rest of the site; only on the site itself) ----------
function visitor() { try { let v = localStorage.getItem("orci-vid"); if (!v) { v = uuid(); localStorage.setItem("orci-vid", v); } return v; } catch { return null; } }
const optedOut = () => { try { return localStorage.getItem("orci-notrack") === "1"; } catch { return false; } };
if (ON_SITE && !optedOut()) { try { const sid = (() => { try { let s = sessionStorage.getItem("orci-sid"); if (!s) { s = uuid(); sessionStorage.setItem("orci-sid", s); } return s; } catch { return uuid(); } })(); const src = (Q.get("src") || "").toLowerCase(); const b = JSON.stringify({ t: "view", id: uuid(), sid, vid: visitor(), path: "/play/sufganiyot", ref: document.referrer || null, utm: ["bio", "dm", "site", "share", "game"].includes(src) ? src : null, w: innerWidth }); if (!navigator.sendBeacon?.(TRACK, b)) fetch(TRACK, { method: "POST", body: b, keepalive: true, mode: "no-cors" }).catch(() => {}); } catch {} }

// start screen: Savta Rachel on her scooter at the top of Florentin
reset(); rider.position.set(0, 0, 0); camera.position.set(0, 1.9, 3.9); showBest(); chasers.forEach((c) => (c.visible = false));
if (CFG.board) loadTop("top");
$("loading").classList.add("done");
if (FIXED) frame(performance.now()); else requestAnimationFrame(frame);
if (Q.has("debug")) window.__game = { setBot: (v) => (BOT = v), st, step, start, end, act, obs, coins, spawn, scene, camera, renderer, rider, sfx, begin, hud };
if (Q.has("autostart")) start();
