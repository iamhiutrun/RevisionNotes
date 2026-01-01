# Content View Page - Clean Architecture Refactoring

## Overview
The ContentViewPage has been refactored from a 700+ line monolithic component into a modular, maintainable architecture following Clean Architecture principles.

## Architecture

### Layer Separation

```
┌─────────────────────────────────────────────────┐
│         Presentation Layer                      │
│  (pages/ContentViewPage.tsx)                   │
│  - Route handling                               │
│  - Component orchestration                      │
│  - User event delegation                        │
└──────────────┬──────────────────────────────────┘
               │
┌──────────────▼──────────────────────────────────┐
│         Business Logic Layer                    │
│  (hooks, utils)                                 │
│  - Data fetching (useContentData)               │
│  - Navigation calculation                       │
│  - Progress calculation                         │
│  - Content transformation                       │
└──────────────┬──────────────────────────────────┘
               │
┌──────────────▼──────────────────────────────────┐
│         Data Layer                              │
│  (services/api.ts)                              │
│  - API communication                            │
│  - Data fetching                                │
└─────────────────────────────────────────────────┘
```

### Folder Structure

```
student-app/src/
├── pages/
│   ├── ContentViewPage.tsx       # Main page (140 lines vs 700)
│   └── ContentViewPage.old.tsx   # Backup of original
├── components/
│   └── content/
│       ├── BlockRenderer.tsx     # Block type factory
│       ├── blocks/               # Individual block renderers
│       │   ├── TitleBlock.tsx
│       │   ├── TextBlock.tsx
│       │   ├── SectionBlock.tsx
│       │   ├── CalloutBlock.tsx
│       │   ├── CodeBlock.tsx
│       │   └── index.ts
│       └── layout/               # Layout components
│           ├── ContentHeader.tsx
│           ├── CourseSyllabus.tsx
│           ├── TableOfContents.tsx
│           ├── BottomNavigation.tsx
│           ├── ContentStates.tsx
│           └── index.ts
├── hooks/
│   ├── useContentData.ts         # Content fetching hook
│   └── index.ts
├── utils/
│   ├── courseHelpers.ts          # Course structure utilities
│   ├── progressCalculator.ts     # Progress calculation
│   └── index.ts
├── constants/
│   ├── contentConstants.ts       # Configuration constants
│   └── index.ts
└── services/
    └── api.ts                    # Extended with coursesAPI
```

## Key Improvements

### 1. Single Responsibility Principle
Each component/function has ONE clear purpose:
- `TitleBlock` - renders title content only
- `CourseSyllabus` - handles course navigation only
- `useContentData` - fetches content data only
- `calculateProgress` - calculates progress only

### 2. Reusability
Components and utilities can be used across features:
- `BlockRenderer` - can render any content block anywhere
- `calculateStrokeDashOffset` - reusable for any circular progress
- `LoadingState` - reusable loading UI
- `toggleSetItem` - generic Set manipulation

### 3. Testability
Pure functions with no side effects:
```typescript
// Easy to test - pure function
calculateStrokeDashOffset(50, 8) // returns number

// Easy to mock - separated concerns
useContentData({ id: '123' }) // returns data object
```

### 4. Maintainability
- Constants centralized → change once, apply everywhere
- Business logic in utilities → easy to find and modify
- Components small → easy to understand and update

### 5. No Hard-coded Values
Before:
```typescript
const circumference = 2 * Math.PI * 8; // Magic number
const progress = 40; // Hard-coded
```

After:
```typescript
import { PROGRESS_CONFIG } from '../constants';
const circumference = calculateCircumference(PROGRESS_CONFIG.CIRCLE_RADIUS);
const progress = DEFAULT_VALUES.PROGRESS;
```

## Component Breakdown

### ContentViewPage (Main)
**Responsibilities:**
- Route parameter extraction
- Component composition
- Event handler delegation

**Does NOT:**
- Fetch data directly
- Calculate business logic
- Render blocks directly

### useContentData Hook
**Responsibilities:**
- Data fetching (content & subsections)
- Error handling
- Loading state management
- Auto-expansion logic

**Reusable in:**
- Other content viewing pages
- Content preview components
- Mobile app views

