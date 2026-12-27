# Security

Required by Section 19.5 of the rebuild blueprint.

## Reporting a problem

Email **eaglets.kits@gmail.com** with what you found and how to reproduce it.
Please do not open a public issue for anything involving credentials, personal
data, or student information.

(This used to read `privacy@eagletkits.com`. That address would have bounced
twice over — the domain is misspelled and no Eaglets domain resolves. A security
contact that silently fails is worse than none, so this points at the inbox that
is demonstrably monitored until role aliases exist.)

Eaglets is run by students. Expect a few days, and expect a reply.

If you believe student personal information is exposed, say so in the subject
line — that gets escalated to an adult adviser immediately.

## What must never enter this repository

Section 19.5, as enforced by [`.gitignore`](.gitignore) and reviewed at PR time:

- `.env` files of any kind
- API keys, tokens, or passwords
- Private Google Form **editor** URLs (the responder URL is public and fine)
- Exported registration spreadsheets, in any format
- Private email archives
- Unlicensed images
- Photographs of identifiable minors without a recorded release

The blueprint's Section 19.1 rule governs all of it: **the public website must
never become a student-record system.** Registration sheets may contain names,
contact details, and accommodation information. Do not embed them, link them
publicly, copy them into the repository, or use real rows as test data.

## Known outstanding items

Two separate credential exposures. Both are live until someone acts; neither is
a code change in this repository.

### 1. Google API key in a public repository — ACT FIRST

`github.com/jam2342/eaglets-website`, the previous Eaglets site, has a Google
API key hardcoded in `src/app/api/gallery/route.ts`:

```
AIzaSyCFUArZsQJ… (redacted — 39 chars, begins AIzaSyCFUArZsQJ)
```

The full value is deliberately **not** written here. It was, until this
repository was put under version control on 9 August 2026: committing the
literal string would have written a working credential into a second permanent
git history and tripped GitHub secret scanning on the first push. The prefix
above is enough to identify which key to revoke in the Cloud Console. Read the
full value from the source it is still exposed in — `route.ts` in the old
repository — and revoke it there.

Verified on August 7, 2026: **the key still works** (a Drive API request with it
returns 200), and it is present in **12 commits going back to the initial
commit** — so deleting the file does not remove it. Anyone who has ever cloned
or forked that repository has it, and GitHub is continuously scraped for exactly
this pattern.

It grants read access to two Google Drive folders of camp photography
("Winter Camp" and "Events"). **Those folders contain images of minors.** This
is a child-privacy exposure, not only a billing one.

Do this in order:

1. **Revoke the key** in Google Cloud Console → APIs & Services → Credentials.
   Revoke, do not merely restrict — it is already public.
2. Check **billing and quota usage** on that project for unexpected traffic.
3. Review who has had access to the two Drive folders and tighten sharing.
4. Archive or make private the `jam2342/eaglets-website` repository. Section
   23.3 recommends archiving it after launch anyway; the key moves that up.
5. If a gallery is rebuilt, **do not** call the Drive API from the browser with
   a key. See the note in HANDOFF.md — a key shipped to a browser is a public
   key by definition, whatever the restrictions.

Rotating the key does not un-publish the photographs anyone already pulled with
it. Treat the contents of those two folders as having been readable by the
public since the repository went up.

### 2. Google account password emailed in plaintext

Section 19.3 records that a 2025 email distributed a Google account password in
plaintext. Treat that credential as compromised:

1. Rotate the password.
2. Enable two-factor authentication.
3. Confirm the recovery email and phone.
4. Review active sessions and connected apps.
5. Remove access for departed officers.
6. Move credentials into an approved password manager.
7. Never email a password again.

Track both in the access register described in Section 19.4.

## Web security review, 9 August 2026

A full review of the built output, not the source. Findings are recorded whether
they were fixed or accepted, so the reasoning survives.

### Fixed: the build was publishing 673 unreviewed camp photographs

The most serious finding, and it was invisible from the source.

`src/lib/media.ts` globbed every jpg under `assets/media` with `eager: true`.
That is an import, and Astro emits every imported asset into `dist/` whether or
not a page renders it. So the untouched camera dump in
`assets/media/Eaglets Winter Camp 2026/` — photographs of children whose
releases exist only on paper — was being copied into the build and served at
guessable hashed URLs, referenced by no page on the site.

Measured before the fix: **`dist/` was 1.2 GB, of which essentially all was
orphaned imagery.** After scoping the glob to the curated numbered folders:
**18 MB**, with identical page weights and every real image intact.

Worth naming the general lesson. The `.gitignore` rule added the same day kept
those files out of version control, and it would have been easy to call the
problem solved there. Keeping files out of git accomplishes nothing if the build
publishes them anyway — the exposure arrived by a second, quieter route. When
excluding sensitive material, check what ships, not only what commits.

### Fixed: no Content-Security-Policy

Now declared in `BaseLayout.astro`, with `default-src 'none'` and a build-
generated sha256 for the single inline script. Verified in Chrome across
12 pages: zero violations, and the mobile navigation still opens and closes on
Escape, which is the behaviour the first draft of the policy silently broke.

