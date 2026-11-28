# Eaglets website — handoff

Built against the *Eaglets Website Rebuild Blueprint* (August 7, 2026), all 33 sections.

> **November 2026:** the design, copy and Eaglets Code downloads were updated,
> and the deploy workflow (switched off by GitHub for inactivity) was turned
> back on. See [HANDOFF-NOVEMBER-2026.md](HANDOFF-NOVEMBER-2026.md), which also
> has the custom-domain checklist.

---

## What the 8 August 2026 accuracy sweep changed

A second pass over the Drive and inbox, this time checking published facts
against source documents rather than filling gaps. Details are in the sections
below; this is the index.

**Three published facts were wrong and are now corrected.**

- **The distance sensor is ultrasonic, not infrared.** The purchasing record
  orders 200 HC-SR04 units and no infrared part. This was the single biggest
  open technical question and it blocked every tutorial.
- **The kit does include a breadboard.** Also from the purchasing record. The
  homepage callout no longer needs its hedge.
- **The controller is a Pico H.** The Pico 2 and the Time of Flight sensor are
  *proposals* in the 2026 budget, both marked not ordered. Do not publish either
  as current.

**One camp was missing entirely.** The 2025 Winter Coding Camp — seven Saturdays
scheduled from 11 January, the first cancelled for weather with no makeup, six
delivered. Added as [`winter-camp-2025.md`](src/content/programs/winter-camp-2025.md),
staged in `review` because the venue, times, and fee are not directly evidenced.

**The domain is `.org`, and it was never bought.** A $9 Squarespace line item for
`eagletskits.org` sits in the bill of materials with the Ordered column blank.
That is why nothing resolves. See [`src/lib/site.ts`](src/lib/site.ts).

**A sponsor relationship has an unsettled account underneath it.** As of 8 July
2026 there is an open billing dispute over Camp Code PCB costs between Eaglets,
Allen Eagle Robotics, and BEST of Texas Robotics. Both the BEST of Texas partner
entry and the $99,050 grant figure — awarded through them — now carry a hold.

**Roles this document called vacant are filled.** Four of them, evidenced by
people signing in role. Names are deliberately not recorded; see blocker 2.

**Four things need a decision, not a fix.** The "nonprofit" wording gap between
the site and every document you hand a parent; whether the free-versus-$50 split
is by location or by season; which camp count is real (six, seven, or twelve);
and whether "we provide a laptop for each student" is actually true. Each is
noted at the code that depends on it.

**Unresolved: did the summer 2026 season run?** Four camps were budgeted for
June and July 2026. The inbox contains no trace of them. See the note in
[`camp-code-next-season.md`](src/content/programs/camp-code-next-season.md).

### The full-Drive sweep, 8 August 2026 — read this section first

A file-by-file pass over the whole Drive, not a targeted search. It found one
thing that outranks everything else in this document.

**Photo consent is real, and it is on paper. Scan it.**

The thirteen released photographs of identifiable minors rest on the Eaglets
Media Release Form, **signed by families on paper at camp on the first day** —
confirmed by the President on 8 August 2026.

Worth knowing how that was established, because it is a trap for the next
person. `media.ts` describes the basis as consent obtained "as part of camp
registration", so the obvious move is to check the registration form. It is not
there: both the 2025 and 2026 Winter Camp forms were read directly in Drive and
neither contains a photography question, a consent checkbox, or any reference to
a release. Nothing in Drive holds a scanned camper release either. Someone
checking this cold would find nothing and conclude the worst — which is roughly
what happened here before the President clarified.

**The scope is fine.** The release was read and it covers exactly what the site
does: photographs and video at Eaglets events, use in publicity and specifically
"on the Eaglets website", use in subsequent years, rescindable at any time in
writing. No gap between what families agreed to and what is published.

**The risk is that paper is the only copy.** Four consequences, none about
whether consent exists:

- Section 19.2's per-image release ledger cannot be built from a stack of paper,
  so it stays unwritten.
- The release is rescindable, and honouring a withdrawal means finding one
  family's sheet and knowing which photos show their child.
- Officers turn over annually and the papers live somewhere physical. An
  unprovable consent is operationally the same as none.
- It cannot be verified remotely, which is why this needed a conversation.

**The fix is one afternoon.** Scan the signed releases into Drive, filed by camp
and student name — exactly the way the ~26 volunteer permissions already sit in
the "Permission Forms" folder. That folder is the working model. Do the same for
campers and all four problems disappear at once.

One question still open: every released image is from a **partner district**, so
confirm whether the Eaglets paper release was used on site there, or whether the
host ran its own consent process.

**The attendance registers exist.** Three of them — winter 2024, 2025 and 2026 —
with per-session headcounts. Section 16.3's blocker was never that Eaglets does
not count; it is that the counting sat in spreadsheets nobody had connected to
the claim. See [`program-totals.md`](src/content/impact-figures/program-totals.md).

**A second camp was missing.** Winter 2024, seven Saturdays from 13 January, 28
enrolled, 16–25 present per session. Added as
[`winter-camp-2024.md`](src/content/programs/winter-camp-2024.md). The 2025
entry written earlier today was independently confirmed by its register — the
cancelled first session shows up as an empty column.

