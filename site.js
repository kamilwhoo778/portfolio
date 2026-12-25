// Language switch, sticky nav, and Apple-style motion:
// load stagger, scroll-linked progress (--p) for hero, words, showcase, cards, parallax, count-up numbers.
(() => {
  const root = document.documentElement;
  root.classList.add("js");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) root.classList.add("reduced");

  /* ---------- Language ---------- */
  const META = {
    sk: "Kamil Hortík | B2B obchod a technické poradenstvo v Prahe. 50+ firemných klientov, technické zázemie a vlastné aplikácie.",
    en: "Kamil Hortík | B2B sales and technical consulting in Prague. 50+ business clients, a technical background and apps I built."
  };
  const TITLE = { sk: "Kamil Hortík | B2B obchod a technika", en: "Kamil Hortík | B2B sales & tech" };

  const wordsEl = document.querySelector(".words");
  const splitWords = () => {
    if (!wordsEl || reduced) return;
    const text = wordsEl.textContent.trim();
    wordsEl.setAttribute("aria-label", text);
    wordsEl.innerHTML = text.split(/\s+/).map(w => `<span aria-hidden="true">${w}</span>`).join(" ");
  };

  const setLang = lang => {
    lang = lang === "en" ? "en" : "sk";
    root.lang = lang;
    document.title = TITLE[lang];
    document.querySelector('meta[name="description"]').content = META[lang];
    document.querySelectorAll("[data-sk][data-en]").forEach(el => { el.textContent = el.dataset[lang]; });
    document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    splitWords();
    update();
    try { localStorage.setItem("portfolio-lang", lang); } catch {}
  };

  /* ---------- Scroll-linked progress ---------- */
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const tracked = [...document.querySelectorAll("[data-progress]")];
  const progressOf = (el, vh) => {
    const r = el.getBoundingClientRect();
    switch (el.dataset.progress) {
      case "hero": return clamp(-r.top / (r.height * 0.9));
      case "pin": return clamp(-r.top / (r.height - vh));
      case "words": return clamp((vh * 0.82 - r.top) / (r.height + vh * 0.35));
      case "parallax": return clamp((vh - r.top) / (vh + r.height));
      default: return clamp((vh - r.top) / (vh * 0.55)); // "enter": 0 at bottom edge, 1 when top reaches 45% of the viewport
    }
  };
  let ticking = false;
  function update() {
    ticking = false;
    const vh = innerHeight;
    for (const el of tracked) {
      const p = progressOf(el, vh);
      if (el._p !== p) {
        el._p = p;
        el.style.setProperty("--p", p.toFixed(4));
        if (el.dataset.progress === "words" && !reduced) {
          const spans = el.querySelectorAll(".words span");
          const n = spans.length;
          spans.forEach((s, i) => { s.style.opacity = (0.18 + 0.82 * clamp(p * n * 1.15 - i)).toFixed(3); });
        }
      }
    }
    nav.classList.toggle("is-scrolled", scrollY > 8);
    nav.classList.toggle("on-dark", hero.getBoundingClientRect().bottom > 60);
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

  const nav = document.querySelector(".nav");
  const hero = document.querySelector(".hero");

  /* ---------- Count-up ---------- */
  const countUp = el => {
    const to = Number(el.dataset.count), suffix = el.dataset.suffix || "";
    if (reduced) { el.textContent = to + suffix; return; }
    const t0 = performance.now(), dur = 1400;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(to * e) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = "0" + suffix;
    requestAnimationFrame(step);
  };

  /* ---------- Reveal on enter ---------- */
  const revealAll = () => document.querySelectorAll(".reveal").forEach(el => el.classList.add("is-in"));

  /* ---------- Init ---------- */
  let saved = "sk";
  try { saved = localStorage.getItem("portfolio-lang") === "en" ? "en" : "sk"; } catch {}
  if (saved !== "sk") setLang(saved); else splitWords();
  document.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));

  /* ---------- Before/after slider ---------- */
  document.querySelectorAll(".compare").forEach(cmp => {
    const range = cmp.querySelector(".compare-range");
    const set = v => cmp.style.setProperty("--pos", v + "%");
    range.addEventListener("input", () => { cmp.dataset.touched = "1"; set(range.value); });
    if (reduced || !("IntersectionObserver" in window)) return;
    // one gentle hint so people notice it can be dragged
    const hint = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      hint.disconnect();
      const t0 = performance.now(), dur = 2200;
      const step = t => {
        if (cmp.dataset.touched) return;
        const k = Math.min(1, (t - t0) / dur);
        const v = 50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k);
        set(v.toFixed(2)); range.value = v;
        if (k < 1) requestAnimationFrame(step);
      };
      setTimeout(() => requestAnimationFrame(step), 400);
    }, { threshold: 0.6 });
    hint.observe(cmp);
  });

  /* ---------- Drag the pieces row with a mouse ---------- */
  document.querySelectorAll(".pieces").forEach(row => {
    let down = false, x0 = 0, s0 = 0, moved = false;
    row.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; moved = false; x0 = e.clientX; s0 = row.scrollLeft; row.style.scrollSnapType = "none"; row.style.cursor = "grabbing"; });
    addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 3) moved = true; row.scrollLeft = s0 - dx; });
    addEventListener("pointerup", () => { if (!down) return; down = false; row.style.scrollSnapType = ""; row.style.cursor = ""; });
    row.addEventListener("click", e => { if (moved) e.preventDefault(); }, true);
    row.addEventListener("dragstart", e => e.preventDefault());
  });

  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  update();

  // page-load stagger for the hero
  requestAnimationFrame(() => root.classList.add("loaded"));

  if (reduced || !("IntersectionObserver" in window)) {
    revealAll();
    document.querySelectorAll("[data-count]").forEach(countUp);
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  const statsIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll("[data-count]").forEach((el, i) => setTimeout(() => countUp(el), i * 120));
      statsIO.unobserve(e.target);
    });
  }, { threshold: 0.5 });
  const stats = document.querySelector(".stats");
  if (stats) statsIO.observe(stats);
})();
