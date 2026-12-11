import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Pure pseudo-random number generator for use during render.
 * Math.random() is impure and violates React's render purity rules.
 * This is deterministic: same seed always returns the same value.
 */
export const pseudoRandom = (seed: number) => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};
