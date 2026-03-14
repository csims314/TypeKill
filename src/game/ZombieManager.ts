import { Zombie, createZombie, updateZombie, DANGER_X } from './Zombie';
import { randomRange } from '../utils/helpers';

const LANE_Y_POSITIONS = [160, 230, 300, 370, 430];

export class ZombieManager {
  zombies: Zombie[] = [];
  private spawnTimer: number = 0;
  private spawnInterval: number = 3;
  private zombieSpeed: number = 20;
  private speedVariance: number = 2;
  private maxActive: number = 3;
  private wordsQueue: string[] = [];
  private totalToSpawn: number = 0;
  private spawned: number = 0;
  private laneOccupancy: boolean[] = new Array(LANE_Y_POSITIONS.length).fill(false);

  configure(
    spawnInterval: number,
    speed: number,
    speedVariance: number,
    maxActive: number,
    words: string[],
    total: number
  ) {
    this.spawnInterval = spawnInterval;
    this.zombieSpeed = speed;
    this.speedVariance = speedVariance;
    this.maxActive = maxActive;
    this.wordsQueue = [...words];
    this.totalToSpawn = total;
    this.spawned = 0;
    this.zombies = [];
    this.spawnTimer = 1.0; // Short initial delay
    this.laneOccupancy.fill(false);
  }

  update(dt: number): void {
    // Update existing zombies
    for (const z of this.zombies) {
      updateZombie(z, dt);
    }

    // Remove fully-dead zombies
    this.zombies = this.zombies.filter(z => !z.isDead || z.deathTimer > 0);

    // Update lane occupancy
    this.laneOccupancy.fill(false);
    for (const z of this.zombies) {
      if (!z.isDead) {
        this.laneOccupancy[z.lane] = true;
      }
    }

    // Spawn new zombies
    if (this.spawned < this.totalToSpawn && this.aliveCount() < this.maxActive) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnNext();
        this.spawnTimer = this.spawnInterval;
      }
    }
  }

  private spawnNext(): void {
    if (this.wordsQueue.length === 0 || this.spawned >= this.totalToSpawn) return;

    // Pick a free lane
    let lane = -1;
    for (let i = 0; i < this.laneOccupancy.length; i++) {
      if (!this.laneOccupancy[i]) {
        lane = i;
        break;
      }
    }
    if (lane === -1) {
      // All lanes occupied, pick random
      lane = Math.floor(Math.random() * LANE_Y_POSITIONS.length);
    }

    const word = this.wordsQueue.shift()!;
    // Refill queue if running low
    if (this.wordsQueue.length < 5) {
      this.wordsQueue.push(...this.wordsQueue.slice(0, 10));
    }

    const speed = this.zombieSpeed + randomRange(-this.speedVariance, this.speedVariance);
    const zombie = createZombie(word, Math.max(10, speed), lane, LANE_Y_POSITIONS[lane]);
    this.zombies.push(zombie);
    this.spawned++;
    this.laneOccupancy[lane] = true;
  }

  aliveCount(): number {
    return this.zombies.filter(z => !z.isDead).length;
  }

  getActiveZombie(): Zombie | null {
    return this.zombies.find(z => z.isActive && !z.isDead) || null;
  }

  findTargetByChar(char: string): Zombie | null {
    // Find closest (smallest x) zombie whose next needed char matches
    let best: Zombie | null = null;
    for (const z of this.zombies) {
      if (z.isDead || z.isActive) continue;
      if (z.typedIndex === 0 && z.word[0] === char) {
        if (!best || z.x < best.x) {
          best = z;
        }
      }
    }
    return best;
  }

  getReachedZombies(): Zombie[] {
    return this.zombies.filter(z => !z.isDead && z.x <= DANGER_X);
  }

  killZombie(z: Zombie): void {
    z.isDead = true;
    z.deathTimer = 0.4;
    z.isActive = false;
  }

  removeReached(z: Zombie): void {
    z.isDead = true;
    z.deathTimer = 0.1;
    z.isActive = false;
  }

  allSpawnedAndCleared(): boolean {
    return this.spawned >= this.totalToSpawn && this.aliveCount() === 0;
  }
}
