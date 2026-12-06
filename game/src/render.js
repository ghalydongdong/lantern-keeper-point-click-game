// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the backdrop
// colour. Everything is painted with canvas shapes and gradients: a cottage interior at
// dusk, Mira the lantern keeper, three glowing hotspots, a dialogue bar and an inventory
// strip. Text that holds a number is rebuilt only when the number changes, so a frame
// allocates nothing.
import { FIELD, FONT, FONT_UI, LANTERNS, MIRA, PALETTE } from './config.js';
import { HOTSPOTS, WIN_LINE } from './story.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const LIFE_R = 11;
const LIFE_GAP = 10;

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('Score ');
  const finalLabel = cachedLabel('Final score ');
  const bestLabel = cachedLabel('Best ');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  /** Convert a client (page) point to logical playfield coordinates. */
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * FIELD.width;
    const y = ((clientY - rect.top) / rect.height) * FIELD.height;
    return { x, y, inside: x >= 0 && x <= FIELD.width && y >= 0 && y <= FIELD.height };
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, font) {
    const key = `${size}|${font ?? FONT_UI}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font ?? FONT_UI}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function roundRect(x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  function drawWall() {
    const grad = context.createLinearGradient(0, 0, 0, FIELD.floorY);
    grad.addColorStop(0, PALETTE.wall);
    grad.addColorStop(1, PALETTE.wallDark);
    context.fillStyle = grad;
    context.fillRect(0, 0, FIELD.width, FIELD.floorY);
    // Timber beams.
    context.fillStyle = PALETTE.beam;
    context.fillRect(0, 0, FIELD.width, 18);
    context.fillRect(0, 210, FIELD.width, 14);
    context.fillRect(420, 0, 16, FIELD.floorY);
    context.fillRect(880, 0, 16, FIELD.floorY);
    // Floor.
    const floorGrad = context.createLinearGradient(0, FIELD.floorY, 0, FIELD.height);
    floorGrad.addColorStop(0, PALETTE.floor);
    floorGrad.addColorStop(1, PALETTE.floorDark);
    context.fillStyle = floorGrad;
    context.fillRect(0, FIELD.floorY, FIELD.width, FIELD.height - FIELD.floorY);
    context.strokeStyle = 'rgba(0,0,0,0.25)';
    context.lineWidth = 2;
    for (let y = FIELD.floorY + 22; y < FIELD.height; y += 26) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(FIELD.width, y);
      context.stroke();
    }
  }

  function drawWindow(time) {
    const cx = 640;
    const cy = 130;
    const r = 78;
    context.save();
    context.beginPath();
    context.arc(cx, cy, r, 0, Math.PI * 2);
    context.clip();
    const sky = context.createLinearGradient(cx, cy - r, cx, cy + r);
    sky.addColorStop(0, '#0a1226');
    sky.addColorStop(1, PALETTE.night);
    context.fillStyle = sky;
    context.fillRect(cx - r, cy - r, r * 2, r * 2);
    // Stars.
    context.fillStyle = '#dfe8ff';
    const stars = [[600, 80], [660, 70], [690, 110], [585, 120], [640, 95], [675, 145], [605, 155]];
    for (const [sx, sy] of stars) {
      context.beginPath();
      context.arc(sx, sy, 2, 0, Math.PI * 2);
      context.fill();
    }
    // Moon.
    context.fillStyle = PALETTE.moon;
    context.beginPath();
    context.arc(cx + 18, cy - 22, 24, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.night;
    context.beginPath();
    context.arc(cx + 26, cy - 28, 20, 0, Math.PI * 2);
    context.fill();
    context.restore();
    // Frame and crossbars.
    context.strokeStyle = PALETTE.beam;
    context.lineWidth = 10;
    context.beginPath();
    context.arc(cx, cy, r, 0, Math.PI * 2);
    context.stroke();
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(cx - r, cy);
    context.lineTo(cx + r, cy);
    context.moveTo(cx, cy - r);
    context.lineTo(cx, cy + r);
    context.stroke();
    // Moonlight spill on the floor.
    const spill = context.createRadialGradient(cx, 560, 10, cx, 560, 190);
    spill.addColorStop(0, 'rgba(180,200,255,0.20)');
    spill.addColorStop(1, 'rgba(180,200,255,0)');
    context.fillStyle = spill;
    context.beginPath();
    context.ellipse(cx, 600, 190, 60, 0, 0, Math.PI * 2);
    context.fill();
  }

  function drawFireplace(time) {
    const x = 60;
    const y = 300;
    const w = 190;
    const h = 300;
    context.fillStyle = PALETTE.stone;
    context.fillRect(x, y, w, h);
    context.fillStyle = PALETTE.stoneDark;
    context.fillRect(x, y, w, 16);
    context.fillRect(x, y, 16, h);
    context.fillRect(x + w - 16, y, 16, h);
    // Firebox.
    context.fillStyle = '#1a0d06';
    roundRect(x + 34, y + 90, w - 68, h - 110, 40);
    context.fill();
    // Flames, flickering with time.
    const flick = 1 + 0.12 * Math.sin(time * 6) + 0.06 * Math.sin(time * 13);
    const glow = context.createRadialGradient(x + w / 2, y + 190, 8, x + w / 2, y + 190, 110 * flick);
    glow.addColorStop(0, 'rgba(255,210,60,0.85)');
    glow.addColorStop(0.5, 'rgba(255,154,60,0.45)');
    glow.addColorStop(1, 'rgba(255,154,60,0)');
    context.fillStyle = glow;
    context.beginPath();
    context.arc(x + w / 2, y + 190, 110 * flick, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.fire;
    context.beginPath();
    context.moveTo(x + w / 2 - 34, y + 260);
    context.quadraticCurveTo(x + w / 2 - 40, y + 190, x + w / 2, y + 150 * flick);
    context.quadraticCurveTo(x + w / 2 + 40, y + 190, x + w / 2 + 34, y + 260);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.fireCore;
    context.beginPath();
    context.moveTo(x + w / 2 - 18, y + 260);
    context.quadraticCurveTo(x + w / 2 - 20, y + 215, x + w / 2, y + 195);
    context.quadraticCurveTo(x + w / 2 + 20, y + 215, x + w / 2 + 18, y + 260);
    context.closePath();
    context.fill();
    // Logs.
    context.fillStyle = '#3a2410';
    context.fillRect(x + 52, y + 252, w - 104, 12);
    // Mantel: a small candle and a framed picture.
    context.fillStyle = PALETTE.beam;
    context.fillRect(x - 8, y - 14, w + 16, 16);
    context.fillStyle = PALETTE.parchment;
    context.fillRect(x + 30, y - 78, 52, 62);
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 3;
    context.strokeRect(x + 30, y - 78, 52, 62);
    context.fillStyle = PALETTE.fire;
    context.beginPath();
    context.arc(x + 56, y - 47, 12, 0, Math.PI * 2);
    context.fill();
  }

  function drawTable() {
    // Wooden table with a candle and the old map.
    context.fillStyle = '#4a2f16';
    context.fillRect(620, 500, 200, 18);
    context.fillRect(640, 518, 14, 82);
    context.fillRect(786, 518, 14, 82);
    // Map parchment.
    context.save();
    context.translate(700, 470);
    context.rotate(-0.06);
    context.fillStyle = PALETTE.parchment;
    context.fillRect(-52, -34, 104, 68);
    context.strokeStyle = PALETTE.parchmentDark;
    context.lineWidth = 2;
    context.strokeRect(-52, -34, 104, 68);
    context.strokeStyle = '#7a5a2e';
    context.beginPath();
    context.moveTo(-38, 12);
    context.quadraticCurveTo(0, -18, 38, 8);
    context.moveTo(-30, -18);
    context.lineTo(30, 20);
    context.stroke();
    context.fillStyle = '#a03a30';
    context.beginPath();
    context.arc(38, 8, 6, 0, Math.PI * 2);
    context.fill();
    context.restore();
    // Candle.
    context.fillStyle = '#f5ead0';
    context.fillRect(792, 452, 12, 34);
    context.fillStyle = PALETTE.fire;
    context.beginPath();
    context.arc(798, 446, 6, 0, Math.PI * 2);
    context.fill();
    const candleGlow = context.createRadialGradient(798, 446, 4, 798, 446, 46);
    candleGlow.addColorStop(0, 'rgba(255,210,60,0.5)');
    candleGlow.addColorStop(1, 'rgba(255,210,60,0)');
    context.fillStyle = candleGlow;
    context.beginPath();
    context.arc(798, 446, 46, 0, Math.PI * 2);
    context.fill();
  }

  function drawDoor(state, time) {
    const x = 1010;
    const y = 250;
    const w = 160;
    const h = 350;
    context.fillStyle = PALETTE.beam;
    roundRect(x - 10, y - 10, w + 20, h + 10, 70);
    context.fill();
    if (state.doorOpen) {
      const open = context.createLinearGradient(x, y, x + w, y + h);
      open.addColorStop(0, '#ffd23c');
      open.addColorStop(1, '#ff9a3c');
      context.fillStyle = open;
      roundRect(x, y, w, h, 60);
      context.fill();
      context.fillStyle = 'rgba(255,255,255,0.55)';
      context.beginPath();
      context.moveTo(x + 30, y + h);
      context.lineTo(x + w - 30, y + h);
      context.lineTo(x + w + 40, y + h + 60);
      context.lineTo(x - 40, y + h + 60);
      context.closePath();
      context.fill();
      return;
    }
    context.fillStyle = PALETTE.door;
    roundRect(x, y, w, h, 60);
    context.fill();
    context.strokeStyle = PALETTE.doorDark;
    context.lineWidth = 4;
    for (const ly of [y + 90, y + 200, y + 300]) {
      context.beginPath();
      context.moveTo(x + 8, ly);
      context.lineTo(x + w - 8, ly);
      context.stroke();
    }
    context.strokeStyle = '#2b2b2b';
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(x, y + 120);
    context.lineTo(x + w, y + 120);
    context.moveTo(x, y + 260);
    context.lineTo(x + w, y + 260);
    context.stroke();
    // Keyhole and handle.
    context.fillStyle = '#1a1a1a';
    context.beginPath();
    context.arc(x + w / 2, y + 190, 9, 0, Math.PI * 2);
    context.fill();
    context.fillRect(x + w / 2 - 3, y + 190, 6, 16);
    context.fillStyle = PALETTE.gold;
    context.beginPath();
    context.arc(x + w - 22, y + 190, 8, 0, Math.PI * 2);
    context.fill();
    // Locked shimmer when the player has both items.
    if (state.inventory.includes('key') && state.inventory.includes('map')) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 4);
      context.strokeStyle = `rgba(242,201,76,${0.35 + 0.45 * pulse})`;
      context.lineWidth = 5;
      roundRect(x - 4, y - 4, w + 8, h + 8, 64);
      context.stroke();
    }
  }

  function drawKeyHook(state) {
    // Iron hook on the wall beside the fireplace; the brass key hangs from it.
    const x = 205;
    const y = 300;
    context.strokeStyle = '#222';
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(x, 268);
    context.lineTo(x, 292);
    context.arc(x + 8, 292, 8, Math.PI, 0, false);
    context.stroke();
    if (!state.inventory.includes('key')) drawKey(x + 8, y + 14, 1);
  }

  function drawKey(x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.rotate(0.5);
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 5;
    context.beginPath();
    context.arc(0, -12, 9, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.moveTo(0, -3);
    context.lineTo(0, 26);
    context.moveTo(0, 14);
    context.lineTo(10, 14);
    context.moveTo(0, 22);
    context.lineTo(10, 22);
    context.stroke();
    context.restore();
  }

  function drawMapIcon(x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.fillStyle = PALETTE.parchment;
    context.fillRect(-16, -12, 32, 24);
    context.strokeStyle = PALETTE.parchmentDark;
    context.lineWidth = 2;
    context.strokeRect(-16, -12, 32, 24);
    context.strokeStyle = '#7a5a2e';
    context.beginPath();
    context.moveTo(-10, 5);
    context.quadraticCurveTo(0, -7, 10, 3);
    context.stroke();
    context.fillStyle = '#a03a30';
    context.beginPath();
    context.arc(10, 3, 2.5, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawRug() {
    context.fillStyle = '#7a2e2e';
    context.beginPath();
    context.ellipse(640, 640, 260, 42, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 3;
    context.beginPath();
    context.ellipse(640, 640, 220, 32, 0, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.ellipse(640, 640, 120, 18, 0, 0, Math.PI * 2);
    context.stroke();
  }

  function drawMira(state, time) {
    const mira = state.mira;
    const x = mira.x;
    const groundY = mira.y;
    const h = MIRA.height;
    const bob = mira.walking ? Math.sin(time * 12) * 3 : Math.sin(time * 2) * 1.5;
    const top = groundY - h + bob;
    // Shadow.
    context.fillStyle = 'rgba(0,0,0,0.35)';
    context.beginPath();
    context.ellipse(x, groundY + 4, 34, 8, 0, 0, Math.PI * 2);
    context.fill();
    // Cloak.
    context.fillStyle = PALETTE.cloak;
    context.beginPath();
    context.moveTo(x - 26, groundY);
    context.quadraticCurveTo(x - 30, top + 50, x - 14, top + 18);
    context.lineTo(x + 14, top + 18);
    context.quadraticCurveTo(x + 30, top + 50, x + 26, groundY);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.cloakDark;
    context.beginPath();
    context.moveTo(x - 26, groundY);
    context.lineTo(x - 14, top + 18);
    context.lineTo(x - 6, top + 40);
    context.lineTo(x - 12, groundY);
    context.closePath();
    context.fill();
    // Hood and face.
    context.fillStyle = PALETTE.cloakDark;
    context.beginPath();
    context.arc(x, top + 14, 20, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.skin;
    context.beginPath();
    context.arc(x + mira.facing * 4, top + 16, 12, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#1a1a1a';
    context.beginPath();
    context.arc(x + mira.facing * 8, top + 13, 2, 0, Math.PI * 2);
    context.fill();
    // Lantern in hand, swinging gently.
    const swing = Math.sin(time * 2) * 4;
    const lx = x + mira.facing * 30 + swing;
    const ly = top + 78;
    context.strokeStyle = '#2b2b2b';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x + mira.facing * 18, top + 60);
    context.lineTo(lx, ly);
    context.stroke();
    const lanternGlow = context.createRadialGradient(lx, ly, 2, lx, ly, 44);
    lanternGlow.addColorStop(0, 'rgba(255,210,60,0.75)');
    lanternGlow.addColorStop(1, 'rgba(255,210,60,0)');
    context.fillStyle = lanternGlow;
    context.beginPath();
    context.arc(lx, ly, 44, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#2b2b2b';
    roundRect(lx - 8, ly - 12, 16, 24, 4);
    context.fill();
    context.fillStyle = PALETTE.fireCore;
    context.beginPath();
    context.arc(lx, ly, 6, 0, Math.PI * 2);
    context.fill();
  }

  function drawFireflies(state, time) {
    for (const fly of state.fireflies) {
      const alpha = 0.35 + 0.4 * Math.abs(Math.sin(time * 1.5 + fly.phase));
      context.fillStyle = `rgba(255,220,120,${alpha.toFixed(2)})`;
      context.beginPath();
      context.arc(fly.x + Math.sin(time + fly.phase) * 8, fly.y + Math.cos(time * 0.7 + fly.phase) * 6, fly.size, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawHotspotMarkers(state, time) {
    for (const spot of HOTSPOTS) {
      if (spot.id === 'key' && state.inventory.includes('key')) continue;
      if (spot.id === 'map' && state.inventory.includes('map')) continue;
      const pulse = 0.5 + 0.5 * Math.sin(time * 3 + spot.x);
      const isHover = state.hoverId === spot.id;
      const r = spot.radius * (0.55 + 0.08 * pulse) + (isHover ? 8 : 0);
      context.strokeStyle = isHover ? '#ffe9a8' : `rgba(242,201,76,${0.55 + 0.4 * pulse})`;
      context.lineWidth = isHover ? 4 : 3;
      context.setLineDash([8, 6]);
      context.beginPath();
      context.arc(spot.x, spot.y, r, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
      // Sparkle marker.
      context.fillStyle = PALETTE.gold;
      context.font = '20px Georgia, serif';
      context.textAlign = 'center';
      context.fillText('✦', spot.x, spot.y - r - 6);
      if (isHover) {
        context.font = 'bold 20px system-ui, sans-serif';
        const label = spot.label;
        const w = context.measureText(label).width + 24;
        context.fillStyle = 'rgba(20,14,8,0.9)';
        roundRect(spot.x - w / 2, spot.y - r - 44, w, 30, 8);
        context.fill();
        context.fillStyle = PALETTE.text;
        context.fillText(label, spot.x, spot.y - r - 22);
      }
    }
  }

  function drawHud(state) {
    // Top bar: one line — scene name and night timer left, score centre, lanterns right.
    context.fillStyle = 'rgba(13,10,20,0.72)';
    context.fillRect(0, 0, FIELD.width, 56);
    const minutes = Math.floor(state.timeLeft / 60);
    const seconds = Math.floor(state.timeLeft % 60);
    const timeText = `Scene 1 — The Cottage · Night falls in ${minutes}:${String(seconds).padStart(2, '0')}`;
    text(timeText, 24, 20, 22, state.timeLeft < 30 ? PALETTE.danger : PALETTE.text, 'left', FONT_UI);
    text(scoreLabel(state.score), FIELD.width / 2, 20, 28, PALETTE.text, 'center', FONT_UI);
    // Lanterns (lives) top right.
    const firstX = FIELD.width - 24 - LANTERNS * (LIFE_R * 2 + LIFE_GAP) + LIFE_GAP;
    text('Lanterns', firstX - 12, 20, 24, PALETTE.text, 'right', FONT_UI);
    for (let i = 0; i < LANTERNS; i += 1) {
      const cx = firstX + i * (LIFE_R * 2 + LIFE_GAP) + LIFE_R;
      if (i < state.lanterns) {
        const glow = context.createRadialGradient(cx, 34, 2, cx, 34, LIFE_R + 8);
        glow.addColorStop(0, 'rgba(255,210,60,0.9)');
        glow.addColorStop(1, 'rgba(255,210,60,0)');
        context.fillStyle = glow;
        context.beginPath();
        context.arc(cx, 34, LIFE_R + 8, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = PALETTE.fireCore;
      } else {
        context.fillStyle = '#3a3230';
      }
      context.beginPath();
      context.arc(cx, 34, LIFE_R, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = '#2b2b2b';
      context.lineWidth = 2;
      context.stroke();
    }
  }

  function drawDialogue(state) {
    const y = 566;
    context.fillStyle = 'rgba(28,20,16,0.92)';
    roundRect(24, y, FIELD.width - 48, 52, 10);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    roundRect(24, y, FIELD.width - 48, 52, 10);
    context.stroke();
    text(state.dialogue, 44, y + 34, 21, PALETTE.text, 'left', FONT);
  }

  function drawInventory(state) {
    const y = 630;
    const h = 66;
    context.fillStyle = 'rgba(28,20,16,0.92)';
    roundRect(24, y, FIELD.width - 48, h, 10);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    roundRect(24, y, FIELD.width - 48, h, 10);
    context.stroke();
    text('Inventory', 44, y + 42, 20, PALETTE.muted, 'left', FONT_UI);
    const slots = [
      { id: 'key', label: 'Brass Key' },
      { id: 'map', label: 'Old Map' },
    ];
    slots.forEach((slot, index) => {
      const sx = 200 + index * 190;
      const sy = y + 10;
      context.fillStyle = state.inventory.includes(slot.id) ? '#3a2c18' : 'rgba(255,255,255,0.06)';
      roundRect(sx, sy, 170, 46, 8);
      context.fill();
      context.strokeStyle = state.inventory.includes(slot.id) ? PALETTE.gold : '#555';
      context.lineWidth = 2;
      roundRect(sx, sy, 170, 46, 8);
      context.stroke();
      if (state.inventory.includes(slot.id)) {
        if (slot.id === 'key') drawKey(sx + 30, sy + 23, 0.7);
        else drawMapIcon(sx + 30, sy + 23, 0.9);
        text(slot.label, sx + 56, sy + 30, 18, PALETTE.text, 'left', FONT_UI);
      } else {
        text('— empty —', sx + 56, sy + 30, 18, PALETTE.muted, 'left', FONT_UI);
      }
    });
    text('Click a glowing hotspot — Mira walks over and uses it. Keys 1-3 work too.', 600, y + 42, 17, PALETTE.muted, 'left', FONT_UI);
  }

  function drawPanel(title, lines, prompt, best) {
    const width = 640;
    const height = 150 + lines.length * 36 + 70;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2 - 20;
    context.fillStyle = 'rgba(13,10,20,0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    roundRect(x, y, width, height, 14);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    roundRect(x, y, width, height, 14);
    context.stroke();
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 72, 44, PALETTE.text, 'center', FONT);
    lines.forEach((line, index) => {
      text(line, FIELD.width / 2, y + 122 + index * 36, 21, PALETTE.muted, 'center', FONT);
    });
    if (best !== null && best !== undefined) text(bestLabel(best), FIELD.width / 2, y + 122 + lines.length * 36, 21, PALETTE.gold, 'center', FONT_UI);
    text(prompt, FIELD.width / 2, y + height - 32, 22, PALETTE.gold, 'center', FONT_UI);
  }

  function drawScene(state, time) {
    drawWall();
    drawWindow(time);
    drawFireplace(time);
    drawTable();
    drawDoor(state, time);
    drawKeyHook(state);
    drawRug();
    drawFireflies(state, time);
    drawMira(state, time);
    drawHotspotMarkers(state, time);
  }

  /** Paint one frame: the scene, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best) {
    const time = state.elapsed;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    context.textBaseline = 'top';
    drawScene(state, time);
    if (screen === SCREEN_TITLE) {
      drawPanel(
        'The Lantern Keeper',
        ['A point-and-click tale in one cottage, one night.', 'Find the brass key and the old map, then open the cellar door.', 'Click a glowing hotspot — Mira walks over and uses it.'],
        'Click or press Space to begin',
        best,
      );
      return;
    }
    drawHud(state);
    drawDialogue(state);
    drawInventory(state);
    if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', ['The night waits for you.'], 'Press P to resume', null);
    } else if (screen === SCREEN_OVER) {
      if (state.won) {
        drawPanel('The Cellar Opens', [WIN_LINE, finalLabel(state.score)], 'Click or press Space to play again', best);
      } else {
        drawPanel('The Night Wins', [state.loseLine, finalLabel(state.score)], 'Click or press Space to try again', best);
      }
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical };
}
