export interface LevelStats {
  level: number;
  score: number;
  accuracy: number;
  wpm: number;
  longestCombo: number;
  zombiesKilled: number;
  zombiesReached: number;
  timeElapsed: number;
}

export class ScoreManager {
  score: number = 0;
  combo: number = 0;
  longestCombo: number = 0;
  correctKeys: number = 0;
  totalKeys: number = 0;
  correctChars: number = 0;
  zombiesKilled: number = 0;
  zombiesReached: number = 0;
  startTime: number = 0;
  wordStartTime: number = 0;

  reset() {
    this.score = 0;
    this.combo = 0;
    this.longestCombo = 0;
    this.correctKeys = 0;
    this.totalKeys = 0;
    this.correctChars = 0;
    this.zombiesKilled = 0;
    this.zombiesReached = 0;
    this.startTime = Date.now();
    this.wordStartTime = 0;
  }

  onCorrectKey() {
    this.correctKeys++;
    this.totalKeys++;
    this.correctChars++;
  }

  onWrongKey() {
    this.totalKeys++;
    this.combo = 0;
  }

  onWordStarted() {
    this.wordStartTime = Date.now();
  }

  onZombieKilled(wordLength: number) {
    this.zombiesKilled++;
    this.combo++;
    if (this.combo > this.longestCombo) {
      this.longestCombo = this.combo;
    }

    // Base score
    let points = wordLength * 10;

    // Combo multiplier (cap 3x)
    const comboMultiplier = Math.min(3, 1 + this.combo * 0.1);
    points *= comboMultiplier;

    // Speed bonus
    const elapsed = (Date.now() - this.wordStartTime) / 1000;
    const speedThreshold = wordLength * 0.3;
    if (elapsed <= speedThreshold && elapsed > 0) {
      points *= 1.5;
    }

    this.score += Math.round(points);
  }

  onZombieReached() {
    this.zombiesReached++;
    this.combo = 0;
  }

  get accuracy(): number {
    if (this.totalKeys === 0) return 100;
    return Math.round((this.correctKeys / this.totalKeys) * 100);
  }

  get wpm(): number {
    const elapsed = (Date.now() - this.startTime) / 60000; // minutes
    if (elapsed < 0.05) return 0; // Avoid division by very small number
    return Math.round((this.correctChars / 5) / elapsed);
  }

  get stars(): number {
    const acc = this.accuracy;
    if (acc >= 95) return 3;
    if (acc >= 85) return 2;
    if (acc >= 70) return 1;
    return 0;
  }

  getStats(level: number): LevelStats {
    return {
      level,
      score: this.score,
      accuracy: this.accuracy,
      wpm: this.wpm,
      longestCombo: this.longestCombo,
      zombiesKilled: this.zombiesKilled,
      zombiesReached: this.zombiesReached,
      timeElapsed: (Date.now() - this.startTime) / 1000,
    };
  }
}
