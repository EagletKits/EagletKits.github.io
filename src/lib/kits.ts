import type { ImageMetadata } from 'astro';
import type { MediaKey } from './media';
import v1 from '../assets/kit3d/lib-v1.webp';
import v2 from '../assets/kit3d/lib-v2.webp';
import v32 from '../assets/kit3d/lib-v32.webp';
import v36 from '../assets/kit3d/lib-v36.webp';
import v4 from '../assets/kit3d/lib-v4.webp';
import v5 from '../assets/kit3d/lib-v5.webp';

/**
 * The older kits shown in 3D.
 *
 * Every statement in `text` can be checked against the photograph beside it.
 * Dates, reasons and results stay in src/content/kit-versions/ until an officer
 * publishes them.
 *
 * V4 is the Uno R3 build and V5 is the Pico build (named by Jamal, December
 * 2026). The unpublished draft in kit-versions/v4.md describes a different V4,
 * a Pico board, and needs correcting before it can publish.
 */
export interface Kit {
  /** Key into MODELS in src/kit3d/models.js. */
  id: string;
  name: string;
  photo: MediaKey;
  poster: ImageMetadata;
  text: string;
  /** Part group in the model → the name shown beside it. */
  parts: Record<string, string>;
}

export const KITS: Kit[] = [
  {
    id: 'v1',
    name: 'V1',
    photo: 'kitV1',
    poster: v1,
    text: 'The wheels are up front. A small blue controller sits on a breadboard. A 9V battery stands at the back.',
    parts: { eyes: 'Distance sensor', brain: 'Controller', bread: 'Breadboard', battery: '9V battery', switch: 'Switch', motor: 'Motor' },
  },
  {
    id: 'v2',
    name: 'V2',
    photo: 'kitV2',
    poster: v2,
    text: 'Four black posts are glued to the wooden base’s corners. A Pico sits on a circuit board marked Eaglets.',
    parts: { brain: 'Pico', eyes: 'Distance sensor', battery: '9V battery', switch: 'Switch', power: 'Voltage converter', motor: 'Motor' },
  },
  {
    id: 'v32',
    name: 'V3.2',
    photo: 'kitV32',
    poster: v32,
    text: 'A hatchling is engraved on the base. One sensor faces back, the other forward on a rainbow ribbon of wires.',
    parts: { brain: 'Pico', front: 'Front sensor', eyes: 'Rear sensor', battery: '9V battery', switch: 'Switch', light: 'Green light', motor: 'Motor' },
  },
  {
    id: 'v36',
    name: 'V3.6',
    photo: 'kitV36',
    poster: v36,
    text: 'Square holes in the engraved lid fit over the pink posts. Lift the lid to reach every wire.',
    parts: { lid: 'Lid', brain: 'Pico', front: 'Color sensor', battery: '9V battery', switch: 'Switch', light: 'Green light', motor: 'Motor' },
  },
  {
    id: 'v4',
    name: 'V4',
    photo: 'kitV4',
    poster: v4,
    text: 'The Uno R3 is wider than a Pico, so the jumper wires meet on a separate breadboard near the front.',
    parts: { lid: 'Lid', brain: 'Uno R3', bread: 'Breadboard', battery: 'Battery', switch: 'Switch', eyes: 'Distance sensor', motor: 'Motor' },
  },
  {
    id: 'v5',
    name: 'V5',
    photo: 'kitV5',
    poster: v5,
    text: 'A Pico plugs into a white carrier board. Jumper wires fit onto the pins beside it.',
    parts: { lid: 'Lid', brain: 'Pico', battery: 'Battery', switch: 'Switch', eyes: 'Distance sensor', motor: 'Motor' },
  },
];