**The founders are named — in the private content, not here.** In her own
written account prepared for this website, one founding president names all
five founders. That answers the Section 2.1 [VERIFY BEFORE PUBLISHING] founder
question — but it is consent from one of them, not from all five, which is why
no name is printed on the site or in this repository.

The account itself is kept outside the repo, with the other staged personal
entries, because this repository is public. See the private content notes.

**Alumni content exists and is good.** A Drive document titled "Alumni Info for
Website" holds first-person interview answers from two alumni. Staged as
[`hannah-x.md`](src/content/people/hannah-x.md) and
[`jenny.md`](src/content/people/jenny.md). Two further slots are blank.

**Smaller confirmations.** "Ivan Smith" is a real full name, not a placeholder
— a signed permission form is filed under it. Ryder's surname is Perez, from the
same folder and the 2026 register. "We provide a laptop for each student" is
true: a Drive inventory tracks about thirty-five machines by asset tag. The $50
fee and the waiver process are confirmed in practice — winter 2025 collected
$1,140 and granted four hardship waivers.

**Two spellings of one officer's first name.** The President wrote "Aleyna
Kazi"; the 2026 register says "Alayna Kazi". Ask her.

**Also worth knowing.** Payments route through `team5417.com`, which partly
answers Section 28 #12. There is a real **Code of Conduct** in Drive that the
site does not carry and probably should. The 2026 registration form still asks
for the student's grade "for the 24-25 school year" and duplicates its signature
fields — worth fixing before it is reused.

### The summer 2025 PCB failure — the missing chapter

Told by the President on 8 August 2026 and then confirmed document by document.
The PCBs broke going into the 2025 summer season, with camps booked in five
communities. The team rebuilt the robot on breadboards and kept revising it
between camps:

| Camps | Controller | Motors driven by | LEDs |
|---|---|---|---|
| Chillicothe, Lancaster | Elegoo Arduino Uno, C++ | Transistors | Yes |
| Harlandale, DeSoto | Arduino, C++ | Motor driver | Yes |
| El Paso, Diboll, Dallas | Raspberry Pi Pico, Python | Motor driver | No |

The officer team's own 2025 camp manual documents all three, tab by tab, calling
them v1, v2 and v3. Staged as
[`summer-2025-field-variants.md`](src/content/kit-versions/summer-2025-field-variants.md).

**This resolves the breadboard contradiction, and corrects a wrong answer this
document gave earlier today.** The 2023–24 build is PCB-based; the 2025 manual
teaches breadboards. Both are true. The site had reasoned that the shift was a
teaching decision — trading production convenience for something students could
see and change. Tidy, plausible, wrong. The kits went to breadboards because the
boards failed. Inference dressed up as a finding, and worth remembering as a
failure mode.

**Three things the manual also settles.** It describes the sensor as "the
ultrasonic distance sensor emits a sound above the human hearing range and
listens for the sound's echo", down to naming the trig and echo pins — a sixth
independent source against the "infrared" line. It gives real dates for El Paso
(21–24 July), Diboll (28–31 July) and Dallas (9 August). And **Diboll and Dallas
are camps the site does not have at all** — Diboll is the one KTRE covered,
which `camp-code-2025.md` currently describes as *not* on the announced list.

**A fourth activity exists.** "Red Light, Green Light" — the robot drives and
stops when the sensor detects an obstacle. The site lists only race, marker
drawing and maze.

**The photographs are not in the repository yet.** Folder IDs for all five camps
are recorded in the variants entry above. Every file is an undated HEIC with a
camera filename, so choosing the right frames needs a person; they then need
exporting to JPEG, resizing, EXIF stripping, and adding to `media.ts` the way
the existing media pack was. Camp folders, so the release rules apply.

### The kit history is two generations behind

Found on a second Drive pass, 8 August 2026. The site's timeline ends at V3.6
and marks it current. Drive tells a different story:

| Version | What is actually in Drive | Dated |
|---|---|---|
| V1 | Photos, assembly material | Sept 2022 |
| V2 | Photos | April 2023 |
| V3 | Photos, `v3kit.html`, PCB layout | April 2023 |
| **V4** | **Two KiCad projects with a schematic PDF** | **May 2024, revised Dec 2024–Mar 2025** |
| **V5** | **Folder scaffold — CAD, STLS, SLDWRKS and Reports all EMPTY** | **March 2025** |

Three things follow, in order of how much they matter.

**1. The current kit may have no design record.** The 2025-2026 Bill of
Materials orders a board it calls "PCB V5", but the V5 folder contains no files
at all. Either V5 lives somewhere outside this structure, or kits were
fabricated from a design that was never checked back in. That is a continuity
problem before it is a website problem.

**2. The V4.1 board design is owned by a personal account.** The KiCad project
is owned by a Gmail address that is not an Eaglets or Allen ISD account. A
volunteer designing on their own account is ordinary and this is not an
accusation — but kits are manufactured from that design and sponsors fund it, so
establish now that Eaglets can keep using and modifying it, and put a copy
somewhere the organization owns. That conversation is easy while the
relationship is good.

**3. `isCurrent: true` on V3.6 is probably wrong.** Flagged in the entry with a
do-not-publish note. V4 is staged as
[`v4.md`](src/content/kit-versions/v4.md), reconstructed from the schematic —
its component list is read directly off the drawing and is reliable; its
narrative framing is inference and needs rewriting by someone who was there.

