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
// he ducks behind the numbers once the hero is mostly gone and comes back up when it returns;
// one timed move, never tied to the finger, so it cannot stutter
if (!reduced) new IntersectionObserver(([e]) => { const k = $(".kto").classList; if (e.intersectionRatio < .4) k.add("dole"); else if (e.intersectionRatio > .55) k.remove("dole"); }, { threshold: [.4, .55] }).observe($(".uv"));
const lesk = a => { a.classList.remove("lesk"); a.offsetWidth; a.classList.add("lesk"); };
// numbers count up once
if (!reduced) $$("[data-n]").forEach((e, i) => { const n = +e.dataset.n, s = e.dataset.s, t0 = performance.now() + 250 + i * 110; e.textContent = "0" + s; const f = t => { const p = Math.min(1, Math.max(0, (t - t0) / 1100)); e.textContent = Math.round(n * (1 - (1 - p) ** 4)) + s; if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });

// language
const TX = $$("[data-en]").map(e => [e, e.textContent.replace(/(^|\s)([a-z]) /gi, "$1$2\u00a0"), e.dataset.en]); let L = "sk";
const jazyk = l => { L = l; root.lang = l; TX.forEach(([e, sk, en]) => { e.textContent = l === "en" ? en : sk; }); $$(".seg button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === l)); try { localStorage.setItem("jazyk", l); } catch {} };

$(".seg button[data-l]").forEach(b => { b.onclick = () => jazyk(b.dataset.l); });
let ul = "sk"; try { ul = localStorage.getItem("jazyk") || "sk"; } catch {} jazyk(ul);

// windows drift in with the scroll; tab bar follows
const sc = $$(".sc"), taby = $$(".lista a"), bod = $(".lista i"), casti = taby.map(a => $(a.hash)), cl = v => Math.min(1, Math.max(0, v)); let tab = -1;
let zam = 0;
const ozn = n => { if (n !== tab) { tab = n; taby.forEach((a, i) => a.setAttribute("aria-current", i === n)); bod.style.transform = `translateX(${n * 100}%)`; } };
// a tapped tab lights up at once and stays lit until the page stops moving
const drz = () => { clearTimeout(zam); zam = setTimeout(() => { zam = 0; scroll(); }, 160); };
taby.forEach((a, i) => a.addEventListener("click", () => { ozn(i); drz(); }));
const scroll = () => {
  const H = innerHeight;
  if (!reduced) sc.forEach(s => { const y = $(".obal", s).getBoundingClientRect().top; if (y < H && y > -H) s.style.setProperty("--v", (1 - (1 - cl((H - y) / (H * .34))) ** 2).toFixed(3)); });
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
  const kresli = () => {
    const t = v.currentTime, d = v.duration || 12;
    kr.forEach((li, i) => { const a = step[i], b = step[i + 1] ?? d; li.style.setProperty("--p", cl((t - a) / (b - a)).toFixed(3)); li.className = t >= a && (t < b || i === 2) ? "ma" : ""; });
    raf = v.paused ? 0 : requestAnimationFrame(kresli);
  };
  const hraj = () => { if (vidno && !stop) v.play().catch(() => {}); };
  v.addEventListener("play", () => { if (!raf) kresli(); });
  // dissolve back to the first frame instead of a jump
  v.addEventListener("ended", () => { if (!reduced) lesk($(".pill.w", sekcia)); ram.classList.add("znova"); setTimeout(() => { v.currentTime = 0; hraj(); ram.classList.remove("znova"); }, 700); });
  ram.onclick = () => { stop = !v.paused; stop ? v.pause() : v.play(); };
  kr.forEach((li, i) => { $("button", li).onclick = () => { stop = false; v.currentTime = step[i] + .01; v.play().catch(() => {}); if (!raf) kresli(); }; });
  kresli(); if (reduced) stop = true;
  new IntersectionObserver(([e], me) => { if (e.isIntersecting) { v.preload = "auto"; me.disconnect(); } }, { rootMargin: "120% 0px" }).observe(ram);
  new IntersectionObserver(([e]) => { vidno = e.isIntersecting; vidno ? hraj() : v.pause(); }, { threshold: .35 }).observe(ram);
  return hraj;
});
// iPhone in Low Power Mode refuses autoplay until the first touch
addEventListener("touchend", () => sceny.forEach(h => h()), { passive: true });


/* Accessible appearance switch; system preference remains the default. */
const themeButton = document.querySelector("[data-theme-toggle]");
const themeMeta = document.querySelector('meta[name="theme-color"]');
const applyTheme = value => {
  if (value === "system") root.removeAttribute("data-theme");
  else root.dataset.theme = value;
  const dark = value === "dark" || (value === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  if (themeButton) {
    themeButton.setAttribute("aria-pressed", String(value === "dark"));
    themeButton.setAttribute("aria-label", value === "dark" ? "Prepnúť na svetlý vzhľad" : "Prepnúť na tmavý vzhľad");
    themeButton.textContent = dark ? "☼" : "◐";
  }
  if (themeMeta) themeMeta.setAttribute("content", dark ? "#09090b" : "#f7f8fc");
};
let savedTheme = "system";
try { savedTheme = localStorage.getItem("portfolio-theme") || "system"; } catch {}
applyTheme(savedTheme);
themeButton?.addEventListener("click", () => {
  const currentlyDark = root.dataset.theme === "dark" || (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
  const next = currentlyDark ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("portfolio-theme", next); } catch {}
});
const languageGroup = document.querySelector(".seg");
const syncLanguageA11y = () => languageGroup?.setAttribute("aria-label", L === "en" ? "Language" : "Jazyk");
document.querySelectorAll(".seg button[data-l]").forEach(b => b.addEventListener("click", syncLanguageA11y));
syncLanguageA11y();
/* Keep the custom demo control state exposed to assistive technology. */
document.querySelectorAll(".ram").forEach(r => {
  r.setAttribute("aria-pressed", "false");
  r.addEventListener("click", () => r.setAttribute("aria-pressed", String(!r.querySelector("video")?.paused)));
});


/* Reveal the long-form case studies as they enter the viewport. */
const caseCards = $$(".case-card");
if (reduced || !("IntersectionObserver" in window)) {
  caseCards.forEach(card => card.classList.add("case-in"));
} else {
  const caseObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("case-in");
      caseObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
  caseCards.forEach(card => caseObserver.observe(card));
}

/* Keep demo controls truthful for keyboard and assistive-technology users. */
$$(".ram").forEach(ram => {
  const video = $("video", ram);
  if (!video) return;
  const sync = () => ram.setAttribute("aria-pressed", String(!video.paused));
  video.addEventListener("play", sync);
  video.addEventListener("pause", sync);
  video.addEventListener("ended", sync);
  sync();
});
