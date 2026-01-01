/**
 * Content rendering constants and configurations
 * Centralized place for styling and configuration values
 */

export const CALLOUT_STYLES = {
  definition: {
    bg: 'bg-[#e0f2fe] dark:bg-[#0c4a6e]/30',
    border: 'border-blue-400',
    iconBg: 'bg-blue-100 dark:bg-blue-900/50',
    icon: 'menu_book',
    iconColor: 'text-blue-600 dark:text-blue-400',
    titleColor: 'text-blue-800 dark:text-blue-200',
    textColor: 'text-blue-900/80 dark:text-blue-100/80',
    label: 'Key Definition'
  },
  tip: {
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    border: 'border-amber-400',
    iconBg: 'bg-amber-100 dark:bg-amber-900/40',
    icon: 'lightbulb',
    iconColor: 'text-amber-600 dark:text-amber-400',
    titleColor: 'text-amber-800 dark:text-amber-200',
    textColor: 'text-amber-900/80 dark:text-amber-100/80',
    label: 'Exam Tip'
  },
  warning: {
    bg: 'bg-red-50 dark:bg-red-900/20',
    border: 'border-red-400',
    iconBg: 'bg-red-100 dark:bg-red-900/40',
    icon: 'warning',
    iconColor: 'text-red-600 dark:text-red-400',
    titleColor: 'text-red-800 dark:text-red-200',
    textColor: 'text-red-900/80 dark:text-red-100/80',
    label: 'Warning'
  },
  example: {
    bg: 'bg-purple-50 dark:bg-purple-900/20',
    border: 'border-purple-400',
    iconBg: 'bg-purple-100 dark:bg-purple-900/40',
    icon: 'integration_instructions',
    iconColor: 'text-purple-600 dark:text-purple-400',
    titleColor: 'text-purple-800 dark:text-purple-200',
    textColor: 'text-purple-900/80 dark:text-purple-100/80',
    label: 'Example'
  },
  note: {
    bg: 'bg-green-50 dark:bg-green-900/20',
    border: 'border-green-400',
    iconBg: 'bg-green-100 dark:bg-green-900/40',
    icon: 'sticky_note_2',
    iconColor: 'text-green-600 dark:text-green-400',
    titleColor: 'text-green-800 dark:text-green-200',
    textColor: 'text-green-900/80 dark:text-green-100/80',
    label: 'Note'
  },
  review: {
    bg: 'bg-indigo-50 dark:bg-indigo-900/20',
    border: 'border-indigo-400',
    iconBg: 'bg-indigo-100 dark:bg-indigo-900/40',
    icon: 'rate_review',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
    titleColor: 'text-indigo-800 dark:text-indigo-200',
    textColor: 'text-indigo-900/80 dark:text-indigo-100/80',
    label: 'Self Review'
  },
} as const;

export const PROGRESS_CONFIG = {
  CIRCLE_RADIUS: 8,
  ACTIVE_PROGRESS: 40,
  COMPLETED_PROGRESS: 100,
  NOT_STARTED_PROGRESS: 0,
} as const;

export const LAYOUT_CONFIG = {
  MAX_WIDTH: '1440px',
  HEADER_HEIGHT: 120,
  SIDEBAR_WIDTH: {
    LG: 240, // w-60
    XL: 256, // w-64
  },
  TABLE_OF_CONTENTS_MAX_ITEMS: 5,
} as const;

export const BLOCK_TYPE_MAPPING = {
  heading: 'title',
} as const;

export const IMAGE_POSITIONS = {
  TOP: 'top',
  LEFT: 'left',
  RIGHT: 'right',
  BOTTOM: 'bottom',
  NONE: 'none',
} as const;

export const DIFFICULTY_LEVELS = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
} as const;

export const DEFAULT_VALUES = {
  ESTIMATED_TIME: 10,
  DIFFICULTY: DIFFICULTY_LEVELS.BEGINNER,
  PROGRESS: 40,
} as const;
