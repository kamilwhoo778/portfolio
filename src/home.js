// Kamil Hortík — portfolio. Jeden motion jazyk pre celú stránku:
// krivka ease "expo.out"/power3.out, základná jednotka 0,6 s, odstup v skupinách 60 ms,
// posun max. 40 px. Jediný "wow" moment je 3D objekt v úvode; zvyšok len podporuje obsah.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const EASE = "power3.out";
const UNIT = 0.6;

/* ---------- Jazyk ---------- */
let lang = (() => { try { return localStorage.getItem("portfolio-lang") === "en" ? "en" : "cs"; } catch { return "cs"; } })();
const splitTargets = $$("[data-split]");

function splitWords(el) {
  const text = el.dataset[lang] || el.textContent;
  el.textContent = "";
  text.split(/(\s+)/).forEach(part => {
    if (!part) return;
    if (/^\s+$/.test(part)) { el.append(" "); return; }
    const w = document.createElement("span");
    w.className = "w";
    w.textContent = part;
    el.append(w);
  });
}

function applyLanguage(next) {
  lang = next === "en" ? "en" : "cs";
  document.documentElement.lang = lang;
  const meta = $('meta[name="description"]');
  if (meta) meta.content = lang === "en"
    ? "Kamil Hortík — product design and development of digital products."
    : "Kamil Hortík — produktový design a vývoj digitálních produktů.";
  $$("[data-cs][data-en]").forEach(el => { if (!el.hasAttribute("data-split")) el.textContent = el.dataset[lang]; });
  splitTargets.forEach(splitWords);
  $$("[data-cursor]").forEach(el => { el.dataset.cursorText = lang === "en" ? (el.dataset.cursorEn || el.dataset.cursor) : el.dataset.cursor; });
  $$(".lang").forEach(b => { const on = b.dataset.lang === lang; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
  $(".quote-prev")?.setAttribute("aria-label", lang === "en" ? "Previous testimonial" : "Předchozí reference");
  $(".quote-next")?.setAttribute("aria-label", lang === "en" ? "Next testimonial" : "Další reference");
  try { localStorage.setItem("portfolio-lang", lang); } catch {}
}
applyLanguage(lang);
$$(".lang").forEach(b => b.addEventListener("click", () => {
  applyLanguage(b.dataset.lang);
  wordReveals();
  ScrollTrigger.refresh();
}));

/* ---------- Hodiny (Česko) ---------- */
const fmt = (opts) => new Intl.DateTimeFormat("cs-CZ", { timeZone: "Europe/Prague", hour: "2-digit", minute: "2-digit", ...opts });
function tick() {
  const now = new Date();
  $$(".clock").forEach(el => el.textContent = fmt().format(now));
  $$(".clock-full").forEach(el => el.textContent = fmt({ second: "2-digit" }).format(now));
}
tick(); setInterval(tick, 1000);

/* ---------- Plynulý scroll (Lenis riadený tickerom GSAP) ---------- */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
    const id = a.getAttribute("href");
    const target = id === "#top" ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    if (id !== "#top") setTimeout(() => $(id)?.focus?.({ preventScroll: true }), 1400);
  }));
}

/* ---------- Navigácia: schová sa pri scrolle dole, vráti pri scrolle hore ---------- */
const nav = $(".nav");
let lastY = 0;
ScrollTrigger.create({
  start: 0, end: "max",
  onUpdate: self => {
    const y = self.scroll();
    nav.classList.toggle("is-solid", y > innerHeight * 0.6);
    nav.classList.toggle("is-hidden", y > lastY && y > innerHeight * 0.9);
    lastY = y;
  }
});

/* ---------- Loader → úvod ---------- */
function intro() {
  const lines = $$(".hero-title .line > span");
  if (reduced) { document.body.classList.remove("is-loading"); return; }
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  const seen = (() => { try { return sessionStorage.getItem("kh-intro") === "1"; } catch { return false; } })();
  if (!seen) {
    const num = $(".loader-num"), counter = { v: 0 };
    tl.to(counter, { v: 100, duration: 1.4, ease: "power2.inOut", onUpdate: () => num.textContent = Math.round(counter.v) })
      .to(".loader-bar span", { scaleX: 1, duration: 1.4, ease: "power2.inOut" }, 0)
      .to(".loader", { yPercent: -100, duration: 1.0, ease: "expo.inOut" })
      .add(() => { document.body.classList.remove("is-loading"); try { sessionStorage.setItem("kh-intro", "1"); } catch {} });
  } else {
    document.body.classList.remove("is-loading");
  }
  tl.from(lines, { yPercent: 110, duration: 1.2, stagger: 0.08 }, seen ? 0 : "-=0.55")
    .from([".hero-top", ".hero-bottom"], { autoAlpha: 0, y: 16, duration: UNIT * 1.5, stagger: 0.06 }, "<0.25");
}

