const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, root = document.documentElement;

// names arrive letter by letter, blocks one after another; without motion everything is simply there
if (!reduced) {
  window.bezi = true; root.classList.add("js");
  $$(".sc h2 .sl").forEach(h => { h.innerHTML = [...h.textContent].map((c, i) => `<b aria-hidden="true" style="--i:${i * 14}">${c}</b>`).join(""); });
  // whatever arrives together is staggered; what arrives alone starts at once
  const zjav = (bloky, krok = 85) => bloky.forEach((e, i) => {
    e.style.setProperty("--d", i * krok); e.classList.add("tu"); setTimeout(() => e.style.setProperty("--d", 0), 1500 + i * krok);
    if (e.matches(".pill.w")) setTimeout(() => lesk(e), 700 + i * krok);
  });
  // the hero arrives as one: words first, then the cards, and only then does he rise behind solid cards
  const uv = $(".uv"), uvod = () => {
    const text = $$(".ut .od", uv), karty = $$(".cisla .od", uv);
    [...text, ...karty].forEach(e => po.unobserve(e));
    text.forEach((e, t) => e.style.setProperty("--d", 50 * t));
    karty.forEach((e, c) => e.style.setProperty("--d", 80 + 20 * c));
    [...text, ...karty].forEach(e => { e.classList.add("tu"); setTimeout(() => e.style.setProperty("--d", 0), 1500); });
    uv.classList.add("zacal");
    // only a number worth counting counts, in step with its card
    $$("[data-n]", uv).filter(e => +e.dataset.n >= 10).forEach(e => { const n = +e.dataset.n, s = e.dataset.s, t0 = performance.now() + 80; e.textContent = "0" + s; const f = t => { const p = Math.min(1, Math.max(0, (t - t0) / 800)); e.textContent = Math.round(n * (1 - (1 - p) ** 4)) + s; if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  };
  // outside the projects: each block as it enters the screen
  const po = new IntersectionObserver(es => {
    const bloky = es.filter(e => e.isIntersecting).map(e => e.target); bloky.forEach(e => po.unobserve(e));
    if (bloky.some(e => e.closest(".uv"))) uvod();
    zjav(bloky.filter(e => !e.closest(".uv")));
  }, { rootMargin: "0px 0px -9% 0px" });
  // a project's logo and words start once its screen has landed, not while the page is still gliding in,
  // and a screen the page only flew past (a tapped tab, a fast swipe) keeps its reveal for when you stop there
  // (it starts once the screen is nearly in place and stays there a moment, or when scrollend says the snap finished,
  // whichever comes first; where scrollend is missing, a short calm after the last scroll does)
  const cakaju = new Set(), skoro = new Set(); let klid = 0, tesne = 0;
  const pristal = () => { clearTimeout(klid); clearTimeout(tesne); cakaju.forEach(s => { so.unobserve(s); skoro.delete(s); zjav($$("h2, .od", s), 45); }); cakaju.clear(); };
  const pockaj = () => { clearTimeout(klid); if (cakaju.size) klid = setTimeout(pristal, 100); };
  const so = new IntersectionObserver(es => {
    es.forEach(e => { const r = e.intersectionRatio; r > .59 ? cakaju.add(e.target) : cakaju.delete(e.target); r > .89 ? skoro.add(e.target) : skoro.delete(e.target); });
    clearTimeout(tesne); if (skoro.size) tesne = setTimeout(() => { if (skoro.size) pristal(); }, 60);
    pockaj();
  }, { threshold: [0, .6, .9] });
  addEventListener("scroll", () => { if (cakaju.size) pockaj(); }, { passive: true });
  addEventListener("scrollend", () => { if (cakaju.size) pristal(); });
  requestAnimationFrame(() => { $$(".od").filter(e => !e.closest(".sc")).forEach(e => po.observe(e)); $$(".sc").forEach(s => so.observe(s)); });
}
// he ducks behind the numbers once the hero is mostly gone and comes back up when it returns;
// one timed move, never tied to the finger, so it cannot stutter
if (!reduced) new IntersectionObserver(([e]) => { const k = $(".kto").classList; if (e.intersectionRatio < .4) k.add("dole"); else if (e.intersectionRatio > .55) k.remove("dole"); }, { threshold: [.4, .55] }).observe($(".uv"));
const lesk = a => { a.classList.remove("lesk"); a.offsetWidth; a.classList.add("lesk"); };

// look: follows the system until someone picks one
const vzhlad = $(".vzhlad"), system = matchMedia("(prefers-color-scheme: dark)"), tmavy = () => (root.dataset.theme || (system.matches ? "dark" : "light")) === "dark";
const ukazVzhlad = () => { vzhlad.setAttribute("aria-pressed", tmavy()); if (root.dataset.theme) $$('meta[name="theme-color"]').forEach(m => { m.content = tmavy() ? "#000000" : "#ffffff"; }); };
vzhlad.onclick = () => { root.dataset.theme = tmavy() ? "light" : "dark"; ukazVzhlad(); try { localStorage.setItem("portfolio-theme", root.dataset.theme); } catch {} };
system.addEventListener("change", ukazVzhlad); ukazVzhlad();

// language
const TX = $$("[data-en]").map(e => [e, e.textContent.replace(/(^|\s)([a-z]) /gi, "$1$2\u00a0"), e.dataset.en]); let L = "sk";
const jazyk = l => { L = l; root.lang = l; TX.forEach(([e, sk, en]) => { e.textContent = l === "en" ? en : sk; }); $$("[data-l]").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === l)); vzhlad.setAttribute("aria-label", l === "en" ? "Dark appearance" : "Tmavý vzhľad"); try { localStorage.setItem("jazyk", l); } catch {} };

$$("[data-l]").forEach(b => { b.onclick = () => jazyk(b.dataset.l); });
let ul = "sk"; try { ul = localStorage.getItem("jazyk") || "sk"; } catch {} jazyk(ul);

// windows drift in with the scroll; tab bar follows
const sc = $$(".sc"), obaly = sc.map(s => $(".obal", s)), taby = $$(".lista a"), bod = $(".lista i"), casti = taby.map(a => $(a.hash)), cl = v => Math.min(1, Math.max(0, v)); let tab = -1;
let zam = 0;
const ozn = n => { if (n !== tab) { tab = n; taby.forEach((a, i) => a.setAttribute("aria-current", i === n)); bod.style.transform = `translateX(${n * 100}%)`; } };
// a tapped tab lights up at once and stays lit until the page stops moving
const drz = () => { clearTimeout(zam); zam = setTimeout(() => { zam = 0; scroll(); }, 160); };
taby.forEach((a, i) => a.addEventListener("click", () => { ozn(i); drz(); }));
const scroll = () => {
  const H = innerHeight;
  // --v lives on the window's own box, so a scroll frame restyles the window, not the logo and words beside it
  if (!reduced) obaly.forEach(o => { const y = o.getBoundingClientRect().top; if (y < H && y > -H) o.style.setProperty("--v", (1 - (1 - cl((H - y) / (H * .34))) ** 2).toFixed(3)); });
  if (zam) return; let n = 0; casti.forEach((s, i) => { if (s.getBoundingClientRect().top < H * .5) n = i; }); if (H + scrollY > root.scrollHeight - 40) n = casti.length - 1;
  ozn(n);
};
let cak = false; addEventListener("scroll", () => { if (zam) drz(); if (!cak) { cak = true; requestAnimationFrame(() => { cak = false; scroll(); }); } }, { passive: true }); addEventListener("resize", scroll); scroll();

// The stage. Each app tells its story in three steps; the camera goes where the work is.
// Phones always see the whole screen, never a crop; Načas has its own recording there with bigger text.
// each number is the second a step starts at
const PRIBEH = { "nacas": [0, 4.8, 7.5], "nacas-m": [0, 4.9, 8.1], "film": [0, 3.1, 9.5], "lasero-desktop": [0, 3.5, 6.4], "lasero-app": [0, 3.5, 8.7], "fizual": [0, 1.7, 5.9] };
const uzky = innerWidth <= 640;
const sceny = $$(".ram").map(ram => {
  const kto = uzky && PRIBEH[ram.dataset.v + "-m"] ? ram.dataset.v + "-m" : ram.dataset.v, step = PRIBEH[kto], v = $("video", ram); if (uzky && v.dataset.m) v.src = v.dataset.m; const sekcia = ram.closest(".sc"), kr = $$("li", sekcia); let stop = false, vidno = false, raf = 0;
  // a visible play/pause, like the button it lives in
  ram.insertAdjacentHTML("beforeend", '<span class="pp" aria-hidden="true"></span>'); ram.setAttribute("aria-pressed", "false");
  const kresli = () => {
    const t = v.currentTime, d = v.duration || 12;
    kr.forEach((li, i) => { const a = step[i], b = step[i + 1] ?? d; li.style.setProperty("--p", cl((t - a) / (b - a)).toFixed(3)); li.className = t >= a && (t < b || i === 2) ? "ma" : ""; });
    raf = v.paused ? 0 : requestAnimationFrame(kresli);
  };
  for (const e of ["play", "pause"]) v.addEventListener(e, () => ram.setAttribute("aria-pressed", !v.paused));
  const hraj = () => { if (vidno && !stop) v.play().catch(() => {}); };
  v.addEventListener("play", () => { if (!raf) kresli(); });
  // dissolve back to the first frame instead of a jump
  v.addEventListener("ended", () => { ram.classList.add("znova"); setTimeout(() => { v.currentTime = 0; hraj(); ram.classList.remove("znova"); }, 700); });
  ram.onclick = () => { stop = !v.paused; stop ? v.pause() : v.play(); };
  kr.forEach((li, i) => { $("button", li).onclick = () => { stop = false; v.currentTime = step[i] + .01; v.play().catch(() => {}); if (!raf) kresli(); }; });
  kresli(); if (reduced) stop = true;
  new IntersectionObserver(([e], me) => { if (e.isIntersecting) { v.preload = "auto"; me.disconnect(); } }, { rootMargin: "120% 0px" }).observe(ram);
  new IntersectionObserver(([e]) => { vidno = e.isIntersecting; vidno ? hraj() : v.pause(); }, { threshold: .35 }).observe(ram);
  return hraj;
});
// iPhone in Low Power Mode refuses autoplay until the first touch
addEventListener("touchend", () => sceny.forEach(h => h()), { passive: true });
