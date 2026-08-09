---
title: Spring Robotics Camp 2023
summary: >-
  A seven-week camp that introduced the second kit iteration, adding sensors so
  students could navigate an obstacle course.
publishState: published
updated: 2026-08-07
owner: President

status: completed
mediaKey: kitV32
caseStudy: true
format: Seven-week camp
grades:
  low: 4
  high: 7
timeZone: America/Chicago
sessions:
  - date: 2023-01-14

# Source: the previous Eaglets website, src/app/past-events/page.tsx.
#
# Note the sensors named in the body — ULTRASONIC distance sensor and a
# light-dependent resistor. This turned out to be correct and consistent with
# the current kit: the 2025-2026 Bill of Materials orders 200 HC-SR04 ultrasonic
# sensors. The "infrared distance sensor" line in the 2025 kit documentation is
# the error. See the resolved note on kit-versions/v3-6.md.
#
# Kept as a YAML comment rather than an HTML comment in the body. Markdown
# passes `<!-- ... -->` straight through to the built page, so an editorial note
# written that way is published — it was readable in the page source of this
# very file until 8 August 2026. Frontmatter comments are stripped.
---

The longest program Eaglets has run. Over seven weeks, students worked with the
second iteration of the kit and learned to use an ultrasonic distance sensor and
a light-dependent resistor to steer a robot through an obstacle course.

Adding sensors changed what the camp could teach. A robot that follows a fixed
sequence teaches sequencing; a robot that reacts to what is in front of it
teaches conditionals, and gives a student a reason to care about the difference.
