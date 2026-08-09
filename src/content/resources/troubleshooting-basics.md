---
title: When your robot will not cooperate
summary: >-
  The failures that actually recur at camps, with the fixes the team arrived at
  after meeting each one repeatedly.
publishState: review
updated: 2026-08-07
owner: Technical Director

category: troubleshooting
audience: student
difficulty: intro
estimatedMinutes: 20
kitVersion: V3.6
format: guide
author: Eaglets student team

verify:
  - claim: >-
      Each symptom, cause, and fix below, reproduced and resolved on a current
      kit, with the date recorded in `lastTested`.
    confirmedBy: Technical Director
    note: >-
      The content is no longer a placeholder. It is transcribed from the
      troubleshooting section of the 2025 Camp Code Manual, the guide Eaglets
      distributes to families after a camp, and it describes failures the team
      met repeatedly in the field rather than hypothetical ones.

      What is still missing is narrow but real: confirmation that every step
      holds on the kit revision currently shipping. The manual documents the kit
      as taken to the 2025 camps. Section 14.4 does not accept field experience
      on a previous revision as a substitute for a current-kit test, and it is
      right not to: a student following an instruction that no longer matches
      the hardware in front of them loses an hour deciding the problem is
      themselves.

      One person with a current kit and an afternoon closes this.
---

Almost everything that goes wrong is power, a connection, or code doing exactly
what you wrote rather than what you meant. Check in that order. It is faster than
starting with the most interesting theory, and the interesting theory is rarely
right.

## A motor will not turn

Four causes, in the order worth eliminating.

**Start with the wire leads at the motor**, which are the most fragile part of
the assembly and can break where they join the body. If you have soldering
equipment and know how to use it safely, the lead can be reattached. If you do
not, the motor needs replacing. This is not a repair worth improvising.

**Then suspect the battery.** You can test this without a spare: connect a
battery and spin the wheel by hand in each direction. If the wheel begins
turning on its own, or if one direction clearly resists less than the other, the
battery is weak.

**Then check that your code actually reached the board.** It is ordinary to fix
a program, feel satisfied, and never push it. Send the code again.

**Only then suspect the motor controller.** Compare your breadboard against the
reference wiring first, carefully. If the wiring is right and nothing else has
explained the fault, the controller or transistor may have failed, a common
enough end for the controllers on kit versions 2 and 3. Prise it off with flat
tweezers, or a small flathead screwdriver if that is what you have, and fit a
replacement.

## The computer cannot see the Pico

This one has a specific and slightly counter-intuitive cause: the board is
shorting through the breadboard.

The fix is to prise the Pico off the breadboard, at which point the computer
recognizes it. Pliers are the right tool; a small flathead driver will do it
carefully. Locating the short itself is genuinely difficult, so work from the
diagram of the common sites rather than by inspection.

## A motor is falling out of its holder, or the holder is falling off

The holders bow outward over time, which is what loosens both.

Pull the holder off and remove the old hot glue by whatever safe means you have.
Getting every trace off is ideal but not essential. Leftover glue only raises
the chance the new holder works loose again later. Glue a fresh holder in the
same position, then push the motor in until it snaps firmly into place.

## A 3D-printed part has come off

Every printed part is held on with hot glue, so there will be residue where the
part used to sit. Scraping it off is worth the minute it takes: gluing a new part
onto old glue is how you end up doing this again.

## A peg or arm mount has broken off in the base

Pull the printed part straight out. If it snaps, that is recoverable. Glue a
new one on afterwards.

The awkward case is fragments left inside the hole. Pliers or scissors will push
most of them through. For pegs specifically, a hot glue gun works better than
either. If a piece is still proud of the wood, grip it with pliers and pull
straight up rather than at an angle.

## The code will not run

Error messages are more helpful than they first appear. They tell you what is
wrong, usually in the first line, and where it is, usually just after.

**A missing bracket or parenthesis.** These come in pairs. The error will point
you at the lonely one; give it a partner in the right place.

**Indentation, in Python.** Indentation groups lines the way brackets do
elsewhere, so getting it wrong is a genuine syntax error rather than an untidy
habit. Every line inside a function or a loop needs one more level than its
surroundings; a loop nested inside a function needs two. Four spaces count as an
indent, which means a tab followed by a space will fail.

**A missing semicolon, in C++.** Semicolons close a line. The error usually
points at a declaration: a variable, a function, or the opening line of an
`if`, `for`, or `while`.

**A type mismatch.** You are treating a value as something it is not, such as
adding a number to a piece of text. Check what type you are actually holding.

**A variable name.** Names must match exactly, including capitals. If you called
it `BillyBobJoe`, it is `BillyBobJoe` everywhere. Reserved words cannot be used
as names.

## Still stuck

Write to us. Genuinely: the troubleshooting above exists because campers and
instructors reported what broke, and the guide gets better each time someone
tells us about a failure that is not on this page. If you need a replacement
part, ask about that too.
