// The story data: every hotspot in the cottage, what it says, and what it gives.
// Hotspots are the three things the screenshots must show as usable.
import { FIELD } from './config.js';

export const HOTSPOT_KEY = 'key';
export const HOTSPOT_MAP = 'map';
export const HOTSPOT_DOOR = 'door';

export const HOTSPOTS = [
  {
    id: HOTSPOT_KEY,
    label: 'Brass Key',
    hint: 'A brass key, warm from the firelight.',
    x: 205,
    y: 300,
    radius: 46,
    groundX: 300,
    takeLine: 'Mira: "A brass key, warm from the firelight. Taken!"',
    alreadyLine: 'Mira: "The hook is empty now. The key is safe in my pocket."',
  },
  {
    id: HOTSPOT_MAP,
    label: 'Old Map',
    hint: 'A map, curled at the edges, pinned under a candle.',
    x: 700,
    y: 470,
    radius: 52,
    groundX: 700,
    takeLine: 'Mira: "The map marks the cellar door — \'the lantern\'s light opens it\'."',
    alreadyLine: 'Mira: "I have the map. The cellar door is the way down."',
  },
  {
    id: HOTSPOT_DOOR,
    label: 'Cellar Door',
    hint: 'An old arched door, locked, humming faintly.',
    x: 1090,
    y: 400,
    radius: 70,
    groundX: 1010,
    lockedLine: 'Mira: "Locked. The door needs the key… and the map\'s secret."',
    openLine: 'Mira: "The key turns. The map was right — the lantern\'s light opens it!"',
  },
];

export const INTRO_LINE = 'Mira: "Night is coming. The cellar lantern must be lit before dark."';
export const WIN_LINE = 'The cellar opens. Golden light climbs the stairs — Mira\'s lantern burns bright all night.';
export const LOSE_DARK_LINE = 'The night grows dark… the lantern was never lit. Try again, keeper.';
export const LOSE_LANTERN_LINE = 'The last lantern gutters out. Darkness takes the cottage… try again, keeper.';

/** Firefly / dust-mote positions, seeded so every staged shot looks the same. */
export function fireflyPositions(random, count) {
  const spots = [];
  for (let index = 0; index < count; index += 1) {
    spots.push({
      x: 60 + random() * (FIELD.width - 120),
      y: 90 + random() * 420,
      phase: random() * Math.PI * 2,
      size: 1.5 + random() * 2,
    });
  }
  return spots;
}
