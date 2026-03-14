import { Renderer } from './Renderer';
import { randomRange } from '../utils/helpers';

export class ScreenEffects {
  private shakeTimer: number = 0;
  private shakeIntensity: number = 0;
  shakeOffsetX: number = 0;
  shakeOffsetY: number = 0;

  private flashTimer: number = 0;
  private flashColor: string = '#ff0000';
  private flashMaxDuration: number = 0;

  update(dt: number) {
    // Shake
    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      this.shakeOffsetX = randomRange(-this.shakeIntensity, this.shakeIntensity);
      this.shakeOffsetY = randomRange(-this.shakeIntensity, this.shakeIntensity);
    } else {
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
    }

    // Flash
    if (this.flashTimer > 0) {
      this.flashTimer -= dt;
    }
  }

  render(r: Renderer) {
    if (this.flashTimer > 0) {
      const alpha = (this.flashTimer / this.flashMaxDuration) * 0.3;
      r.ctx.save();
      r.ctx.globalAlpha = alpha;
      r.drawRect(0, 0, r.width, r.height, this.flashColor);
      r.ctx.restore();
    }
  }

  shake(duration: number = 0.15, intensity: number = 4) {
    this.shakeTimer = duration;
    this.shakeIntensity = intensity;
  }

  flash(color: string = '#ff0000', duration: number = 0.2) {
    this.flashTimer = duration;
    this.flashMaxDuration = duration;
    this.flashColor = color;
  }
}
