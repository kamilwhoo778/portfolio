---
name: modern-web-design
description: Design, audit, and implement distinctive, production-quality websites and frontend interfaces. Use when asked to redesign a website, improve visual quality, build a portfolio or landing page, create a design system, refine responsive layouts, add purposeful motion, or review UI/UX. Prioritize product-specific art direction, usability, accessibility, performance, and maintainable implementation over trendy templates.
---

# Modern Web Design

Create interfaces that feel art-directed, coherent, and specific to the product. Do not equate "modern" with gradients, glass cards, giant headings, or animation. Every visual decision must support the content, brand, task, or hierarchy.

## Operating principles

1. **Understand before changing.** Inspect the complete page, source structure, existing design tokens, assets, fonts, responsive rules, interaction logic, deployment constraints, and current visual output before proposing changes.
2. **Preserve what is distinctive.** On an existing site, retain recognisable brand assets, useful interaction patterns, strong content, and working features unless a redesign is explicitly requested.
3. **Product-specific direction.** Choose typography, palette, composition, imagery, density, surface treatment, and motion from evidence about the brand and audience. Avoid generic starter-theme combinations.
4. **Function before decoration.** Every element must clarify the story, support a task, provide feedback, or strengthen identity. Remove ornamental complexity that competes with the content.
5. **Ship complete states.** Design loading, empty, error, success, focus, hover, active, disabled, and reduced-motion states where relevant.
6. **Responsive is a design mode.** Design deliberately for small touch screens, tablets, laptops, and wide displays; do not merely shrink desktop layouts.
7. **Measure quality.** Validate the implementation in a real browser at representative viewport sizes. Do not claim visual verification when only source code was inspected.

## Workflow

### 1. Reconnaissance

- Identify framework, build system, deployment platform, routing, dependencies, and browser support.
- Read the page entry points, styles, scripts, shared components, content, and relevant assets.
- Inspect existing typography, color, spacing, radii, grid, breakpoints, and motion conventions.
- Inventory images, video, SVG, fonts, and their dimensions/weights; reuse suitable original assets.
- Map the primary audience, page goal, key content, conversion action, and critical user journeys.
- If a browser is available, inspect desktop and mobile rendering, interactions, and console/network errors. If not, clearly label findings as source-level rather than visually verified.

### 2. Art direction

For a greenfield site or explicitly requested full redesign, define three genuinely different one-line directions across at least three axes (composition, typography, palette, material, imagery, motion). Select the direction that best serves the content and audience, not the most novel one.

Write a compact direction contract:
- Composition and information hierarchy
- Typography and type scale
- Palette and semantic color roles
- Surface/material and density
- Image/art direction
- Motion character (including "none" where appropriate)
- Signature detail that makes the site recognisable
- Two visual clichés intentionally avoided

For an existing branded site, inherit its visual language and improve the weakest areas. Do not introduce a new visual system without evidence or user approval.

### 3. Design system

- Establish semantic CSS variables or framework tokens for color, spacing, typography, radius, elevation, and motion.
- Use a coherent spacing scale (4/8pt is a practical default) and a deliberate type scale.
- Keep body copy comfortably readable (normally at least 16px), line lengths around 60–75 characters, and heading line-height around 1.1–1.25.
- Use semantic HTML and native controls before custom widgets.
- Make focus visible and contrast meet WCAG AA: 4.5:1 for normal text and 3:1 for large text and meaningful UI graphics.
- Do not use color alone to communicate status.

### 4. Layout and interaction

- Give each viewport one clear primary action and a legible hierarchy.
- Use familiar interaction patterns unless there is a clear product reason to innovate.
- Keep touch targets at least 44×44px where practical and separate adjacent controls.
- Avoid nested cards, gratuitous borders, excessive pills, and repeated identical sections.
- Use progressive disclosure for complexity; reduce simultaneous choices.
- Make navigation, links, forms, media controls, and language switching understandable by keyboard and assistive technology.
- Provide useful hover, focus, active, pressed, disabled, and error feedback.

### 5. Motion and media