### BlockRenderer
**Pattern:** Factory Pattern
**Responsibility:** Maps block types to components

**Extensibility:**
```typescript
// Add new block type:
case 'video':
  return <VideoBlock block={block} />;
```

### Block Components
Each block is self-contained:
- Own styling constants
- Own rendering logic
- Own event handlers
- Easily testable in isolation

## Utility Functions

### courseHelpers.ts
Pure functions for course operations:
- `findSubsectionInCourse()` - O(n) search
- `flattenCourseSubsections()` - Array transformation
- `getNavigationInfo()` - Previous/next calculation
- `extractTableOfContentsSections()` - Filter + slice
- `calculateSubsectionProgress()` - Progress logic

### progressCalculator.ts
Mathematical calculations:
- `calculateCircumference()` - 2πr
- `calculateStrokeDashOffset()` - SVG stroke math
- `getProgressColorClass()` - Styling logic

## Constants

### CALLOUT_STYLES
Configuration for different callout types (definition, tip, warning)

### PROGRESS_CONFIG
Progress indicator configuration

### LAYOUT_CONFIG
Layout dimensions and constraints

### IMAGE_POSITIONS
Image position enum values

## API Service Extension

```typescript
// Added coursesAPI to services/api.ts
export const coursesAPI = {
  getAll: async () => { /* ... */ },
  getById: async (id: string) => { /* ... */ }
};
```

## Migration Guide

### Before (Old Pattern):
```typescript
// 700 lines in one file
const renderBlock = (block) => {
  switch (block.type) {
    case 'title': return <div>...</div>;
    // ... 300 lines
  }
};
```

### After (New Pattern):
```typescript
// Clean orchestration
<BlockRenderer 
  block={block} 
  sectionNumber={sectionCount}
  topic={topic}
/>
```

## Extension Points

### Adding a New Block Type:
1. Create `NewBlock.tsx` in `components/content/blocks/`
2. Export from `blocks/index.ts`
3. Add case in `BlockRenderer.tsx`
4. Add constants to `contentConstants.ts` if needed

### Adding a New Layout Section:
1. Create component in `components/content/layout/`
2. Export from `layout/index.ts`
3. Import in `ContentViewPage.tsx`
4. Add to layout structure

### Adding New Utility:
1. Create utility file in `utils/`
2. Export from `utils/index.ts`
3. Use in components/hooks

## Performance Considerations

### Optimizations Applied:
- Component memoization ready (can add React.memo)
- Event handlers use callback refs
- Pure functions enable memoization
- Lazy loading ready (code-splitting boundaries)

### Future Optimizations:
```typescript
// Can add:
const BlockRenderer = React.memo(BlockRendererComponent);
const CourseSyllabus = React.memo(CourseSyllabusComponent);
```

## Testing Strategy

### Unit Tests (Utilities):
```typescript
describe('courseHelpers', () => {
  it('should find subsection in course', () => {
    const result = findSubsectionInCourse(mockCourse, 'sub-123');
    expect(result).toBeDefined();
  });
});
```

### Component Tests:
```typescript
describe('TitleBlock', () => {
  it('should render title with topic badge', () => {
    render(<TitleBlock block={mockBlock} topic="Math" />);
    expect(screen.getByText('Math')).toBeInTheDocument();
  });
});
```

### Integration Tests:
```typescript
describe('ContentViewPage', () => {
  it('should display content when loaded', async () => {
    render(<ContentViewPage />);
    await waitFor(() => {
      expect(screen.getByText('Content Title')).toBeInTheDocument();
    });
  });
});
```

## Backward Compatibility

The old version is preserved as `ContentViewPage.old.tsx` for reference.
All public APIs remain the same - only internal structure changed.

## Benefits Summary

✅ **Maintainability**: 700 lines → multiple focused files  
✅ **Reusability**: Components usable across features  
✅ **Testability**: Pure functions, isolated components  
✅ **Readability**: Clear separation of concerns  
✅ **Extensibility**: Easy to add new features  
✅ **Type Safety**: Full TypeScript support  
✅ **Performance**: Ready for optimization  
✅ **Clean Architecture**: Proper layer separation
