// The screenshot scenes behind ?shot=start|play|solve|end. Each one plays the real rules
// forward from a fresh world, or stages a real mid-game state, so the frame is what a short
// game really looks like and the same seed always gives the same frame.
import { STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { HOTSPOTS, HOTSPOT_DOOR } from './story.js';

const START_SECONDS = 2;

/** Walk Mira to a hotspot and use it, stepping the world until she arrives. */
function walkAndUse(world, spotId) {
  const spot = HOTSPOTS.find((s) => s.id === spotId);
  world.clickAt(spot.x, spot.y);
  for (let index = 0; index < 600; index += 1) {
    if (world.step(STEP, true) & EVENT_OVER) break;
    if (!world.state.mira.walking && !world.state.pendingId) break;
  }
}

/**
 * Set `world` to the named scene (start, play, solve or end; any other name is start) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'solve' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    walkAndUse(world, 'key');
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'solve') {
    walkAndUse(world, 'key');
    walkAndUse(world, 'map');
    // Walk Mira to the door WITHOUT using it, so the shot stays in play: both items
    // collected, the door glowing, ready to open. (clickAt would open it at once.)
    const door = HOTSPOTS.find((s) => s.id === HOTSPOT_DOOR);
    world.state.mira.targetX = door.groundX;
    world.state.mira.walking = true;
    for (let index = 0; index < 600; index += 1) {
      world.step(STEP, true);
      if (!world.state.mira.walking) break;
    }
    return { screen: SCREEN_PLAY, best: 100 };
  }
  // end: play the whole game through to the win.
  walkAndUse(world, 'key');
  walkAndUse(world, 'map');
  walkAndUse(world, 'door');
  const over = world.state.won;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