**Also recovered: a genuinely good technical document.** "Eaglets Kit Design
Review" is a proper engineering deck covering electrical, mechanical, and
software design, each with its own safety-features section — power regulation,
wiring protection, drivetrain choices, code checking. It independently names the
**HC-SR04 Ultrasonic Sensor**, making it the fifth source against the manual's
"infrared". Nothing on the site draws on it yet, and the safety material in
particular is what a cautious parent actually wants to read.

---

## What the Drive and Gmail sweep changed

The Eaglets Google account was connected on August 7, 2026 and the Drive and
inbox were read directly. That resolved a number of things this site had been
guessing at, and turned up several it had wrong.

### Corrected

- **The domain was misspelled.** Role contacts pointed at `eagletkits.com`. The
  organization's domain is **`eagletskits.com`** — it is hyperlinked in the
  signature of every email the account sends. Seven addresses would have
  bounced.
- **Contacts now route to the inbox that works.** `USE_ROLE_CONTACTS` is
  `false`. `eaglets.kits@gmail.com` is demonstrably live: it answered parent
  enquiries about the Winter Camp within days. No alias on the custom domain has
  been shown to exist. Flip the switch back once someone tests each one.
- **An entire camp was missing.** The 2026 Winter Coding Camp ran on four
  Saturdays — January 31, February 7, 14, and 21 — at the Allen ISD STEAM
  Center, 9:30 AM to 12:30 PM. It is now a program entry. It had been scheduled
  to start a week earlier and was moved for a winter storm.
- **"12 camps" is one year, not cumulative.** The sponsorship packet says twelve
  camps "in the past year". Publishing it as an all-time figure would have
  understated the earlier years and misrepresented the recent one.
