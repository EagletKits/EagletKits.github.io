# Website handoff: November 2026 refresh

What changed on the Eaglets website on 27 November 2026, how it all fits
together now, and what still needs doing. Read this alongside
[HANDOFF.md](HANDOFF.md), which covers the original build, the content rules
and the August 2026 accuracy work. Nothing in this refresh changed those rules.

---

## At a glance

| | |
|---|---|
| Live site | https://eagletkits.github.io/ (a custom domain is coming; see [Connecting the custom domain](#connecting-the-custom-domain)) |
| Site source | [`EagletKits/EagletKits.github.io`](https://github.com/EagletKits/EagletKits.github.io), public. Pushing to `main` builds, checks and deploys. |
| Public mirror | [`EagletKits/eaglets-web-source`](https://github.com/EagletKits/eaglets-web-source): the site's code with no real content, photos or names. Not deployed anywhere. |
| App (Eaglets Code) | [`EagletKits/eaglets-code`](https://github.com/EagletKits/eaglets-code), **public since 27 November 2026**, MIT licence |
| App downloads | Release assets on GitHub, linked from https://eagletkits.github.io/software/ |

---

## What changed

### 1. Eaglets Code downloads (new `/software` page)

Eaglets Code is the app students use to program the robot: blocks or
MicroPython, a simulator, and it installs MicroPython onto a Pico by itself.
Version 1.1.0 is now downloadable from the site.

- **Where the files live.** Each installer is 116–123 MB, over GitHub's 100 MB
  limit for files in a repository, so they can't sit in this repo. They are
  attached to the [v1.1.0 release](https://github.com/EagletKits/eaglets-code/releases/tag/v1.1.0)
  of the app's repo, which was made public so anyone can download them. Its
  history was checked first: no keys, passwords, personal photos or phone numbers.
- **What's published:** Mac (Apple silicon), Mac (Intel), Windows, and
  `SHA256SUMS.txt`. The download buttons are ordinary same-tab links, so the
  file downloads and the visitor stays on the page.
- **Marked as an early release** (and as a GitHub pre-release) because the app
  has run on a real Raspberry Pi Pico but not yet on a V6 robot. The page says
  so in a notice at the top of the download section.
- **The installers are unsigned.** Macs and Windows warn the first time; the
  page explains how to get past it. Signing costs US$99/yr (Apple) plus a
  Windows certificate, and was deferred.
- **One source of truth.** Version, date, file sizes and checksums live in
  [`src/lib/software.ts`](src/lib/software.ts). The page and the homepage both
  read from it.
- **Screenshots** are in `src/assets/media/06-software/`, registered in
  `src/lib/media.ts` as `cleared` (app interface only, no people).
- Linked from the homepage, the Kit page's "next steps", and the footer.
  It is **not** in the main navigation, which Section 7.1 limits to six items.

### 2. Design refresh

Aimed at looking like a professional organization rather than a template.

- **Type:** Inter Variable, self-hosted through `@fontsource-variable/inter`
  (bundled by the build, served from our own domain). Before this, the site
  named fonts it never loaded, so everyone saw their own system font. The
  privacy page's promise of "no fonts loaded from a third-party CDN" still holds.
- **Labels** above headings are quiet blue sentence-case text instead of
  uppercase monospace (`.label-technical` in `global.css`). As a field name
  inside a definition list they turn muted grey.
- **Buttons** have an 8px corner (`--radius-control`) instead of a pill.
  Status badges keep the pill shape.
- **Cards** sit on a border with almost no shadow; the type scale is tighter.
- **Homepage:** removed the decorative dashed "robot path" line, plainer
  section titles, an Eaglets Code section, and a quieter closing call to
  action. When fewer than three programs are open, the row fills with "Past
  programs" and "Host a camp" cards instead of leaving one card stranded.
- **Program cards** list their facts one per row, because values like the cost
  run to a full sentence.

### 3. Plain-language copy across the site

Every page except privacy, terms and accessibility, plus the shared FAQ answers
in [`src/lib/faq.ts`](src/lib/faq.ts) (used by both the FAQ and Programs pages).

- **Cut:** slogans ("Unglamorous and load-bearing"), "not X, but Y" constructions,
  and the site narrating its own honesty ("this page says which is which",
  "we would rather publish it late than publish it wrong").
- **Unchanged:** every fact, figure, name, price, status, payment route and
  verification gate.
- **Legal pages were left alone.** Their wording should stay exactly as approved.
- **Two errors fixed:** the Kit evolution page said "four generations" while
  listing eight (it now says "every version"), and a troubleshooting sentence
  began in lowercase.

### 4. The August 2026 edits went live

Sixteen files edited on 18–19 August had never been committed. They went live
unchanged as commit `62b6235`: officer roles marked as filled, and the V6 kit
costing updated to a $125-per-kit procurement allowance.

### 5. Deploys had silently stopped, and were turned back on

**The site's deploy workflow had been switched off since 18 October.** GitHub
automatically disables scheduled workflows in a public repository after 60 days
with no commits; the last commit had been 18 August. A disabled workflow
ignores pushes too, so nothing deployed and the nightly rebuild (which takes
expired announcements down) stopped. It was re-enabled on 27 November.

**It will happen again** if the repository goes 60 days without a commit. See
[Keeping the site healthy](#keeping-the-site-healthy).

### 6. The public mirror was brought up to date

`eaglets-web-source` received the same design, copy and `/software` page.
Content records, camp photography and the real media registry stay out, as
before. Two problems were fixed while syncing:

- **It had no `.gitignore`**, so `node_modules`, `dist` and `.env` files were one
  `git add -A` away from being published. It now has its own. Don't copy the
  live site's `.gitignore` there: it names unapproved people's files.
- **Missing favicons** made every page log three 404s and fail `check:perf`.
  It now has plain blue placeholder squares (no logo), and its README says to
  replace them.

It has no Pages site, **on purpose**: turning one on would publish a second
copy of the Eaglets site with placeholder images. Its workflow runs the checks
on every push, and the deploy step only runs if the repository variable
`DEPLOY_PAGES` is `true` (it is not set). Before 28 November 2026 the deploy
step ran anyway and failed, which put a red mark on every commit.

### 7. Second design pass: less template, more Eaglets

Done on the `design/less-template` branch after comparing the site against
well-known education and maker sites and against what makes a site read as
AI-generated. The copy was already fine; the structure was the giveaway, with
every section built the same way.

- **Heading font is Recursive** (Casual axis at 0.6), self-hosted from
  `@fontsource-variable/recursive`. Body text is still Inter.
- **Small labels above headings were removed** site-wide where they only
  repeated the heading ("How it works" over "How a camp works"). Labels that
  carry information stay: a date, a program format, a role over a name.
- **Boxes are for things, not groups.** A program, a person, a download or a
  news item gets a card. Values, steps, formats and needs are separated by a
  rule and space instead.
- **Homepage:** one button in the hero; no filler cards beside a lone program;
  a V1 → V3.6 photo row of the kit's own history; the closing call-to-action
  band before the footer removed (it repeated the hero). Corners are 6px
  everywhere instead of 12px.
- **Fonts are never inlined** (`astro.config.mjs`): Vite turned a 3 KB font
  subset into a `data:` URL, which the CSP blocks.

**The rule is enforced.** `npm run check:design` (in CI and `npm run verify`)
counts labels-above-headings and boxed elements on every built page against
ceilings in `scripts/design-budget.json`. Going over fails the build. If you
remove some, run `npm run check:design -- --update` to lower the ceilings.
Don't raise a ceiling to make a page pass; read the script's header first.

### Commits

| Repository | Commit | What |
|---|---|---|
| Site | `62b6235` | August edits: roles filled, V6 costing |
| Site | `0fa26d6` | `/software` page and the design refresh |
| Site | `b0e9355` | Plain-language copy across the site |
| Site | `6c17bb2` | Two stray trailing spaces |
| Mirror | `bb81bb6` | Design, copy, `/software`, `.gitignore`, placeholder icons |
| Site | `36055f9` | Second design pass and `check:design` (section 7) |
| Mirror | `42ac0b2` | Same design pass |
| Mirror | latest | Pages deploy made opt-in (`DEPLOY_PAGES`) |
| App | `v1.1.0` | Release and installers |

---

## How to publish a new Eaglets Code release

1. In the `eaglets-code` repo: bump the version in `package.json`, run the tests
   (`npm test`, `npm run test:firmware`, `npm run test:e2e`), then `npm run dist`.
2. Check the installers: open the Mac app from inside the `.dmg`, and on a
   Windows PC if you have one.
3. Make checksums: `shasum -a 256 <the three installers> > SHA256SUMS.txt`.
4. Tag the commit `vX.Y.Z`, push the tag, and create a GitHub release with the
   three installers and `SHA256SUMS.txt`. Tick "pre-release" until it has run
   on a real V6 robot.
5. Download one file while logged out and check it against its checksum.
6. Here, update `RELEASE` in [`src/lib/software.ts`](src/lib/software.ts):
   version, date, byte sizes and checksums, copied from `SHA256SUMS.txt`, never
   typed by hand. Once the app has run on a V6 robot, set `earlyRelease: false`.
7. If the app's look changed, retake the two screenshots in
   `src/assets/media/06-software/` (JPG, 2× resolution).
8. Run `npm run verify`, commit, push, and confirm the deploy succeeds.

---

## Connecting the custom domain

Everything is ready; it only needs the domain. The site already builds every
link, canonical URL and the sitemap from `SITE_URL`, so no page needs editing.
This site deploys with GitHub Actions, so **no `CNAME` file is needed**: the
custom domain is set in the repository's Pages settings instead.

1. **Register it in the organization's name**, with auto-renew and the
   registrar's two-factor sign-in turned on.
2. **Verify the domain for the organization on GitHub** first (Organization
   settings → Pages → Add a domain). This stops anyone else's repository from
   claiming it.
3. **Set the DNS records** at the registrar:
   - Apex (`example.com`): `A` records `185.199.108.153`, `185.199.109.153`,
     `185.199.110.153`, `185.199.111.153`; optionally `AAAA` records
     `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`,
     `2606:50c0:8003::153`.
   - `www`: a `CNAME` record pointing to `eagletkits.github.io`.
4. **In `EagletKits.github.io` → Settings → Pages**, enter the domain under
   "Custom domain", wait for the DNS check to pass, then tick **Enforce HTTPS**
   (the certificate can take up to an hour).
5. **Settings → Secrets and variables → Actions → Variables:** set
   `SITE_URL` to `https://your-domain` and `BASE_PATH` to `/`.
6. **Update the two hard-coded lines** in [`public/robots.txt`](public/robots.txt)
   (the comment and the `Sitemap:` line), and replace the "none of the Eaglets
   domains resolve" note in [`src/lib/site.ts`](src/lib/site.ts).
7. **Push** to deploy, then check a page's canonical URL, `sitemap-index.xml`
   and the social-share image all show the new domain. GitHub redirects the old
   `eagletkits.github.io` addresses automatically.
8. **Point the rest at it:** the `eaglets-code` repo's homepage
   (`gh repo edit EagletKits/eaglets-code --homepage https://your-domain/`),
   the email signature, the sponsorship packet and any printed material.
9. If you later want role-based email addresses on the domain, the aliases
   already drafted are in `ROLE_CONTACTS` in `src/lib/site.ts`. Switch to them
   only once each one has been tested.

---

## Keeping the site healthy

- **Commit something at least every 60 days**, or GitHub switches the deploy
  off again. If deploys ever seem to have stopped, run
  `gh workflow list --repo EagletKits/EagletKits.github.io --all`. A state of
  `disabled_inactivity` means exactly this; re-enable it with
  `gh workflow enable` and run it once by hand.
- **Before pushing,** run `npm run verify`. For layout or styling changes also
  run `npm run build`, `npm run preview`, then `npm run check:layout` and
  `npm run check:perf` with `BASE_URL` set to the preview address. CI runs all
  of these, but it's faster to catch problems locally.
- `npm run verify` runs `astro build` without sealing the security policy;
  only `npm run build` does that. If the performance check reports
  `{{INLINE_SCRIPT_HASHES}}` errors, you built with the wrong command.
- The workflow's "Node.js 20 is deprecated" annotations are warnings about
  GitHub's own actions (`checkout@v4` and others). Nothing is broken; update
  those actions to their next major versions when convenient.

---

## Syncing the mirror next time

The mirror shares the site's code but deliberately not its content. Copying
files across wholesale would overwrite its scrubbed comments and stand-in
images, so sync it with a patch:

1. In this repo, make a diff since the last sync (for this one,
   `git diff 165f2d1 HEAD`), excluding `src/content`, `src/assets`,
   `src/lib/media.ts`, `package-lock.json`, `README.md`, `SECURITY.md`,
   `HANDOFF*.md`, `IMAGES.md`, `astro.config.mjs` and `.github`.
2. Search the lines the patch adds for personal names and private notes
   before applying it. The mirror must never gain either.
3. In the mirror: `git apply --check`, then `git apply`. Copy any new
   non-private images by hand, and add matching entries to the mirror's own
   example `media.ts`.
4. `npm install`, then the same checks as above. Commit only after reviewing
   `git status`.

---

## Writing for the site

The rules the copy rewrite followed, for anyone adding pages:

- Say the fact plainly. "Students keep the robot" beats "That is the point of
  the design."
- No slogans, and no "not X, but Y" for effect.
- Don't narrate your own honesty. If a figure is still being checked, say that
  once, without a speech about it.
- Sentence case for headings and buttons ("Explore programs").
- Keep facts exact: numbers, dates, names and statuses come from the content
  files and their verification rules, never from memory.

---

## Still open

- **Test Eaglets Code on a V6 robot**, then set `earlyRelease: false` and
  publish a full (not pre-release) version.
- **Code signing** for the Mac and Windows installers, when the budget allows.
- **The custom domain** (above).
- **Developer comments** in the source still use the old, wordier voice. They
  aren't visible on the site, so they were left alone.
- **Touch-target warnings** from `check:layout` (some links and FAQ toggles
  under 44×44 px on phones) predate this refresh. They're advisory and don't
  fail the build.
- **Content-config "deprecated" warnings** from `astro check` come from the
  validation library's API and predate this refresh. They're harmless for now.
