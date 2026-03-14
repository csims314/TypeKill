export class Renderer {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;

  constructor(ctx: CanvasRenderingContext2D, width: number, height: number) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
  }

  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  drawRect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, w, h);
  }

  drawText(
    text: string,
    x: number,
    y: number,
    options: {
      font?: string;
      color?: string;
      align?: CanvasTextAlign;
      baseline?: CanvasTextBaseline;
      shadow?: { color: string; blur: number; offsetX?: number; offsetY?: number };
    } = {}
  ) {
    const ctx = this.ctx;
    ctx.save();
    ctx.font = options.font || '16px monospace';
    ctx.fillStyle = options.color || '#fff';
    ctx.textAlign = options.align || 'left';
    ctx.textBaseline = options.baseline || 'top';
    if (options.shadow) {
      ctx.shadowColor = options.shadow.color;
      ctx.shadowBlur = options.shadow.blur;
      ctx.shadowOffsetX = options.shadow.offsetX || 0;
      ctx.shadowOffsetY = options.shadow.offsetY || 0;
    }
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  drawProgressBar(
    x: number,
    y: number,
    w: number,
    h: number,
    progress: number,
    fgColor: string,
    bgColor: string
  ) {
    this.drawRect(x, y, w, h, bgColor);
    this.drawRect(x, y, w * Math.max(0, Math.min(1, progress)), h, fgColor);
  }

  drawCircle(x: number, y: number, radius: number, color: string) {
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fillStyle = color;
    this.ctx.fill();
  }

  drawLine(x1: number, y1: number, x2: number, y2: number, color: string, width: number = 1) {
    this.ctx.beginPath();
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x2, y2);
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = width;
    this.ctx.stroke();
  }
}
