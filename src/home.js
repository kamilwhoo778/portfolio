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
let lang = (() => { try { return localStorage.getItem("portfolio-lang") === "en" ? "en" : "sk"; } catch { return "sk"; } })();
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
  lang = next === "en" ? "en" : "sk";
  document.documentElement.lang = lang;
  const meta = $('meta[name="description"]');
  if (meta) meta.content = lang === "en"
    ? "Kamil Hortík — B2B sales and technical consulting. I understand products from both the sales and the technical side."
    : "Kamil Hortík — B2B obchod a technické poradenstvo. Rozumiem produktom obchodne aj technicky. Vlastné projekty Lasero, Infinite Film a Načas.";
  $$("[data-sk][data-en]").forEach(el => { if (!el.hasAttribute("data-split")) el.textContent = el.dataset[lang]; });
  splitTargets.forEach(splitWords);
  $$("[data-cursor]").forEach(el => { el.dataset.cursorText = lang === "en" ? (el.dataset.cursorEn || el.dataset.cursor) : el.dataset.cursor; });
  $$(".lang").forEach(b => { const on = b.dataset.lang === lang; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
  $(".quote-prev")?.setAttribute("aria-label", lang === "en" ? "Previous testimonial" : "Predchádzajúca referencia");
  $(".quote-next")?.setAttribute("aria-label", lang === "en" ? "Next testimonial" : "Ďalšia referencia");
  try { localStorage.setItem("portfolio-lang", lang); } catch {}
}
applyLanguage(lang);
$$(".lang").forEach(b => b.addEventListener("click", () => {
  applyLanguage(b.dataset.lang);
  wordReveals();
  ScrollTrigger.refresh();
}));

/* ---------- Hodiny (Česko) ---------- */
const fmt = (opts) => new Intl.DateTimeFormat("sk-SK", { timeZone: "Europe/Prague", hour: "2-digit", minute: "2-digit", ...opts });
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

/* ---------- Loader: nastavenie expozície, záblesk, úvod ---------- */
function intro() {
  const lines = $$(".hero-title .line > span");
  const go = () => { window.__khIntro = true; window.dispatchEvent(new Event("kh:intro")); };
  if (reduced) { document.body.classList.remove("is-loading"); go(); return; }
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  const seen = (() => { try { return sessionStorage.getItem("kh-intro") === "1"; } catch { return false; } })();
  if (!seen) {
    const stops = { f: [16, 11, 8, 5.6, 4, 2.8, 2, 1.4], s: [15, 30, 60, 125], iso: [3200, 1600, 800, 400, 200, 100] };
    const num = $(".loader-num"), ef = $(".ex-f"), es = $(".ex-s"), ei = $(".ex-iso"), p = { v: 0 };
    const pick = (arr, k) => arr[Math.min(arr.length - 1, Math.floor(k * arr.length))];
    tl.to(p, { v: 1, duration: 1.5, ease: "power2.inOut", onUpdate: () => {
        num.textContent = Math.round(p.v * 100); ef.textContent = pick(stops.f, p.v); es.textContent = pick(stops.s, p.v); ei.textContent = pick(stops.iso, p.v);
      } })
      .to(".loader-bar span", { scaleX: 1, duration: 1.5, ease: "power2.inOut" }, 0)
      // spúšť: krátky záblesk ako pri fotení
      .to(".flash", { opacity: 0.85, duration: 0.06, ease: "none" })
      .add(() => { document.body.classList.remove("is-loading"); try { sessionStorage.setItem("kh-intro", "1"); } catch {} go(); })
      .to(".flash", { opacity: 0, duration: 0.7, ease: "power2.out" });
  } else {
    document.body.classList.remove("is-loading");
    go();
  }
  tl.from(lines, { yPercent: 110, duration: 1.2, stagger: 0.08 }, seen ? 0 : "-=0.6")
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
const money = n => new Intl.NumberFormat("sk-SK", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + " €";

function scenes() {
  if (reduced) { $(".inv-sum").textContent = money(1240); qr(); return; }
  const mm = gsap.matchMedia();

  // linky sekcií sa natiahnu zľava doprava
  $$(".section-rule").forEach(r => gsap.from(r, { scaleX: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: r, start: "top 90%" } }));

  // bloky textu a nadpisy
  ScrollTrigger.batch(".display, .story-step, .story-links, .chapter-meta > div, .service-body, .service-list, .quote-card, .faq-list details, .faq-side > *, .cta-meta, .cta .btn, .more-list li", {
    start: "top 88%",
    onEnter: els => gsap.from(els, { autoAlpha: 0, y: 40, duration: UNIT * 1.5, ease: EASE, stagger: 0.06, overwrite: true })
  });

  // hero: meno pri odchode odpláva
  gsap.to(".hero-title", { yPercent: -18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // kapitoly: veľký názov vyjde zdola, zariadenia sa otvoria a jemne posúvajú
  $$(".chapter").forEach(ch => {
    gsap.from($(".chapter-title", ch), { yPercent: 40, autoAlpha: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ch, start: "top 80%" } });
    gsap.from($(".chapter-line", ch), { autoAlpha: 0, y: 20, duration: UNIT * 1.5, ease: EASE, scrollTrigger: { trigger: ch, start: "top 75%" } });
    $$(".stage", ch).forEach(d => {
      gsap.from(d, { clipPath: "inset(10% 6% 10% 6% round 10px)", y: 60, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: d, start: "top 88%" } });
    });
    // zariadenia prídu z hĺbky ako pri produktovom zábere
    $$(".device", ch).forEach(d => {
      gsap.from(d, { y: 90, rotateX: 14, scale: 0.94, autoAlpha: 0, transformPerspective: 1400, transformOrigin: "50% 100%", duration: 1.5, ease: "expo.out", scrollTrigger: { trigger: d, start: "top 90%" } });
    });
  });

  // LASERO: laser vypaľuje motív podľa scrollu
  const stage = $(".stage--laser");
  if (stage) {
    const path = $(".engrave-path", stage), svg = $(".engrave", stage), head = $(".laser-head", stage), readout = $(".laser-readout", stage);
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    const state = { p: 0 };
    const moveHead = () => {
      const pt = path.getPointAtLength(state.p * len);
      const sr = svg.getBoundingClientRect(), st = stage.getBoundingClientRect();
      const scale = Math.min(sr.width / 400, sr.height / 260);
      const ox = sr.left - st.left + (sr.width - 400 * scale) / 2, oy = sr.top - st.top + (sr.height - 260 * scale) / 2;
      gsap.set(head, { x: ox + pt.x * scale, y: oy + pt.y * scale, autoAlpha: state.p > 0.002 && state.p < 0.998 ? 1 : 0 });
      readout.textContent = Math.round(state.p * 100) + " %";
    };
    const halo = $(".engrave-halo", stage);
    gsap.set(halo, { strokeDasharray: len, strokeDashoffset: len });
    // dym: čiastočky vznikajú pri hlave lasera, keď sa hýbe, a stúpajú hore
    const smoke = $(".smoke", stage), sctx = smoke.getContext("2d"), parts = [];
    let headX = 0, headY = 0, lastP = 0, onScreen = false;
    const sizeSmoke = () => { const r = stage.getBoundingClientRect(); smoke.width = r.width; smoke.height = r.height; };
    sizeSmoke(); addEventListener("resize", sizeSmoke);
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(stage);
    gsap.ticker.add((time, dt) => {
      if (!onScreen) return;
      const moving = Math.abs(state.p - lastP) > 0.0005 && state.p > 0.002 && state.p < 0.998; lastP = state.p;
      if (moving) for (let i = 0; i < 3; i++) parts.push({ x: headX + (Math.random() - 0.5) * 6, y: headY, vx: (Math.random() - 0.5) * 0.3, vy: -0.4 - Math.random() * 0.6, r: 3 + Math.random() * 4, a: 0.35 });
      sctx.clearRect(0, 0, smoke.width, smoke.height);
      for (let i = parts.length - 1; i >= 0; i--) {
        const q = parts[i];
        q.x += q.vx + Math.sin((time + i) * 2) * 0.15; q.y += q.vy; q.r += 0.25; q.a *= 0.965;
        if (q.a < 0.01) { parts.splice(i, 1); continue; }
        const g = sctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
        g.addColorStop(0, `rgba(235,225,210,${q.a})`); g.addColorStop(1, "rgba(235,225,210,0)");
        sctx.fillStyle = g; sctx.beginPath(); sctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); sctx.fill();
      }
    });
    const origMove = moveHead;
    const track = () => { origMove(); headX = gsap.getProperty(head, "x"); headY = gsap.getProperty(head, "y"); };
    gsap.timeline({ scrollTrigger: { trigger: stage, start: "top 75%", end: "bottom 35%", scrub: 0.6 } })
      .to(state, { p: 1, ease: "none", onUpdate: () => { gsap.set([path, halo], { strokeDashoffset: len * (1 - state.p) }); track(); } });
    track();
  }

  // INFINITE FILM: filmový pás sa posúva pri scrolle
  const strip = $(".filmstrip-track");
  if (strip) {
    gsap.fromTo(strip, { x: () => 0 }, {
      x: () => -(strip.scrollWidth - innerWidth), ease: "none",
      scrollTrigger: { trigger: ".filmstrip", start: "top bottom", end: "bottom top", scrub: 0.8, invalidateOnRefresh: true }
    });
  }

  // NAČAS: faktúra sa vystaví, príde platba cez QR a stav sa zmení na Uhradená
  const inv = $(".stage--invoice");
  if (inv) {
    qr();
    const sum = { v: 0 }, sumEl = $(".inv-sum", inv);
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: inv, start: "top 75%", end: "bottom 40%", scrub: 0.6 } })
      .from($$(".inv-head, .inv-row", inv), { autoAlpha: 0, y: 14, stagger: 0.12 })
      .to(sum, { v: 1240, onUpdate: () => sumEl.textContent = money(Math.round(sum.v)) }, "<0.2")
      .from($$(".qr rect", inv), { autoAlpha: 0, stagger: { each: 0.004, from: "random" } }, ">-0.1")
      .to($(".st-wait", inv), { autoAlpha: 0 })
      .to($(".st-paid", inv), { autoAlpha: 1 }, "<")
      .to($(".inv-stamp", inv), { autoAlpha: 1, scale: 1, rotate: -14, ease: "power4.in" }, "<");
  }

  // ďalšie projekty: náhľad pri kurzore
  const preview = $(".more-preview"), pimg = $(".more-preview img");
  if (preview && finePointer) {
    const px = gsap.quickTo(preview, "x", { duration: 0.5, ease: EASE }), py = gsap.quickTo(preview, "y", { duration: 0.5, ease: EASE });
    $$(".more-list a").forEach(a => {
      a.addEventListener("pointerenter", () => { pimg.src = a.dataset.preview; gsap.to(preview, { autoAlpha: 1, scale: 1, duration: UNIT * 0.6 }); });
      a.addEventListener("pointerleave", () => gsap.to(preview, { autoAlpha: 0, scale: 0.92, duration: UNIT * 0.5 }));
      a.addEventListener("pointermove", e => { px(e.clientX + 24); py(e.clientY - 120); });
    });
  }

  // FOTOGRAFIE: na počítači sa galéria posúva do strany, kým sekcia stojí
  mm.add("(min-width: 761px)", () => {
    const track = $(".photo-track");
    if (!track) return;
    const tween = gsap.to(track, {
      x: () => -(track.scrollWidth - innerWidth), ease: "none",
      scrollTrigger: { trigger: ".photo-pin", start: "top top", end: () => "+=" + (track.scrollWidth - innerWidth), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    return () => tween.scrollTrigger?.kill();
  });

  // O mne: bočné fotky sa rozvinú do vejára
  gsap.timeline({ scrollTrigger: { trigger: ".photo-stack", start: "top 80%", end: "center 45%", scrub: 1 } })
    .fromTo(".pstack--l", { xPercent: -50, rotate: 0 }, { xPercent: -112, rotate: -7, ease: "none" }, 0)
    .fromTo(".pstack--r", { xPercent: -50, rotate: 0 }, { xPercent: 12, rotate: 7, ease: "none" }, 0)
    .from(".pstack--main", { scale: 0.88, ease: "none" }, 0);

  // Služby: vizuály, ktoré ukazujú samotnú prácu
  const art = (sel, build) => { const el = $(sel); if (el) build(gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top 85%", end: "center 45%", scrub: 0.8 } }), el); };
  art(".art-viewfinder", (tl, el) => {
    tl.fromTo($(".vf-frame", el), { inset: "4%" }, { inset: "12%" }, 0)
      .fromTo($(".vf-af", el), { scale: 1.8, borderColor: "rgba(239,233,220,.9)" }, { scale: 1, borderColor: "#ff5a1f" }, 0)
      .fromTo($(".vf-meter i", el), { left: "8%" }, { left: "50%" }, 0)
      // fotka v hľadáčiku sa zaostrí
      .fromTo($(".vf-photo", el), { filter: "blur(9px) saturate(.9)", scale: 1.08 }, { filter: "blur(0px) saturate(.9)", scale: 1 }, 0);
  });
  art(".art-wire", (tl, el) => {
    const from = [{ x: -60, y: -40, r: -8 }, { x: -90, y: 30, r: 6 }, { x: 80, y: -30, r: 10 }, { x: -40, y: 70, r: -12 }, { x: 20, y: 90, r: 8 }, { x: 70, y: 60, r: -6 }];
    $$("i", el).forEach((b, i) => tl.from(b, { x: from[i].x, y: from[i].y, rotate: from[i].r, autoAlpha: 0.15 }, i * 0.05));
  });
  art(".art-browser", (tl, el) => {
    tl.from($$(".br-code i", el), { scaleX: 0, stagger: 0.12 })
      .to($(".br-code", el), { autoAlpha: 0.25 })
      .fromTo($(".br-ui", el), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0 }, "<");
  });

  // výzva sa priblíži
  gsap.from(".cta h2", { scale: 0.9, ease: "none", scrollTrigger: { trigger: ".cta", start: "top bottom", end: "center center", scrub: true } });
}

// QR kód faktúry (ilustračný vzor, nie skutočná platba)
function qr() {
  const svg = $(".qr"); if (!svg || svg.childElementCount) return;
  const n = 21, ns = "http://www.w3.org/2000/svg";
  let seed = 142;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const finder = (x, y) => (x >= 0 && x < 7 && y >= 0 && y < 7) && (x === 0 || x === 6 || y === 0 || y === 6 || (x > 1 && x < 5 && y > 1 && y < 5));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const inFinder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
    const on = inFinder ? finder(x % 14, y % 14) || finder(x - 14, y) || finder(x, y - 14) : rnd() > 0.52;
    if (!on) continue;
    const r = document.createElementNS(ns, "rect");
    r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", 1); r.setAttribute("height", 1); r.setAttribute("fill", "#172033");
    svg.append(r);
  }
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
