import { Renderer } from './Renderer';

export class Player {
  x: number = 55;
  y: number = 310;
  private shootTimer: number = 0;

  update(dt: number) {
    if (this.shootTimer > 0) {
      this.shootTimer -= dt;
    }
  }

  shoot() {
    this.shootTimer = 0.15;
  }

  render(r: Renderer) {
    const isShooting = this.shootTimer > 0;

    // Legs
    r.drawRect(this.x - 5, this.y + 20, 6, 18, '#334');
    r.drawRect(this.x + 3, this.y + 20, 6, 18, '#334');

    // Body
    r.drawRect(this.x - 8, this.y - 4, 18, 26, '#556');

    // Head
    r.drawCircle(this.x + 1, this.y - 12, 8, '#886');

    // Gun arm
    const armY = this.y + 2;
    const armLength = isShooting ? 22 : 20;
    const recoil = isShooting ? -3 : 0;
    r.drawRect(this.x + 8 + recoil, armY, armLength, 4, '#556');

    // Gun
    r.drawRect(this.x + 26 + recoil, armY - 2, 10, 6, '#333');

    // Muzzle flash
    if (isShooting) {
      r.ctx.save();
      r.ctx.globalAlpha = 0.8;
      r.drawCircle(this.x + 40, armY + 1, 6, '#ffaa00');
      r.drawCircle(this.x + 40, armY + 1, 3, '#ffffff');
      r.ctx.restore();
    }

    // Off-hand
    r.drawRect(this.x - 10, armY + 4, 8, 4, '#886');
  }
}
