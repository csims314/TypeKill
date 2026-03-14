import { Game } from './game/Game';

const LOGICAL_WIDTH = 960;
const LOGICAL_HEIGHT = 540;

const canvas = document.getElementById('game') as HTMLCanvasElement;
canvas.width = LOGICAL_WIDTH;
canvas.height = LOGICAL_HEIGHT;

function resize() {
  const scaleX = window.innerWidth / LOGICAL_WIDTH;
  const scaleY = window.innerHeight / LOGICAL_HEIGHT;
  const scale = Math.min(scaleX, scaleY);
  canvas.style.width = `${LOGICAL_WIDTH * scale}px`;
  canvas.style.height = `${LOGICAL_HEIGHT * scale}px`;
}

window.addEventListener('resize', resize);
resize();

const game = new Game(canvas);
game.start();
