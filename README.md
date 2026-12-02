# Portfolio

A single static page with no build step: `index.html` with inline CSS and JS. It loads only Google Fonts.

Live at https://pages.hari31416.in/014cd88954f76861afb6/

## Update the live page

```sh
deploy-page --slug 014cd88954f76861afb6 index.html
```

Without `--slug`, `deploy-page` publishes a new page at a new URL.

## Content rules

- Anyone with the URL can read the page. Leave the phone number and email off.
- Link only public repositories. pages-worker and hindi-ocr are private.
- Keep metrics consistent with `CVs_private/fourth_stage/resume_details/`.
