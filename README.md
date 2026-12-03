# Portfolio

Personal portfolio for Harikesh Kushwaha. Vite, React 19, TypeScript and Tailwind v4, built to static files.

Live at https://pages.hari31416.in/014cd88954f76861afb6/

## What's on the page

- **Hero:** a few thousand canvas particles spell the name, then re-form it in Devanagari (HARIKESH ⇄ हरिकेश, KUSHWAHA ⇄ कुशवाहा). The cursor scatters them; a click skips to the next frame. On narrow screens long Latin words split onto two lines.
- **Manifesto:** a paragraph whose words light up as it scrolls past.
- **Side projects:** on desktop the section pins and the cards move sideways as you scroll. Each card has its own small live drawing (`src/components/Viz.tsx`); the Search Anything one follows the cursor. Below 1024px the cards stack.
- **Day job:** five KPMG projects, given equal weight, on a light band.
- **Details:** blend-mode cursor, film grain, a header that hides while scrolling down, and `prefers-reduced-motion` support (the particles snap into place).

## Commands

Requires Node 22+, pnpm and uv (for `uvx pre-commit`).

```sh
make setup      # install locked dependencies and hooks
make dev        # dev server
make check      # prettier check, type check, build
make deploy     # check, build and update the live page at the same URL
make help       # everything else
```

`make deploy` runs `deploy-page --slug 014cd88954f76861afb6 .`, which builds with `--base=./` and uploads `dist/`. Without `--slug`, `deploy-page` publishes a new page at a new URL.

## Content rules

- All copy and project data live in `src/data/content.ts`.
- Anyone with the URL can read the page. Leave the phone number and email off.
- Link only public repositories. pages-worker and hindi-ocr are private.
- Keep metrics consistent with `CVs_private/fourth_stage/resume_details/`.

`legacy-index.html` is the first single-file version, kept for reference. Earlier design directions (Trace, a terminal-style agent run, Atlas, and the light attention map) are in the git history.
