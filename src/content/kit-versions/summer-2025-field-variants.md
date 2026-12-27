---
title: The summer 2025 field variants
summary: >-
  When the circuit boards failed, we redesigned the kit midseason. We made
  three versions with breadboards and ran every scheduled camp.
publishState: review
updated: 2026-08-08
owner: Hardware and Electronics Officer

version: Summer 2025 v1 / v2 / v3
approximateDate: June to August 2025, across five camp locations
order: 45
isCurrent: false
problem: >-
  The PCBs broke. With a summer of camps already booked across Texas and no
  working boards, the team had to put a functioning robot in front of students
  anyway.
changed: >-
  The PCB was abandoned mid-season and the whole circuit rebuilt on breadboards,
  three times over as the season went on. The Chillicothe and Lancaster camps
  ran Elegoo Arduino Unos driving the motors through transistors, with LEDs.
  Harlandale and DeSoto kept the Arduino but replaced the transistors with a
  proper motor driver. El Paso, Diboll and Dallas moved back to the Raspberry Pi
  Pico, kept the motor driver, dropped the LEDs, and gained a Python library.
learned: >-
  Each revision fixed what the last one taught them, in the middle of a
  travelling camp season. Transistors were the weak point and became a motor
  driver; the Pico came back once it could be supported properly; the LEDs went
  because a Pico occupies most of a breadboard and something had to give.
responsibleOfficer: Hardware and Electronics Officer

verify:
  - claim: >-
      Photographs of the three variants, to be exported from Drive and added to
      the media registry.
    confirmedBy: Media Officer
    note: >-
      NOT YET IN THE REPOSITORY, and this entry is much weaker without them —
      three breadboard layouts described in prose are hard to tell apart, where
      three photographs would be instantly legible.

      The source folders are known. Under "All Camp Pictures" → "2025 Summer
      Camp: Camp Code" in the Eaglets Drive:

        Chillicothe Camp Pics   1H-dGeQ0upc9l00PMfzYk2PhPrkDgzdad   (v1)
        Lancaster Camp Pics     13MZVWWfiBOMvuuP5H6Qweux7pBp1mBsk   (v1)
        Harlandale Camp Pics    1QMf_U_pdUjKQO4nnL7aaxUt8wJsNOG1l   (v2)
        Desoto Camp Pics        1FFDaB34tOmBAQdsU_zOeAOD60aHcfmn4   (v2)
        that one day camp ahh   14mUk4la3GuTnpCymtq75ZH0gNWNxlOJU   (v3, Dallas)

      Every file is an undated HEIC with a camera filename, so picking the right
      frames needs a human eye. What is wanted is one clear overhead shot of each
      variant's breadboard: Elegoo with transistors, Elegoo with motor driver,
      Pico with motor driver.

      Follow the existing media pack process — export to JPEG, resize to 2400px,
      strip EXIF, and add to `src/lib/media.ts` with a `driveFileId`. And note
      that these are camp folders: any frame containing an identifiable student
      falls under the release rules in that file's header.
  - claim: >-
      That "the PCBs broke" is the right public framing, and how much of it to
      say.
    confirmedBy: President and Hardware and Electronics Officer
    note: >-
      Worth a real decision rather than a default. The instinct will be to leave
      a failure out of a public site. It is worth resisting: a team that shipped
      three working revisions across five cities in eight weeks after its
      hardware failed has a better engineering story than one that just says the
      kit works. Section 10.5's four-field format — problem, changed, learned —
      exists for exactly this.
  - claim: >-
      Whether the LEDs were dropped for the v3 kits only because the Pico
      occupies most of the breadboard, or for other reasons too.
    confirmedBy: Software and Controls Officer
  - claim: >-
      Exact camp dates for Chillicothe, Lancaster, Harlandale and DeSoto. The
      manual leaves them as "DATE - DATE" placeholders; only El Paso
      (21-24 July), Diboll (28-31 July) and Dallas (9 August) are filled in.
    confirmedBy: President
---

Not a design revision. A recovery.

The PCBs broke going into the 2025 summer season, with camps already booked in
five communities. Rather than cancel, the team rebuilt the entire robot on
breadboards and kept revising it between camps.

| Camps | Controller | Motors driven by | LEDs |
|---|---|---|---|
| Chillicothe, Lancaster | Elegoo Arduino Uno, C++ | Transistors | Yes |
| Harlandale, DeSoto | Arduino, C++ | Motor driver | Yes |
| El Paso, Diboll, Dallas | Raspberry Pi Pico, Python | Motor driver | No |

Each step is a fix for what the previous one taught them. The transistors were
the fragile part — the team's own troubleshooting notes say motor-driver failure
"is way more common with the controllers (kit v2/3), but it has happened with
transistors" — so the transistors became a proper motor driver. Then the Pico
came back, bringing Python and a library one of the officers wrote to hide the
pin-addressing work, so students could spend the week on programming ideas
rather than wiring addresses. The LEDs came off because a Pico takes up most of
a breadboard and something had to go.

## Why this matters to the rest of the site

This entry resolves a contradiction that had been sitting in the kit history.

The 2023–24 build is PCB-based: the assembly photographs show a finished white
board with the controller seated directly on it, no breadboard anywhere. The
2025 Camp Code Manual, meanwhile, lists a breadboard in the kit contents and
teaches breadboards as a topic in their own right.

Both are true, and the reason is here. The site had previously guessed that the
move to breadboards was a teaching decision — trading production convenience for
something students could actually see and change. That was a tidy explanation
and it was wrong. The kits went to breadboards because the boards failed.

Sources: the 2025 camp manual drafted by the officer team, which documents all
three variants tab by tab, and the President's own account on 8 August 2026.