- **The site had nothing a visitor could act on.** Every program was a completed
  case study, so the homepage's "what is running now" section was empty. There
  is now a `coming-soon` entry pointing at the real
  [Parent Interest Form](https://forms.gle/CwykcrzvHyfnqwuY9), which is the form
  the team actually directs families to.
- **The breadboard question is settled** — it is in the kit. The 2025 Camp Code
  Manual lists it and teaches it; the instructor speaker notes teach it
  separately. The homepage wording is back to the blueprint's original
  "Breadboard and circuits".
- **The FAQ stopped hedging.** Students keep the robot. Laptops are provided.
  Camps in partner communities are free. Allen sessions are $50 with waivers.
  These were all "it depends on the program" because nobody had checked.

### Now published that previously could not be

- **The fiscal statement.** Charitable gifts go to Allen Eagle Robotics, a
  509(a)(2) organization, EIN 81-5184772. The footer prints this instead of
  nothing.
- **Sponsorship tiers and the season budget**, from the 2026-2027 packet — the
  current one, not the 2022 material Section 12.4 was warning about.
- **The founding story.** Five students, junior year, no model to follow —
  confirmed by a founding president in her own written account. Their names
  are still unprinted, because confirming a group existed is not five people
  consenting to be listed.

### Camp photography released — August 7, 2026

All thirteen blocked images are now live, released by the President on the basis
that camp registration obtains consent for photographic use including commercial
use. The homepage hero is a real photograph for the first time, and no page
renders a "photo pending" placeholder any more.

The authorization is recorded at the top of `src/lib/media.ts` rather than the
gate being quietly removed — Section 19.2 wants a named authorizer and a date,
and now there is one.

**One thing left open.** Every released image is from a partner-district camp
(DeSoto, Harlandale, Lancaster, Chillicothe), not an Allen session. Eaglets' own
host model says the host runs "your own student registration and consent
process", so those families may never have seen the Eaglets form. Ask each host
district to confirm in writing that its consent covers third-party website use.
See IMAGES.md §2.

### Deliberately still held back

- **The Hardware and Electronics Officer recruitment page** is written and
  complete, staged in `review` — and as of 8 August 2026 it stays there because
  the seat is **filled**, not because the answer is delicate. Tito Magaña took
  it from the previous Hardware Officer. Section 12.3: do not advertise a vacancy that does not
  exist. Keep the page; the next handover will want it.
- **Personal officer contacts.** The sponsorship packet lists two students'
  personal Gmail addresses and mobile numbers. Section 7.3 forbids both.
- **The sensor type.** See the open question below — it got worse, not better.

### One field from publishing

`src/content/impact-figures/press-reported.md` holds the $99,050 Texas Workforce
Commission grant, the 200-plus kits, and the ten-camp series. Each is sourced to
coverage a reader can open, and each was read directly on August 7, 2026. All
that is missing is `verifiedBy` and `verifiedDate` from a named human, which a
build step cannot supply for itself. Add those and a statistics band on the
homepage becomes both possible and honest.

### The open question that is now closed

**The distance sensor is ULTRASONIC.** Settled 8 August 2026 against the
purchasing record, which nobody had read.

The **2025-2026 Bill of Materials** (last revised 19 July 2026) orders **200
HC-SR04 ultrasonic distance sensors** at $399.60 for the camp kits, plus three
backups. The HC-SR04 is an ultrasonic ranger. There is no infrared distance
sensor anywhere in the purchasing record.

The same sheet confirms it a second way. In the components-under-evaluation
section, an Adafruit VL53L4CX Time of Flight sensor carries the team's own note:
*"This is an alternative to the ultrasonic sensor, and should be wayy more
accurate."* That describes the ultrasonic part as the incumbent, in the
organization's own words.

So the **2025 Camp Code Manual is simply wrong** where it lists "IR distance
sensor (x1)", and it is the only source that says infrared. Four independent
sources say ultrasonic: the purchasing record, the instructor speaker notes, the
V1 photograph, and the previous website's 2023 camp description. Correct the
manual at its next revision.

**Two follow-ons.** The Time of Flight sensor appears in the *proposed* 2026
budget as the intended replacement — a proposal, not the shipping kit, so do not
describe it as current until it is ordered. And the same budget swaps the Pico H
for a **Pico 2**; that too is a single evaluation unit marked not ordered.

---

## Do this first, today

**Two live credential exposures.** Neither is in this repository; both need you,
not a code change. Full remediation in [SECURITY.md](SECURITY.md).

**1. A Google API key is public and still working.** The previous site's repo,
`github.com/jam2342/eaglets-website`, has a Drive API key hardcoded in
`src/app/api/gallery/route.ts`. Verified August 7, 2026: it still returns 200,
and it is in **12 commits back to the initial commit**, so deleting the file does
not remove it. It reads two Drive folders of camp photography — **folders
containing images of minors**. Revoke it in Google Cloud Console (revoke, not
restrict), check billing for unexpected usage, tighten the Drive sharing, and
archive that repository.

**2. Section 19.3 — a 2025 email sent a Google account password in plaintext.**
Rotate it, enable two-factor, confirm recovery contacts, review sessions and
connected apps, remove departed officers.

Rotating either does not un-publish what was already accessible. Treat the
contents of those two Drive folders as having been publicly readable.

---

## The state of things

The site is built, verified, and **not ready to publish**. That is by design, and
the reason is not the code.

The blueprint marks a long list of facts **[VERIFY BEFORE PUBLISHING]**, Section
29 lists eighteen things that must not go public without approval, and the media
pack marks every photograph containing a student **"Media release required"**.
Rather than trust anyone to remember, those rules are enforced by the build:

| Rule | Where it fires |
|---|---|
| Program marked `open` without registration URL, dates, location, cost | build fails |
| Person published without their own name approval | build fails |
| Statistic resting on an internal estimate | build fails |
| Statistic without a second reviewer and verification date | build fails |
| Resource published without a current-kit test | build fails |
| Sponsor still active past its end date | build fails |
| Logo or quote without recorded permission | build fails |
| Any unresolved `[VERIFY]` item on a published entry | build fails |
| Photograph without a confirmed release | renders a placeholder, never the photo |

The path to launch is a list of confirmations, not a list of code changes. Each
one is a single-field edit.

---

## Running it

```bash
npm install
npm run dev          # http://localhost:4321/eaglets-web/
npm run verify       # run before every push
```

| Command | What it does |
|---|---|
| `npm run verify` | contrast → types → build → link audit → freshness |
| `npm run check:contrast` | every colour pairing against WCAG 2.2 AA |
| `npm run audit` | built HTML: broken links, missing alt, unsafe new-tab links, canonicals |
| `npm run check:freshness` | expired programs, passed deadlines, lapsed sponsorships, stale resources |
| `npm run check:layout` | real browser at all 7 widths from §26.3, plus 44×44 touch targets |
| `npm run check:perf` | §17.7 budget: page weight, JS weight, CLS, console errors |
| `npm run generate:icons` | regenerates all favicons and the social card from the official logo |

The browser checks need `npm run preview` running first.

To lay out draft content before it is approved:

```bash
PREVIEW_CONTENT=1 npm run dev
```

Preview mode renders `review` content and release-blocked photographs behind a
warning band. It works only under `astro dev` — a static build cannot enable it,
so there is no way to accidentally publish through it.

---

## Launch blockers

Ordered by how much they hold back. Each is one field.

### 1. Photo releases — blocks most imagery

11 of the 21 media-pack images contain identifiable students, marked "Media
release required". They render as placeholders describing the missing shot.

An adult program owner confirms, per image, that the applicable release permits
public website use. Then in [`src/lib/media.ts`](src/lib/media.ts) change that
asset's `permission` from `'release-required'` to `'cleared'`.

Section 19.2 also requires a release ledger per image: file ID, event, date,
photographer, who is shown, release type and date, scope, expiry, approved
channels, internal reviewer. **Section 19.2 is explicit that the 2021 release
materials are too old to cover 2025 or 2026 photos.**

The 7 kit and assembly images have no people in frame and are already live —
which is why The Kit pages carry real photography today and the camp pages do not.

**Start with `heroMentorAndStudent`.** It is the homepage hero.

### 2. Officer roster — blocks the leadership page

Only the President is published. Section 2.3: *"A stale leadership page damages
trust more than a temporary page that lists only the President and a role-based
contact."*

Per person in [`src/content/people/`](src/content/people/): confirm the role, get
their own consent, then set `nameApprovedForPublication: true` and
`publishState: published`.

**Largely done as of 8 August 2026** — six officers are published. the previous Hardware Officer
is the one entry still staged, and deliberately: he left the Hardware seat and
has never been asked whether he wants to appear as a former officer. Consent to
be named as a current officer and as a past one are different questions.

**Several roles this file calls vacant are in fact filled.** Found in the
Eaglets inbox on 8 August 2026, from people signing in role or doing the role's
work:

| Role | Evidence |
|---|---|
| Director of Technicians / Technical Director | An officer signs in this role on a July 2026 sponsor outreach email |
| Treasurer | An officer is reconciling Eaglets finances with the Booster Club in July 2026 |
| Director of Business Affairs | An officer signed in this role on parent correspondence in January 2025, under its former name "Director of Business Relations" |
| President, 2025 season | The 2025 Camp Code Manual names the then-President by name |

**Their names are deliberately not written here or in `src/content/people/`.**
Someone appearing in an email signature is evidence they hold a role; it is not
their consent to be named on a public website, and Section 19.1 plus the
`nameApprovedForPublication` gate both turn on consent rather than on knowledge.
Ask each of them directly.

What this does change: the leadership page is much closer to publishable than
this document has been claiming, and blocker 5 below is not waiting on empty
chairs.

### The 2026-27 roster, as given by the President on 8 August 2026

Four more officers are now staged in `src/content/people/`. Every one is in
`review` with `nameApprovedForPublication: false`, so none of them render.

| Person | Role | File |
|---|---|---|
| Emily Ahn | Director of Business Affairs | [`emily-ahn.md`](src/content/people/emily-ahn.md) |
| Ivan | Camp Program Officer | [`ivan-smith.md`](src/content/people/ivan-smith.md) |
| Ryder | Camp Program Officer **and** Volunteer Coordinator | [`ryder.md`](src/content/people/ryder.md) |
| Aleyna Kazi | Media Officer | [`aleyna-kazi.md`](src/content/people/aleyna-kazi.md) |

**Three things to settle before any of them publish.**

1. **Consent, per person.** The President confirming someone's role is not that
   person agreeing to be named on a public site. These are students and some are
   minors. This is the one gate that should never be worked around.
2. **Two surnames are missing.** Only first names were given for Ivan and Ryder.
   The Ivan entry already carried the surname "Smith" from an earlier pass and
   nothing in Drive or the inbox corroborates it — check it rather than let a
   possible placeholder publish as a real person's name. If either prefers a
   first name only, that is fine and the previous website did exactly that for
   two alumni; just record it as a decision.
3. **Ryder holds two seats at once**, Camp Program Officer and Volunteer
   Coordinator. Both peak in the same week — the week of a camp — and one person
   cannot teach a session and run its check-in simultaneously. Not a reason to
   change it, a reason to staff the next camp around it knowingly.

**The Director of Business Affairs rename is done in the code.** The role was
"Director of Business Relations"; the President confirmed the current title on
8 August 2026. Updated across the leadership page, the recruitment entry (now
`roles/director-of-business-affairs.md`), the Media Officer and Volunteer
Coordinator descriptions, all three sponsor `owner` fields, and the schema
default. **The Leadership Descriptions document in Drive still says
"Relations"** — update it, or the old title comes back.

### 3. Email aliases — every contact depends on them

[`src/lib/site.ts`](src/lib/site.ts) uses seven role-based addresses at
`@eagletkits.com`. **Not verified to exist.** They are role-based on purpose:
Section 12.4 notes the packet contacts are already stale because officers are
leaving.

### 4. Domain and registrar

Section 23.1 wants one canonical domain, chosen only after ownership is
confirmed, with all other owned variants redirected to it. Outstanding: which
domain is owned, registrar access, renewal date, auto-renew, recovery contacts,
and whether the public spelling is `eagletkits` or `eagletskits`.

The code is ready. Switching is two variables:

```bash
SITE_URL=https://eagletkits.com BASE_PATH=/ npm run build
```

Also update the `Sitemap:` line in [`public/robots.txt`](public/robots.txt).

### 5. Kit technical sign-off — blocks kit history and all tutorials

Four kit versions and three resources are staged in `review`, needing the Section
10.7 sign-off from the Software and Controls Officer or the Technical Director.

**This is no longer blocked on vacancies** — see blocker 2, both roles appear to
be filled. And the two technical questions that made sign-off hard are now
answered from the purchasing record: the sensor is ultrasonic and the kit does
include a breadboard. What remains is a person putting their name to the
component list, which is a meeting, not an investigation.

The evolution page already shows the four photographs and version labels; the
narrative history unlocks per entry.

### 6. Impact figures — blocks any headline number

`12 camps` and `10,000 participants` are staged in
[`program-totals.md`](src/content/impact-figures/program-totals.md), **triple
blocked**: an unresolved verification item, evidence typed `internal-estimate`,
and no second-reviewer verification date. Clearing one still fails.

Section 16.3 is the schema to satisfy: build the register, write down the
counting method, name a verifier, date it.

### 7. Legal and fiscal wording — currently omitted

`LEGAL_STATEMENT` in `src/lib/site.ts` is `null`, so the footer prints nothing.
Section 5.4 forbids "nonprofit", "charity", and "tax-exempt" without approved
wording; Section 12.4 forbids promising tax deductibility; Section 29 lists both
as do-not-publish. The sponsor page answers the deductibility question by
offering a conversation rather than a claim.

### 8. Sponsorship figures and tiers — deliberately absent

Section 12.4 requires the Treasurer and technical officers to update unit costs,
quantities, tax, shipping, replacement parts, and contingency before the ~$7,000
kit and ~$2,000 outreach figures publish — **and Treasurer is vacant**. The four
tiers need re-confirmation. A `sponsors` content collection is ready with the
Section 16.4 schema and the Section 16.7 expiry rule.

### 9. Officer application form

Section 12.3 and 20.2: transfer or recreate the form under the Eaglets account,
confirm response ownership and who can read submissions, add a privacy statement,
set open and close dates, test a submission on mobile, and remove old officer
names from form settings and any linked sheet. Then update `applicationUrl` in
[`src/content/roles/`](src/content/roles/).

**Section 30 warns the form's editor link must never appear on the public site.**
It does not — only the responder URL is used.

### 10. Social handles

Marked unverified in `SOCIAL`, so the footer omits them. Confirm the accounts
exist, then set `verified: true`.

### 11. Analytics decision

Section 22 recommends Plausible, or a minimal GA4 property with no advertising
features. **Nothing is installed**, and the privacy page says so plainly. If you
add analytics, that page must change with it — it is a factual description, not
boilerplate. Section 22.2 lists the ten events worth tracking.

### 12. Redirect map needs a real crawl

[`src/lib/redirects.mjs`](src/lib/redirects.mjs) covers 29 likely old paths built
from the Section 2.4 inventory and the Section 21.4 example map. **It has not
been checked against a crawl of the live site.** Before cutover, crawl the
current site, pull top landing pages from Search Console if you have access, and
add anything missing. A path listed that never existed is harmless; a path that
existed and is missing is a broken link for a real person.

---

## Salvaged from the previous website

`github.com/jam2342/eaglets-website` (Next.js, last pushed May 2025) turned out
to hold facts nothing else in the material established. What was taken:

**The official logo.** `Logo.png`, 2971×2971 with transparency, now the mark
everywhere — header, footer, all three favicons, the social card. The hand-drawn
vector placeholder is gone.

**Program history back to 2021.** Four camps are now published, sourced from the
old site's own past-events page: Summer Robotics Camp 2021 (five-day *online*
camp), Fall Robotics Camp 2021 (first in-person), Summer New Mexico Camp 2022
(free, 30+ students, at a Native American reservation), Spring Robotics Camp 2023
(seven weeks, second kit iteration). The New Mexico camp is the strongest
demonstration of the access mission in the whole record.

