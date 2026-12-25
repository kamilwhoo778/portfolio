import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

const projects = [
  {
    id: "lasero",
    index: "01",
    title: "Lasero",
    kind: "AI product / tooling",
    year: "2026",
    cover: "assets/lasero.png",
    full: "assets/lasero-full.png",
    href: "work/lasero.html",
    live: "https://lasero.net",
    sk: "AI pracovný priestor pre laserové gravírovanie — od workflow po funkčné rozhranie.",
    en: "An AI workspace for laser engraving — from workflow to a working interface.",
    problem: "Zložitý postup od nápadu po výrobný súbor bol rozdelený medzi niekoľko nesúrodých nástrojov.",
    role: "Produktová stratégia, UX systém, vizuálny dizajn a front-end.",
    result: "Jeden súvislý pracovný priestor, ktorý vedie používateľa od promptu až k exportu.",
    problemEn: "The workflow from initial idea to a production-ready file was split across several disconnected tools.",
    roleEn: "Product strategy, UX system, visual design and front-end.",
    resultEn: "A connected workspace guiding users from prompt to export."
  },
  {
    id: "nacas",
    index: "02",
    title: "Načas",
    kind: "Fintech / SaaS",
    year: "2026",
    cover: "assets/nacas.png",
    full: "assets/nacas.png",
    href: "work/nacas.html",
    live: "https://nacas.pages.dev",
    sk: "Fakturácia pre malé firmy v Česku a na Slovensku bez účtovného balastu.",
    en: "Invoicing for small businesses in Czechia and Slovakia without accounting clutter.",
    problem: "Bežné fakturačné aplikácie pôsobia ako zmenšené účtovné systémy a spomaľujú jednoduchú prácu.",
    role: "Produktový koncept, informačná architektúra, UI a responzívna implementácia.",
    result: "Pokojný fakturačný tok, ktorý uprednostňuje vystavenie a zaplatenie pred administratívou.",
    problemEn: "Typical invoicing apps feel like scaled-down accounting systems and slow down simple work.",
    roleEn: "Product concept, information architecture, UI and responsive implementation.",
    resultEn: "A calm invoicing flow that puts issuing and getting paid ahead of administration."
  },
  {
    id: "subsentry",
    index: "03",
    title: "SubSentry",
    kind: "Privacy / finance",
    year: "2026",
    cover: "assets/subsentry.png",
    full: "assets/subsentry-full.png",
    href: "work/subsentry.html",
    live: "https://subsentry.pages.dev",
    sk: "Súkromný prehľad opakovaných platieb bez pripojenia bankového účtu.",
    en: "A private overview of recurring payments without connecting a bank account.",
    problem: "Prehľad predplatných zvyčajne vyžaduje zdieľanie citlivých bankových dát s ďalšou službou.",
    role: "Výskum problému, produktový model, dizajn systému a funkčný prototyp.",
    result: "Lokálny prehľad platieb, ktorý dáva kontrolu používateľovi namiesto agregátora dát.",
    problemEn: "A subscription overview often requires sharing sensitive banking data with another service.",
    roleEn: "Problem research, product model, system design and a working prototype.",
    resultEn: "A local payment overview that keeps control with the user instead of a data aggregator."
  }
];

function useLanguage() {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem("portfolio-lang") === "en" ? "en" : "sk"; }
    catch { return document.documentElement.lang === "en" ? "en" : "sk"; }
  });
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => {
    const onLanguage = event => {
      const nextLang = event.detail?.lang === "en" ? "en" : "sk";
      document.documentElement.lang = nextLang;
      setLang(nextLang);
    };
    window.addEventListener("portfolio:language", onLanguage);
    return () => window.removeEventListener("portfolio:language", onLanguage);
  }, []);
  return lang;
}

