// Úvodný 3D objekt: detailný model objektívu 50 mm f/1.4, osvetlený ako pri produktovom fotení.
// Tubus je sústružený z profilov (LatheGeometry): predný prstenec s nápisom, gumený zaostrovací
// krúžok s rebrovaním, stupnica vzdialeností, clonový krúžok s číslami, chrómový bajonet.
// Predné sklá majú fyzikálny materiál s lomom svetla a farebnou antireflexnou vrstvou.
// Vnútri je clona z 9 lamiel. Pri načítaní sa otvorí z f/16, pri scrolle sa objektív otočí
// čelom ku kamere, clona sa otvorí naplno a kamera prejde objektívom do obsahu.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, ExtrudeGeometry, LatheGeometry, SphereGeometry,
  RingGeometry, CircleGeometry, PlaneGeometry, BoxGeometry, MeshStandardMaterial, MeshPhysicalMaterial,
  MeshBasicMaterial, CanvasTexture, PMREMGenerator, Color, Vector2, Matrix4, DoubleSide, BackSide, SRGBColorSpace,
  RepeatWrapping, ACESFilmicToneMapping
} from "three";

/* ---------- Clona ---------- */
const BLADES = 9, PIVOT_R = 1.0, BLADE_W = 0.56, BLADE_L = 2.1, OPEN_R = 0.94;
function openingRadius(beta, phi) {
  const a = phi + Math.PI / 2 + beta;
  const P = [PIVOT_R * Math.cos(phi), PIVOT_R * Math.sin(phi)];
  const n = [-Math.sin(a), Math.cos(a)], d = [Math.cos(a), Math.sin(a)];
  const Q = [P[0] + n[0] * BLADE_W / 2, P[1] + n[1] * BLADE_W / 2];
  return Math.abs(Q[0] * d[1] - Q[1] * d[0]);
}
function betaFor(radius) {
  let lo = -0.9, hi = 0.9;
  for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (openingRadius(mid, 0) > radius) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
const fToRadius = f => Math.max(0.05, Math.min(OPEN_R, 0.9 * 1.4 / f));

/* ---------- Textúry kreslené do canvasu ---------- */
const canvasTex = (w, h, draw, srgb = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
};
// normálová mapa rebrovania (výškový profil → normály)
function ribNormal(period, sharp = 1) {
  return canvasTex(256, 8, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let x = 0; x < w; x++) {
      const p = (x % period) / period;
      const slope = -Math.sin(p * Math.PI * 2) * sharp;
      const len = Math.hypot(slope, 1);
      const r = Math.round((slope / len * 0.5 + 0.5) * 255), b = Math.round((1 / len * 0.5 + 0.5) * 255);
      for (let y = 0; y < h; y++) { const i = (y * w + x) * 4; img.data[i] = r; img.data[i + 1] = 128; img.data[i + 2] = b; img.data[i + 3] = 255; }
    }
    g.putImageData(img, 0, 0);
  }, false);
}
// text okolo obvodu pásu (u = okolo osi). center = poloha stredu stupnice na obvode (0–1)
function bandTexture(items, { bg = "#0f0e0d", center = 0.25, span = 0.22, size = 64, line = false } = {}) {
  return canvasTex(4096, 256, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(255,255,255,${0.012 + (y % 6 === 0 ? 0.012 : 0)})`; g.fillRect(0, y, w, 1); }
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = `600 ${size}px 'Mona Sans', Arial, sans-serif`;
    items.forEach((it, i) => {
      const u = center - span / 2 + (items.length === 1 ? span / 2 : (i / (items.length - 1)) * span);
      g.fillStyle = it.color || "rgba(239,233,220,.92)";
      g.fillText(it.text, u * w, h * (it.y ?? 0.5));
    });
    if (line) { g.fillStyle = "rgba(239,233,220,.9)"; g.fillRect(center * w - 3, 0, 6, h * 0.5); g.fillStyle = "#ff5a1f"; g.beginPath(); g.arc(center * w, h * 0.78, 14, 0, Math.PI * 2); g.fill(); }
  });
}
function faceTexture() {
  return canvasTex(1024, 1024, (g) => {
    g.fillStyle = "#0e0d0c"; g.fillRect(0, 0, 1024, 1024);
    for (let r = 300; r < 512; r += 2) { g.strokeStyle = `rgba(255,255,255,${0.01 + (r % 8 === 0 ? 0.02 : 0)})`; g.beginPath(); g.arc(512, 512, r, 0, Math.PI * 2); g.stroke(); }
    g.translate(512, 512);
    const write = (text, radius, start, color, font) => {
      g.font = font; g.fillStyle = color;
      [...text].forEach((ch, i) => { g.save(); g.rotate(start + i * 0.05); g.translate(0, -radius); g.fillText(ch, -g.measureText(ch).width / 2, 0); g.restore(); });
    };
    write("KAMIL HORTÍK  PHOTO & WEB", 448, -1.32, "rgba(239,233,220,.9)", "600 30px 'Mona Sans', Arial, sans-serif");
    write("KH 50 mm 1:1.4  ⌀58", 448, 2.0, "rgba(239,233,220,.75)", "500 28px 'Mona Sans', Arial, sans-serif");
    g.fillStyle = "#ff5a1f"; g.beginPath(); g.arc(0, -452, 8, 0, Math.PI * 2); g.fill();
  });
}
function lightTexture() {
  return canvasTex(512, 512, (g) => {
    g.fillStyle = "#030202"; g.fillRect(0, 0, 512, 512);
    const grd = g.createRadialGradient(256, 256, 0, 256, 256, 256);
    grd.addColorStop(0, "rgba(255,246,228,1)"); grd.addColorStop(0.3, "rgba(255,196,120,.95)");
    grd.addColorStop(0.65, "rgba(255,110,40,.5)"); grd.addColorStop(1, "rgba(20,6,3,1)");
    g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 30; i++) {
      const x = 256 + (rnd() - 0.5) * 380, y = 256 + (rnd() - 0.5) * 380, r = 12 + rnd() * 40;
      g.fillStyle = `rgba(255,${180 + Math.round(rnd() * 60)},${120 + Math.round(rnd() * 70)},${0.07 + rnd() * 0.16})`;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
  });
}

/* ---------- Štúdio: softboxy, ktoré sa zrkadlia v kove a skle ---------- */
function studio(renderer) {
  const env = new Scene();
  env.add(new Mesh(new BoxGeometry(30, 30, 30), new MeshBasicMaterial({ color: 0x070605, side: BackSide })));
  const box = (w, h, hex, k, x, y, z) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(hex).multiplyScalar(k), side: DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  box(10, 3.2, 0xffffff, 5.5, 0, 8, 5);      // horný softbox
  box(2.2, 10, 0xffe0c0, 4.0, -9, 1, 4);     // ľavý pás, teplý
  box(2.0, 10, 0xffffff, 4.2, 9, 0, 3);      // pravý pás
  box(1.4, 12, 0xfff1e0, 5.0, 5, 1, 8);      // predný bočný pás: odlesk po dĺžke tubusu
  box(9, 2.2, 0xff6a2a, 1.6, 0, -8, 3);      // spodný odraz v akcentovej farbe
  box(5, 5, 0x8fa6ff, 0.9, 0, 3, -10);       // studené kontrasvetlo
  return new PMREMGenerator(renderer).fromScene(env, 0.035).texture;
}

export function mountHero(canvas, { reduced }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  if (!renderer.getContext()) throw new Error("no webgl");
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new Scene();
  scene.environment = studio(renderer);
  const camera = new PerspectiveCamera(28, 1, 0.05, 80);
  camera.position.set(0, 0, 10);

  const lens = new Group();
  scene.add(lens);

  // materiály
  const anodized = new MeshPhysicalMaterial({ color: 0x1c1a19, metalness: 0.8, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.3, envMapIntensity: 1.5 });
  const satin = new MeshPhysicalMaterial({ color: 0x232120, metalness: 0.92, roughness: 0.24, clearcoat: 0.5, clearcoatRoughness: 0.18, envMapIntensity: 1.6 });
  const chrome = new MeshStandardMaterial({ color: 0xd6d8dc, metalness: 1, roughness: 0.12 });
  const flock = new MeshStandardMaterial({ color: 0x050505, metalness: 0, roughness: 1, side: DoubleSide });
  const ribs = ribNormal(16, 1.6); ribs.wrapS = RepeatWrapping; ribs.repeat.set(90, 1);
  const rubber = new MeshPhysicalMaterial({ color: 0x121212, metalness: 0, roughness: 0.62, sheen: 0.6, sheenRoughness: 0.5, envMapIntensity: 1.4, normalMap: ribs, normalScale: new Vector2(1.4, 1.4) });
  const fine = ribNormal(8, 1.2); fine.wrapS = RepeatWrapping; fine.repeat.set(150, 1);

  // pomocník: sústružený diel z profilu [polomer, z]
  const turned = [];
  // profil sa zadáva spredu dozadu; pre normály smerom von ho treba otočiť (rastúce z)
  const lathe = (pts, mat, seg = 200, inward = false) => {
    const ordered = inward ? pts : [...pts].reverse();
    const g = new LatheGeometry(ordered.map(([r, z]) => new Vector2(r, z)), seg);
    g.rotateX(Math.PI / 2);
    const m = new Mesh(g, mat); lens.add(m); turned.push(m); return m;
  };
  lathe([[1.5, 0.02], [1.6, 0.02], [1.64, -0.01], [1.64, -0.2], [1.6, -0.23]], satin);           // predný prstenec
  lathe([[1.6, -0.25], [1.67, -0.28], [1.67, -0.96], [1.6, -0.99]], rubber, 256);                // gumený zaostrovací krúžok
  const scaleTex = bandTexture([
    { text: "∞", y: 0.6 }, { text: "10", y: 0.6 }, { text: "5", y: 0.6 }, { text: "3", y: 0.6 }, { text: "2", y: 0.6 },
    { text: "1.5", y: 0.6 }, { text: "1", y: 0.6 }, { text: "0.7", y: 0.6 }, { text: "0.45 m", y: 0.6, color: "#ffb347" }
  ], { center: 0.25, span: 0.2, size: 58 });
  lathe([[1.58, -1.0], [1.58, -1.29]], new MeshPhysicalMaterial({ map: scaleTex, metalness: 0.6, roughness: 0.4, clearcoat: 0.5 }), 256); // stupnica
  lathe([[1.6, -1.3], [1.61, -1.34]], new MeshStandardMaterial({ map: bandTexture([], { center: 0.25, line: true }), metalness: 0.6, roughness: 0.4 }), 256); // index
  const apTex = bandTexture([
    { text: "16" }, { text: "11" }, { text: "8" }, { text: "5.6" }, { text: "4" }, { text: "2.8" }, { text: "2" }, { text: "1.4", color: "#ff5a1f" }
  ], { center: 0.25, span: 0.2, size: 56 });
  lathe([[1.62, -1.36], [1.64, -1.38], [1.64, -1.62], [1.6, -1.65]], new MeshPhysicalMaterial({ map: apTex, normalMap: fine, normalScale: new Vector2(0.5, 0.5), metalness: 0.7, roughness: 0.36, clearcoat: 0.5 }), 256); // clonový krúžok
  lathe([[1.56, -1.67], [1.5, -1.72], [1.5, -2.05], [1.44, -2.08]], anodized);                   // zadný tubus
  lathe([[1.42, -2.09], [1.4, -2.12], [1.4, -2.26], [1.25, -2.3]], chrome);                      // bajonet
  const baffle = [];
  for (let i = 0; i <= 10; i++) { const z = -0.02 - i * 0.16; baffle.push([1.06 - i * 0.008, z], [0.99 - i * 0.008, z - 0.04], [1.0 - i * 0.008, z - 0.1]); }
  lathe(baffle, flock, 128, true);                                                                     // vnútorné clony proti odleskom
  // stupnice natočíme hore, kde ich vidno
  turned.forEach(m => { m.rotation.z = Math.PI * 0.5; });
  // čelná plocha s nápisom
  const face = new Mesh(new RingGeometry(1.06, 1.5, 200, 1), new MeshPhysicalMaterial({ map: faceTexture(), metalness: 0.5, roughness: 0.5, clearcoat: 0.6 }));
  face.position.z = 0.02; lens.add(face);

  // sklá: predná šošovka a dve vnútorné, s farebnou antireflexnou vrstvou
  const glass = new MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.03, transmission: 1, thickness: 0.35, ior: 1.52,
    iridescence: 1, iridescenceIOR: 1.28, iridescenceThicknessRange: [180, 520],
    clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.4, attenuationColor: new Color(0xd8f2ff), attenuationDistance: 3
  });
  const cap = (R, rim, z, flip = false) => {
    const theta = Math.asin(rim / R);
    const g = new SphereGeometry(R, 96, 24, 0, Math.PI * 2, 0, theta);
    g.rotateX(flip ? -Math.PI / 2 : Math.PI / 2);
    const m = new Mesh(g, glass);
    m.position.z = flip ? z + R * Math.cos(theta) : z - R * Math.cos(theta);
    lens.add(m); return m;
  };
  cap(2.6, 1.04, 0.1);          // predná šošovka (vypuklá)
  cap(2.2, 0.96, -0.55, true);  // vnútorná (vydutá)

  // clona v hĺbke tubusu, orezaná na vnútorný kruh
  const iris = new Group(); iris.position.z = -0.85; iris.scale.setScalar(0.95); lens.add(iris);
  const bs = new Shape(), w = BLADE_W / 2;
  bs.moveTo(0, -w); bs.lineTo(BLADE_L, -w); bs.quadraticCurveTo(BLADE_L + 0.25, 0, BLADE_L, w); bs.lineTo(0, w); bs.quadraticCurveTo(-0.25, 0, 0, -w);
  const bladeGeo = new ExtrudeGeometry(bs, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.005, bevelSegments: 1, curveSegments: 12 });
  const bladeMat = new MeshStandardMaterial({ color: 0x0d0c0c, metalness: 0.92, roughness: 0.3 });
  const irisInv = { value: new Matrix4() };
  bladeMat.onBeforeCompile = sh => {
    sh.uniforms.uIrisInv = irisInv;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 uIrisInv;\nvarying vec2 vIrisXY;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvIrisXY = (uIrisInv * modelMatrix * vec4(transformed, 1.0)).xy;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vIrisXY;")
      .replace("void main() {", "void main() {\n  if (length(vIrisXY) > 0.98) discard;");
  };
  const blades = [];
  for (let i = 0; i < BLADES; i++) {
    const phi = (i / BLADES) * Math.PI * 2, pivot = new Group();
    pivot.position.set(PIVOT_R * Math.cos(phi), PIVOT_R * Math.sin(phi), -i * 0.004);
    pivot.add(new Mesh(bladeGeo, bladeMat)); iris.add(pivot); blades.push({ pivot, phi });
  }
  const setAperture = f => { const beta = betaFor(fToRadius(f)); blades.forEach(b => { b.pivot.rotation.z = b.phi + Math.PI / 2 + beta; }); };
  // svetlo za clonou
  // nepriehľadné, aby ho videlo aj sklo (lom svetla počíta len s nepriehľadnými objektmi)
  const glow = new Mesh(new CircleGeometry(1.0, 96), new MeshBasicMaterial({ map: lightTexture(), toneMapped: false }));
  glow.position.z = -1.7; lens.add(glow);
  const back = new Mesh(new CircleGeometry(1.02, 64), new MeshBasicMaterial({ color: 0x030303 })); back.position.z = -1.72; lens.add(back);
  const rear = new Mesh(new CircleGeometry(1.26, 64), anodized); rear.position.z = -2.3; rear.rotation.y = Math.PI; lens.add(rear);

  /* ---------- rozloženie, kurzor, scroll ---------- */
  const place = () => canvas.clientWidth / canvas.clientHeight > 1.1 ? { x: 1.55, y: 0.05, s: 0.92, yaw: -0.82, pitch: 0.24 } : { x: -0.32, y: 0.55, s: 0.54, yaw: -0.5, pitch: 0.22 };
  const resize = () => {
    const w2 = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w2 < 760 ? 1.35 : 1.75));
    renderer.setSize(w2, h, false);
    camera.aspect = w2 / h; camera.updateProjectionMatrix();
  };
  resize(); addEventListener("resize", resize);

  let rendered = false, scroll = 0;
  const pointer = new Vector2(), eased = new Vector2();
  addEventListener("pointermove", e => pointer.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)), { passive: true });
  const onScroll = () => { scroll = Math.min(Math.max(scrollY / (innerHeight || 1), 0), 1); if (scroll < 0.9) rendered = false; };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  let introF = 16, introStart = null;
  if (window.__khIntro) introStart = performance.now();
  else window.addEventListener("kh:intro", () => { introStart = performance.now(); }, { once: true });
  setTimeout(() => { if (introStart === null) introStart = performance.now(); }, 3200);

  let t = 0, last = performance.now(), visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  const ease = k => 1 - Math.pow(1 - k, 3);

  const render = () => {
    eased.lerp(pointer, 0.06);
    const l = place();
    if (introStart !== null) introF = 16 + (2.8 - 16) * ease(Math.min((performance.now() - introStart) / 1800, 1));
    const settled = introStart !== null && performance.now() - introStart > 1800;
    const f = Math.max(1.4, (introF + (settled ? Math.sin(t * 0.6) * 0.25 : 0)) * (1 - scroll) + 1.4 * scroll);
    setAperture(f);
    // 3/4 pohľad ako na produktovej fotke; pri scrolle sa otočí čelom ku kamere a priblíži
    const k = ease(Math.min(scroll * 1.6, 1));
    lens.rotation.y = (l.yaw + eased.x * 0.28 + Math.sin(t * 0.25) * 0.05) * (1 - k);
    lens.rotation.x = (l.pitch - eased.y * 0.18) * (1 - k);
    lens.rotation.z = -0.08 * (1 - k);
    lens.scale.setScalar(l.s * (1 + scroll * 2.4));
    lens.position.set(l.x * (1 - k), l.y * (1 - k), scroll * 6.4);
    const op = Math.max(0, 1 - Math.max(0, scroll - 0.5) * 2.5);
    canvas.style.opacity = String(op);
    canvas.style.visibility = op === 0 ? "hidden" : "visible";
    if (op === 0 && rendered) return;
    rendered = true;
    lens.updateMatrixWorld();
    irisInv.value.copy(iris.matrixWorld).invert();
    renderer.render(scene, camera);
  };

  if (reduced) { introStart = -1e9; render(); return; }
  const loop = now => {
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!visible || document.hidden) return;
    t += dt; render();
  };
  requestAnimationFrame(loop);
}
