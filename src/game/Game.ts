import { Renderer } from './Renderer';
import { ZombieManager } from './ZombieManager';
import { renderZombie } from './Zombie';
import { WordBank } from './WordBank';
import { ScoreManager, LevelStats } from './ScoreManager';
import { ParticleSystem } from './ParticleSystem';
import { ScreenEffects } from './ScreenEffects';
import { Player } from './Player';
import { AudioManager } from './AudioManager';
import { LEVELS, LevelConfig } from '../data/levels';

type GameState = 'menu' | 'playing' | 'level_complete' | 'game_over';

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer: Renderer;
  private state: GameState = 'menu';
  private lastTime: number = 0;

  // Systems
  private zombieManager = new ZombieManager();
  private wordBank = new WordBank();
  private scoreManager = new ScoreManager();
  private particles = new ParticleSystem();
  private screenEffects = new ScreenEffects();
  private player = new Player();
  private audio = new AudioManager();

  // Game state
  private lives: number = 3;
  private currentLevel: number = 0;
  private levelConfig: LevelConfig = LEVELS[0];
  private levelStats: LevelStats | null = null;
  private totalScore: number = 0;

  // UI state
  private menuBlink: number = 0;
  private comboPopup: { text: string; timer: number; y: number } | null = null;
  private missFlashTimer: number = 0;

  // Background buildings (generated once)
  private buildings: { x: number; w: number; h: number }[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.renderer = new Renderer(this.ctx, canvas.width, canvas.height);

    // Generate random skyline
    let bx = 0;
    while (bx < 960) {
      const w = 30 + Math.random() * 60;
      const h = 40 + Math.random() * 120;
      this.buildings.push({ x: bx, w, h });
      bx += w + 5 + Math.random() * 20;
    }

    this.setupInput();
  }

  private setupInput() {
    document.addEventListener('keydown', (e) => {
      // Init audio on first interaction
      this.audio.init();

      if (this.state === 'menu') {
        if (e.key === 'Enter') {
          this.startLevel(0);
        }
        e.preventDefault();
        return;
      }

      if (this.state === 'level_complete') {
        if (e.key === 'Enter') {
          if (this.currentLevel + 1 < LEVELS.length) {
            this.startLevel(this.currentLevel + 1);
          } else {
            // Beat all levels!
            this.state = 'game_over';
          }
        }
        e.preventDefault();
        return;
      }

      if (this.state === 'game_over') {
        if (e.key === 'Enter') {
          this.state = 'menu';
          this.totalScore = 0;
        } else if (e.key === 'r' || e.key === 'R') {
          this.startLevel(this.currentLevel);
        }
        e.preventDefault();
        return;
      }

      if (this.state === 'playing') {
        if (e.key === 'Escape') {
          this.state = 'menu';
          e.preventDefault();
          return;
        }

        if (e.key === 'Backspace') {
          // Deselect current target
          const active = this.zombieManager.getActiveZombie();
          if (active) {
            active.isActive = false;
            active.typedIndex = 0;
          }
          e.preventDefault();
          return;
        }

        if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
          this.handleTyping(e.key.toLowerCase());
          e.preventDefault();
        }
      }
    });
  }

  private handleTyping(char: string) {
    let active = this.zombieManager.getActiveZombie();

    // Auto-target if no active zombie
    if (!active) {
      active = this.zombieManager.findTargetByChar(char);
      if (active) {
        active.isActive = true;
        this.scoreManager.onWordStarted();
      }
    }

    if (!active) return;

    const expected = active.word[active.typedIndex];
    if (char === expected) {
      // Correct!
      this.scoreManager.onCorrectKey();
      active.typedIndex++;
      this.audio.playClick();
      this.particles.correctLetter(active.x, active.y - 60);

      // Word complete?
      if (active.typedIndex >= active.word.length) {
        this.onZombieKilled(active);
      }
    } else {
      // Wrong key
      this.scoreManager.onWrongKey();
      this.audio.playError();
      this.screenEffects.flash('#ff0000', 0.1);
      this.missFlashTimer = 0.15;
    }
  }

  private onZombieKilled(zombie: ReturnType<ZombieManager['getActiveZombie']>) {
    if (!zombie) return;

    this.scoreManager.onZombieKilled(zombie.word.length);
    this.zombieManager.killZombie(zombie);
    this.player.shoot();
    this.audio.playGunshot();
    this.audio.playExplosion();

    // Particles
    this.particles.zombieDeath(zombie.x, zombie.y);
    this.particles.muzzleFlash(this.player.x + 40, this.player.y + 2, zombie.x, zombie.y);

    // Combo popup
    if (this.scoreManager.combo >= 2) {
      this.comboPopup = {
        text: `COMBO x${this.scoreManager.combo}!`,
        timer: 1.0,
        y: 260,
      };
    }

    // Check level complete
    if (this.zombieManager.allSpawnedAndCleared()) {
      this.levelStats = this.scoreManager.getStats(this.currentLevel + 1);
      this.totalScore += this.scoreManager.score;
      this.state = 'level_complete';
      this.audio.playLevelComplete();
    }
  }

  private startLevel(levelIndex: number) {
    this.currentLevel = levelIndex;
    this.levelConfig = LEVELS[levelIndex];
    this.lives = this.state === 'menu' ? 3 : this.lives; // Keep lives between levels
    if (this.state === 'menu' || this.state === 'game_over') {
      this.lives = 3;
      this.totalScore = 0;
    }
    this.state = 'playing';
    this.scoreManager.reset();
    this.comboPopup = null;

    const words = this.wordBank.getWordsForLevel(
      this.levelConfig.wordPools,
      this.levelConfig.wordLengthRange,
      this.levelConfig.totalZombies + 10 // Extra words in case we need more
    );

    this.zombieManager.configure(
      this.levelConfig.spawnInterval,
      this.levelConfig.zombieSpeed,
      this.levelConfig.speedVariance,
      this.levelConfig.maxActiveZombies,
      words,
      this.levelConfig.totalZombies
    );
  }

  start() {
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  private loop(timestamp: number) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
    this.lastTime = timestamp;

    this.update(dt);
    this.render();

    requestAnimationFrame((t) => this.loop(t));
  }

  private update(dt: number) {
    this.menuBlink += dt;

    if (this.state === 'playing') {
      this.zombieManager.update(dt);
      this.player.update(dt);
      this.particles.update(dt);
      this.screenEffects.update(dt);

      if (this.missFlashTimer > 0) this.missFlashTimer -= dt;

      // Combo popup
      if (this.comboPopup) {
        this.comboPopup.timer -= dt;
        this.comboPopup.y -= 20 * dt;
        if (this.comboPopup.timer <= 0) this.comboPopup = null;
      }

      // Check zombies that reached the player
      const reached = this.zombieManager.getReachedZombies();
      for (const z of reached) {
        this.zombieManager.removeReached(z);
        this.lives--;
        this.scoreManager.onZombieReached();
        this.screenEffects.shake(0.25, 6);
        this.screenEffects.flash('#ff0000', 0.3);
        this.audio.playDamage();

        if (this.lives <= 0) {
          this.state = 'game_over';
          this.levelStats = this.scoreManager.getStats(this.currentLevel + 1);
          this.totalScore += this.scoreManager.score;
          this.audio.playGameOver();
          return;
        }
      }
    }
  }

  private render() {
    const r = this.renderer;
    const ctx = this.ctx;

    ctx.save();

    // Apply screen shake
    if (this.state === 'playing') {
      ctx.translate(this.screenEffects.shakeOffsetX, this.screenEffects.shakeOffsetY);
    }

    // Background
    this.renderBackground(r);

    if (this.state === 'menu') {
      this.renderMenu(r);
    } else if (this.state === 'playing') {
      this.renderPlaying(r);
    } else if (this.state === 'level_complete') {
      this.renderLevelComplete(r);
    } else if (this.state === 'game_over') {
      this.renderGameOver(r);
    }

    ctx.restore();
  }

  private renderBackground(r: Renderer) {
    // Sky gradient
    const ctx = r.ctx;
    const grad = ctx.createLinearGradient(0, 0, 0, r.height);
    grad.addColorStop(0, '#0a0a1a');
    grad.addColorStop(0.5, '#1a1a2e');
    grad.addColorStop(1, '#16213e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, r.width, r.height);

    // Moon
    r.ctx.save();
    r.ctx.globalAlpha = 0.3;
    r.drawCircle(780, 60, 30, '#ddd');
    r.ctx.restore();

    // Buildings silhouette
    for (const b of this.buildings) {
      r.drawRect(b.x, r.height - b.h, b.w, b.h, '#0d0d1a');
      // Windows
      for (let wy = r.height - b.h + 8; wy < r.height - 10; wy += 14) {
        for (let wx = b.x + 5; wx < b.x + b.w - 5; wx += 10) {
          if (Math.random() > 0.7) {
            r.drawRect(wx, wy, 4, 5, '#2a2a3a');
          }
        }
      }
    }

    // Ground
    r.drawRect(0, r.height - 60, r.width, 60, '#111122');
    r.drawRect(0, r.height - 60, r.width, 2, '#222244');
  }

  private renderMenu(r: Renderer) {
    // Title
    r.drawText('TYPEKILL', r.width / 2, 140, {
      font: 'bold 72px monospace',
      color: '#ff4444',
      align: 'center',
      baseline: 'middle',
      shadow: { color: '#ff0000', blur: 20 },
    });

    r.drawText('Type to Survive', r.width / 2, 200, {
      font: '24px monospace',
      color: '#888',
      align: 'center',
      baseline: 'middle',
    });

    // Blink prompt
    if (Math.sin(this.menuBlink * 3) > 0) {
      r.drawText('Press ENTER to Start', r.width / 2, 320, {
        font: '20px monospace',
        color: '#aaa',
        align: 'center',
        baseline: 'middle',
      });
    }

    // Instructions
    r.drawText('Type the words to shoot approaching zombies', r.width / 2, 400, {
      font: '14px monospace',
      color: '#555',
      align: 'center',
    });
    r.drawText('BACKSPACE to deselect  |  ESC to quit', r.width / 2, 425, {
      font: '14px monospace',
      color: '#555',
      align: 'center',
    });
  }

  private renderPlaying(r: Renderer) {
    // Player
    this.player.render(r);

    // Danger zone line
    r.ctx.save();
    r.ctx.globalAlpha = 0.15;
    r.ctx.setLineDash([4, 4]);
    r.drawLine(80, 120, 80, r.height - 60, '#ff0000', 1);
    r.ctx.setLineDash([]);
    r.ctx.restore();

    // Zombies
    for (const z of this.zombieManager.zombies) {
      renderZombie(z, r);
    }

    // Particles
    this.particles.render(r);

    // Screen effects overlay
    this.screenEffects.render(r);

    // Combo popup
    if (this.comboPopup) {
      const alpha = Math.min(1, this.comboPopup.timer);
      r.ctx.save();
      r.ctx.globalAlpha = alpha;
      r.drawText(this.comboPopup.text, r.width / 2, this.comboPopup.y, {
        font: 'bold 28px monospace',
        color: '#ffaa00',
        align: 'center',
        baseline: 'middle',
        shadow: { color: '#ff6600', blur: 10 },
      });
      r.ctx.restore();
    }

    // HUD
    this.renderHUD(r);
  }

  private renderHUD(r: Renderer) {
    const ctx = r.ctx;

    // HUD background bar
    ctx.save();
    ctx.globalAlpha = 0.6;
    r.drawRect(0, 0, r.width, 40, '#000');
    ctx.restore();

    // Lives (skulls/hearts)
    for (let i = 0; i < 3; i++) {
      const color = i < this.lives ? '#ff4444' : '#333';
      r.drawText('\u2665', 20 + i * 28, 12, {
        font: '22px monospace',
        color,
      });
    }

    // Level name + progress
    const progress = this.scoreManager.zombiesKilled / this.levelConfig.totalZombies;
    r.drawText(`Level ${this.currentLevel + 1}: ${this.levelConfig.name}`, r.width / 2, 5, {
      font: '14px monospace',
      color: '#aaa',
      align: 'center',
    });
    r.drawProgressBar(r.width / 2 - 80, 24, 160, 8, progress, '#44aa44', '#333');

    // Score
    r.drawText(`Score: ${this.totalScore + this.scoreManager.score}`, r.width - 20, 5, {
      font: '14px monospace',
      color: '#ddd',
      align: 'right',
    });

    // WPM
    r.drawText(`WPM: ${this.scoreManager.wpm}`, r.width - 20, 22, {
      font: '12px monospace',
      color: '#888',
      align: 'right',
    });

    // Combo (bottom right, only if >= 2)
    if (this.scoreManager.combo >= 2) {
      r.drawText(`Combo: ${this.scoreManager.combo}x`, r.width - 20, r.height - 50, {
        font: 'bold 16px monospace',
        color: '#ffaa00',
        align: 'right',
        shadow: { color: '#ff6600', blur: 5 },
      });
    }

    // Accuracy
    r.drawText(`Accuracy: ${this.scoreManager.accuracy}%`, 20, 22, {
      font: '12px monospace',
      color: '#888',
    });

    // Active word display at bottom center
    const active = this.zombieManager.getActiveZombie();
    if (active) {
      const word = active.word;
      const charWidth = 22;
      const totalWidth = word.length * charWidth;
      const startX = r.width / 2 - totalWidth / 2;
      const wordY = r.height - 40;

      ctx.save();
      ctx.globalAlpha = 0.8;
      r.drawRect(startX - 10, wordY - 6, totalWidth + 20, 30, '#000');
      ctx.restore();

      for (let i = 0; i < word.length; i++) {
        let color = '#666';
        if (i < active.typedIndex) color = '#44ff44';
        else if (i === active.typedIndex) color = '#ffffff';
        else color = '#888';

        r.drawText(word[i].toUpperCase(), startX + i * charWidth, wordY, {
          font: 'bold 20px monospace',
          color,
        });
      }
    }
  }

  private renderLevelComplete(r: Renderer) {
    if (!this.levelStats) return;

    // Dim overlay
    r.ctx.save();
    r.ctx.globalAlpha = 0.7;
    r.drawRect(0, 0, r.width, r.height, '#000');
    r.ctx.restore();

    r.drawText('LEVEL COMPLETE', r.width / 2, 80, {
      font: 'bold 42px monospace',
      color: '#44ff44',
      align: 'center',
      baseline: 'middle',
      shadow: { color: '#22aa22', blur: 15 },
    });

    const stats = this.levelStats;
    const cx = r.width / 2;
    let y = 150;
    const lineHeight = 34;

    // Stars
    const starStr = '\u2605'.repeat(this.scoreManager.stars) + '\u2606'.repeat(3 - this.scoreManager.stars);
    r.drawText(starStr, cx, y, {
      font: '36px monospace',
      color: '#ffaa00',
      align: 'center',
    });
    y += 50;

    const statLines = [
      ['Score', `${stats.score}`],
      ['Accuracy', `${stats.accuracy}%`],
      ['WPM', `${stats.wpm}`],
      ['Best Combo', `${stats.longestCombo}x`],
      ['Zombies Killed', `${stats.zombiesKilled}`],
      ['Time', `${stats.timeElapsed.toFixed(1)}s`],
    ];

    for (const [label, value] of statLines) {
      r.drawText(label, cx - 100, y, {
        font: '16px monospace',
        color: '#888',
        align: 'right',
      });
      r.drawText(value, cx - 80, y, {
        font: 'bold 16px monospace',
        color: '#ddd',
      });
      y += lineHeight;
    }

    if (Math.sin(this.menuBlink * 3) > 0) {
      const nextText = this.currentLevel + 1 < LEVELS.length
        ? 'Press ENTER for Next Level'
        : 'Press ENTER to Continue';
      r.drawText(nextText, cx, y + 30, {
        font: '18px monospace',
        color: '#aaa',
        align: 'center',
      });
    }
  }

  private renderGameOver(r: Renderer) {
    // Dim overlay
    r.ctx.save();
    r.ctx.globalAlpha = 0.8;
    r.drawRect(0, 0, r.width, r.height, '#000');
    r.ctx.restore();

    r.drawText('GAME OVER', r.width / 2, 100, {
      font: 'bold 52px monospace',
      color: '#ff4444',
      align: 'center',
      baseline: 'middle',
      shadow: { color: '#ff0000', blur: 20 },
    });

    const cx = r.width / 2;
    let y = 180;
    const lineHeight = 36;

    r.drawText(`Reached Level ${this.currentLevel + 1}: ${this.levelConfig.name}`, cx, y, {
      font: '18px monospace',
      color: '#aaa',
      align: 'center',
    });
    y += 50;

    if (this.levelStats) {
      const lines = [
        ['Total Score', `${this.totalScore}`],
        ['Accuracy', `${this.levelStats.accuracy}%`],
        ['WPM', `${this.levelStats.wpm}`],
        ['Best Combo', `${this.levelStats.longestCombo}x`],
      ];

      for (const [label, value] of lines) {
        r.drawText(label, cx - 80, y, {
          font: '16px monospace',
          color: '#888',
          align: 'right',
        });
        r.drawText(value, cx - 60, y, {
          font: 'bold 16px monospace',
          color: '#ddd',
        });
        y += lineHeight;
      }
    }

    y += 20;
    if (Math.sin(this.menuBlink * 3) > 0) {
      r.drawText('ENTER - Main Menu  |  R - Retry Level', cx, y, {
        font: '16px monospace',
        color: '#aaa',
        align: 'center',
      });
    }
  }
}
