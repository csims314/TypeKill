import { Renderer } from './Renderer';

export interface Zombie {
  id: number;
  x: number;
  y: number;
  speed: number;
  word: string;
  typedIndex: number;
  isActive: boolean;
  isDead: boolean;
  deathTimer: number;
  animFrame: number;
  animTimer: number;
  lane: number;
}

let nextId = 0;

export function createZombie(word: string, speed: number, lane: number, laneY: number): Zombie {
  return {
    id: nextId++,
    x: 980,
    y: laneY,
    speed,
    word,
    typedIndex: 0,
    isActive: false,
    isDead: false,
    deathTimer: 0,
    animFrame: 0,
    animTimer: 0,
    lane,
  };
}

export function updateZombie(z: Zombie, dt: number): void {
  if (z.isDead) {
    z.deathTimer -= dt;
    return;
  }
  z.x -= z.speed * dt;
  z.animTimer += dt;
  if (z.animTimer >= 0.3) {
    z.animTimer -= 0.3;
    z.animFrame = (z.animFrame + 1) % 4;
  }
}

const ZOMBIE_WIDTH = 28;
const ZOMBIE_HEIGHT = 48;

export function renderZombie(z: Zombie, r: Renderer): void {
  const ctx = r.ctx;

  if (z.isDead) {
    // Death animation: fade out + scatter
    const alpha = Math.max(0, z.deathTimer / 0.4);
    ctx.save();
    ctx.globalAlpha = alpha;

    // Exploding pieces
    const spread = (1 - alpha) * 30;
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const px = z.x + Math.cos(angle) * spread;
      const py = z.y + Math.sin(angle) * spread;
      r.drawRect(px - 4, py - 4, 8, 8, '#4a1a1a');
    }

    ctx.restore();
    return;
  }

  // Shamble bob
  const bobY = Math.sin(z.animTimer * 10) * 2;
  const legOffset = z.animFrame < 2 ? 3 : -3;

  // Body
  const bodyX = z.x - ZOMBIE_WIDTH / 2;
  const bodyY = z.y - ZOMBIE_HEIGHT + bobY;

  // Legs
  r.drawRect(bodyX + 6, bodyY + 34, 6, 14, '#2d4a2d');
  r.drawRect(bodyX + 16, bodyY + 34 + legOffset, 6, 14, '#2d4a2d');

  // Torso
  r.drawRect(bodyX + 4, bodyY + 14, 20, 22, '#3a5e3a');

  // Arms (reaching forward)
  const armReach = z.animFrame % 2 === 0 ? 10 : 6;
  r.drawRect(bodyX + 22, bodyY + 16, armReach, 4, '#4a6e4a');
  r.drawRect(bodyX + 22, bodyY + 26, armReach - 2, 4, '#4a6e4a');

  // Head
  r.drawCircle(z.x, bodyY + 8, 9, '#4a6e4a');

  // Eyes (red)
  r.drawRect(z.x - 4, bodyY + 5, 3, 3, '#ff2222');
  r.drawRect(z.x + 2, bodyY + 5, 3, 3, '#ff2222');

  // Word above zombie
  const wordY = bodyY - 22;
  const word = z.word;
  const charWidth = 12;
  const totalWidth = word.length * charWidth;
  const startX = z.x - totalWidth / 2;

  // Word background
  ctx.save();
  ctx.globalAlpha = 0.7;
  r.drawRect(startX - 4, wordY - 2, totalWidth + 8, 20, '#000');
  ctx.restore();

  // Draw each character
  for (let i = 0; i < word.length; i++) {
    let color = '#888';
    if (z.isActive) {
      if (i < z.typedIndex) {
        color = '#44ff44';
      } else if (i === z.typedIndex) {
        color = '#ffffff';
      } else {
        color = '#aaaaaa';
      }
    }
    r.drawText(word[i].toUpperCase(), startX + i * charWidth, wordY, {
      font: 'bold 14px monospace',
      color,
      baseline: 'top',
    });
  }

  // Active indicator
  if (z.isActive) {
    // Underline the current letter
    const cursorX = startX + z.typedIndex * charWidth;
    const blink = Math.sin(Date.now() * 0.008) > 0;
    if (blink) {
      r.drawRect(cursorX, wordY + 16, charWidth - 2, 2, '#ffff00');
    }
  }
}

export const DANGER_X = 80;
