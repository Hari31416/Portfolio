# Working notes

- Static site only; it is served from `/<slug>/`, so keep `base: "./"` in `vite.config.ts` and use relative asset URLs.
- Edit content in `src/data/content.ts`, not inside components. Every claim must match `CVs_private/fourth_stage/resume_details/`.
- Respect `prefers-reduced-motion` for any new animation.
- Before deploying, check desktop (1440px) and mobile (390px) screenshots for overlap and horizontal scroll.
- Run `make check` before committing; deploy with `make deploy` to keep the same URL.
