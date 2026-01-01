// Program enum to display name mapping
export const PROGRAM_DISPLAY_NAMES: Record<string, string> = {
  'GCSE': 'GCSE',
  'A-Level': 'A-Level',
  'AP': 'Advanced Placement (AP)',
  'IB': 'International Baccalaureate (IB)',
};

// Program enum values for select options
export const PROGRAM_OPTIONS = [
  { value: 'GCSE', label: 'GCSE' },
  { value: 'A-Level', label: 'A-Level' },
  { value: 'AP', label: 'Advanced Placement (AP)' },
  { value: 'IB', label: 'International Baccalaureate (IB)' },
];

// Helper function to get display name
export const getProgramDisplayName = (program: string): string => {
  return PROGRAM_DISPLAY_NAMES[program] || program;
};
