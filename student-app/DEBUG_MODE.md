# Developer Debug Mode

## Overview
A developer-only debug overlay that shows component information, file paths, and component tree. Automatically enabled in development mode.

## Features

✅ **Current Screen Info** - Shows active component name  
✅ **File Paths** - Displays component file location  
✅ **Component Tree** - Lists all mounted components  
✅ **Render Count** - Tracks component re-renders  
✅ **Keyboard Toggle** - Press F12 to show/hide  
✅ **Auto-Disabled in Production** - No bundle size impact  

## Usage

### 1. Enable Debug Mode

Debug mode is **automatically enabled** in development:
```bash
npm run dev  # Debug enabled by default
```

To force enable in production (not recommended):
```bash
# .env
VITE_DEBUG_MODE=true
```

### 2. Register Components

Add debug tracking to any component:

```typescript
import { useComponentDebug } from '../hooks';

export default function MyComponent() {
  // Register for debug tracking
  useComponentDebug({
    name: 'MyComponent',
    filePath: 'src/components/MyComponent.tsx',
    props: { /* optional */ },
  });

  return <div>My Component</div>;
}
```

### 3. Toggle Debug Overlay

**Keyboard:** Press `F12` to show/hide the overlay

The overlay appears in the bottom-right corner showing:
- Current active component
- File path
- Render count
- Component tree with all registered components

## Configuration

### Debug Constants (`debugConstants.ts`)

```typescript
export const DEBUG_CONFIG = {
  // Auto-enabled in dev, or set VITE_DEBUG_MODE=true
  ENABLED: import.meta.env.DEV || import.meta.env.VITE_DEBUG_MODE === 'true',
  
  // Keyboard shortcut
  TOGGLE_KEY: 'F12',
  
  // Overlay position
  POSITION: 'bottom-right', // 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  
  // Features
  SHOW_TREE: true,
  SHOW_FILE_PATH: true,
  SHOW_PROPS: false,
  SHOW_RENDER_COUNT: true,
};
```

### Customization

```typescript
// Change position
POSITION: 'top-left'

// Show component props in debug
SHOW_PROPS: true

// Hide component tree
SHOW_TREE: false

// Change keyboard shortcut
TOGGLE_KEY: 'F9'
```

## Component Structure

```
src/
├── components/
│   └── debug/
│       ├── DebugOverlay.tsx      # Visual overlay UI
│       └── index.ts
├── contexts/
│   └── DebugContext.tsx          # State management
├── hooks/
│   └── useComponentDebug.ts      # Component registration hook
└── constants/
    └── debugConstants.ts         # Configuration
```

## Architecture

### 1. Debug Context (`DebugContext.tsx`)
Manages global debug state:
- Current active component
- Component tree registry
- Overlay visibility

### 2. Debug Hook (`useComponentDebug.ts`)
Registers component with debug system:
- Tracks render count
- Stores component metadata
- Auto-cleanup on unmount

### 3. Debug Overlay (`DebugOverlay.tsx`)
Displays debug information:
- Current component details
- Component hierarchy
- File paths
- Render statistics

## Example Usage

### Page Component
```typescript
// src/pages/ContentViewPage.tsx
import { useComponentDebug } from '../hooks';

export default function ContentViewPage() {
  const { id, courseId } = useParams();

  useComponentDebug({
    name: 'ContentViewPage',
    filePath: 'src/pages/ContentViewPage.tsx',
    props: { id, courseId },
  });

  return <div>...</div>;
}
```

### Layout Component
```typescript
// src/components/layout/Header.tsx
import { useComponentDebug } from '../../hooks';

export function Header({ title }) {
  useComponentDebug({
    name: 'Header',
    filePath: 'src/components/layout/Header.tsx',
    props: { title },
  });

  return <header>{title}</header>;
}
```

## Debug Overlay Display

When visible, the overlay shows:

```
┌─────────────────────────────┐
│ 🐛 Debug Mode          [X]  │
├─────────────────────────────┤
│ CURRENT SCREEN              │
│ ContentViewPage             │
│ src/pages/ContentViewPage   │
│ Renders: 3                  │
├─────────────────────────────┤
│ COMPONENT TREE (5)          │
│ ✓ App                    ×1 │
│ ✓ HomePage               ×2 │
│ ✓ Header                 ×1 │
│ ✓ ContentViewPage        ×3 │
│ ✓ Footer                 ×1 │
├─────────────────────────────┤
│ Press F12 to toggle         │
└─────────────────────────────┘
```

## Performance Impact

### Development
- Minimal overhead
- No production bundle
- Tree-shakeable

### Production
- **Zero bytes added** (disabled by default)
- Context returns no-ops
- Components tree-shaken out

### Bundle Analysis
```bash
# Debug code excluded in production builds
npm run build

# Check bundle size
npm run build -- --analyze
# Debug code: 0 KB (tree-shaken)
```

## Best Practices

### ✅ DO
- Register all page components
- Use descriptive component names
- Include file paths for quick navigation
- Keep debug logic minimal

### ❌ DON'T
- Enable in production builds
- Add debug hooks to every small component
- Include sensitive data in props
- Use for error tracking (use error boundaries)

## Troubleshooting

### Overlay not showing?
1. Check if running in dev mode: `npm run dev`
2. Verify `DEBUG_CONFIG.ENABLED` is true
3. Press F12 to toggle visibility
4. Check browser console for errors

### Component not in tree?
1. Ensure `useComponentDebug` hook is called
2. Verify component is mounted
3. Check component name is unique

### Render count seems wrong?
- Count includes all renders (initial + updates)
- Strict Mode doubles renders in dev
- State changes trigger re-renders

## Advanced Usage

### Custom Debug Info
```typescript
const debugInfo = useComponentDebug({
  name: 'MyComponent',
  filePath: 'src/components/MyComponent.tsx',
});

console.log('Render count:', debugInfo.renderCount);
```

### Conditional Registration
```typescript
// Only in specific environment
if (import.meta.env.VITE_ENABLE_PERF_TRACKING === 'true') {
  useComponentDebug({
    name: 'HeavyComponent',
    filePath: 'src/components/HeavyComponent.tsx',
  });
}
```

### Integration with Dev Tools
```typescript
useEffect(() => {
  if (DEBUG_CONFIG.ENABLED) {
    // Log to React DevTools
    console.log('[Debug]', componentName, 'mounted');
  }
}, []);
```

## Future Enhancements

Potential additions:
- [ ] Props inspector
- [ ] State timeline
- [ ] Performance metrics
- [ ] Redux/state tracking
- [ ] Network request monitor
- [ ] Component screenshot
- [ ] Export debug report

---

**Result**: Complete debug solution for tracking screens, files, and component tree in development! 🐛