/* ---------- Slová sa rozsvecujú pri scrolle ---------- */
let wordTweens = [];
function wordReveals() {
  wordTweens.forEach(t => { t.scrollTrigger?.kill(); t.kill(); });
  wordTweens = [];
  if (reduced) return;
  splitTargets.forEach(el => {
    wordTweens.push(gsap.fromTo($$(".w", el), { opacity: 0.16 }, {
      opacity: 1, ease: "none", stagger: 0.08,
      scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true }
    }));
  });
}

/* ---------- Kurzor so štítkom nad projektmi ---------- */
function cursor() {
  if (!finePointer || reduced) return;
  const c = $(".cursor"), label = $(".cursor-label");
  const x = gsap.quickTo(c, "x", { duration: 0.45, ease: EASE }), y = gsap.quickTo(c, "y", { duration: 0.45, ease: EASE });
  addEventListener("pointermove", e => { x(e.clientX); y(e.clientY); c.classList.add("is-on"); }, { passive: true });
  document.addEventListener("pointerleave", () => c.classList.remove("is-on"));
  $$("[data-cursor]").forEach(el => {
    el.addEventListener("pointerenter", () => { label.textContent = el.dataset.cursorText; c.classList.add("is-label"); });
    el.addEventListener("pointerleave", () => c.classList.remove("is-label"));
  });
}

/* ---------- Scroll scény ---------- */
function scenes() {
  if (reduced) return;
  const mm = gsap.matchMedia();

  // Linky sekcií sa natiahnu zľava doprava
  $$(".section-rule").forEach(r => gsap.from(r, { scaleX: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: r, start: "top 90%" } }));

  // Nadpisy a bloky textu
  ScrollTrigger.batch(".display, .case-info, .service-body, .service-list, .quote-card, .logos li, .faq-list details, .faq-side > *, .cta-meta, .cta .btn", {
    start: "top 88%",
    onEnter: els => gsap.from(els, { autoAlpha: 0, y: 40, duration: UNIT * 1.5, ease: EASE, stagger: 0.06, overwrite: true })
  });

  // Hero: 3D objekt a titulok pri odchode odplávajú
  gsap.to(".hero-title", { yPercent: -18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // Projekty: obrázok sa jemne posúva voči rámu (parallax) a rám sa otvorí
  $$(".case").forEach(c => {
    const media = $(".case-media", c), img = $("img", c);
    gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true } });
    gsap.from(media, { clipPath: "inset(12% 8% 12% 8% round 8px)", duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 82%" } });
  });

  // Archív: karty na valci, scroll ich otáča
  mm.add("(min-width: 761px)", () => {
    const ring = $(".ring"), cards = $$(".ring-card");
    const n = cards.length;
    const layout = () => {
      // polomer, pri ktorom sa karty dotýkajú hranami, plus medzera
      const radius = Math.round((ring.offsetWidth / 2) / Math.tan(Math.PI / n) + 40);
      cards.forEach((card, i) => { card.style.transform = `rotateY(${i * (360 / n)}deg) translateZ(${radius}px)`; });
      gsap.set(ring, { z: -radius });
    };
    layout();
    addEventListener("resize", layout);
    gsap.set(ring, { rotateX: -6 });
    const spin = gsap.fromTo(ring, { rotateY: 20 }, {
      rotateY: -250, ease: "none",
      scrollTrigger: { trigger: ".archive", start: "top top", end: "+=140%", pin: true, scrub: 1.2, anticipatePin: 1 }
    });
    return () => { removeEventListener("resize", layout); spin.scrollTrigger?.kill(); };
  });

  // O mne: bočné fotky sa rozvinú do vejára
  gsap.timeline({ scrollTrigger: { trigger: ".photo-stack", start: "top 80%", end: "center 45%", scrub: 1 } })
    .fromTo(".photo--l", { xPercent: -50, rotate: 0 }, { xPercent: -112, rotate: -7, ease: "none" }, 0)
    .fromTo(".photo--r", { xPercent: -50, rotate: 0 }, { xPercent: 12, rotate: 7, ease: "none" }, 0)
    .from(".photo--main", { scale: 0.88, ease: "none" }, 0);

  // Služby: 3D motion grafika sa poskladá pri scrolle
  const art = (sel, build) => {
    const el = $(sel); if (!el) return;
    build(gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top 85%", end: "center 40%", scrub: 1 } }), el);
  };
  art(".art-rings", (tl, el) => {
    const [a, b, c] = $$("i", el);
    tl.fromTo(a, { rotateX: 72, rotateY: 18 }, { rotateX: 0, rotateY: 0 }, 0)
      .fromTo(b, { rotateY: 78, rotateX: -12 }, { rotateY: 0, rotateX: 0 }, 0)
      .fromTo(c, { rotateX: -66, rotateZ: 40 }, { rotateX: 0, rotateZ: 0 }, 0)
      .from($("b", el), { scale: 0 }, 0.7);
  });
  art(".art-layers", (tl, el) => {
    const [a, b, c] = $$("i", el);
    gsap.set(el.children, { xPercent: -50, yPercent: -50, rotateX: 58, rotateZ: -42 });
    tl.fromTo(a, { z: 0, y: 0 }, { z: -70, y: 46 }, 0)
      .fromTo(b, { z: 0, autoAlpha: 0.4 }, { z: 0, autoAlpha: 1 }, 0)
      .fromTo(c, { z: 0, y: 0 }, { z: 70, y: -46 }, 0);
  });
  art(".art-code", (tl, el) => {
    const bars = $$("i", el);
    const w = () => el.offsetWidth;
    // cieľ: "<" vľavo, "/" v strede, ">" vpravo
    const target = [
      { x: -0.34, y: -0.09, r: -35 }, { x: -0.34, y: 0.09, r: 35 },
      { x: 0.34, y: -0.09, r: 35 }, { x: 0.34, y: 0.09, r: -35 },
      { x: 0, y: 0, r: -64 }
    ];
    const start = [
      { x: -0.5, y: -0.4, r: 80 }, { x: -0.1, y: 0.45, r: -120 },
      { x: 0.45, y: -0.42, r: -70 }, { x: 0.2, y: 0.5, r: 140 },
      { x: 0, y: -0.55, r: 20 }
    ];
    bars.forEach((bar, i) => {
      gsap.set(bar, { xPercent: -50, yPercent: -50 });
      tl.fromTo(bar,
        { x: () => start[i].x * w(), y: () => start[i].y * 300, rotate: start[i].r, autoAlpha: 0.25 },
        { x: () => target[i].x * w() * 0.62, y: () => target[i].y * 300, rotate: target[i].r, autoAlpha: 1 }, 0);
    });
  });

  // CTA nadpis sa priblíži
  gsap.from(".cta h2", { scale: 0.9, ease: "none", scrollTrigger: { trigger: ".cta", start: "top bottom", end: "center center", scrub: true } });
}

/* ---------- Referencie ---------- */
function quotes() {
  const slides = $$(".quote"), count = $(".quote-count b");
  if (!slides.length) return;
  let i = 0;
  const show = next => {
    const prev = slides[i];
    i = (next + slides.length) % slides.length;
    const cur = slides[i];
    count.textContent = String(i + 1).padStart(2, "0");
    if (reduced) { prev.classList.remove("is-active"); cur.classList.add("is-active"); return; }
    gsap.to(prev, { autoAlpha: 0, y: -16, duration: UNIT * 0.6, ease: "power2.in", onComplete: () => prev.classList.remove("is-active") });
    cur.classList.add("is-active");
    gsap.fromTo(cur, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: UNIT * 1.2, ease: EASE, delay: UNIT * 0.4 });
  };
  $(".quote-prev").addEventListener("click", () => show(i - 1));
  $(".quote-next").addEventListener("click", () => show(i + 1));
}