The hash is computed after the build by `scripts/apply-csp.mjs` rather than
pasted in as a constant, because the shipped script is minified TypeScript whose
bytes do not exist until the build runs. A hardcoded hash would go stale on the
next edit to that script and disable it with no error.

### Fixed: JSON-LD could break out of its script tag

The two `set:html` structured-data blocks used bare `JSON.stringify`, which does
not escape `<` or `/`, so content containing `</script>` would have ended the
element early. Not exploitable today — every value is authored by the officer
team and reviewed before publication, and a static site has no request-time
input — but fixed in `src/lib/jsonld.ts` because the assumption is invisible at
the call site and stops holding the moment content comes from a form or a feed.

### Fixed: the 29 redirect stubs had no CSP at all

Caught on a second pass, and a good illustration of why one pass is not enough.
The stubs are written by the build hook in `src/lib/redirect-integration.mjs`,
not rendered through `BaseLayout.astro`, so the CSP added to the layout skipped
them silently — 35 pages hardened, 29 left bare, with nothing reporting a gap.

They are not obscure. They are the pages an old bookmark, an old business card,
or an outside link actually lands on. They now carry the same policy (minus
`script-src`, since they contain no script) and the same referrer policy, plus
a favicon so the tab is not blank mid-redirect.

The generator also now refuses two classes of bad data at build time. Neither
occurs in the current 29 entries — both are guards against a future edit:

- **Open redirect.** A `to` value that is an absolute URL would turn an Eaglets
  path into a one-click jump off-site, which is the standard shape for making a
  phishing link look legitimate. Only local paths are accepted.
- **Path traversal.** A `from` value containing `..` would write a file outside
  `dist/` entirely.

### Verified working, not just present

Controls that are not exercised have a habit of being decorative, so these were
tested rather than read:

- **The content gates genuinely block.** Setting an unapproved person to
  `published` fails the build with a named error, as designed. This is the
  strongest privacy control in the repository — it is what stops a student's
  name reaching the public site before they have agreed to it.
- **The CSP seal fails loudly.** A page that reaches deployment with an
  unreplaced placeholder exits the build non-zero.
- **The mobile navigation still works under the policy**, including
  Escape-to-close, which an earlier draft of the CSP silently broke.
- **All 29 redirects still redirect** to the right destination, with styling
  intact and no console errors.

### Accepted: no clickjacking protection, and no real security headers

GitHub Pages does not allow custom response headers. `Content-Security-Policy`
and `Referrer-Policy` work as meta tags and are set; **`X-Frame-Options`,
`X-Content-Type-Options`, `Strict-Transport-Security`, and `Permissions-Policy`
cannot be set on this host at all.** `frame-ancestors` is ignored in meta form
and is deliberately omitted rather than left to log a warning on every page.

The practical risk today is low: the site has no login, no forms, no cookies,
and no state-changing actions, so there is nothing for a framed page to capture.
**This changes the moment a form is embedded.** If registration ever moves
on-site, move the site to a host that can set headers.

### Checked and clean

- **No secrets in the repository.** Scanned for API keys, tokens, private keys,
  and cloud credentials.
- **No third-party code.** No analytics, tag managers, embeds, iframes, external
  fonts, or CDN scripts. Nothing loads from an origin the team does not control.
- **JavaScript.** One inline script for the menu, plus the robot sections on
  Home, Kit evolution and How it works. Those load a small module from this
  site, and three.js only after someone points at, taps or tabs to a robot.
  `script-src` is `'self'` plus the hash of the inline script. Nothing loads
  from another origin.
- **All 102 new-tab links** carry `rel="noopener noreferrer"`.
- **No inline event handlers**, no `eval`, no `innerHTML`, no `document.write`.
- **No EXIF or GPS in shipped imagery.** The WebP files browsers actually
  receive carry no metadata; verified at byte level. The raw camp originals did
  carry camera make, model, and capture timestamps — no GPS — which is a further
  reason they do not belong in the build.
- **No personal contact details published.** One role-based address.
- **`npm audit`: 0 vulnerabilities.**

### Still open

- **Credential rotation** — the two items above under "Known outstanding items".
  Owned by the President.
- **Paper photo releases** are the single point of failure for the entire image
  library. Scan them into Drive.
- **`typescript` is a major version behind** (6.0.3 against 7.0.2). Build
  tooling only, not shipped to visitors.

## Repository controls

Section 19.5 requires these on the canonical repository. Set them in GitHub
settings — they cannot be configured from the codebase:

- Branch protection on `main`
- Required pull request review before merge
- Required status checks (the `verify` job in
  [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml))
- At least two organization owners
- An adult recovery or continuity contact, where district and organization
  policy allow

Deployment permissions are already minimal — the workflow requests only
`contents: read`, `pages: write`, and `id-token: write`.

## Dependencies

Run `npm audit` before each release. Keep Astro and its plugins current; this is
a static site, so the runtime attack surface is small, but the build toolchain is
still worth patching.
