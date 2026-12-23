// Merges the content packs per segment (text the code looks up AFTER Jev chooses the segment).
import base from './seg-base.mjs';
import a from './seg-a.mjs';
import b from './seg-b.mjs';
import c from './seg-c.mjs';
import dallas from './seg-dallas.mjs';
import { SEGMENTS } from './library.mjs';

const all = { ...base, ...a, ...b, ...c, ...dallas };
export const PACKS = Object.fromEntries(SEGMENTS.map((s) => [s.id, all[s.id] || all.other]));
export const MISSING = SEGMENTS.map((s) => s.id).filter((id) => !all[id]);
