# Images — what exists, what's blocked, what to shoot

Working document for the Media Officer and whoever is holding a camera.

**Status as of August 7, 2026:** 24 images live-eligible, 10 on the site, 11
blocked on releases, 5 brand assets recovered from the old repository.

**Three images were added directly from the Eaglets Drive** once the Google
account was connected. Each was opened and inspected frame by frame before
import — no people, no faces, no hands, no name tags, no screens, no location
detail — so they arrived cleared rather than staged. They close the two gaps
this document previously listed as unmet.

---

## 1. Live on the site now

No people in frame, so no release question. These are why The Kit pages carry
real photography today.

| Asset key | Used on | File |
|---|---|---|
| `kitV1` | Kit evolution, About | `03-kit-and-engineering/kit-version-1.jpg` |
| `kitV2` | Kit evolution | `03-kit-and-engineering/kit-version-2.jpg` |
| `kitV32` | Kit evolution | `03-kit-and-engineering/kit-version-3-2.jpg` |
| `kitV36` | Homepage, Kit, evolution, social card | `03-kit-and-engineering/kit-version-3-6.jpg` |
| `kitAssemblyCloseUp` | Homepage "Build" | `03-kit-and-engineering/kit-assembly-close-up.jpg` |
| `kitAssemblyWorktable` | Kit, Sponsor | `03-kit-and-engineering/kit-assembly-worktable.jpg` |
| `kitAssemblyGluing` | available, not yet placed | `03-kit-and-engineering/kit-assembly-gluing-close-up.jpg` |
| **`kitAssembledOpen`** | **Kit how-it-works** | `03-kit-and-engineering/kit-assembled-open.jpg` |
| **`kitAssembledLid`** | **The Kit, "Made, not bought"** | `03-kit-and-engineering/kit-assembled-lid-engraved.jpg` |
| **`kitPcbLayout`** | **Kit how-it-works, "Somebody drew this"** | `03-kit-and-engineering/kit-pcb-layout-v3.jpg` |

### The three added from Drive

**`kitAssembledOpen`** — 956×1278, from *Kit Assembly Pictures*, February 2024.
The assembled robot with the lid off. The best wiring image available, and the
one that finally answers "what does the thing actually look like inside".

**`kitAssembledLid`** — 950×1270, same shoot. The same robot closed up, with the
Eaglets chick-in-eggshell mascot laser-engraved into the plywood lid. The only
image anywhere showing the brand mark as a physical object rather than a file.

**`kitPcbLayout`** — 1212×782, from *PCB Files*, August 2023. The board layout
students designed, with legible net labels.

These are modest in resolution — the two assembly images are screenshots of
photographs, not originals. If the original camera files still exist, replacing
them is worthwhile. They are good enough at the sizes the pages use them.

**Brand assets** recovered from `github.com/jam2342/eaglets-website` and now in
`src/assets/brand/`:

| File | Size | Use |
|---|---|---|
| `eaglets-logo.png` | 2971×2971, transparent | The official mark. Header, footer, favicons, social card. |
| `eaglets-banner.jpg` | 2218×1664 | Not yet placed — see §4. |
| `eagle-robotics-logo.png` | 3479×3479, transparent | Partners page, once permission is confirmed. |
| `home-depot-logo.webp` | 781×781 | Sponsor page, once permission is confirmed. |
| `best-robotics-logo.png` | 287×175 | Sponsor page. **Low resolution — request a better file.** |

---

## 2. Released for publication — August 7, 2026

**All camp photography is now live.** Released by the President on the basis
that families grant consent for photographic use, including commercial use. The
authorization is recorded in full at the top of
[`src/lib/media.ts`](src/lib/media.ts) — who authorized it, when, and on what
grounds, as Section 19.2 requires.

**How that consent is obtained, precisely:** families sign the Eaglets Media
Release Form **on paper, at camp, on the first day**. Confirmed by the President
on 8 August 2026. It is *not* collected through the registration form — both the
2025 and 2026 forms were read directly and neither contains a photography
question. Written down here because a reviewer checking the registration form
would find nothing and reasonably fear the worst.

The release itself covers what this site does without stretching: photographs
and video at Eaglets events, use in publicity and specifically "on the Eaglets
website", use in subsequent years, rescindable in writing at any time.

The homepage hero is no longer a placeholder. Nothing on the site renders a
"photo pending" box any more.

### One thing a reviewer should still close

Every released image comes from a camp at a **partner district** — DeSoto,
Harlandale, Lancaster, Chillicothe, and the one-day camp. None is from an Allen
ISD STEAM Center session.

That matters because Eaglets' own host model, stated on the Host a Program page,
is that the host provides "your own student registration and consent process."
Where that held, those families completed the district's paperwork and never saw
the Eaglets form — so an Eaglets-form consent would not reach them. The families
whose consent the Eaglets form definitely captured are the Allen campers, and
none of their photographs are in this set.

