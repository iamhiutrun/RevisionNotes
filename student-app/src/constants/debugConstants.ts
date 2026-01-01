/**
 * Debug Configuration Constants
 */

export const DEBUG_CONFIG = {
  // Enable debug mode (automatically true in development)
  ENABLED: import.meta.env.DEV || import.meta.env.VITE_DEBUG_MODE === 'true',
  
  // Keyboard shortcut to toggle debug overlay
  TOGGLE_KEY: 'F12',
  
  // Position of debug overlay
  POSITION: 'bottom-right' as const, // 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  
  // Show component tree
  SHOW_TREE: true,
  
  // Show file paths
  SHOW_FILE_PATH: true,
  
  // Show component props
  SHOW_PROPS: false,
  
  // Show render count
  SHOW_RENDER_COUNT: true,
} as const;

export const DEBUG_STYLES = {
  OVERLAY_BG: 'rgba(0, 0, 0, 0.85)',
  TEXT_COLOR: '#10b981',
  BORDER_COLOR: '#10b981',
  HIGHLIGHT_COLOR: '#fbbf24',
} as const;
