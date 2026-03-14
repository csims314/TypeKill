import { WORD_POOLS } from '../data/words';
import { shuffleArray } from '../utils/helpers';

type PoolMap = Record<string, Record<string, string[]>>;

export class WordBank {
  private pools: PoolMap;

  constructor() {
    this.pools = WORD_POOLS as unknown as PoolMap;
  }

  getWordsForLevel(
    poolKeys: string[],
    lengthRange: [number, number],
    count: number
  ): string[] {
    const candidates: string[] = [];

    for (const key of poolKeys) {
      const [group, sub] = key.split('.');
      const pool = this.pools[group]?.[sub];
      if (pool) {
        for (const word of pool) {
          if (word.length >= lengthRange[0] && word.length <= lengthRange[1]) {
            candidates.push(word.toLowerCase());
          }
        }
      }
    }

    // Deduplicate
    const unique = [...new Set(candidates)];
    const shuffled = shuffleArray(unique);

    // Try to avoid duplicate first letters in the selected batch
    const selected: string[] = [];
    const usedFirstLetters = new Set<string>();
    const remaining: string[] = [];

    for (const word of shuffled) {
      if (selected.length >= count) break;
      const first = word[0];
      if (!usedFirstLetters.has(first)) {
        selected.push(word);
        usedFirstLetters.add(first);
      } else {
        remaining.push(word);
      }
    }

    // Fill remaining slots if we couldn't avoid duplicates
    for (const word of remaining) {
      if (selected.length >= count) break;
      selected.push(word);
    }

    return shuffleArray(selected);
  }
}