**The announced Camp Code 2025 schedule** — six communities: Carrollton,
Chillicothe, Lancaster, DeSoto, Harlandale, El Paso. Four are corroborated by
dated photographs in the media pack. Diboll, which KTRE covered, is *not* on the
announced list. The case-study page says "announced" rather than "ran at" for
exactly that reason.

**Three sponsors** with logos: Eagle Robotics (FRC 5417), **The Home Depot**, and
BEST Robotics. Home Depot appears nowhere else in the material. All three are
staged in `review` — prior publication is not current permission, and the "BEST
Robotics" entry needs disambiguating from BEST *of Texas* Robotics.

**Official self-description**, which settles Section 28 #4 in substance: *"Eaglets
was established by students from Allen High School's FIRST Robotics Competition
(FRC) team."* That is Eaglets describing itself, not an outside claim. The
Partners entry now uses it.

**Kit facts**, in the organization's own words: most components are 3D-printed or
laser-cut from wood, which is what makes the kits economical against what is on
the market. Early kits (2021–22) were **Arduino**-based; the current one uses a
Raspberry Pi. That evolution is now on the kit entries.

**A working contact address**: `eaglets.kits@gmail.com`, published on the old
site's contact, join, and sponsor pages. `src/lib/site.ts` now has a
`USE_ROLE_CONTACTS` switch — flip it to `false` to route everything there if the
seven `@eagletkits.com` aliases turn out not to exist. Better one address that
works than seven that bounce.

