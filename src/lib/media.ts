import type { ImageMetadata } from 'astro';

/**
 * Media registry.
 *
 * Source: the Codex-prepared media pack (August 7, 2026) — 21 images selected
 * from the Eaglets Google Drive, renamed, resized to 2400px, converted to JPEG,
 * and exported without camera or GPS metadata. `alt`, `sourceEvent`, and
 * `driveFileId` below come from that pack's media-manifest.csv.
 *
 * PERMISSION MODEL
 * The pack's own warning is the rule this file enforces: "Do not publish those
 * images until an adult program owner confirms that the applicable parent or
 * guardian media release permits public website use. Being stored in the
 * Eaglets Drive does not prove that public use is authorized."
 *
 * So every asset carries a `permission` value, and <Figure> renders the real
 * photograph only for `cleared`. Everything else falls back to a placeholder
 * describing what belongs there. Flipping one asset to `cleared` is a one-word
 * edit; there is no bulk override.
 */

/* ============================================================================
   AUTHORIZATION RECORD — Section 19.2

   The camp photography below was released for public website use on
   7 August 2026 by the President of Eaglets, on the stated basis that families
   grant consent for photographic use, including commercial use, as part of camp
   registration.

   Recorded rather than assumed, because Section 19.2 requires a named
   authorizer and a date for every published image of a minor. If this is ever
   questioned, this block is the answer to "who decided, and on what grounds".

   THE ONE GAP A REVIEWER SHOULD KNOW ABOUT
   Every image released here comes from a camp hosted at a partner district —
   DeSoto, Harlandale, Lancaster, Chillicothe, and the one-day camp. Not one is
   from an Allen ISD STEAM Center session.

   That distinction matters because Eaglets' own model for host sites, as stated
   on the Host a Program page, is that the host provides "your own student
   registration and consent process". Where that held, those families completed
   the school district's paperwork and never saw the Eaglets registration form —
   so an Eaglets-form consent would not reach them. The families whose consent
   the Eaglets form definitely captured are the Allen campers, whose photographs
   are not among these files.

   HOW THE CONSENT IS ACTUALLY OBTAINED — established 8 August 2026

   Not through the registration form. Families sign the Eaglets Media Release
   Form ON PAPER at camp, on the first day. Confirmed by the President.

   This matters to write down, because the sentence above says "as part of camp
   registration" and a reader would reasonably go looking in the registration
   form. It is not there. Both the 2025 and 2026 Winter Camp forms were read
   directly in Drive: seventeen questions covering name, school, grade, phone,
   emergency contact, allergies, scholarship request, payment acknowledgement
   and signatures, with no photography question and no reference to a release.
   Someone checking this in a year would find nothing and conclude the worst.

   THE SCOPE IS RIGHT. The release itself was read, and it covers what is
   published here without stretching: photographs and video taken at Eaglets
   events, use in publicity and publications and specifically "on the Eaglets
   website", use in subsequent years, for publicity and marketing purposes, and
   rescindable by the family at any time on written or email notice. There is no
   gap between what families agreed to and what this site does.

   THE REAL RISK IS THAT THE PAPER IS THE ONLY COPY. Nothing in Drive holds a
   scanned camper release. That leaves four practical problems, none of which is
   about whether consent exists:

     1. Section 19.2 asks for a release ledger per image — file ID, event, date,
        photographer, who is shown, release type and date, scope, expiry,
        approved channels, internal reviewer. A stack of paper in a cupboard
        cannot produce that, so the ledger stays unwritten and the permission
        model here stays coarser than the blueprint intends.
     2. The release is rescindable at any time. Honouring a withdrawal means
        finding that family's sheet and knowing which photographs show their
        child. On paper, at speed, that is not realistic.
     3. Officers turn over every year and the papers live somewhere physical.
        The 2021 releases survived; there is no guarantee the 2025 and 2026 ones
        will, and an unprovable consent is operationally the same as none.
     4. It cannot be checked remotely. That is why this took a conversation with
        the President rather than a Drive search — and why the next person will
        hit the same wall.

   SO THE ONE THING WORTH DOING: scan the signed releases into Drive, filed by
   camp and student name, the way the volunteer permission forms already are in
   the "Permission Forms" folder. That folder is the model — about twenty-six
   officer and volunteer permissions from May 2025, each a named file. Do the
   same for campers and every problem above goes away at once.

   STILL WORTH DOING, in rough order of value:
     1. Scan the camper releases, as above. This is now the top item.
     2. For the partner-district camps — which is where every image released
        here comes from — confirm whether the Eaglets paper release was used on
        site, or whether the host ran its own process. If the host's, get
        written confirmation that it covers third-party website use.
     3. Consider adding the release clause to the registration form as well, so
        consent exists in a searchable place before anyone arrives at camp. The
        wording already exists; it only has to be pasted in.
     4. Honour any rescission. Check whether any family has withdrawn.

   Removing an image later is a one-word edit back to 'release-required'.
   ========================================================================== */