- Animate only when motion communicates hierarchy, state, continuity, spatial relationships, or brand character.
- Define one motion language per project: a small set of durations, easing curves, distances, and stagger rhythm.
- Prefer transform and opacity; avoid layout-triggering animation.
- Respect `prefers-reduced-motion`; essential content must remain available without animation.
- Never hide meaningful content until JavaScript runs. If an animation script fails, the page must remain usable.
- Give videos poster frames, dimensions/aspect ratios, captions or text alternatives where needed, and deliberate playback controls. Lazy-load below-the-fold media and avoid downloading multiple large videos on mobile.
- Check autoplay restrictions, data usage, keyboard operation, and whether media obscures the poster before playback.

### 6. Performance, SEO, and resilience

- Preserve the simplest architecture that meets the goal. Do not add a framework or dependency to a working static site without a clear benefit.
- Optimize image formats, dimensions, compression, font loading, and responsive media sources.
- Reserve media dimensions to prevent layout shift; lazy-load below-the-fold images and defer non-critical scripts.
- Avoid unnecessary third-party scripts, large animation libraries, and duplicate assets.
- Check title, description, canonical URL, Open Graph/Twitter metadata, favicon, manifest, robots, sitemap, and structured data.
- Ensure external links use safe target behavior and all internal links resolve.
- Check no-JavaScript and slow-network behavior where appropriate.

### 7. Implementation and validation

- Make focused, reviewable changes. Preserve existing behavior unless it is intentionally being improved.
- Reuse current stack, components, tokens, and assets; avoid rewriting working code for stylistic preference.
- Test at minimum 320px, 390px, 768px, 1024px, and 1440px widths.
- Test keyboard-only navigation, focus visibility, reduced motion, light/dark themes, language variants, and primary conversion paths.
- Inspect console errors, failed network requests, layout overflow, CLS, and media behavior.
- Compare before/after screenshots when browser capture is available.
- Report what was changed, what was tested, what was not testable, and any remaining risks.

## Portfolio-specific guidance: Kamil Hortík

When working in the `kamilwhoo778/portfolio` repository or on `kamilhortik.pages.dev`:

- Treat the current site as a deliberately art-directed, Apple-influenced, bilingual personal portfolio—not a generic agency template.
- Preserve the existing Slovak/English content, light/dark theme, original cutout portrait, hand-built SVG project wordmarks, app demonstrations, bottom mobile navigation, desktop navigation, CV, and contact routes unless the user approves removing or replacing them.
- Keep the current static-site architecture (`index.html`, `site.js`, local media in `assets/m`) and no-build deployment unless a technical need justifies a change.
- The portfolio's differentiator is the combination of B2B sales, hands-on technical service, customer training, and building practical software. Make that story clearer; do not reduce it to a generic "creative developer" profile.
- Prioritise a more compelling narrative between the hero, five product case studies, career story, and contact section. Show outcomes and the user's role, not just app names and feature descriptions.
- Treat each product as its own visual world while keeping shared navigation, typography, and interaction rules consistent.
- Review mandatory full-screen scroll snapping on touch devices carefully; retain it only where it improves comprehension and does not trap or frustrate scrolling.
- Audit video poster/first-frame behavior, mobile data use, autoplay, keyboard access, and controls before changing media presentation.
- Verify every SK/EN string, alt text, accessible name, metadata field, project URL, and CV link after content changes.
- Do not invent metrics, customers, testimonials, project outcomes, dates, or business claims. Ask or use clearly marked placeholders when facts are missing.

## Deliverables

For an audit, provide:
1. Current strengths worth preserving.
2. Ranked issues with impact and evidence.
3. Proposed art direction and concrete implementation ideas.
4. Scope split into quick wins, medium changes, and signature/high-impact work.
5. Risks, dependencies, and validation plan.

For implementation, provide the changed files, a concise change log, test evidence, and unresolved items.

## Attribution

This skill is an original workflow adapted for this project, informed by the MIT-licensed `craft-beautiful-frontend` skill by Agent Skill: https://github.com/PerkyZZ999/craft-beautiful-frontend
