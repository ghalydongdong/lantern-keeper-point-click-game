// The game's rules and state, with no drawing and no browser in it: Mira's walk, the
// inventory, the score, the lanterns (lives), the night timer, and the cellar door.
// step() advances one fixed step and returns what happened as bit flags, so the caller can
// react without the world knowing about screens or sound.
import {
  FIELD, LANTERNS, MIRA, NIGHT_SECONDS, POINTS_DOOR, POINTS_ITEM,
  POINTS_LANTERN_BONUS, STEP, WALK_SPEED,
} from './config.js';
import { HOTSPOTS, HOTSPOT_DOOR, INTRO_LINE, LOSE_DARK_LINE, LOSE_LANTERN_LINE, WIN_LINE } from './story.js';

export const EVENT_ITEM = 1;
export const EVENT_LOCKED = 2;
export const EVENT_WIN = 4;
export const EVENT_OVER = 8;

export function createWorld(random) {
  const state = {
    score: 0,
    lanterns: LANTERNS,
    timeLeft: NIGHT_SECONDS,
    elapsed: 0,
    inventory: [],
    mira: { x: MIRA.x, y: MIRA.y, targetX: MIRA.x, walking: false, facing: 1 },
    dialogue: INTRO_LINE,
    hoverId: null,
    selectedId: null,
    pendingId: null,
    doorOpen: false,
    won: false,
    lost: false,
    loseLine: '',
    fireflies: [],
  };

  function reset() {
    state.score = 0;
    state.lanterns = LANTERNS;
    state.timeLeft = NIGHT_SECONDS;
    state.elapsed = 0;
    state.inventory = [];
    state.mira.x = MIRA.x;
    state.mira.targetX = MIRA.x;
    state.mira.walking = false;
    state.mira.facing = 1;
    state.dialogue = INTRO_LINE;
    state.hoverId = null;
    state.selectedId = null;
    state.pendingId = null;
    state.doorOpen = false;
    state.won = false;
    state.lost = false;
    state.loseLine = '';
    state.fireflies = [];
    for (let i = 0; i < 26; i += 1) {
      state.fireflies.push({
        x: 60 + random() * (FIELD.width - 120),
        y: 90 + random() * 420,
        phase: random() * Math.PI * 2,
        size: 1.5 + random() * 2,
      });
    }
  }

  function hotspotAt(x, y) {
    for (const spot of HOTSPOTS) {
      const dx = x - spot.x;
      const dy = y - spot.y;
      if (dx * dx + dy * dy <= spot.radius * spot.radius) return spot;
    }
    return null;
  }

  /** A click on the scene: walk to the hotspot, then use it on arrival. */
  function clickAt(x, y) {
    const spot = hotspotAt(x, y);
    if (!spot) return null;
    state.selectedId = spot.id;
    state.pendingId = spot.id;
    state.mira.targetX = spot.groundX;
    state.mira.walking = true;
    return spot;
  }

  function useHotspot(spot) {
    if (spot.id === HOTSPOT_DOOR) {
      const hasKey = state.inventory.includes('key');
      const hasMap = state.inventory.includes('map');
      if (hasKey && hasMap) {
        state.doorOpen = true;
        state.won = true;
        state.score += POINTS_DOOR + state.lanterns * POINTS_LANTERN_BONUS;
        state.dialogue = WIN_LINE;
        return EVENT_WIN | EVENT_OVER;
      }
      state.dialogue = spot.lockedLine;
      state.lanterns -= 1;
      if (state.lanterns <= 0) {
        state.lost = true;
        state.loseLine = LOSE_LANTERN_LINE;
        return EVENT_LOCKED | EVENT_OVER;
      }
      return EVENT_LOCKED;
    }
    const item = spot.id;
    if (state.inventory.includes(item)) {
      state.dialogue = spot.alreadyLine;
      return 0;
    }
    state.inventory.push(item);
    state.score += POINTS_ITEM;
    state.dialogue = spot.takeLine;
    return EVENT_ITEM;
  }

  /**
   * One fixed step. `active` false means the title screen's backdrop: time passes for the
   * flames and fireflies, but the night timer does not run and nobody walks.
   */
  function step(dt, active = true) {
    let events = 0;
    state.elapsed += dt;
    if (!active) return events;
    if (state.timeLeft > 0) {
      state.timeLeft = Math.max(0, state.timeLeft - dt);
      if (state.timeLeft === 0 && !state.won) {
        state.lost = true;
        state.loseLine = LOSE_DARK_LINE;
        return EVENT_OVER;
      }
    }
    const mira = state.mira;
    if (mira.walking) {
      const dx = mira.targetX - mira.x;
      const stepSize = WALK_SPEED * dt;
      if (Math.abs(dx) <= stepSize) {
        mira.x = mira.targetX;
        mira.walking = false;
        if (state.pendingId) {
          const spot = HOTSPOTS.find((s) => s.id === state.pendingId);
          state.pendingId = null;
          if (spot) events |= useHotspot(spot);
        }
      } else {
        mira.x += Math.sign(dx) * stepSize;
        mira.facing = Math.sign(dx);
      }
    }
    return events;
  }

  reset();
  return { state, reset, step, clickAt, hotspotAt, useHotspot };
}
