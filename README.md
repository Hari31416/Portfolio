# Portfolio

Personal portfolio for Harikesh Kushwaha. Vite, React 19, TypeScript and Tailwind v4, built to static files.

Live at https://pages.hari31416.in/014cd88954f76861afb6/

## What's on the page

- **Attention map:** the hero words (agents, search, voices, tiny models) act as query tokens. Hovering or tapping one draws arcs to the projects it relates to. The words cycle on their own until a visitor picks one.
- **Day job:** count-up numbers for the government work at KPMG.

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

`legacy-index.html` is the first single-file version, kept for reference. Earlier design directions (Trace, a terminal-style agent run, and Atlas) are in the git history.
