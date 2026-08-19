import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for combining Tailwind class names conditionally
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
