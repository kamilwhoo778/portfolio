// Language switch (SK/EN), sticky nav border and gentle reveal on scroll.
(() => {
  const root = document.documentElement;
  root.classList.add("js");

  const META = {
    sk: "Kamil Hortík — B2B obchod a technické poradenstvo v Prahe. 50+ firemných klientov, technické zázemie a vlastné aplikácie.",
    en: "Kamil Hortík — B2B sales and technical consulting in Prague. 50+ business clients, a technical background and apps I built."
  };
  const TITLE = { sk: "Kamil Hortík — B2B obchod a technika", en: "Kamil Hortík — B2B sales & tech" };

  const setLang = lang => {
    lang = lang === "en" ? "en" : "sk";
    root.lang = lang;
    document.title = TITLE[lang];
    document.querySelector('meta[name="description"]').content = META[lang];
    document.querySelectorAll("[data-sk][data-en]").forEach(el => { el.textContent = el.dataset[lang]; });
    document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    try { localStorage.setItem("portfolio-lang", lang); } catch {}
  };
  let saved = "sk";
  try { saved = localStorage.getItem("portfolio-lang") === "en" ? "en" : "sk"; } catch {}
  if (saved !== "sk") setLang(saved);
  document.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));

  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach(el => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach(el => io.observe(el));
})();
