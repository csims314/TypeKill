export interface LevelConfig {
  level: number;
  name: string;
  wordPools: string[];
  wordLengthRange: [number, number];
  zombieSpeed: number;
  spawnInterval: number;
  maxActiveZombies: number;
  totalZombies: number;
  speedVariance: number;
}

export const LEVELS: LevelConfig[] = [
  {
    level: 1,
    name: 'Home Row',
    wordPools: ['homeRow.short'],
    wordLengthRange: [3, 4],
    zombieSpeed: 20,
    spawnInterval: 4.0,
    maxActiveZombies: 3,
    totalZombies: 10,
    speedVariance: 2,
  },
  {
    level: 2,
    name: 'Top Row',
    wordPools: ['homeRow.short', 'topRow.short'],
    wordLengthRange: [3, 4],
    zombieSpeed: 25,
    spawnInterval: 3.5,
    maxActiveZombies: 3,
    totalZombies: 12,
    speedVariance: 3,
  },
  {
    level: 3,
    name: 'Full Keyboard',
    wordPools: ['allRows.short'],
    wordLengthRange: [3, 5],
    zombieSpeed: 28,
    spawnInterval: 3.0,
    maxActiveZombies: 4,
    totalZombies: 15,
    speedVariance: 4,
  },
  {
    level: 4,
    name: 'Getting Longer',
    wordPools: ['allRows.short', 'allRows.medium'],
    wordLengthRange: [4, 6],
    zombieSpeed: 30,
    spawnInterval: 2.8,
    maxActiveZombies: 4,
    totalZombies: 18,
    speedVariance: 5,
  },
  {
    level: 5,
    name: 'Under Pressure',
    wordPools: ['allRows.medium'],
    wordLengthRange: [4, 6],
    zombieSpeed: 35,
    spawnInterval: 2.5,
    maxActiveZombies: 5,
    totalZombies: 20,
    speedVariance: 5,
  },
  {
    level: 6,
    name: 'Speed Demon',
    wordPools: ['allRows.medium'],
    wordLengthRange: [5, 7],
    zombieSpeed: 40,
    spawnInterval: 2.2,
    maxActiveZombies: 5,
    totalZombies: 22,
    speedVariance: 6,
  },
  {
    level: 7,
    name: 'Word Warrior',
    wordPools: ['allRows.medium', 'allRows.long'],
    wordLengthRange: [5, 8],
    zombieSpeed: 42,
    spawnInterval: 2.0,
    maxActiveZombies: 6,
    totalZombies: 25,
    speedVariance: 7,
  },
  {
    level: 8,
    name: 'Horde Mode',
    wordPools: ['allRows.long'],
    wordLengthRange: [6, 8],
    zombieSpeed: 45,
    spawnInterval: 1.8,
    maxActiveZombies: 6,
    totalZombies: 28,
    speedVariance: 8,
  },
  {
    level: 9,
    name: 'Last Stand',
    wordPools: ['allRows.long', 'allRows.hard'],
    wordLengthRange: [6, 9],
    zombieSpeed: 48,
    spawnInterval: 1.5,
    maxActiveZombies: 7,
    totalZombies: 30,
    speedVariance: 8,
  },
  {
    level: 10,
    name: 'Apocalypse',
    wordPools: ['allRows.hard'],
    wordLengthRange: [7, 10],
    zombieSpeed: 50,
    spawnInterval: 1.2,
    maxActiveZombies: 8,
    totalZombies: 35,
    speedVariance: 10,
  },
];
