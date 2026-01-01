/**
 * Progress calculation utilities
 * Handles circular progress indicators and stroke calculations
 */

import { PROGRESS_CONFIG } from '../constants/contentConstants';

/**
 * Calculate SVG circle circumference
 */
export function calculateCircumference(radius: number): number {
  return 2 * Math.PI * radius;
}

/**
 * Calculate stroke dash offset for circular progress
 */
export function calculateStrokeDashOffset(
  progress: number,
  radius: number = PROGRESS_CONFIG.CIRCLE_RADIUS
): number {
  const circumference = calculateCircumference(radius);
  return circumference - (progress / 100) * circumference;
}

/**
 * Get progress color class based on completion percentage
 */
export function getProgressColorClass(progress: number, isActive: boolean): string {
  if (progress === 100) return 'text-primary';
  if (isActive) return 'text-amber-500';
  return 'text-gray-400';
}
