// Úvodný 3D objekt: tekutý "kov" z Three.js. Povrch sa vlní šumom, farby prechádzajú
// z oranžovej cez jantárovú do kobaltovej, okraj chytá svetlo. Reaguje na kurzor a scroll.
import { WebGLRenderer, Scene, PerspectiveCamera, Mesh, IcosahedronGeometry, ShaderMaterial, Vector2, Color } from "three";

const noise = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const vertexShader = /* glsl */`
uniform float uTime; uniform vec2 uPointer; uniform float uAmp;
varying vec3 vNormal; varying vec3 vView; varying float vNoise;
${noise}
float field(vec3 p){
  return snoise(p*1.15+vec3(uTime*0.18,uTime*0.12,0.0))*0.55
       + snoise(p*2.6-vec3(0.0,uTime*0.22,uTime*0.1))*0.18;
}
void main(){
  vec3 p=position;
  float n=field(normalize(p)+vec3(uPointer*0.35,0.0));
  vNoise=n;
  vec3 displaced=p+normal*n*uAmp;
  // normála z posunutých susedov, aby svetlo sedelo na vlnách
  vec3 t=normalize(cross(normal,vec3(0.0,1.0,0.0)+0.001)); vec3 b=normalize(cross(normal,t));
  float e=0.02;
  vec3 pt=p+t*e; vec3 pb=p+b*e;
  pt+=normalize(pt)*field(normalize(pt)+vec3(uPointer*0.35,0.0))*uAmp;
  pb+=normalize(pb)*field(normalize(pb)+vec3(uPointer*0.35,0.0))*uAmp;
  vec3 nrm=normalize(cross(pt-displaced,pb-displaced));
  if(dot(nrm,normal)<0.0) nrm=-nrm;
  vec4 mv=modelViewMatrix*vec4(displaced,1.0);
  vNormal=normalize(normalMatrix*nrm);
  vView=normalize(-mv.xyz);
  gl_Position=projectionMatrix*mv;
}`;

const fragmentShader = /* glsl */`
uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform float uTime;
varying vec3 vNormal; varying vec3 vView; varying float vNoise;
void main(){
  vec3 n=normalize(vNormal);
  float fres=pow(1.0-max(dot(n,vView),0.0),2.4);
  float band=0.5+0.5*sin(vNoise*5.0+n.y*2.2+uTime*0.35);
  vec3 base=mix(uA,uB,smoothstep(0.15,0.85,band));
  base=mix(base,uC,smoothstep(0.35,1.0,n.x*0.6-n.y*0.5+vNoise*0.6));
  vec3 L=normalize(vec3(-0.4,0.8,0.6));
  float diff=0.35+0.65*max(dot(n,L),0.0);
  float spec=pow(max(dot(reflect(-L,n),vView),0.0),36.0);
  vec3 col=base*diff+spec*vec3(1.0,0.93,0.82)*0.9+fres*vec3(1.0,0.82,0.6)*0.55;
  col*=0.92;
  gl_FragColor=vec4(col,1.0);
}`;

export function mountHero(canvas, { reduced }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  if (!renderer.getContext()) throw new Error("no webgl");
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 7.2);

  const uniforms = {
    uTime: { value: 0 }, uPointer: { value: new Vector2() }, uAmp: { value: 0.42 },
    uA: { value: new Color("#ff5a1f") }, uB: { value: new Color("#ffb347") }, uC: { value: new Color("#3d63ff") }
  };
  const mesh = new Mesh(new IcosahedronGeometry(1.25, 72), new ShaderMaterial({ uniforms, vertexShader, fragmentShader }));
  scene.add(mesh);

  // na širokej obrazovke vpravo, na telefóne menší medzi popiskami a menom
  const place = () => canvas.clientWidth / canvas.clientHeight > 1.1 ? { x: 1.35, y: 0.15, s: 1 } : { x: 0.15, y: 0.25, s: 0.62 };
  const pointer = new Vector2(), eased = new Vector2();
  let scroll = 0;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 760 ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const l = place();
    mesh.position.set(l.x, l.y, 0);
    mesh.scale.setScalar(l.s);
  };
  resize();
  addEventListener("resize", resize);
  addEventListener("pointermove", e => { pointer.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)); }, { passive: true });
  addEventListener("scroll", () => { scroll = Math.min(scrollY / innerHeight, 1.2); }, { passive: true });

  let visible = true, running = !reduced, last = performance.now(), t = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  document.addEventListener("visibilitychange", () => { last = performance.now(); });

  const render = () => {
    eased.lerp(pointer, 0.05);
    uniforms.uPointer.value.copy(eased);
    uniforms.uTime.value = t;
    mesh.rotation.y = t * 0.12 + eased.x * 0.35;
    mesh.rotation.x = eased.y * 0.25 + scroll * 0.6;
    const l = place();
    mesh.position.y += (l.y + scroll * 0.9 - mesh.position.y) * 0.1;
    mesh.scale.setScalar(l.s * (1 - scroll * 0.25));
    canvas.style.opacity = String(Math.max(0, 1 - scroll * 0.9));
    renderer.render(scene, camera);
  };

  if (!running) { t = 2.0; render(); return; }
  const loop = now => {
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!visible || document.hidden) return;
    t += dt;
    render();
  };
  requestAnimationFrame(loop);
}
