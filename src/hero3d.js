// Úvodný 3D objekt: objektív fotoaparátu so skutočnou clonou z 9 lamiel.
// Pri načítaní sa clona otvorí z f/16 na f/2.8, pri scrolle sa otvorí naplno
// a kamera prejde otvorom do stránky. Za clonou je svetlo, ktoré objektívom prechádza.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, ExtrudeGeometry, CylinderGeometry,
  TorusGeometry, RingGeometry, CircleGeometry, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture,
  PMREMGenerator, DirectionalLight, SRGBColorSpace, DoubleSide, Vector2, AdditiveBlending, Matrix4
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const BLADES = 9;
const PIVOT_R = 1.2;      // polomer, na ktorom sú čapy lamiel (skryté za predným prstencom)
const BLADE_W = 0.66;
const BLADE_L = 2.5;
const OPEN_R = 1.1;       // pri tomto polomere otvoru je clona schovaná za prstencom

// Vzdialenosť vnútornej hrany lamely od stredu pri natočení beta
function openingRadius(beta, phi) {
  const a = phi + Math.PI / 2 + beta;
  const P = [PIVOT_R * Math.cos(phi), PIVOT_R * Math.sin(phi)];
  const n = [-Math.sin(a), Math.cos(a)];
  const d = [Math.cos(a), Math.sin(a)];
  const Q = [P[0] + n[0] * BLADE_W / 2, P[1] + n[1] * BLADE_W / 2];
  return Math.abs(Q[0] * d[1] - Q[1] * d[0]);
}
// Natočenie lamely pre požadovaný polomer otvoru (binárne hľadanie)
function betaFor(radius) {
  let lo = -0.9, hi = 0.9;
  for (let k = 0; k < 40; k++) {
    const mid = (lo + hi) / 2;
    if (openingRadius(mid, 0) > radius) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
// Clonové číslo → polomer otvoru (f/1.4 = naplno otvorená, f/16 = takmer zatvorená)
const fToRadius = f => Math.max(0.06, Math.min(OPEN_R, 0.98 * 1.4 / f));

function ringTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d");
  g.fillStyle = "#151210"; g.fillRect(0, 0, 1024, 1024);
  // jemné sústružené drážky
  for (let r = 360; r < 512; r += 3) {
    g.strokeStyle = `rgba(255,255,255,${0.015 + (r % 9 === 0 ? 0.02 : 0)})`;
    g.beginPath(); g.arc(512, 512, r, 0, Math.PI * 2); g.stroke();
  }
  g.translate(512, 512);
  const text = "KAMIL HORTÍK  ·  PHOTO & WEB  ·  50 mm  1:1.4  ·  ⌀58  ·  ";
  g.font = "600 30px 'Mona Sans', Arial, sans-serif";
  g.fillStyle = "rgba(239,233,220,.82)";
  const radius = 430, chars = [...text];
  const step = (Math.PI * 2) / chars.length;
  chars.forEach((ch, i) => {
    g.save(); g.rotate(i * step - Math.PI / 2); g.translate(0, -radius); g.fillText(ch, -8, 0); g.restore();
  });
  // červená bodka ako na objektívoch
  g.fillStyle = "#ff5a1f"; g.beginPath(); g.arc(0, -470, 9, 0, Math.PI * 2); g.fill();
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function lightTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  grd.addColorStop(0, "rgba(255,244,222,1)");
  grd.addColorStop(0.25, "rgba(255,196,120,.95)");
  grd.addColorStop(0.6, "rgba(255,110,40,.55)");
  grd.addColorStop(1, "rgba(120,30,10,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
  // bokeh krúžky
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  for (let i = 0; i < 26; i++) {
    const x = 256 + (rnd() - 0.5) * 360, y = 256 + (rnd() - 0.5) * 360, r = 10 + rnd() * 34;
    g.fillStyle = `rgba(255,${180 + Math.round(rnd() * 60)},${120 + Math.round(rnd() * 60)},${0.08 + rnd() * 0.16})`;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace;
  return t;
}

export function mountHero(canvas, { reduced }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  if (!renderer.getContext()) throw new Error("no webgl");
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new PerspectiveCamera(30, 1, 0.05, 60);
  camera.position.set(0, 0, 9);

  const key = new DirectionalLight(0xffd2a8, 1.6); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new DirectionalLight(0xff7a3a, 1.2); rim.position.set(4, -2, 2); scene.add(rim);

  const lens = new Group();
  scene.add(lens);
  const metal = new MeshStandardMaterial({ color: 0x17130f, metalness: 0.85, roughness: 0.42 });
  const satin = new MeshStandardMaterial({ color: 0x24201c, metalness: 0.9, roughness: 0.28 });

  // tubus objektívu
  const barrel = new Mesh(new CylinderGeometry(1.62, 1.62, 1.1, 128, 1, true), metal);
  barrel.rotation.x = Math.PI / 2; barrel.position.z = -0.55; lens.add(barrel);
  // zaostrovací krúžok s rebrovaním
  const grip = new Mesh(new CylinderGeometry(1.66, 1.66, 0.42, 180, 1, true), satin);
  grip.rotation.x = Math.PI / 2; grip.position.z = -0.62; lens.add(grip);
  for (let i = 0; i < 90; i++) {
    const rib = new Mesh(new CylinderGeometry(0.018, 0.018, 0.42, 6), metal);
    const a = (i / 90) * Math.PI * 2;
    rib.position.set(Math.cos(a) * 1.675, Math.sin(a) * 1.675, -0.62); rib.rotation.x = Math.PI / 2; lens.add(rib);
  }
  // predný prstenec s gravírovaným nápisom
  const face = new Mesh(new RingGeometry(1.1, 1.62, 160, 1), new MeshStandardMaterial({ map: ringTexture(), metalness: 0.55, roughness: 0.5 }));
  face.position.z = 0.0; lens.add(face);
  const lip = new Mesh(new TorusGeometry(1.62, 0.05, 16, 160), satin); lens.add(lip);
  const innerLip = new Mesh(new TorusGeometry(1.1, 0.03, 12, 160), satin); innerLip.position.z = -0.01; lens.add(innerLip);
  // vnútorný tubus až ku clone
  const inner = new Mesh(new CylinderGeometry(1.1, 1.1, 0.32, 128, 1, true), new MeshStandardMaterial({ color: 0x0a0908, metalness: 0.4, roughness: 0.8, side: DoubleSide }));
  inner.rotation.x = Math.PI / 2; inner.position.z = -0.16; lens.add(inner);

  // lamely clony
  const bladeShape = new Shape();
  const w = BLADE_W / 2;
  bladeShape.moveTo(0, -w);
  bladeShape.lineTo(BLADE_L, -w);
  bladeShape.quadraticCurveTo(BLADE_L + 0.3, 0, BLADE_L, w);
  bladeShape.lineTo(0, w);
  bladeShape.quadraticCurveTo(-0.3, 0, 0, -w);
  const bladeGeo = new ExtrudeGeometry(bladeShape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.006, bevelSegments: 1, curveSegments: 12 });
  const bladeMat = new MeshStandardMaterial({ color: 0x0e0d0d, metalness: 0.9, roughness: 0.34 });
  // lamely sú dlhšie ako tubus: všetko mimo vnútorného kruhu objektívu sa oreže
  const lensInv = { value: new Matrix4() };
  bladeMat.onBeforeCompile = shader => {
    shader.uniforms.uLensInv = lensInv;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform mat4 uLensInv;\nvarying vec2 vLensXY;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvLensXY = (uLensInv * modelMatrix * vec4(transformed, 1.0)).xy;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vLensXY;")
      .replace("void main() {", "void main() {\n  if (length(vLensXY) > 1.14) discard;");
  };
  const blades = [];
  for (let i = 0; i < BLADES; i++) {
    const phi = (i / BLADES) * Math.PI * 2;
    const pivot = new Group();
    pivot.position.set(PIVOT_R * Math.cos(phi), PIVOT_R * Math.sin(phi), -0.3 - i * 0.004);
    const blade = new Mesh(bladeGeo, bladeMat);
    pivot.add(blade);
    lens.add(pivot);
    blades.push({ pivot, phi });
  }
  // svetlo za clonou
  const glow = new Mesh(new CircleGeometry(1.1, 96), new MeshBasicMaterial({ map: lightTexture(), transparent: true, blending: AdditiveBlending, depthWrite: false }));
  glow.position.z = -0.7; lens.add(glow);
  const back = new Mesh(new CircleGeometry(1.12, 64), new MeshBasicMaterial({ color: 0x050403 }));
  back.position.z = -0.72; lens.add(back);

  const setAperture = f => {
    const beta = betaFor(fToRadius(f));
    blades.forEach(b => { b.pivot.rotation.z = b.phi + Math.PI / 2 + beta; });
  };

  // rozloženie: na širokej obrazovke vpravo, na telefóne v strede nad menom
  const place = () => canvas.clientWidth / canvas.clientHeight > 1.1 ? { x: 1.75, y: 0.15, s: 1 } : { x: 0, y: 0.35, s: 0.55 };
  const resize = () => {
    const w2 = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w2 < 760 ? 1.5 : 1.75));
    renderer.setSize(w2, h, false);
    camera.aspect = w2 / h; camera.updateProjectionMatrix();
  };
  resize();
  addEventListener("resize", resize);

  let rendered = false;
  const pointer = new Vector2(), eased = new Vector2();
  addEventListener("pointermove", e => pointer.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)), { passive: true });
  let scroll = 0;
  const onScroll = () => { scroll = Math.min(Math.max(scrollY / (innerHeight || 1), 0), 1); if (scroll < 0.9) rendered = false; };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // úvod: f/16 → f/2.8 počas 1,8 s (po načítaní stránky)
  let introF = 16, introStart = null;
  const introDone = () => introStart !== null && performance.now() - introStart > 1800;
  if (window.__khIntro) introStart = performance.now();
  else window.addEventListener("kh:intro", () => { introStart = performance.now(); }, { once: true });
  setTimeout(() => { if (introStart === null) introStart = performance.now(); }, 3200);

  let t = 0, last = performance.now(), visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

  const render = () => {
    eased.lerp(pointer, 0.06);
    const l = place();
    // clona: úvod, potom jemné "dýchanie", pri scrolle sa otvorí naplno
    if (introStart !== null) {
      const k = Math.min((performance.now() - introStart) / 1800, 1);
      const e = 1 - Math.pow(1 - k, 3);
      introF = 16 + (2.8 - 16) * e;
    }
    const breathe = introDone() ? Math.sin(t * 0.6) * 0.25 : 0;
    const f = Math.max(1.4, (introF + breathe) * (1 - scroll) + 1.4 * scroll);
    setAperture(f);
    // objektív sa natočí ku kurzoru a pri scrolle priblíži, kamera prejde otvorom
    lens.rotation.y = eased.x * 0.32 * (1 - scroll) + (l.x > 0 ? -0.28 : 0) * (1 - scroll);
    lens.rotation.x = -eased.y * 0.22 * (1 - scroll);
    lens.rotation.z = t * 0.05;
    const s = l.s * (1 + scroll * 2.2);
    lens.scale.setScalar(s);
    lens.position.set(l.x * (1 - scroll), l.y * (1 - scroll), scroll * 5.2);
    const op = Math.max(0, 1 - Math.max(0, scroll - 0.5) * 2.5);
    canvas.style.opacity = String(op);
    canvas.style.visibility = op === 0 ? "hidden" : "visible";
    if (op === 0 && rendered) return;
    rendered = true;
    lens.updateMatrixWorld();
    lensInv.value.copy(lens.matrixWorld).invert();
    renderer.render(scene, camera);
  };

  if (reduced) { introF = 2.8; introStart = -1e9; render(); return; }
  const loop = now => {
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!visible || document.hidden) return;
    t += dt;
    render();
  };
  requestAnimationFrame(loop);
}
