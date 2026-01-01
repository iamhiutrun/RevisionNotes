/**
 * Home page constants and configurations
 * Centralized place for all HomePage values
 */

export const TOPIC_COLORS = [
  {
    color: '#58cc02',
    borderColor: '#46a302',
    bgColor: 'bg-[#58cc02]',
    ringColor: 'ring-primary/10',
    icon: 'data_object',
  },
  {
    color: '#1cb0f6',
    borderColor: '#1899d6',
    bgColor: 'bg-[#1cb0f6]',
    ringColor: 'ring-blue-100',
    icon: 'wifi',
  },
  {
    color: '#ce82ff',
    borderColor: '#a568cc',
    bgColor: 'bg-[#ce82ff]',
    ringColor: 'ring-purple-100',
    icon: 'memory',
  },
  {
    color: '#ff9600',
    borderColor: '#cc7800',
    bgColor: 'bg-[#ff9600]',
    ringColor: 'ring-orange-100',
    icon: 'code',
  },
  {
    color: '#ff4b4b',
    borderColor: '#cc3c3c',
    bgColor: 'bg-[#ff4b4b]',
    ringColor: 'ring-red-100',
    icon: 'gavel',
  },
] as const;

export const AUTH_CONFIG = {
  LOGIN_OVERLAY_DELAY: 10000, // 10 seconds in milliseconds
  STORAGE_KEY: 'isAuthenticated',
} as const;

export const UI_TEXT = {
  LOADING_MESSAGE: 'Loading course...',
  ERROR_MESSAGE: 'Failed to load course. Please try again.',
  TRY_AGAIN_BUTTON: 'Try Again',
  SIGN_IN: 'Sign in',
  SIGN_OUT: 'Sign out',
  JOIN_FREE: 'Join for free',
  WELCOME_BACK: 'Welcome back!',
  SELECT_COURSE: 'Select Course',
  SWITCH_COURSE: 'Switch Course',
} as const;

export const FOOTER_TEXT = {
  COPYRIGHT: '© 2023 CS Notes. All rights reserved.',
  LINKS: {
    PRIVACY: 'Privacy',
    TERMS: 'Terms',
    CONTACT: 'Contact',
  },
} as const;

export const PLACEHOLDER_TEXT = {
  SEARCH: 'Search for a topic, concept or keyword...',
  UPDATED_SYLLABUS: 'Updated Syllabus',
  COMING_SOON: 'More Topics Coming Soon',
  COMING_SOON_DESC: 'We are updating the syllabus content weekly.',
} as const;

export const STUDY_TOOLS = [
  {
    id: 'flashcards',
    title: 'Flashcards',
    description: 'Memorize terms',
    icon: 'style',
    bgColor: 'bg-amber-100',
    textColor: 'text-amber-600',
    hoverColor: 'group-hover:text-amber-600',
  },
  {
    id: 'exam-questions',
    title: 'Exam Questions',
    description: 'Practice tests',
    icon: 'quiz',
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-600',
    hoverColor: 'group-hover:text-blue-600',
  },
  {
    id: 'past-papers',
    title: 'Past Papers',
    description: '2018 - 2023',
    icon: 'library_books',
    bgColor: 'bg-purple-100',
    textColor: 'text-purple-600',
    hoverColor: 'group-hover:text-purple-600',
  },
] as const;

export const REFERENCE_LINKS = [
  {
    id: 'glossary',
    label: 'Glossary',
    icon: 'menu_book',
    href: '#',
  },
  {
    id: 'syllabus',
    label: 'Syllabus',
    icon: 'assignment',
    href: '#',
  },
  {
    id: 'logic-gates',
    label: 'Logic Gates',
    icon: 'functions',
    href: '#',
  },
] as const;

export const PRO_UPGRADE = {
  TITLE: 'Go Pro',
  DESCRIPTION: 'Unlock full access to past paper solutions and progress tracking.',
  BUTTON_TEXT: 'Upgrade Now',
  ICON: 'diamond',
} as const;

export const DEFAULT_UNIT_INDEX = 0; // First unit open by default
