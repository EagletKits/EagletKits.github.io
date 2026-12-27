import { v62 } from './v62.js';
import { v1, v2, v32, v36 } from './older.js';
import { build } from './kit.js';
// Every kit takes the same (root) and returns the same rig, so any view can show any of them.
export const MODELS = { v62, v1, v2, v32, v36, v4: (root) => build(root, true), v5: (root) => build(root, false) };
