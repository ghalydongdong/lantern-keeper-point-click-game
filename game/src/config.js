// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, floorY: 600 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds of night left when play starts; the night ends the game when it runs out. */
export const NIGHT_SECONDS = 180;

export const LANTERNS = 3;
export const POINTS_ITEM = 50;
export const POINTS_DOOR = 100;
export const POINTS_LANTERN_BONUS = 25;
export const WALK_SPEED = 280;

/** Where Mira stands and walks: along the cottage floor. */
export const MIRA = { x: 340, y: 600, height: 150, width: 64 };

export const PALETTE = {
  backdrop: '#0d0a14',
  wall: '#4a3423',
  wallDark: '#3a2818',
  floor: '#5d4126',
  floorDark: '#4a331d',
  beam: '#2e1f10',
  stone: '#6d6a72',
  stoneDark: '#54515a',
  fire: '#ff9a3c',
  fireCore: '#ffd23c',
  night: '#101a33',
  moon: '#f4ead0',
  gold: '#f2c94c',
  parchment: '#e8d9a8',
  parchmentDark: '#c9b078',
  door: '#6b4423',
  doorDark: '#4e3018',
  cloak: '#3d5a80',
  cloakDark: '#2c4361',
  skin: '#e8b98a',
  panel: '#1c1410',
  panelEdge: '#8a6a3f',
  text: '#f5ead0',
  muted: '#b8a88a',
  danger: '#e5534b',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'lantern-keeper.best';