**The Instagram handle is confirmed** — the old site linked
`instagram.com/eaglets.kits`, matching Section 7.3. Still needs someone to check
the account is live and controlled by the Eaglets account.

### Discrepancies worth resolving

- **Grade range.** The old site says "grades 3–7"; the blueprint says 3 through 8.
  The site uses 3–8. Confirm which is right.
- **Sensors — resolved, and the old site was right.** Its 2023 camp description
  names an *ultrasonic* distance sensor and a light-dependent resistor. The
  purchasing record confirms ultrasonic; the 2025 documentation's "infrared" is
  the error. See the closed question above.
- **Alumni.** The old site published Hannah and Jenny with **first name plus
  initial only** — a privacy-conscious choice worth keeping. It also adds detail
  the blueprint lacks: Hannah as a Peer Instructor at Georgia Tech's ECE
  makerspace, Jenny as President 2022–2023. Prior publication still is not
  current consent, so both stories stay in `review`.

### Features considered and not carried over

- **Gallery** — the old one called the Drive API live from the browser with a
  hardcoded key. That is the exposure described above. If a gallery is rebuilt,
  it must be a curated set of release-cleared images committed to the repo, not a
  live folder mirror. A key shipped to a browser is public by definition.
- **"Robotics at Home"** — a page whose only content was a link to a 2023 Drive
  folder. Belongs in Resources as an entry, not a page.
- **Particle backgrounds and animated gradients** — Section 6.8 rules these out,
  and they cost the performance budget for nothing.

## Things found while building that need your decision

