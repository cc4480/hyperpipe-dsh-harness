import { randomBytes } from "node:crypto";

// Crockford base32, no I L O U.
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
let lastTime = -1;
let lastRandom: number[] = [];

function freshRandom(): number[] {
  return Array.from(randomBytes(16), (b) => b % 32);
}

function increment(digits: number[]): number[] {
  const next = digits.slice();
  for (let i = next.length - 1; i >= 0; i--) {
    if (next[i]! < 31) {
      next[i]!++;
      return next;
    }
    next[i] = 0;
  }
  return freshRandom();
}

/** 26-character time-sortable id: 10 chars of ms timestamp, 16 of randomness. Monotonic: never sorts before an id already issued, even if `now` goes backwards. */
export function ulid(now: number = Date.now()): string {
  const stamp = Math.max(now, lastTime);
  let random: number[];
  if (stamp === lastTime) {
    random = increment(lastRandom);
  } else {
    random = freshRandom();
  }
  lastTime = stamp;
  lastRandom = random;
  let t = stamp;
  let time = "";
  for (let i = 0; i < 10; i++) {
    time = ALPHABET[t % 32]! + time;
    t = Math.floor(t / 32);
  }
  return time + random.map((d) => ALPHABET[d]!).join("");
}