/* ---------- Pätička: horizontálne linky, cez ktoré prechádza svetlo ---------- */
function footerLines() {
  const canvas = $(".footer-lines"); if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, dpr = Math.min(devicePixelRatio || 1, 2), visible = false;
  const size = () => { w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const draw = t => {
    ctx.clearRect(0, 0, w, h);
    const rows = 14;
    for (let r = 0; r < rows; r++) {
      const y = h * (0.12 + r * (0.86 / rows));
      const depth = r / rows;
      const wave = 0.5 + 0.5 * Math.sin(t * 1.4 - r * 0.55);
      const g = ctx.createLinearGradient(0, 0, w, 0);
      const a = (0.08 + depth * 0.55) * (0.45 + wave * 0.55);
      g.addColorStop(0, "rgba(255,90,31,0)");
      g.addColorStop(0.5, `rgba(255,${Math.round(90 + wave * 60)},${Math.round(31 + wave * 40)},${a})`);
      g.addColorStop(1, "rgba(255,90,31,0)");
      ctx.fillStyle = g;
      ctx.fillRect(w * 0.06, y, w * 0.88, 1 + depth * 1.6);
    }
  };
  size(); addEventListener("resize", () => { size(); draw(0); });
  if (reduced) { draw(0); return; }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  gsap.ticker.add(time => { if (visible) draw(time); });
}

/* ---------- Spustenie ---------- */
function start() {
  intro();
  wordReveals();
  cursor();
  scenes();
  quotes();
  footerLines();
  // 3D objekt sa načíta až po zobrazení stránky, aby nebrzdil prvé vykreslenie
  const canvas = $(".hero-canvas");
  import("./hero3d.js").then(m => m.mountHero(canvas, { reduced })).catch(() => document.documentElement.classList.add("no-webgl"));
  addEventListener("load", () => ScrollTrigger.refresh());
}
if (document.fonts?.ready) document.fonts.ready.then(start); else start();