Worth doing, in order of value:

1. **Scan the signed paper releases into Drive**, filed by camp and student
   name. This is the highest-value item on the whole page, and it is one
   afternoon of work. The ~26 volunteer permissions already sitting in the
   "Permission Forms" folder are the working model — copy it for campers.

   Why it matters more than it sounds. Section 19.2 wants a release ledger per
   image, which a stack of paper cannot produce. The release is rescindable, and
   honouring a withdrawal means finding one family's sheet and knowing which
   photographs show their child. Officers turn over every year and the papers
   live somewhere physical — a consent you cannot produce is operationally the
   same as one you never had.

2. Ask each host district to confirm in writing that its consent covers
   third-party website use — or confirm the Eaglets paper release was used on
   site at those camps instead. Districts normally hold exactly this permission
   and can usually answer within a day.
3. Consider adding the release clause to the registration form as well, so
   consent also exists somewhere searchable before anyone arrives at camp. The
   wording already exists; it only has to be pasted in.
4. Check whether any family has rescinded. The Eaglets template allows
   withdrawal at any time by written or email notice.

Reverting any image is a one-word edit back to `'release-required'`.

**The images now live:**

| # | Asset key | Where it appears | Event |
|---|---|---|---|
| 1 | `heroMentorAndStudent` | **Homepage hero** — the single biggest gap | DeSoto Camp Code 2025 |
| 2 | `programStudentsCoding` | Homepage "Code" step | Harlandale Camp Code 2025 |
| 3 | `impactRobotChallenge` | Homepage "Test" step, Impact | DeSoto Camp Code 2025 |
| 4 | `programClassroomWide` | Homepage host section, program detail | One-day Camp 2025 |
| 5 | `impactCompletedRobots` | Impact hero, story pages | Lancaster Camp Code 2025 |
| 6 | `volunteerClassroomInstruction` | Host a program | One-day Camp 2025 |
| 7 | `programStudentsWiring` | Host a program | Chillicothe Camp Code 2025 |
| 8 | `volunteerTeamPlanning` | Get Involved | Lancaster Camp Code 2025 |
| 9 | `volunteerPlanningMaze` | Volunteer | Harlandale Camp Code 2025 |
| 10 | `programStudentsBuilding` | available, not yet placed | Lancaster Camp Code 2025 |
| 11 | `heroStudentMentorGuidance` | alternate hero | Lancaster Camp Code 2025 |
| — | `heroStudentsWorking` | alternate hero, close crop | Harlandale Camp Code 2025 |

**Clearing the first four gets the homepage to full strength.**

### The release template exists, and it is the right one

Found in the Eaglets Drive, August 2026: **"Eaglets: Robot Kits for Kids Media
Release Form"**. Read it before assuming anything is blocked, because its scope
is broader than expected and it was written for exactly this purpose.

It obtains consent for photography and video at Eaglets events, and it names the
uses specifically — *"in Eaglets: Robot Kits for Kids publicity or publications,
videos, or on the Eaglets: Robot Kits for Kids website"*. It states the media
*"may be used by Eaglets in subsequent years"*. It lets a family rescind at any
time by written or email notice.

Website use, named explicitly, with a multi-year term. That is precisely the
permission this site needs.

**The open question is not the wording. It is who signed it.**

The template dates from 2021, and Section 19.2 is explicit that 2021 materials
do not cover 2025 or 2026 photographs. So:

1. **Was this release included in the 2026 Winter Camp registration?** The form
   — *"Eaglets 2026 Winter Camp Registration"*, in the Drive — cannot be read
   programmatically. Someone needs to open it and look. If the media release is
   in there and families accepted it, **the entire 2026 Winter Camp set is
   covered**, and that is 669 photographs.
2. Same question for the 2025 Camp Code registrations, which would cover the
   eleven media-pack images blocked below.
3. If a family rescinded, that has to be honoured. Ask whether any did.

This is the single highest-value hour anyone can spend on this website. Every
photograph of a student on this site is waiting on the answer.

### What a release check has to establish

Section 19.2 requires a record per image: file ID, event, date, photographer or
source, who is shown, release type, release date, scope of permission, expiry,
approved channels, and the internal reviewer.

Section 19.2 is also explicit that **the 2021 release materials are too old to
cover 2025 or 2026 photos.** If the only releases on file are from 2021, none of
the eleven above are covered.

Also inspect every frame for: name tags, email addresses, school IDs, private
screens, registration sheets, medical or accommodation details, unapproved
logos, and location details that create a safety issue.

**Do not blur a minor as a substitute for permission** unless an approved
privacy process specifically calls for it.

---

## 3. Photos to shoot — priority order

The media pack's own "photos still needed" list, reordered by what the site is
actually short of.

### A. Current-kit studio set — highest value, zero permission friction

