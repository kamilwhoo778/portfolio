const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, root = document.documentElement;

// names arrive letter by letter, blocks one after another; without motion everything is simply there
if (!reduced) {
  window.bezi = true; root.classList.add("js");
  $$(".sc h2 .sl").forEach(h => { h.innerHTML = [...h.textContent].map((c, i) => `<b aria-hidden="true" style="--i:${i * 38}">${c}</b>`).join(""); });
  // whatever enters the screen together is staggered; what enters alone starts at once
  const po = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach(({ target: e }, i) => {
    po.unobserve(e); e.style.setProperty("--d", i * 85); e.classList.add("tu"); setTimeout(() => e.style.setProperty("--d", 0), 1500 + i * 85);
    if (e.matches(".pill.w")) setTimeout(() => lesk(e), 1000 + i * 85);
  }), { rootMargin: "0px 0px -9% 0px" });
  requestAnimationFrame(() => $$(".sc h2, .od").forEach(e => po.observe(e)));
}
const lesk = a => { a.classList.remove("lesk"); a.offsetWidth; a.classList.add("lesk"); };
// numbers count up once
if (!reduced) $$("[data-n]").forEach((e, i) => { const n = +e.dataset.n, s = e.dataset.s, t0 = performance.now() + 250 + i * 110; e.textContent = "0" + s; const f = t => { const p = Math.min(1, Math.max(0, (t - t0) / 1100)); e.textContent = Math.round(n * (1 - (1 - p) ** 4)) + s; if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });

// language
const TX = $$("[data-en]").map(e => [e, e.textContent.replace(/(^|\s)([a-z]) /gi, "$1$2\u00a0"), e.dataset.en]); let L = "sk";
const jazyk = l => { L = l; root.lang = l; TX.forEach(([e, sk, en]) => { e.textContent = l === "en" ? en : sk; }); $$(".seg button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === l)); try { localStorage.setItem("jazyk", l); } catch {} };

$$(".seg button").forEach(b => { b.onclick = () => jazyk(b.dataset.l); });
let ul = "sk"; try { ul = localStorage.getItem("jazyk") || "sk"; } catch {} jazyk(ul);

// windows drift in with the scroll; tab bar follows
const sc = $$(".sc"), taby = $$(".lista a"), bod = $(".lista i"), casti = taby.map(a => $(a.hash)), cl = v => Math.min(1, Math.max(0, v)); let tab = -1;
let zam = 0;
const ozn = n => { if (n !== tab) { tab = n; taby.forEach((a, i) => a.setAttribute("aria-current", i === n)); bod.style.transform = `translateX(${n * 100}%)`; } };
// a tapped tab lights up at once and stays lit until the page stops moving
const drz = () => { clearTimeout(zam); zam = setTimeout(() => { zam = 0; scroll(); }, 160); };
taby.forEach((a, i) => a.addEventListener("click", () => { ozn(i); drz(); }));
// the contact screen opens on a whole list, never through the middle of one
const kon = $(".konec"), gr = $$(".gr"), mer = () => {
  kon.style.minHeight = 0; const k = kon.getBoundingClientRect(), v = gr.map(g => k.top - g.getBoundingClientRect().top); kon.style.minHeight = "";
  kon.style.setProperty("--sk", (v.find(x => x + k.height + 100 < innerHeight) || v.at(-1)) + "px");
};
new ResizeObserver(mer).observe($("#ja"));
const scroll = () => {
  const H = innerHeight;
  if (!reduced) { sc.forEach(s => { const r = s.getBoundingClientRect(); if (r.top < H && r.bottom > 0) { const p = cl((H - r.top - $(".ram", s).offsetTop) / (H * .4)); s.style.setProperty("--v", (1 - (1 - p) ** 2).toFixed(3)); } }); }
  if (zam) return; let n = 0; casti.forEach((s, i) => { if (s.getBoundingClientRect().top < H * .5) n = i; }); if (H + scrollY > root.scrollHeight - 40) n = casti.length - 1;
  ozn(n);
};
let cak = false; addEventListener("scroll", () => { if (zam) drz(); if (!cak) { cak = true; requestAnimationFrame(() => { cak = false; scroll(); }); } }, { passive: true }); let sir = innerWidth; addEventListener("resize", () => { scroll(); if (sir !== innerWidth) { sir = innerWidth; mer(); } }); scroll();

// The stage. Each app tells its story in three steps; the camera goes where the work is.
// Phones always see the whole screen, never a crop; Načas has its own recording there with bigger text.
// step = when each step starts, cam = [second, x, y, width, height] of what to look at, as parts of the screen
const PRIBEH = {
  "nacas": { step: [0, 4.8, 7.5], cam: [[0, 0, 0, 1, 1], [1.7, .03, .2, .5, .42], [4.8, .04, .5, .52, .25], [5.9, .48, .42, .5, .3], [7.5, .26, 0, .71, 1], [10, .3, .6, .64, .4]] },
  "nacas-m": { step: [0, 4.9, 8.1], cam: [[0, 0, 0, 1, 1]] },
  "film": { step: [0, 3.1, 9.5], cam: [[0, .02, .08, .7, .86], [9.5, .72, .5, .28, .5]] },
  "lasero-desktop": { step: [0, 3.5, 6.4], cam: [[0, .1, .1, .75, .8], [.9, .2, .3, .54, .44], [3.6, .1, .1, .9, .9], [4.9, .6, .12, .4, .5], [6.4, .2, .28, .54, .5]] },
  "fizual": { step: [0, 1.7, 5.9], cam: [[0, 0, 0, 1, 1]] },
  "lasero-app": { step: [0, 3.5, 8.7], cam: [[0, .22, .1, .78, .85], [.9, .23, .3, .74, .7], [3.5, .24, .18, .76, .5], [5.9, .22, .3, .65, .52], [8.7, .22, 0, .78, .9], [10, .24, .38, .7, .4], [11.8, .24, .1, .76, .9]] }
};
const uzky = innerWidth <= 640;
const sceny = $$(".ram").map(ram => {
  const kto = uzky && PRIBEH[ram.dataset.v + "-m"] ? ram.dataset.v + "-m" : ram.dataset.v, { step, cam } = PRIBEH[kto], v = $("video", ram); if (uzky && v.dataset.m) v.src = v.dataset.m; const kam = $(".kam", ram), kr = $$("li", ram.parentElement); let ci = -1, stop = false, vidno = false, raf = 0;
  const zaber = i => { const [, x, y, w, h] = cam[i], W = ram.clientWidth, H = ram.clientHeight, z = Math.max(W, H * 1.6), s = innerWidth < 900 || w > .64 ? z : Math.max(z, Math.min(W / w, H * 1.6 / h, z * 1.42)), o = (c, f, l) => Math.min(0, Math.max(f - l, f / 2 - c * l)), b = kam.clientWidth; kam.style.transform = `translate3d(${o(x + w / 2, W, s)}px,${o(y + h / 2, H, s / 1.6)}px,0) scale(${s / b})`; };
  const kresli = () => {
    const t = v.currentTime, d = v.duration || 12; let n = 0; cam.forEach((c, i) => { if (t >= c[0]) n = i; }); if (n !== ci) zaber(ci = n);
    kr.forEach((li, i) => { const a = step[i], b = step[i + 1] ?? d; li.style.setProperty("--p", cl((t - a) / (b - a)).toFixed(3)); li.className = t >= a && (t < b || i === 2) ? "ma" : ""; });
    raf = v.paused ? 0 : requestAnimationFrame(kresli);
  };
  const hraj = () => { if (vidno && !stop) v.play().catch(() => {}); };
  v.addEventListener("play", () => { if (!raf) kresli(); });
  // dissolve back to the first frame instead of a jump
  v.addEventListener("ended", () => { if (!reduced) lesk($(".pill.w", ram.parentElement)); ram.classList.add("znova"); zaber(ci = 0); setTimeout(() => { v.currentTime = 0; hraj(); ram.classList.remove("znova"); }, 700); });
  ram.onclick = () => { stop = !v.paused; stop ? v.pause() : v.play(); };
  kr.forEach((li, i) => { $("button", li).onclick = () => { stop = false; v.currentTime = step[i] + .01; ci = -1; v.play().catch(() => {}); if (!raf) kresli(); }; });
  new ResizeObserver(() => { kam.style.transition = "none"; zaber(Math.max(ci, 0)); kam.offsetWidth; kam.style.transition = ""; }).observe(ram);
  kresli(); if (reduced) stop = true;
  new IntersectionObserver(([e], me) => { if (e.isIntersecting) { v.preload = "auto"; me.disconnect(); } }, { rootMargin: "120% 0px" }).observe(ram);
  new IntersectionObserver(([e]) => { vidno = e.isIntersecting; vidno ? hraj() : v.pause(); }, { threshold: .35 }).observe(ram);
  return hraj;
});
// iPhone in Low Power Mode refuses autoplay until the first touch
addEventListener("touchend", () => sceny.forEach(h => h()), { passive: true });
