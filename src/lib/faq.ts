/**
 * The global FAQ — Section 15.2.
 *
 * These are the questions families actually send, drawn from the Gmail review.
 * Kept in one module so the FAQ page and the programs page cannot drift apart,
 * and so a program-specific answer on a detail page is visibly an override of a
 * known default rather than a contradiction.
 *
 * Answers follow the Section 15.2 rules: state the default, and say plainly
 * that a specific program may differ rather than implying a universal policy.
 *
 * REVISED AUGUST 2026. Most of these answers used to say some version of "it
 * depends on the program", because at the time nothing better was established.
 * The organization's own replies to families — and the coverage of the 2025
 * camps — settle several of them outright: students keep the robot, laptops are
 * provided, camps in partner communities are free, and the Allen sessions have
 * charged $50 with waivers available.
 *
 * A hedge is the right answer only when the underlying fact genuinely varies. It
 * is the wrong answer when it just means nobody had checked.
 *
 * TWO OF THESE NEED RE-CHECKING — noted 8 August 2026 after a sweep of the
 * Eaglets Drive and inbox. Neither is contradicted by the record; both are
 * thinner than the confident wording below implies.
 *
 * 1. "We provide a laptop for each student." CONFIRMED on 8 August 2026 — this
 *    one is fine. A Drive spreadsheet titled "Laptops" is a real inventory of
 *    roughly thirty-five machines, tracked individually by asset tag across
 *    three carts, with a separate column listing the ones that do not work.
 *    That comfortably covers a camp cohort; the 2026 winter camp enrolled
 *    twenty-six students. The single refurbished laptop in the Bill of
 *    Materials is an addition for instructors, not the whole supply.
 *    UPDATED 27 December 2026: Jamal says winter camps are the exception.
 *    Eaglets does not supply laptops for those.
 *
 * 2. The free-versus-$50 split may be drawn along the wrong axis. The answers
 *    below split by LOCATION: free in partner communities, $50 at Allen. The
 *    record splits more cleanly by SEASON. A July 2026 sponsor outreach email
 *    written by an officer says the 2025 summer camps were "completely free for
 *    the attendees", and every winter camp in the inbox charged a fee. The
 *    proposed 2026 budget then lists Allen itself as a summer site, which the
 *    location rule cannot account for. If the real rule is "grant-funded summer
 *    camps are free, winter camps at the STEAM Center charge", say that instead
 *    — it is simpler and it survives the next Allen summer camp.
 *    UPDATED 27 December 2026: Jamal says $50 was the last camp's price and the
 *    next one is not decided.
 */

export interface FaqItem {
  q: string;
  a: string;
  /** Groups the FAQ page into sections. */
  topic: 'eligibility' | 'logistics' | 'cost' | 'support' | 'about';
}

export const GLOBAL_FAQ: FaqItem[] = [
  {
    topic: 'eligibility',
    q: 'Who can join?',
    a: 'Students in grades 3 through 8 can join. Some programs are limited to one school or district. Check the program page for grades and restrictions.',
  },
  {
    topic: 'eligibility',
    q: 'Does my child need experience?',
    a: 'No. Campers start by building a robot from parts. We list any experience requirements on the program page.',
  },
  {
    topic: 'logistics',
    q: 'How many days is camp?',
    a: 'Camp length varies. Check the program page for all session dates and whether one registration covers them all. Plan to attend every session because each builds on the last.',
  },
  {
    topic: 'logistics',
    q: 'Can my child keep the robot you provide?',
    a: 'Yes. Families don’t need to buy anything. We publish a manual with more projects and troubleshooting tips for home.',
  },
  {
    topic: 'logistics',
    q: 'Does my child need to bring a laptop?',
    a: 'Only for winter camps. At other camps, we lend each student a laptop during the session. We always provide tools, parts and printed materials.',
  },
  {
    topic: 'cost',
    q: 'What does it cost?',
    a: 'Grants make camps in partner communities free for students. Our last camp at the Allen ISD STEAM Center cost $50, including the robot kit and all supplies. We haven’t set the next price.',
  },
  {
    topic: 'cost',
    q: 'What if we can’t pay the fee?',
    a: 'We’ll waive the fee if you ask. We don’t ask for proof of need on a public form.',
  },
  {
    topic: 'support',
    q: 'Can I ask for an accommodation?',
    a: 'Yes. Before you register, write to us as early as you can and tell us what support would help. You never need to share a diagnosis or medical records. We’ll plan the accommodation with you and involve certified teachers when helpful.',
  },
  {
    topic: 'support',
    q: 'Who supervises the program?',
    a: 'Eaglets instructors are students. The school or organization hosting the program provides adult supervision and follows its own safety and emergency procedures. Each program page names the host and the adult lead.',
  },
  {
    topic: 'about',
    q: 'Is this a competition team?',
    a: 'No. Eaglets shares members with a student robotics team, but campers don’t compete.',
  },
  {
    topic: 'about',
    q: 'Who teaches the sessions?',
    a: 'High school students teach the sessions, design the kit and write the curriculum. The host site provides adult oversight.',
  },
  {
    topic: 'about',
    q: 'What will my child learn?',
    a: 'Campers start with electricity, circuits, resistors and breadboards. They build the robot, then program it to drive a set distance, draw with a marker and use its distance sensor to turn in a maze.',
  },
  {
    topic: 'logistics',
    q: 'What happens after I register?',
    a: 'The program contact sends a confirmation with the location and anything to bring. Submitting the form doesn’t guarantee a spot. If the program is full, we’ll let you know and offer you a place on the waitlist.',
  },
];

export const FAQ_TOPICS = [
  { key: 'eligibility', label: 'Eligibility' },
  { key: 'logistics', label: 'Dates and equipment' },
  { key: 'cost', label: 'Cost' },
  { key: 'support', label: 'Support and supervision' },
  { key: 'about', label: 'About Eaglets' },
] as const;

/** The subset shown on the programs landing page. */
export const PROGRAM_FAQ = GLOBAL_FAQ.filter((f) =>
  ['eligibility', 'logistics', 'cost', 'support'].includes(f.topic)
);
