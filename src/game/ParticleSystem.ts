import { Renderer } from './Renderer';
import { randomRange } from '../utils/helpers';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const POOL_SIZE = 200;

export class ParticleSystem {
  private particles: Particle[] = [];

  update(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 200 * dt; // Gravity
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(r: Renderer) {
    const ctx = r.ctx;
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      r.drawRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size, p.color);
      ctx.restore();
    }
  }

  emit(x: number, y: number, count: number, options: {
    color?: string;
    colors?: string[];
    speedMin?: number;
    speedMax?: number;
    sizeMin?: number;
    sizeMax?: number;
    lifeMin?: number;
    lifeMax?: number;
    directionAngle?: number;
    directionSpread?: number;
    gravity?: boolean;
  } = {}) {
    if (this.particles.length >= POOL_SIZE) return;

    const {
      colors = [options.color || '#ff4444'],
      speedMin = 50,
      speedMax = 150,
      sizeMin = 2,
      sizeMax = 5,
      lifeMin = 0.3,
      lifeMax = 0.7,
      directionAngle = 0,
      directionSpread = Math.PI * 2,
    } = options;

    for (let i = 0; i < count && this.particles.length < POOL_SIZE; i++) {
      const angle = directionAngle + randomRange(-directionSpread / 2, directionSpread / 2);
      const speed = randomRange(speedMin, speedMax);
      const life = randomRange(lifeMin, lifeMax);
      const color = colors[Math.floor(Math.random() * colors.length)];

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        color,
        size: randomRange(sizeMin, sizeMax),
      });
    }
  }

  // Convenience methods for specific effects
  zombieDeath(x: number, y: number) {
    this.emit(x, y, 18, {
      colors: ['#8b0000', '#a52a2a', '#4a1a1a', '#ff3333', '#cc0000'],
      speedMin: 80,
      speedMax: 200,
      sizeMin: 3,
      sizeMax: 7,
      lifeMin: 0.4,
      lifeMax: 0.8,
    });
  }

  muzzleFlash(fromX: number, fromY: number, toX: number, toY: number) {
    const angle = Math.atan2(toY - fromY, toX - fromX);
    this.emit(fromX, fromY, 6, {
      colors: ['#ffff00', '#ffaa00', '#ffffff'],
      speedMin: 300,
      speedMax: 500,
      sizeMin: 2,
      sizeMax: 4,
      lifeMin: 0.1,
      lifeMax: 0.2,
      directionAngle: angle,
      directionSpread: 0.3,
    });
  }

  correctLetter(x: number, y: number) {
    this.emit(x, y, 3, {
      colors: ['#44ff44', '#22cc22'],
      speedMin: 30,
      speedMax: 60,
      sizeMin: 2,
      sizeMax: 3,
      lifeMin: 0.2,
      lifeMax: 0.4,
      directionAngle: -Math.PI / 2,
      directionSpread: Math.PI / 3,
    });
  }
}
