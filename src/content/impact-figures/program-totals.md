---
title: Program totals
summary: Cumulative program figures. Not cleared for publication.
publishState: review
updated: 2026-08-07
owner: President

figures:
  - label: Camps delivered
    value: "12"
    qualifier: in a single year, not cumulative
    evidence:
      sourceType: internal-estimate
      sourceDocument: Eaglets Sponsorship Packet 2026-2027, "Team Impact and Outreach"
      countingMethod: >-
        Stated by the organization as camps hosted "in the past year" — the
        packet was last revised in July 2026, so the window is roughly August
        2025 to July 2026. Five are attributed to the Allen ISD STEAM Center and
        the remainder to communities across the state. No register was produced
        to support the total, and the individual camps are not enumerated, so
        the figure cannot yet be reconciled against dates.

        A THIRD COUNT SURFACED ON 8 AUGUST 2026 and it does not agree with this
        one. A sponsor outreach email written by an officer in July 2026 states:
        "In 2025, Eaglets hosted seven summer camps across Texas." That is the
        organization's own recent and specific claim, and it is a better
        starting point for the register than this figure — it is bounded by
        season and by year, where "12 camps in the past year" is bounded by
        neither. The site's own Camp Code 2025 page meanwhile lists six
        announced communities. Three numbers are now in play: six, seven, and
        twelve. Build the register from dated camps and let it produce the
        total, rather than choosing whichever figure reads best.

        AND THE REGISTER PARTLY EXISTS ALREADY — found 8 August 2026, in Drive,
        where nobody had looked. Three winter camps have per-session attendance
        sheets, named by year and built on a shared template:

          Winter 2024 — 7 Saturday columns, 28 students enrolled, and a
                        recorded headcount under the first five sessions:
                        21, 25, 17, 20, 16.
          Winter 2025 — 7 Saturday columns, 22 students, 15 volunteers,
                        7 officers. The cancelled first session is visible as
                        an empty column.
          Winter 2026 — 4 Saturday columns, 26 students, 12 volunteers.

        This is exactly the evidence Section 16.3 asks for, and it changes what
        is blocking. The obstacle was never that Eaglets does not count; it is
        that the counting lives in three spreadsheets nobody had connected to
        the claim. A "students taught at winter camps" figure could be sourced
        to `attendance-register` today rather than `internal-estimate`.

        Two cautions before anyone adds them up. Enrolment is not attendance —
        2024 shows 28 enrolled and 16 to 25 actually present — so Section 11.3's
        rule about not adding repeat attendees across sessions matters here.
        And the same students recur across years: several names appear in both
        2025 and 2026. A cumulative total that double-counts them would be
        wrong in exactly the way this collection exists to prevent.

        The summer Camp Code seasons have no equivalent register found so far,
        which is where the larger numbers come from.
      recordedOn: 2026-08-07
      owner: President
  - label: Outreach participants
    value: "10,000"
    qualifier: approximate, across outreach events rather than camps
    evidence:
      sourceType: internal-estimate
      sourceDocument: Eaglets Sponsorship Packet 2026-2027, "Team Impact and Outreach"
      countingMethod: >-
        The packet describes interactive outreach events — circuit mazes,
        Play-Doh circuitry — as having "engaged approximately 10,000 people",
        and is explicit that this counts outreach rather than camp attendance.
        No register supports it, and whether a person attending several events
        is counted once or each time is unresolved.
      recordedOn: 2026-08-07
      owner: President

verify:
  - claim: >-
      The camp count, including which twelve camps it covers and whether the
      window is a school year or a calendar year.
    confirmedBy: President, from an event and attendance register
    note: >-
      Materially clarified in August 2026. The figure is now traced to a named,
      current document rather than "internal materials", and one real error has
      been caught: 12 is a single year, not a cumulative total. Presenting it as
      all-time would have understated the earlier years and misrepresented the
      recent one. Still short of publishable — the twelve camps need naming.
  - claim: >-
      The outreach participant total, and whether repeat attendees are counted
      once or per event.
    confirmedBy: President, from an event and attendance register
---

Section 2.6, verbatim: "These numbers are not supported by a clean event and
attendance register in the reviewed records. Do not publish them until the
organization can show what dates, events, and counting method they include."

This file is the working record for that reconciliation. Two independent gates
currently stop these figures from publishing:

1. The unresolved `verify` item blocks any change to `publishState: published`.
2. Both figures rest on `internal-estimate` evidence, which the `impactFigures`
   schema rejects outright at publish time — Section 11.3 forbids presenting a
   projection as a completed count.

Clearing gate 1 without also replacing the evidence still fails the build. That
is deliberate.