No people, so nothing to clear. Shoot the current kit on a clean warm-white or
light-blue background:

1. Three-quarter hero angle with the lid beside it
2. Straight top-down view
3. Front view showing the sensor and wheels
4. Side view showing motor and chassis
5. Breadboard and controller macro
6. Motor connection macro
7. Kit packed in its box
8. Kit next to a laptop running current code

**Used on:** homepage kit feature, The Kit, how-it-works, tutorials, sponsor
page, social card. This one set would let the Kit section stop reusing the same
two photographs.

### B. Student-led teaching sequence — the homepage depends on it

One complete interaction, shot as a sequence, with current releases:

1. Instructor explaining a component
2. Student connecting or assembling it
3. Student writing or running code
4. Robot responding to the code
5. Student troubleshooting
6. Successful challenge result

**Used on:** homepage Build / Code / Test, hero, and a complete impact story.
Get releases signed *before* the session, not after.

### C. Current leadership set — unblocks the leadership page

Shoot after the officer roster is final:

1. Full current leadership team
2. Jamal as President
3. Camp Program Officer teaching or preparing materials
4. Technical officers working on the current kit
5. Media, volunteer, and business officers doing real work
6. One informal team-working shot

Consistent background and lighting. **Written name and photo permission from
every person**, which the `people` schema enforces before any of it can publish.

Square crops — the leadership cards expect them.

### D. Program-host set — for the host conversion page

1. School or community location exterior, or an approved sign
2. Wide room setup before students arrive
3. Organized kit stations
4. Adult host or teacher working with the Eaglets team
5. Check-in or welcome setup, no private names visible
6. End-of-program group photo with confirmed releases

**Used on:** Host a Program, About, Partners, program case studies.

### E. Volunteer and recruitment set

1. Volunteer training session
2. Kit testing before a camp
3. Curriculum rehearsal
4. Materials organization
5. Volunteer mentoring interaction
6. Officer planning meeting

**Used on:** Get Involved, Volunteer, Officer Applications.

### F. Short video clips — optional, one only

Five to eight second horizontal clips:

1. Robot driving toward camera
2. Robot turning through a maze
3. Student pressing Run and watching the robot move
4. Close-up of wheels or sensor response
5. Instructor and student celebrating a successful test

4K if available, stabilized, no copyrighted background music, several takes each.
**The site should use at most one silent optimized loop, on the homepage.** The
performance budget is 1.5 MB per page and the homepage currently uses 0.27 MB —
a video eats that margin fast.

---

## 4. Specific gaps in the current build

Things a page wants and does not have:

| Page | Wants | Status |
|---|---|---|
| Homepage hero | Instructor + student + robot + laptop | Blocked (`heroMentorAndStudent`) |
| Kit / how-it-works | Wiring detail on the *current* kit | Have an older assembly shot; set A #5, #6 would be better |
| Kit evolution | A V4 or current-revision photo | None exists — shoot when the next revision lands |
| Leadership | Square officer portraits | None exist; needs set C |
| Partners | Partner and host logos | Only Eagle Robotics, Home Depot, BEST recovered |
| Impact | A verified student story portrait | Blocked on both photo and story permission |
| Resources | Step photos for each tutorial | None exist; shoot alongside set A |
| Social card | Robot **and** a learning interaction (§8.4) | Currently kit-only, because the interaction shots are blocked |
| `eaglets-banner.jpg` | Unplaced | 2218×1664 from the old site — review whether it shows identifiable students before using |

### Crop rules

From the media pack, worth following:

- Keep heads, hands, robots, and learning actions inside the safe crop
- Use split layouts where the action fills the frame
- No text over a student's face or a component being discussed
- 16:9 or 3:2 for page heroes and program cards
- 4:3 for storytelling and classroom scenes
- Square only for leadership portraits and small cards
- One consistent colour treatment; no heavy filters

### Technical

Astro handles resizing and WebP conversion — supply the largest clean original
you have and let the build optimize. Drop new files in
`src/assets/media/<section>/`, then register them in
[`src/lib/media.ts`](src/lib/media.ts) with alt text and a permission value.

Alt text should say **why the image is on that page**, not inventory every
visible object. Section 18.2:

> Weak: "Robot photo"
>
> Strong: "Two middle school students connect motor wires to a breadboard while
> an Eaglets instructor points to the circuit diagram."

---

## 5. Logo work still outstanding

The official mark is in place everywhere and all icons are generated from it.
Section 6.5 still asks for:

- A **vector** version. The current file is a 2971px PNG — fine on screen, not
  enough for print or large-format.
- Stacked lockup (mark above wordmark)
- One-colour version
- A dark-background treatment. Currently handled by setting the mark on a light
  chip, which works but is a workaround, not artwork.
- Confirmation of **who owns the original artwork** — flagged by the media pack
  and still open.
