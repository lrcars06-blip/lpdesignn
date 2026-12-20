/* LP Design · le monogramme en métal : il se forge à l'intro, puis accompagne toute la page au défilement. */
import * as THREE from "../vendor/three.module.min.js";
import SHAPES from "./monogram-shapes.js";

/* ---------- Réglages (matière, accent, rythme) ---------- */
const LOOK = {
  plates: 12,                 // une plaque par site livré
  depth: 0.3,                 // épaisseur totale, pour une hauteur de lettre de 1
  steel: { color: 0xd4d4d0, roughness: 0.33 },
  dark: { color: 0x141414, roughness: 0.42 },
  accent: 0xff4a1c,
  accentPlate: 6,
  darkPlates: [3, 9],
  introSeconds: 7
};

const root = document.documentElement;
const canvas = document.getElementById("stage");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const endIntro = () => { root.classList.remove("intro-on"); window.dispatchEvent(new Event("lp:intro-end")); };
const reveal = () => window.dispatchEvent(new Event("lp:reveal"));

try { if (!canvas) throw new Error("no stage"); start(); }
catch (e) { console.warn("Monogramme 3D indisponible :", e); if (canvas) canvas.remove(); reveal(); endIntro(); }

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.set(0, 0, 7);
  const VIEW_H = 2 * 7 * Math.tan(THREE.MathUtils.degToRad(14));

  /* ---------- Lumière de studio : des boîtes à lumière, réfléchies par le métal ---------- */
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0x030303, side: THREE.BackSide })));
  const box = (w, h, color, k, pos, look) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(...(look || [0, 0, 0])); env.add(m);
  };
  box(9, 3.2, 0xffffff, 9, [0, 8, 3]);              // grande boîte au-dessus
  box(1.2, 12, 0xf2f4ff, 7, [-9, 1, 4]);            // bandeau froid à gauche
  box(0.9, 10, LOOK.accent, 5, [9, 0, 2]);          // filet vermillon à droite
  box(5, 1, 0xffffff, 5, [3, -7, 5]);               // rappel bas
  box(3, 3, 0xffe9d6, 2.5, [-4, 3, -9]);            // contre-jour chaud
  box(14, 0.5, 0xffffff, 6, [0, 2.5, 10]);          // ligne d'horizon face caméra
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(env, 0.035).texture;
  pmrem.dispose();

  /* ---------- Brossage du métal ---------- */
  const brush = (() => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 512;
    const g = c.getContext("2d"); g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const v = 96 + Math.random() * 64 | 0; g.strokeStyle = "rgba(" + v + "," + v + "," + v + "," + (0.25 + Math.random() * 0.5) + ")";
      g.lineWidth = Math.random() < 0.9 ? 1 : 2; const y = Math.random() * 512, x = Math.random() * 512, w = 60 + Math.random() * 380;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); if (x + w > 512) { g.beginPath(); g.moveTo(0, y); g.lineTo(x + w - 512, y); g.stroke(); }
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.6, 5); t.anisotropy = 8; return t;
  })();

  /* ---------- Les plaques ---------- */
  const shapes = SHAPES.map(g => {
    const s = new THREE.Shape(g.outer.map(p => new THREE.Vector2(p[0], p[1])));
    g.holes.forEach(h => s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1])))));
    return s;
  });
  const N = LOOK.plates, pitch = LOOK.depth / N, bevel = 0.007;
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: pitch * 0.9 - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3 });
  geo.translate(0, 0, -(pitch * 0.9 - bevel * 2) / 2);
  const group = new THREE.Group(); scene.add(group);
  const plates = [];
  for (let i = 0; i < N; i++) {
    const accent = i === LOOK.accentPlate, dark = LOOK.darkPlates.includes(i);
    const mat = new THREE.MeshPhysicalMaterial(accent
      ? { color: LOOK.accent, metalness: 0.15, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 }
      : { color: dark ? LOOK.dark.color : LOOK.steel.color, metalness: 1, roughness: dark ? LOOK.dark.roughness : LOOK.steel.roughness, bumpMap: brush, bumpScale: 0.12, anisotropy: 0.75 });
    mat.emissive = new THREE.Color(0);
    const m = new THREE.Mesh(geo, mat); group.add(m);
    plates.push({ m, mat, heat: 0, hit: false, k: i - (N - 1) / 2 });
  }

  /* ---------- Étincelles ---------- */
  const SP = 420, sPos = new Float32Array(SP * 3), sVel = new Float32Array(SP * 3), sLife = new Float32Array(SP);
  const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  const sparks = new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xffa24a, size: 0.035, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
  sparks.frustumCulled = false; group.add(sparks);
  for (let i = 0; i < SP; i++) sPos[i * 3 + 1] = 99;
  const outline = SHAPES.flatMap(g => g.outer);
  let sNext = 0;
  const burst = (z, n) => {
    for (let j = 0; j < n; j++) {
      const i = sNext = (sNext + 1) % SP, p = outline[Math.random() * outline.length | 0], a = Math.random() * Math.PI * 2, v = 0.6 + Math.random() * 2.2;
      sPos[i * 3] = p[0]; sPos[i * 3 + 1] = p[1]; sPos[i * 3 + 2] = z;
      sVel[i * 3] = Math.cos(a) * v; sVel[i * 3 + 1] = Math.sin(a) * v + 0.8; sVel[i * 3 + 2] = (Math.random() - 0.5) * 2.4; sLife[i] = 0.5 + Math.random() * 0.9;
    }
  };

  /* ---------- Poses : une par étape de la page ---------- */
  const mobile = () => innerWidth < 860;
  const P = (o) => Object.assign({ x: 0, y: 0, s: 0.5, rx: 0, ry: 0, rz: 0, e: 0, fan: 0, dim: 1 }, o);
  const stops = [
    ["#contenu", P({ x: 0.24, s: 0.36, rx: -0.1, ry: -0.5 }), P({ y: 0.2, s: 0.3, rx: -0.1, ry: -0.5 })],
    ["#realisations .section-head", P({ x: 0.25, s: 0.3, rx: 0.14, ry: -1.2, e: 1 }), P({ y: 0.22, s: 0.2, rx: 0.14, ry: -1.15, e: 1 })],
    ["#worksIndex", P({ x: 0.3, s: 0.5, rx: 0.1, ry: -1.9, e: 0.5, dim: 0.16 }), P({ s: 0.3, ry: -1.9, e: 0.5, dim: 0.12 })],
    ["#offre .section-head", P({ x: 0.26, s: 0.34, rx: -0.55, ry: 0.55, rz: 0.1, e: 0.3, fan: 0.5 }), P({ y: 0.22, s: 0.26, rx: -0.55, ry: 0.55, e: 0.3, fan: 0.5 })],
    ["#offre .pillars", P({ x: 0.3, s: 0.6, rx: -0.9, ry: 1.2, e: 0.1, dim: 0.14 }), P({ s: 0.32, rx: -0.9, ry: 1.2, dim: 0.1 })],
    ["#espace", P({ x: 0, s: 1.1, rx: -1.25, ry: 0, rz: 0.5, dim: 0.14 }), P({ s: 0.5, rx: -1.25, rz: 0.5, dim: 0.1 })],
    ["#apropos", P({ x: -0.27, s: 0.34, rx: -0.06, ry: 0.5 + Math.PI * 2 }), P({ y: 0.24, s: 0.28, ry: 0.5 + Math.PI * 2 })],
    ["#pourquoi", P({ x: 0.32, s: 0.5, rx: 0.2, ry: 3.6 + Math.PI * 2, e: 0.25, dim: 0.14 }), P({ s: 0.3, ry: 3.6 + Math.PI * 2, e: 0.25, dim: 0.1 })],
    ["#tarifs .section-head", P({ x: 0.26, s: 0.3, rx: 0.35, ry: 5.4 + Math.PI * 2, e: 0.7, fan: -0.25 }), P({ y: 0.22, s: 0.22, rx: 0.35, ry: 5.4 + Math.PI * 2, e: 0.7, fan: -0.25 })],
    ["#tarifs .offers", P({ x: 0, s: 0.9, rx: 0.2, ry: 6 + Math.PI * 2, e: 0.2, dim: 0.1 }), P({ s: 0.4, ry: 6 + Math.PI * 2, dim: 0.08 })],
    ["#methode .section-head", P({ x: 0.26, s: 0.28, rx: 0.1, ry: Math.PI * 4 - 1.1, e: 1, fan: 0.3 }), P({ y: 0.22, s: 0.2, ry: Math.PI * 4 - 1.1, e: 1, fan: 0.3 })],
    ["#methode .steps", P({ x: 0.27, y: 0.02, s: 0.32, rx: -0.08, ry: Math.PI * 4 - 0.45, dim: 1 }), P({ s: 0.3, ry: Math.PI * 4 - 0.45, dim: 0.14 })],
    ["#faq", P({ x: -0.3, s: 0.6, rx: 0.3, ry: Math.PI * 4 + 0.9, e: 0.15, dim: 0.12 }), P({ s: 0.32, ry: Math.PI * 4 + 0.9, dim: 0.08 })],
    ["#projet", P({ x: 0.3, s: 0.7, rx: -0.3, ry: Math.PI * 4 + 2.2, dim: 0.1 }), P({ s: 0.34, ry: Math.PI * 4 + 2.2, dim: 0.08 })],
    [".footer-stage", P({ y: 0.04, s: 0.34, rx: -0.08, ry: Math.PI * 6 - 0.35 }), P({ y: 0.02, s: 0.3, rx: -0.08, ry: Math.PI * 6 - 0.35 })]
  ].map(([sel, d, m]) => ({ el: document.querySelector(sel), d, m })).filter(s => s.el);
  const KEYS = ["x", "y", "s", "rx", "ry", "rz", "e", "fan", "dim"];
  const docMid = el => { let t = 0, n = el; while (n) { t += n.offsetTop; n = n.offsetParent; } return t + Math.min(el.offsetHeight, innerHeight) / 2; };
  let marks = [];
  const measure = () => { marks = stops.map(s => docMid(s.el)); marks[0] = innerHeight / 2; };
  const target = P({}), cur = P({});
  const aim = () => {
    const y = scrollY + innerHeight / 2, mob = mobile();
    let i = 0; while (i < marks.length - 2 && y > marks[i + 1]) i++;
    const a = stops[i], b = stops[i + 1] || a, span = (marks[i + 1] - marks[i]) || 1;
    let t = Math.min(1, Math.max(0, (y - marks[i]) / span)); t = t * t * (3 - 2 * t);
    const pa = mob ? a.m : a.d, pb = mob ? b.m : b.d;
    KEYS.forEach(k => { target[k] = pa[k] + (pb[k] - pa[k]) * t; });
  };

  /* ---------- Taille ---------- */
  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 860 ? 2 : 1.75));
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); measure();
  };
  addEventListener("resize", resize); addEventListener("load", measure);
  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(document.body);
  resize(); aim(); Object.assign(cur, target);

  /* ---------- Souris : légère parallaxe ---------- */
  let mx = 0, my = 0, pmx = 0, pmy = 0;
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) addEventListener("pointermove", e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });

  /* ---------- Intro ---------- */
  const T = LOOK.introSeconds, tHit = i => 0.9 + i * (T * 0.42 / N), tLights = T * 0.6, tReveal = T * 0.78;
  let intro = root.classList.contains("intro-on") && !reduce, t0 = performance.now(), skipTo = 0, revealed = false;
  const hot = new THREE.Color(), cA = new THREE.Color(0xff2a00), cB = new THREE.Color(0xffd9a0);
  if (intro) {
    const skip = () => { const t = (performance.now() - t0) / 1000 + skipTo; if (t < tReveal) skipTo += tReveal - t; };
    ["click", "keydown", "wheel", "touchstart"].forEach(ev => addEventListener(ev, skip, { once: true, passive: true }));
  } else { reveal(); endIntro(); }

  /* ---------- Boucle ---------- */
  let last = performance.now();
  const frame = now => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const t = (now - t0) / 1000 + skipTo;
    aim();
    const k = 1 - Math.pow(0.0018, dt);
    KEYS.forEach(key => { cur[key] += (target[key] - cur[key]) * k; });
    pmx += (mx - pmx) * 0.06; pmy += (my - pmy) * 0.06;

    let envI = 1, introMix = 0, shake = 0;
    if (intro) {
      introMix = 1 - THREE.MathUtils.smoothstep(t, tReveal - 0.4, T);
      envI = 0.06 + 0.94 * THREE.MathUtils.smoothstep(t, tLights, tLights + 1.6);
      if (!revealed && t >= tReveal) { revealed = true; reveal(); }
      if (t >= T) { intro = false; endIntro(); }
    }
    const vw = VIEW_H * camera.aspect, mob = mobile();
    const ix = 0, iy = mob ? 0.04 : 0, is = mob ? 0.3 : 0.4;
    const x = THREE.MathUtils.lerp(cur.x, ix, introMix), y = THREE.MathUtils.lerp(cur.y, iy, introMix), s = THREE.MathUtils.lerp(cur.s, is, introMix);
    const fit = Math.min(1, (vw * 0.92) / (2.14 * s * VIEW_H));   // jamais plus large que l'écran
    group.scale.setScalar(s * VIEW_H * fit);
    const idle = reduce ? 0 : 1;
    group.rotation.set(
      cur.rx + pmy * 0.18 + Math.sin(now / 2600) * 0.035 * idle,
      cur.ry + pmx * 0.3 + Math.sin(now / 3400) * 0.07 * idle + introMix * (-0.9 + t * 0.12),
      cur.rz);

    plates.forEach((p, i) => {
      let z = p.k * pitch * (1 + cur.e * 5.2), ry = cur.fan * p.k * 0.11, px = cur.fan * p.k * 0.05, py = 0;
      if (intro || p.heat > 0.001) {
        const th = tHit(i);
        if (t < th) {                       // la plaque arrive, de plus en plus vite
          const u = Math.max(0, 1 - (th - t) / 0.7), far = 5.5 * (1 - u * u * u);
          z += far; ry += (1 - u) * 0.9 * (i % 2 ? 1 : -1); py = (1 - u) * 0.5; p.m.visible = t > th - 0.7; p.heat = 1;
        } else {
          p.m.visible = true;
          if (!p.hit) { p.hit = true; burst(p.k * pitch, 34); }
          const since = t - th; p.heat = Math.exp(-since / 1.5); if (since < 0.25) shake = Math.max(shake, (0.25 - since) * 0.05);
        }
        hot.copy(cA).lerp(cB, Math.min(1, p.heat * p.heat * 1.3)).multiplyScalar(p.heat * 2.4);
        p.mat.emissive.copy(hot);
      }
      p.mat.envMapIntensity = envI;
      p.m.position.set(px, py, z); p.m.rotation.y = ry;
    });
    group.position.set(x * vw + (Math.random() - 0.5) * shake, y * VIEW_H + (Math.random() - 0.5) * shake, 0);

    let alive = false;
    for (let i = 0; i < SP; i++) {
      if (sLife[i] <= 0) continue; alive = true; sLife[i] -= dt;
      sVel[i * 3 + 1] -= 3.2 * dt;
      sPos[i * 3] += sVel[i * 3] * dt; sPos[i * 3 + 1] += sVel[i * 3 + 1] * dt; sPos[i * 3 + 2] += sVel[i * 3 + 2] * dt;
      if (sLife[i] <= 0) sPos[i * 3 + 1] = 99;
    }
    if (alive) sGeo.attributes.position.needsUpdate = true;
    sparks.visible = alive;

    canvas.style.opacity = (intro ? 1 : cur.dim).toFixed(3);
    renderer.render(scene, camera);
  };
  requestAnimationFrame(frame);
}
