# Eaglets website

Student-led robotics education for grades 3–8. Astro + TypeScript + Tailwind,
static output.

**New here? Read [HANDOFF.md](HANDOFF.md) first**, then
[HANDOFF-NOVEMBER-2026.md](HANDOFF-NOVEMBER-2026.md) for the November 2026
refresh (design, copy, Eaglets Code downloads, the custom-domain checklist). HANDOFF.md covers what blocks launch,
how the content system works, and what still needs a human decision.
[IMAGES.md](IMAGES.md) is the photography status and shot list.
[SECURITY.md](SECURITY.md) has two live credential exposures that need action.

```bash
npm install
npm run dev       # http://localhost:4321/eaglets-web/
npm run verify    # run this before you push
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload. |
| `npm run build` | Static build to `dist/`. Enforces every content gate. |
| `npm run preview` | Serve the built site. |
| `npm run verify` | Tests → contrast → types → build → audit. The full gate. |
| `npm test` | The robot's motion, label and game maths. |
| `npm run check:kit` | The 3D robot sections in a real browser. Needs `preview` running. |
| `npm run check:contrast` | Every colour pairing against WCAG 2.2 AA. |
| `npm run audit` | Built HTML: broken links, missing alt text, unsafe new-tab links, canonicals. |
| `npm run check:layout` | Real browser at 360/768/1440px, checking for horizontal overflow. Needs `preview` running. |

Preview unpublished drafts: `PREVIEW_CONTENT=1 npm run dev`. This only works in
dev — a static build cannot enable it.

## Layout

```
src/
  content/          Markdown content. Edit this to change the site.
  content.config.ts Schemas + the publishing rules. The most important file here.
  components/       UI components.
  layouts/          Page shell, SEO, head.
  pages/            Routes.
  lib/              Site config, path helpers, media registry, program logic.
  styles/global.css Design tokens. Colour and type live here.
  styles/kit.css    The robot sections only.
  kit3d/            The 3D robots. page.js runs the controls, stage.js draws.
  assets/media/     Photography from the media pack.
  assets/kit3d/     Pictures shown before the 3D loads.
scripts/            Verification scripts.
tests/              Maths tests for kit3d.
```

## The one thing to understand

Facts the blueprint marked **[VERIFY BEFORE PUBLISHING]**, and photographs
without a confirmed media release, cannot reach the public site. This is enforced
by the schemas in `src/content.config.ts` and the permission field in
`src/lib/media.ts`, not by anyone remembering.

If a build fails with a message about verification, name approval, or evidence —
that is the system working. Resolve the underlying fact rather than the error.

## Deploying

Pushes to `main` build and deploy to GitHub Pages via
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). CI also rebuilds
nightly, which is what removes expired announcements.

Moving to a custom domain is two repository variables — `SITE_URL` and
`BASE_PATH`. Nothing else changes.