function RoleReel() {
  const lang = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const roles = lang === "en"
    ? ["product systems", "interfaces", "working software"]
    : ["produktové systémy", "rozhrania", "funkčný softvér"];
  const [index, setIndex] = useState(0);
  useEffect(() => {
    setIndex(0);
    if (prefersReducedMotion) return undefined;
    const timer = window.setInterval(() => setIndex(value => (value + 1) % roles.length), 2600);
    return () => window.clearInterval(timer);
  }, [lang, prefersReducedMotion]);
  return (
    <span className="role-reel" aria-label={roles.join(", ")}>
      <AnimatePresence mode="wait">
        <motion.span key={`${lang}-${index}`} initial={prefersReducedMotion ? false : { y: "95%" }} animate={{ y: 0 }} exit={prefersReducedMotion ? undefined : { y: "-95%" }} transition={{ duration: prefersReducedMotion ? .01 : .55, ease: [.16, 1, .3, 1] }}>
          {roles[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function ProjectExplorer() {
  const lang = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [pointer, setPointer] = useState(false);
  useEffect(() => {
    const media = matchMedia("(hover:hover) and (pointer:fine)");
    const update = () => setPointer(media.matches);
    update(); media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const selected = projects[active];
  return (
    <div className="project-explorer">
      <div className="project-explorer__list" role="list" aria-label={lang === "en" ? "Selected projects" : "Vybrané projekty"}>
        {projects.map((project, i) => (
          <a key={project.id} className={`project-row ${i === active ? "is-active" : ""}`} href={project.href}
            onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={event => { if (!pointer && i !== active) { event.preventDefault(); setActive(i); } }}>
            <span className="project-row__index mono">{project.index}</span>
            <span className="project-row__name">{project.title}</span>
            <span className="project-row__kind">{project.kind}</span>
            <span className="project-row__year mono">{project.year}</span>
          </a>
        ))}
      </div>
      <div className="project-explorer__stage">
        <AnimatePresence mode="wait">
          <motion.a key={selected.id} href={selected.href} className="project-preview" data-project={selected.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: prefersReducedMotion ? .01 : .48, ease: [.16, 1, .3, 1] }}>
            <span className="project-preview__frame" data-tilt data-tilt-max="3">
              <img src={selected.cover} alt="" />
              <span className="project-preview__frame-index mono">{selected.index} / 03</span>
              <span className="project-preview__frame-glint" aria-hidden="true" />
            </span>
            <span className="project-preview__caption">
              <span><strong>{selected.title}</strong><small>{selected[lang]}</small></span>
              <span className="project-preview__action mono">{lang === "en" ? "Explore case study" : "Preskúmať prípadovú štúdiu"}<i aria-hidden="true">↗</i></span>
            </span>
          </motion.a>
        </AnimatePresence>
      </div>
    </div>
  );
}

function PixelCarousel({ project }) {
  const lang = useLanguage();
  const slides = useMemo(() => [...new Set([project.cover, project.full])].map((src, index) => ({
    src: `../${src}`,
    label: lang === "en" ? (index === 0 ? "Product interface" : "Website") : (index === 0 ? "Rozhranie produktu" : "Webová stránka")
  })), [project, lang]);
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const choose = next => { setDirection(next > active ? 1 : -1); setActive(next); };
  const step = delta => choose((active + delta + slides.length) % slides.length);
  return (
    <section className="case-gallery" aria-label={lang === "en" ? "Project gallery" : "Galéria projektu"}>
      <div className="pixel-frame">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.img key={active} src={slides[active].src} alt={`${project.title} — ${slides[active].label}`}
            initial={{ opacity: 0, x: direction * 18 }}
            animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: direction * -12 }}
            transition={{ duration: .52, ease: [.16, 1, .3, 1] }} />
        </AnimatePresence>
        <motion.div className="pixel-wipe" key={`wipe-${active}`} initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: .62, ease: [.76, 0, .24, 1] }} />
      </div>
      {slides.length > 1 && <div className="carousel-control">
        <button type="button" onClick={() => step(-1)} aria-label={lang === "en" ? "Previous image" : "Predchádzajúci obrázok"}>{lang === "en" ? "Prev" : "Späť"}</button>
        <div className="carousel-dots" role="tablist" aria-label={lang === "en" ? "Gallery images" : "Obrázky galérie"}>{slides.map((slide, index) => <button type="button" role="tab" key={slide.label} className={index === active ? "is-active" : ""} onClick={() => choose(index)} aria-selected={index === active} aria-label={`${lang === "en" ? "Show" : "Zobrazit"} ${slide.label}`} />)}</div>
        <span className="mono">{String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
        <button type="button" onClick={() => step(1)} aria-label={lang === "en" ? "Next image" : "Ďalší obrázok"}>{lang === "en" ? "Next" : "Ďalej"}</button>
      </div>}
    </section>
  );
}

function CaseStudy({ id }) {
  const lang = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const project = projects.find(item => item.id === id) || projects[0];
  const nextProject = projects[(projects.indexOf(project) + 1) % projects.length];
  return (
    <motion.main className="case-page" initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: prefersReducedMotion ? .01 : .65, ease: [.2, .75, .2, 1] }}>
      <div className="case-topline">
        <a className="case-back mono" href="../#work">{lang === "en" ? "Back to work" : "Späť na projekty"}</a>
        <div className="language" aria-label={lang === "en" ? "Language" : "Jazyk"}>
          <button type="button" className={`lang ${lang === "sk" ? "is-active" : ""}`} aria-pressed={lang === "sk"} onClick={() => { localStorage.setItem("portfolio-lang", "sk"); window.dispatchEvent(new CustomEvent("portfolio:language", { detail: { lang: "sk" } })); }}>{"SK"}</button>
          <button type="button" className={`lang ${lang === "en" ? "is-active" : ""}`} aria-pressed={lang === "en"} onClick={() => { localStorage.setItem("portfolio-lang", "en"); window.dispatchEvent(new CustomEvent("portfolio:language", { detail: { lang: "en" } })); }}>{"EN"}</button>
        </div>
      </div>
      <header className="case-hero">
        <p className="mono">{project.index} / {lang === "en" ? "Selected work" : "Vybraná práca"} / {project.year}</p>
        <h1>{project.title}</h1>
        <p className="case-deck">{project[lang]}</p>
        <a className="case-live" href={project.live} target="_blank" rel="noreferrer">{lang === "en" ? "Visit live product" : "Navštíviť produkt"}</a>
      </header>
      <PixelCarousel project={project} />
      <section className="case-facts">
        {[
          [lang === "en" ? "Problem" : "Problém", project[lang === "en" ? "problemEn" : "problem"]],
          ["Role", project[lang === "en" ? "roleEn" : "role"]],
          [lang === "en" ? "Outcome" : "Výsledok", project[lang === "en" ? "resultEn" : "result"]]
        ].map(([label, value], index) => (
          <motion.article key={label} initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .3 }} transition={{ duration: prefersReducedMotion ? .01 : .6, delay: prefersReducedMotion ? 0 : index * .08, ease: [.2, .75, .2, 1] }}>
            <span className="mono">{label}</span><p>{value}</p>
          </motion.article>
        ))}
      </section>
      <nav className="case-next" aria-label={lang === "en" ? "Next project" : "Ďalší projekt"}>
        <span className="mono">{lang === "en" ? "Next case study" : "Ďalšia prípadová štúdia"}</span>
        <a href={`${nextProject.id}.html`}>{nextProject.title}</a>
      </nav>
    </motion.main>
  );
}