**The V3.6 kit is silkscreened `EAGLETS V3.6 2023 BY EAGLE ROBOTICS`.** The
blueprint associates V3.6 with the 2025 kit documentation. Most likely the design
dates to 2023 and was still in use in 2025. Recorded in the kit entry rather than
resolved by guessing.

**The kit does have a breadboard.** Settled 8 August 2026. The 2025-2026 Bill of
Materials orders breadboards as a line item, along with 140 transistors "for
Breadboards" and breadboard jumper wire in two lengths. The photographs that
caused the doubt show the 2023-24 PCB build, which seated the controller
directly on the board via the PICO1/PICO2 headers; the camp kits from 2025
onward are breadboard-based. Both existed, in that order. Section 8.2's fourth
homepage callout reads "Breadboard and circuits" and no longer needs hedging.

**The sensor description was wrong, and is now fixed.** It is ultrasonic — see
the closed question above. `v3-6.md`, `v1.md`, `spring-camp-2023.md`,
`media.ts`, and the Kit page have all been corrected.

**Three brand colours fail WCAG AA as text.** Electric Blue `#2F80ED` measures
3.73:1 as link text and 3.87:1 for white-on-blue buttons; Signal Coral 2.68:1.
Section 6.3 and 18.1 both require AA. The blueprint hues are kept as decorative
tokens; darker siblings (`electric-ink`, `coral-ink`, `spark-ink`) carry all
text. `npm run check:contrast` proves 28 pairings pass and asserts the three
originals still fail, so nobody reintroduces them.

**Founder names are not published anywhere.** Section 2.1 marks the founder list
[VERIFY BEFORE PUBLISHING]. The origin story tells the story without naming
anyone.

**Two touch targets are under 44×44.** Card heading links measure ~28px tall.
They exceed WCAG 2.2 AA's actual 24×24 requirement (2.5.8); 44×44 is the AAA
figure that Section 18.1 asks for "where practical". Forcing 44px on a heading
distorts the type, so they are left and reported by `npm run check:layout` every
run rather than silently excluded.

---

## Section 28 — decisions required before design is locked

The blueprint's own list, with current status:

| # | Decision | Status |
|---|---|---|
| 1 | Approved public legal and fiscal description | **Open** — footer statement omitted |
| 2 | Which domain is canonical | **Answered in intent: `eagletskits.org`.** It was budgeted at $9 and never bought. Register it, then flip two variables |
| 3 | Which GitHub org and repository | **Open** — §23.3 suggests `5417eaglets/eaglets-website` |
| 4 | Relationship language for Allen ISD, Eagle Robotics/5417, BEST, TWC | **Open** — all four staged in `review` |
| 5 | Which programs are confirmed for 2026–2027 | **Open** — no program is `open`; empty states are live |
| 6 | Confirmed officers and name/photo consent | **Largely done** — six officers published 8 Aug 2026; photo consent still open |
| 7 | Is the previous Hardware Officer leaving; does Hardware Officer open | **Answered** — he left; Tito Magaña holds the seat. Not open |
| 8 | What PCD stands for and what each role requires | **Open** — PCD appears nowhere on the site |
| 9 | Which kit version is current and publishable | **Open** — all four staged |
| 10 | Are 12 camps / 10,000 participants supportable | **Open** — triple-blocked |
| 11 | Which sponsors and partners approved logo use | **Open** — none published |
| 12 | Approved donation or sponsorship payment route | **Open** — no payment link anywhere |
| 13 | Which 2025–2026 photos have website permission | **Open** — 11 blocked |
| 14 | Resource licensing | Default is "All rights reserved — contact Eaglets" |
| 15 | Adult continuity and privacy reviewer | **Open** |

---

## Section 32 — first ten actions for the President

1. Confirm the official public name and one-sentence description.
2. Confirm domain registrar access, renewal, recovery, and two-factor.
3. **Rotate the exposed Google credential and review account access.**
4. ~~Confirm the officer roster and the previous Hardware Officer's status~~ — done 8 August 2026. Photo permissions still open.
5. Decide relationship language for Allen ISD, Eagle Robotics/5417, BEST, TWC.
6. Name one content owner for programs, technical resources, sponsors, media, privacy.
7. Create the event and impact evidence register.
8. Sort the best thirty photos into cleared / permission-needed / do-not-use.
9. Migrate the officer application to the Eaglets account.
10. Approve Phase 0 corrections on the current live site while this rebuild waits.

Phase 0 matters: the **current** site still shows 2024 registration calls to
action and old leadership. That is misleading families today, regardless of when
this rebuild launches.

---

## How the content works

Everything editable is in [`src/content/`](src/content/) as Markdown with
frontmatter. Schemas are in [`src/content.config.ts`](src/content.config.ts) —
the best documentation of what each field means and why.

| Folder | Holds |
|---|---|
| `programs/` | Camps and workshops. Drives homepage, programs pages, detail pages. |
| `people/` | Officers and alumni. |
| `partners/` | Typed relationships — host, funder, education, technical, media. |
| `sponsors/` | Dated sponsorships with benefit terms. |
| `kit-versions/` | The kit history timeline. |
| `stories/` | Student and alumni stories. |
| `press/` | Outside coverage. |
| `resources/` | Tutorials, guides, troubleshooting. |
| `roles/` | Open officer roles. |
| `announcements/` | The site-wide banner. Expires automatically. |
| `impact-figures/` | Statistics, each with a required evidence record. |
| `updates/` | Individual update pages. |