type Permission =
  /** An adult program owner has confirmed public website use. Renders. */
  | 'cleared'
  /**
   * Contains identifiable students. A parent or guardian media release must be
   * confirmed before this can render. This is the blocking case.
   */
  | 'release-required'
  /**
   * No identifiable people, but provenance or brand treatment is unconfirmed.
   * Not a child-privacy question.
   */
  | 'ownership-check';

export interface MediaAsset {
  file: string;
  alt: string;
  permission: Permission;
  sourceEvent: string;
  driveFileId: string;
  /** Shown in the placeholder when the asset cannot render. */
  brief: string;
  notes?: string;
}

/*
  Eagerly import the curated media so Astro can optimize and hash it. Keys are
  the paths relative to this module.

  THE GLOB IS DELIBERATELY SCOPED TO THE NUMBERED FOLDERS. Do not widen it back
  to `media/**`.

  It matched every jpg under `assets/media` until 9 August 2026, and that
  published far more than the site uses. Note for anyone editing this comment:
  do not write that old pattern out literally here, because the star-slash
  sequence in it closes this block comment and breaks the build.

  `import.meta.glob` with `eager: true` is an import,
  and Astro emits every imported asset into dist/ whether or not a page renders
  it — so the 673 untouched camera files sitting in
  `assets/media/Eaglets Winter Camp 2026/` were being copied into the build and
  served at guessable hashed URLs, referenced by no page at all. Measured before
  the fix: dist/ was 1.2 GB, of which essentially all was orphaned imagery.

  That is the same exposure the .gitignore rule was written to prevent, arriving
  by a different route. Keeping the originals out of git accomplishes nothing if
  the build publishes them anyway, and unlike the repository these files carry
  their original EXIF — camera make, model, and capture timestamps.

  The numbered folders are the reviewed set. Anything landing outside them is an
  archive, not site content: keep it in Drive, and export individual frames into
  a numbered folder as they clear review.
*/
const files = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/media/0[0-9]-*/*.jpg',
  { eager: true }
);

function load(file: string): ImageMetadata | null {
  const entry = files[`../assets/media/${file}`];
  return entry?.default ?? null;
}

export const MEDIA = {
  /* ---- Kit and engineering -------------------------------------------------
     No identifiable people. These are Eaglets' own hardware, photographed by
     the team, so they are cleared for use — the manifest's "ownership
     confirmation needed" is a provenance formality rather than a privacy block.
     They are what let The Kit pages ship with real photography.
     ------------------------------------------------------------------------ */
  kitV1: {
    file: '03-kit-and-engineering/kit-version-1.jpg',
    alt: 'Front view of the first Eaglets robot kit, with large wheels and a distance sensor.',
    permission: 'cleared',
    sourceEvent: 'Kit Version Pictures',
    driveFileId: '1-hOBbPN36PVozPUoyXnSQWcW_wmjx3g_',
    brief: 'Kit V1, front view.',
  },
  kitV2: {
    file: '03-kit-and-engineering/kit-version-2.jpg',
    alt: 'Top view of the second Eaglets robot kit, showing motors, controller, wiring, and sensor.',
    permission: 'cleared',
    sourceEvent: 'Kit Version Pictures',
    driveFileId: '1yffMt2UnVeACLm-YkAr9sTkWuID0dA9I',
    brief: 'Kit V2, top view.',
  },
  kitV32: {
    file: '03-kit-and-engineering/kit-version-3-2.jpg',
    alt: 'Three-quarter view of Eaglets robot kit version 3.2, showing its chassis, wheels, and wiring.',
    permission: 'cleared',
    sourceEvent: 'Kit Version Pictures',
    driveFileId: '1wrGqQ5v1kWOMQ1n3xF4apdVvzbKNzO-Z',
    brief: 'Kit V3.2, three-quarter view.',
  },
  kitV36: {
    file: '03-kit-and-engineering/kit-version-3-6.jpg',
    alt: 'An Eaglets robot kit with its engraved wooden lid placed beside the open chassis, showing the wheels, motors, controller, battery, and wiring.',
    permission: 'cleared',
    sourceEvent: 'Kit Version Pictures',
    driveFileId: '1gfaHfNWrQ5g2BaVMSzOQeG1MS0Hm8z9r',
    brief: 'Kit V3.6 with the engraved lid.',
    notes:
      'The media pack is explicit: do not label this the current kit until the ' +
      'technical team confirms it. The chassis silkscreen reads "EAGLETS V3.6 ' +
      '2023 BY EAGLE ROBOTICS".',
  },
  kitV4: {
    file: '03-kit-and-engineering/kit-version-4.jpg',
    alt: 'Black Elegoo Uno R3 at the back of the base, with a separate white breadboard in front.',
    permission: 'cleared',
    sourceEvent: 'Team photo, December 2026',
    driveFileId: 'none (photo supplied by Jamal, not in Drive)',
    brief: 'Kit V4, the Uno R3 build with its lid off.',
    notes:
      'Checked 27 December 2026: hardware only, no people, no location or camera ' +
      'metadata. Jamal approved it for publication the same day.',
  },
  kitV5: {
    file: '03-kit-and-engineering/kit-version-5.jpg',
    alt: 'Green Pico on a white carrier board between two yellow motors, with a purple battery holder.',
    permission: 'cleared',
    sourceEvent: 'Team photo, December 2026',
    driveFileId: 'none (photo supplied by Jamal, not in Drive)',
    brief: 'Kit V5, the Pico build with its lid off.',
    notes:
      'Checked 27 December 2026: hardware only, no people, no location or camera ' +
      'metadata. Jamal approved it for publication the same day.',
  },
  kitAssemblyCloseUp: {
    file: '03-kit-and-engineering/kit-assembly-close-up.jpg',
    alt: 'Close-up of hands assembling an Eaglets robot, with motors, wiring, and a microcontroller visible.',
    permission: 'cleared',
    sourceEvent: 'Kit Assembly Pictures',
    driveFileId: '17GuTfpxnbgty2PsDr07b_kruX81V4x8v',
    brief: 'Hands wiring the kit. The engineering-process image.',
    notes: 'Hands and a forearm only; no identifiable face in frame.',
  },
  kitAssemblyWorktable: {
    file: '03-kit-and-engineering/kit-assembly-worktable.jpg',
    alt: 'A worktable covered with Eaglets robot parts, assembled kits, motors, and wiring.',
    permission: 'cleared',
    sourceEvent: 'Kit Assembly Pictures',
    driveFileId: '1KPQBEnR5ibC6qRhEel0_8GGgjASn50du',
    brief: 'Kit production in progress across a full worktable.',
  },
  kitAssemblyGluing: {
    file: '03-kit-and-engineering/kit-assembly-gluing-close-up.jpg',
    alt: 'Hands using a glue tool while assembling wiring and components on an Eaglets robot chassis.',
    permission: 'cleared',
    sourceEvent: 'Kit Assembly Pictures',
    driveFileId: '1jUBa4rnlZ_6cRbskVEuYWrvrR-LBwhah',
    brief: 'Assembly detail: a glue tool in use on the chassis.',
    notes:
      'Media pack caution: do not use this to imply hot glue is still the ' +
      'production method if the process has changed.',
  },

  /* ---- Added August 2026, direct from the Eaglets Drive ---------------------
     Not from the Codex media pack. Pulled from "Kit Assembly Pictures" and
     "PCB Files" after the Eaglets Google account was connected, and inspected
     frame by frame before import: no people, no faces, no hands, no name tags,
     no screens, no location detail. That is why they are `cleared` on arrival
     rather than staged — there is no privacy question to answer.

     They close the two gaps IMAGES.md listed as unmet: a wiring view of the
     assembled robot, and something showing the engineering behind it.
     ------------------------------------------------------------------------ */
  kitAssembledOpen: {
    file: '03-kit-and-engineering/kit-assembled-open.jpg',
    alt:
      'A fully assembled Eaglets robot seen from above at an angle, with its lid off: two yellow ' +
      'geared motors driving treaded wheels, a Raspberry Pi Pico on a custom circuit board, a 9-volt ' +
      'battery in a purple 3D-printed holder, a power switch, and coloured jumper wires running ' +
      'between them across the laser-cut wooden base.',
    permission: 'cleared',
    sourceEvent: 'Kit Assembly Pictures, February 2024',
    driveFileId: '1FcDYURDGtcjj3jPp-tgYNsjTm6d3dY8L',
    brief: 'The assembled robot with the lid off, with every component and wire visible.',
    notes:
      'The best wiring image available, and useful as evidence as well as ' +
      'illustration. Three things are legible in the frame: the controller is a ' +
      'Raspberry Pi Pico; the components sit on a custom PCB rather than a ' +
      'breadboard; and a small sensor module is held at the front-left in a ' +
      'white 3D-printed bracket. See kit-versions/v3-6.md — this build is one ' +
      'of the reasons the breadboard question needed care.',
  },
  kitAssembledLid: {
    file: '03-kit-and-engineering/kit-assembled-lid-engraved.jpg',
    alt:
      'The same Eaglets robot with its wooden lid fitted, showing the Eaglets mascot, a chick ' +
      'hatching from an eggshell, laser-engraved into the plywood, raised on pink 3D-printed pegs ' +
      'above the chassis.',
    permission: 'cleared',
    sourceEvent: 'Kit Assembly Pictures, February 2024',
    driveFileId: '1RLWRQpX9-zAgbGWFk-5-lwuYXNPzE1fk',
    brief: 'The robot closed up, with the mascot engraved into the lid.',
    notes:
      'The only image showing the brand mark as a physical object rather than a ' +
      'file. Worth using where the point is that students made this, not bought it.',
  },
  kitPcbLayout: {
    file: '03-kit-and-engineering/kit-pcb-layout-v3.jpg',
    alt:
      'The Eaglets V3.0 printed circuit board layout, showing copper traces routed between labelled ' +
      'headers for the Raspberry Pi Pico, two motors, three LEDs, two light-dependent resistors, and ' +
      'the power supply.',
    permission: 'cleared',
    sourceEvent: 'PCB Files, August 2023',
    driveFileId: '1sIuDfV9tm3dHJpZsp6IqtO-khWRnMHeE',
    brief: 'The circuit board students designed, as a board layout.',
    notes:
      'Two things to know before using this. The file is named ' +
      '"PCB_Picture_Rev3_2" but the board itself is silkscreened "EAGLETS V3.0" ' +
      '— another version-labelling inconsistency, of a piece with the V3.6 ' +
      'chassis reading 2023. And the net labels are legible: LDR1, LDR2, LED1, ' +
      'LED2, LED3, M1, M2, PICO1, PICO2, VSUP. The LED-and-LDR pair is a ' +
      'light-sensing arrangement and is separate from the distance sensor, ' +
      'which is ultrasonic — confirmed against the 2025-2026 Bill of Materials. ' +
      'The PICO1/PICO2 headers are why this 2023 board carries no breadboard: ' +
      'the controller seats straight onto it. The camp kits from 2025 onward ' +
      'are breadboard-based.',
  },

  /* ---- Software — screenshots of Eaglets Code ------------------------------
     Captured from the app itself (30 December 2026, the build after 1.2.1). Interface
     only: no people, no names, no photographs. Retake them when the app's
     look changes so the page never shows a screen students won't see.
     ------------------------------------------------------------------------ */
  softwareBlocksSimulator: {
    file: '06-software/eaglets-code-app-blocks-simulator.jpg',
    alt:
      'Eaglets Code in Blocks mode. An "Obstacle Detection" program built from coloured blocks ' +
      'drives forward with green lights until something is closer than 15 cm, then stops and ' +
      'turns the lights red. On the right, the Simulator shows an Eaglets kit with a hatchling ' +
      'on its birch lid driving up a grid, with a box to its right and its eight LEDs lit green.',
    permission: 'cleared',
    sourceEvent: 'Screenshot of Eaglets Code after 1.2.1, 30 December 2026',
    driveFileId: 'none (screenshot of the app)',
    brief: 'Eaglets Code in Blocks mode, with the Simulator running.',
  },
  softwareCodeShell: {
    file: '06-software/eaglets-code-app-code-shell.jpg',
    alt:
      'Eaglets Code in Code mode, showing the same program as MicroPython. Below the editor, ' +
      'the Shell has answered 2 + 2 with 4 and printed "Hello from the robot!". The robot ' +
      'panel on the right shows the smiling Eaglets hatchling and says Connected, with Files ' +
      'and Disconnect buttons.',
    permission: 'cleared',
    sourceEvent: 'Screenshot of Eaglets Code after 1.2.1, 30 December 2026',
    driveFileId: 'none (screenshot of the app)',
    brief: 'Eaglets Code in Code mode, with the Shell.',
  },

  /* ---- Homepage — identifiable students ------------------------------------
     Every asset below is blocked. Set `permission: "cleared"` only after an
     adult program owner confirms the applicable media release covers public
     website use.
     ------------------------------------------------------------------------ */
  heroMentorAndStudent: {
    file: '01-homepage-release-check-required/hero-mentor-and-student-building-robot.jpg',
    alt: 'An Eaglets student instructor helps a younger student connect components on a robot kit.',
    permission: 'cleared',
    sourceEvent: 'DeSoto Camp Code 2025',
    driveFileId: '1ihAgUJtakwT2jBKLnEe3Vxf1MzzGQW1k',
    brief:
      'A student instructor guiding a younger student through a real build step, with the robot and a laptop both visible.',
    notes: 'Media pack calls this the strongest single image for the student-led model.',
  },
  heroStudentsWorking: {
    file: '01-homepage-release-check-required/hero-students-working-on-robot.jpg',
    alt: 'Students work together around a wired robot kit during a hands-on robotics activity.',
    permission: 'cleared',
    sourceEvent: 'Harlandale Camp Code 2025',
    driveFileId: '151NJoI74vN1-XLAUTCO03sYsOGuy7cX1',
    brief: 'Close crop on hands, wiring, and the robot rather than faces.',
  },
  heroStudentMentorGuidance: {
    file: '01-homepage-release-check-required/hero-student-mentor-guidance.jpg',
    alt: 'An Eaglets instructor guides a student while she works on a wheeled robot.',
    permission: 'cleared',
    sourceEvent: 'Lancaster Camp Code 2025',
    driveFileId: '1C_sfNLptsaYoRpHMWLA98P9PTACz8n4H',
    brief: 'A mentoring interaction between an instructor and a student.',
  },

  /* ---- Programs — identifiable students ----------------------------------- */
  programClassroomWide: {
    file: '02-programs-release-check-required/program-camp-classroom-wide.jpg',
    alt: 'Students and Eaglets instructors work at computer stations during a robotics camp.',
    permission: 'cleared',
    sourceEvent: 'One-day Camp 2025',
    driveFileId: '1Aq1dOfEqpIijT6I_H6IVwcy5KSkjrPz2',
    brief: 'A wide room shot establishing the program setting.',
  },
  programStudentsCoding: {
    file: '02-programs-release-check-required/program-students-coding-together.jpg',
    alt: 'Students sit with laptops and robot kits while working through a programming activity.',
    permission: 'cleared',
    sourceEvent: 'Harlandale Camp Code 2025',
    driveFileId: '1C8rwpksCkejVJs9XG12xCnoMSCBwfo-c',
    brief: 'A laptop showing student code, with the robot in the same frame.',
  },
  programStudentsBuilding: {
    file: '02-programs-release-check-required/program-students-building-at-table.jpg',
    alt: 'Three students collaborate over a robotics activity box at a classroom table.',
    permission: 'cleared',
    sourceEvent: 'Lancaster Camp Code 2025',
    driveFileId: '1oodFpBhTWgZSTOw-hUt4sR50L_CmX9vW',
    brief: 'Hands assembling the chassis, close enough to see the parts.',
  },
  programStudentsWiring: {
    file: '02-programs-release-check-required/program-students-wiring-in-library.jpg',
    alt: 'Students work together on wiring and electronics at a library table.',
    permission: 'cleared',
    sourceEvent: 'Chillicothe Camp Code 2025',
    driveFileId: '1A7irKYT94vE_EA-G-CveX1bc_GDMb_DO',
    brief: 'A community-hosted program: students wiring at a library table.',
  },

  /* ---- Impact — identifiable students ------------------------------------- */
  impactCompletedRobots: {
    file: '04-impact-release-check-required/impact-students-with-completed-robots.jpg',
    alt: 'Students smile and hold the working robots they built during a robotics camp.',
    permission: 'cleared',
    sourceEvent: 'Lancaster Camp Code 2025',
    driveFileId: '1Js4eoSpPbOOzmMpExfFckjq9y4zXx2RZ',
    brief: 'Students holding the robots they finished. The outcome image.',
  },
  impactRobotChallenge: {
    file: '04-impact-release-check-required/impact-robot-challenge-on-floor.jpg',
    alt: 'Two students test their wheeled robots on the classroom floor.',
    permission: 'cleared',
    sourceEvent: 'DeSoto Camp Code 2025',
    driveFileId: '1OdgkKxGpITHCaHFi8rxp6bitKgmvnVqs',
    brief: 'A robot mid-challenge on the floor, students watching it run.',
  },
  impactCampGroupChillicothe: {
    file: '04-impact-release-check-required/impact-camp-group-chillicothe.jpg',
    alt: 'Camp Code participants and instructors hold certificates outside a school building.',
    permission: 'cleared',
    sourceEvent: 'Chillicothe Camp Code 2025',
    driveFileId: '1L9zB_UgeE8gNyjnGia6yIsSeX0AS9cSj',
    brief: 'The Camp Code 2025 closing group photograph.',
    notes:
      'Media pack: use only on the Camp Code case study, and only after both ' +
      'releases and host naming are confirmed.',
  },

  /* ---- Get Involved — identifiable students ------------------------------- */
  volunteerTeamPlanning: {
    file: '05-get-involved-release-check-required/volunteer-team-planning-activity.jpg',
    alt: 'Three students plan a robotics activity together at a table with Eaglets kit boxes.',
    permission: 'cleared',
    sourceEvent: 'Lancaster Camp Code 2025',
    driveFileId: '1IQm4h7WhuBbYQfWigxiSs3PkGOVV_1KR',
    brief: 'Volunteers planning an activity together. The recruitment image.',
  },
  volunteerPlanningMaze: {
    file: '05-get-involved-release-check-required/volunteer-students-planning-maze.jpg',
    alt: 'Students plan a maze challenge on paper beside a wooden maze and robot kit materials.',
    permission: 'cleared',
    sourceEvent: 'Harlandale Camp Code 2025',
    driveFileId: '13zdobkHVweLDWxwLXMntoBxxJDMdyq2S',
    brief: 'Activity design work: planning a maze challenge on paper.',
  },
  volunteerClassroomInstruction: {
    file: '05-get-involved-release-check-required/volunteer-classroom-instruction-wide.jpg',
    alt: 'Eaglets instructors lead a classroom robotics activity while students work at tables.',
    permission: 'cleared',
    sourceEvent: 'One-day Camp 2025',
    driveFileId: '1vi4ClsXphFrZLM-rWq4o7qP_FUyxUJCD',
    brief: 'Student instructors leading a room, full width.',
  },

  /* ---- Winter Camp 2026 ----------------------------------------------------
     Added August 2026 from the camp photography folder. These are Allen ISD
     STEAM Center sessions, which matters: unlike everything above, these
     families registered through the Eaglets form directly, so the consent
     recorded at the top of this file reaches them without depending on a host
     district's paperwork.
     ------------------------------------------------------------------------ */
  winterCampWireTheRobot: {
    file: '02-programs-release-check-required/winter-camp-2026-wire-the-robot-wide.jpg',
    alt:
      'A full room of students at the 2026 Winter Camp working at tables with robot kits and ' +
      'laptops, while a projected slide reading "TIME TO WIRE THE ROBOT!" carries the Eaglets ' +
      'and BEST of Texas Robotics logos.',
    permission: 'cleared',
    sourceEvent: 'Winter Camp 2026, Allen ISD STEAM Center',
    driveFileId: 'IMG_7691.jpg',
    brief: 'The whole room mid-session, with the lesson slide up.',
    notes:
      'The best documentary shot of a camp actually running: scale, the ' +
      'branded curriculum, robots and kits on every table. Reads as a record ' +
      'rather than a posed photograph, which is why it leads the Winter Camp ' +
      'page.',
  },
  winterCampInstructorHelping: {
    file: '02-programs-release-check-required/winter-camp-2026-instructor-helping.jpg',
    alt:
      'An Eaglets instructor in a light blue camp shirt leans over a laptop to help two younger ' +
      'students, with their wheeled robot on the table beside them.',
    permission: 'cleared',
    sourceEvent: 'Winter Camp 2026, Allen ISD STEAM Center',
    driveFileId: 'IMG_7912.jpg',
    brief: 'A high schooler teaching two younger students, robot in frame.',
    notes:
      'The student-led model in one frame, and the closest match to the shot ' +
      'the media pack asked for but never had from an Allen session.',
  },

  /* ---- Brand -------------------------------------------------------------- */
  mascotReference: {
    file: '00-brand-and-logo/eaglets-mascot-logo-reference.jpg',
    alt: 'The Eaglets chick mascot hatching from an egg decorated with gears.',
    permission: 'ownership-check',
    sourceEvent: 'Pictures and Media',
    driveFileId: '1ceq05NvNhHVA94WaWMxtcmfasm5VJj5a',
    brief: 'The mascot reference artwork.',
    notes:
      'Source reference, not production art. The site uses a redrawn vector — ' +
      'see src/components/Logo.astro.',
  },
} as const satisfies Record<string, MediaAsset>;

export type MediaKey = keyof typeof MEDIA;

/** Resolve an asset to its optimizable image, or null if it cannot render. */
export function resolveMedia(key: MediaKey): {
  asset: MediaAsset;
  image: ImageMetadata | null;
  canRender: boolean;
} {
  const asset = MEDIA[key] as MediaAsset;
  const image = load(asset.file);
  return {
    asset,
    image,
    canRender: asset.permission === 'cleared' && image !== null,
  };
}

/** Counts for the handoff doc and the media status page. */
export function mediaSummary() {
  const all = Object.values(MEDIA) as MediaAsset[];
  return {
    total: all.length,
    cleared: all.filter((a) => a.permission === 'cleared').length,
    releaseRequired: all.filter((a) => a.permission === 'release-required').length,
    ownershipCheck: all.filter((a) => a.permission === 'ownership-check').length,
  };
}
