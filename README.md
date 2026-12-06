# Portfolio

Personal portfolio for Harikesh Kushwaha. Vite, React 19, TypeScript and Tailwind v4, built to static files.

Live at https://portfolio.hari31416.in/ (and mirrored at https://pages.hari31416.in/014cd88954f76861afb6/).

## What is on the page

- **Hero:** a few thousand canvas particles spell the name, then re-form it in Devanagari (HARIKESH ⇄ हरिकेश, KUSHWAHA ⇄ कुशवाहा). The cursor scatters them; a click skips to the next frame. On narrow screens long Latin words split onto two lines.
- **Manifesto:** two short paragraphs whose words light up as the section scrolls past.
- **Side projects:** twelve open-source projects on a pinned horizontal scroll track on desktop (stacked below 1024px). Every card has its own interactive live drawing in `src/components/Viz.tsx` that responds to pointer movement.
- **Day job:** five KPMG projects, given equal weight, on a light band.
- **Background:** compact three-column experience timeline (KPMG, Paisabazaar, Nuvoretail) and education strip (BITS Pilani, IIT Delhi, Banaras Hindu University).
- **Details:** blend-mode cursor, film grain, a header that hides while scrolling down, custom SVG favicon and social preview card, and `prefers-reduced-motion` support.

## Commands

Requires Node 22+, pnpm and uv (for `uvx pre-commit`).

```sh
make setup      # install locked dependencies and hooks
make dev        # dev server
make check      # prettier check, type check, build
make deploy     # check, build and update the static pages worker URL
make help       # everything else
```

## Deployment

- **GitHub Pages (`portfolio.hari31416.in`):** `.github/workflows/deploy.yml` runs on pushes to `main` in `Hari31416/Portfolio`, builds `dist/` with `CNAME` and `.nojekyll`, and pushes to `gh-pages`.
- **Cloudflare Pages Worker:** `make deploy` runs `deploy-page --slug 014cd88954f76861afb6 .`, which builds with `--base=./` and uploads `dist/`. Without `--slug`, `deploy-page` publishes a new page at a new URL.

## Content rules

- All copy, project data, experience, and education entries live in `src/data/content.ts`.
- Anyone with the URL can read the page. Leave the phone number and email off.
- Link only public repositories. `pages-worker` and `hindi-ocr` are private.
- Keep metrics consistent with `CVs_private/fourth_stage/resume_details/`.

`legacy-index.html` is the first single-file version, kept for reference. Earlier design directions (Trace, a terminal-style agent run, Atlas, and the light attention map) are in the git history.