function ArchiveGallery() {
  const lang = useLanguage();
  const archiveRef = useRef(null);
  const [canDrag, setCanDrag] = useState(false);
  const x = useMotionValue(0); const y = useMotionValue(0);
  const smoothX = useSpring(x, { stiffness: 140, damping: 26 });
  const smoothY = useSpring(y, { stiffness: 140, damping: 26 });
  useEffect(() => {
    const updateDragMode = () => setCanDrag(matchMedia("(hover:hover) and (pointer:fine)").matches && window.innerWidth > 1539);
    updateDragMode();
    window.addEventListener("resize", updateDragMode);
    return () => window.removeEventListener("resize", updateDragMode);
  }, []);
  return (
      <main className={`archive-page ${canDrag ? "is-draggable" : ""}`} ref={archiveRef}>
      <header className="archive-header"><a href="index.html">Kamil Hortík</a><span className="mono">{canDrag ? (lang === "en" ? "Selected work / drag to explore" : "Vybrané projekty / potiahnite") : (lang === "en" ? "Selected work / choose a project" : "Vybrané projekty / vyberte projekt")}</span><a href="index.html#contact">{lang === "en" ? "Contact" : "Kontakt"}</a></header>
      <motion.div className="archive-canvas" drag={canDrag} dragConstraints={archiveRef} dragMomentum={false} dragElastic={0} style={canDrag ? { x: smoothX, y: smoothY } : undefined}>
        {projects.map((item, index) => <a key={item.id} href={item.href} className={`archive-card archive-card--${index + 1}`}><img src={item.cover} alt="" draggable="false" /><span>{item.title}</span><small className="mono">{item.index} / {item.year}</small></a>)}
      </motion.div>
    </main>
  );
}

const mounts = [
  ["role-reel", RoleReel],
  ["project-explorer", ProjectExplorer]
];
mounts.forEach(([id, Component]) => { const node = document.getElementById(id); if (node) createRoot(node).render(<Component />); });
if (document.getElementById("project-explorer")) document.documentElement.classList.add("react-ready");
const caseNode = document.getElementById("case-study");
if (caseNode) createRoot(caseNode).render(<CaseStudy id={caseNode.dataset.project} />);
const archiveNode = document.getElementById("archive-gallery");
if (archiveNode) createRoot(archiveNode).render(<ArchiveGallery />);
