# Portfolio refresh — staging QA

Do not merge this branch into `main` until the checks below pass.

## Preview deployment
- Cloudflare Pages branch preview: `https://redesign-staging-v2.kamilhortik.pages.dev/`
- Production remains `https://kamilhortik.pages.dev/`.

## Manual browser matrix
- [ ] 320 × 640 (small phone)
- [ ] 390 × 844 (modern phone)
- [ ] 768 × 1024 (tablet)
- [ ] 1024 × 768 (small desktop)
- [ ] 1440 × 900 (desktop)
- [ ] 1920 × 1080 (large desktop)

## Functional checks
- [ ] SK and EN switch all translated text, including all five case studies, and preserve correct document language.
- [ ] Light/dark appearance toggle works and persists after reload.
- [ ] Project demos play, pause, and pause when scrolled off-screen.
- [ ] Five case-study cards render in the correct order, with no overflow on mobile.
- [ ] External project links in both the showcase and case studies open the intended destinations.
- [ ] Reduced-motion preference disables entrance animations and autoplay.
- [ ] Case-study content remains visible when JavaScript or IntersectionObserver is unavailable.
- [ ] Navigation links land on the correct section.
- [ ] CV, email, LinkedIn and external project links work.
- [ ] Keyboard-only navigation has visible focus and usable video controls.
- [ ] No horizontal overflow, clipped copy, or overlapping controls.

## Technical checks
- [ ] No console errors or failed asset requests.
- [ ] Check video and image loading on a throttled mobile connection.
- [ ] Verify contrast in both themes and both languages.
- [ ] Validate metadata, canonical URL, structured data and social preview.
- [ ] Confirm the SEO description accurately describes the portfolio.
- [ ] Confirm Cloudflare preview is isolated from production.

## Release gate
Only merge after preview deployment is reachable and the browser matrix and functional checks pass. Production deployment is intentionally not triggered by this branch.