Every file has `publishState`. Only `published` renders.

### Adding a program

```yaml
---
title: Spring Robotics Camp
summary: Four Saturdays building and programming a robot.
publishState: published
updated: 2026-09-01
owner: Camp Program Officer

status: open              # the §9.2 vocabulary
format: Four-Saturday camp
grades: { low: 4, high: 7 }
cost: "$40, kit included"
registrationUrl: https://...
timeZone: America/Chicago
sessions:
  - { date: 2026-09-12, startTime: "9:00 AM", endTime: "12:00 PM" }
  - { date: 2026-09-19, startTime: "9:00 AM", endTime: "12:00 PM" }
location:
  name: Allen Public Library
  city: Allen
---

Body copy in Markdown.
```

Set `status: open` and forget the registration URL and the build stops with the
missing field named. That is the point.

### Section 24.2 review cadence

The freshness check automates the detection; someone still has to act.

- **Weekly during registration** — dates, capacity, status, links, announcement bar
- **Monthly** — leadership, open roles, sponsors, broken links, analytics, resources
- **Quarterly** — mission and partner wording, impact numbers, photo permissions, account access, dependencies, accessibility
- **Annually** — full audit, leadership transition, archive programs, renew releases, domain renewal, privacy and accessibility review

---

## Verification status

Everything below was run, not assumed.

| Check | Result |
|---|---|
| `npm run build` | 29 pages + 29 redirect stubs |
| `npx astro check` | 0 errors, 0 warnings |
| `npm run check:contrast` | 28/28 pairings pass AA |
| `npm run audit` | 1287 links, 0 problems |
| `npm run check:layout` | no overflow at 320/360/390/768/1024/1440/1920 |
| `npm run check:perf` | all pages within §17.7 budget; 0 KB JS, CLS 0.000 |
| `npm run check:freshness` | nothing stale |
| Visual | homepage, kit evolution, mobile, social card inspected in a real browser |

Measured page weights: homepage 0.27 MB, Kit 0.36 MB, Kit evolution 0.47 MB —
against a 1.5 MB budget.

**Bugs these checks caught and fixed:**

1. `href()` double-prefixing the base path when a resolved link reached `<Button>`.
2. Markdown-authored links bypassing the base path entirely (fixed with a rehype plugin).
3. A redirect stub for `index.html` **silently overwriting the homepage** — the
   build reported success. The integration now refuses to overwrite any real page.
4. Program cards forcing horizontal scroll at 320px.
5. `favicon.svg`, `apple-touch-icon.png`, and the social image 404ing on every
   page — caught by the console-error check, not the build.
6. **Every calendar date rendering one day early.** Frontmatter dates parse as
   UTC midnight; formatting them in `America/Chicago` rewound them six hours
   into the previous day, so `2021-09-18` displayed as "September 17, 2021" and
   `2026-01-01` displayed as "December 31, **2025**". Calendar dates now format
   in UTC — see the note in `src/lib/programs.ts`. This one would have put a
   family outside a locked school on the wrong morning.
7. Two false positives in my own audit: empty `alt` renders as a bare attribute
   (valid HTML5) and was reported as missing, and the meta-description check
   broke on any description containing an apostrophe — "Eaglets' first camp"
   truncated to seven characters and failed. Both regexes fixed and unit-tested.

**Not yet tested** (Section 26.4, 26.5 — needs people, not scripts): real screen
readers (VoiceOver, NVDA, JAWS), a keyboard-only pass by a second person, 400%
zoom, Firefox and Edge, and the six Section 26.8 launch-day paths, each of which
must be walked by someone who did not build the site. The accessibility statement
says all of this publicly rather than implying otherwise.

---

## Known rough edges

**The logo is official but raster.** [`src/components/Logo.astro`](src/components/Logo.astro)
uses the organization's own `Logo.png` (2971×2971, transparent), recovered from
the previous website and used unmodified. On dark backgrounds it sits on a light
chip, because the mark's black outline vanishes against midnight — a treatment,
not an alteration. Section 6.5 still wants a **vector** version plus stacked and
one-colour lockups, and the media pack notes the artwork's ownership needs
confirming. Full list in [IMAGES.md](IMAGES.md).

**Fonts fall back to system faces.** Space Grotesk, Inter, and Space Mono are
declared with full system fallbacks but not loaded. Section 17.7 asks for
self-hosted fonts limited to necessary weights — and hotlinking a font CDN leaks
visitor IPs, which matters on a site serving minors. Drop `.woff2` files into
`public/fonts/` and uncomment the `@font-face` block in
[`src/styles/global.css`](src/styles/global.css).

**There is no `/updates/` index.** Section 3.2 lists an unmaintained news section
as a non-goal. Individual update pages work; add the index when an officer owns it.

**Component inventory is partially inlined.** Section 17.4 lists 23 components;
about 15 exist as files and the rest (Breadcrumbs, KitDiagram, ImpactMetric,
StoryCard, PersonCard, PartnerLogo, ImageWithCredit) are inlined where used.
Worth extracting when a second page needs one — not before.

**No `ConsentAwareEmbed`.** Section 20.4 asks for one if an embed is ever used.
Nothing is embedded today, which is why the privacy page can be short and true.
Build it before the first embed, not after.
