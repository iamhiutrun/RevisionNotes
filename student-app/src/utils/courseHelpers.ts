/**
 * Utility functions for course structure operations
 * Pure functions with no side effects
 */

export interface SubsectionInfo {
  subsection: any;
  parentSection: any;
  parentUnit: any;
}

export interface NavigationItem {
  unitId: string;
  sectionId: string;
  subsectionId: string;
}

export interface NavigationInfo {
  previous: NavigationItem | null;
  next: NavigationItem | null;
}

/**
 * Find a subsection within a course structure
 */
export function findSubsectionInCourse(
  course: any,
  subsectionId: string
): SubsectionInfo | null {
  if (!course?.units) return null;

  for (const unit of course.units) {
    for (const section of unit.sections || []) {
      const subsection = (section.subsections || []).find(
        (s: any) => s._id === subsectionId
      );
      
      if (subsection) {
        return {
          subsection,
          parentSection: section,
          parentUnit: unit,
        };
      }
    }
  }

  return null;
}

/**
 * Transform subsection data to include metadata
 */
export function transformSubsectionData(
  subsection: any,
  parentUnit: any,
  parentSection: any
): any {
  return {
    ...subsection,
    metadata: {
      topic: parentUnit?.title || '',
      subtopic: parentSection?.title || '',
      subSubtopic: subsection.title,
    },
  };
}

/**
 * Flatten course structure to get all subsections in order
 */
export function flattenCourseSubsections(course: any): NavigationItem[] {
  if (!course?.units) return [];

  const allSubsections: NavigationItem[] = [];

  course.units.forEach((unit: any) => {
    unit.sections?.forEach((section: any) => {
      section.subsections?.forEach((sub: any) => {
        allSubsections.push({
          unitId: unit._id,
          sectionId: section._id,
          subsectionId: sub._id,
        });
      });
    });
  });

  return allSubsections;
}

/**
 * Get previous and next subsection navigation info
 */
export function getNavigationInfo(
  course: any,
  currentSubsectionId: string
): NavigationInfo {
  if (!course?.units || !currentSubsectionId) {
    return { previous: null, next: null };
  }

  const allSubsections = flattenCourseSubsections(course);
  const currentIndex = allSubsections.findIndex(
    (item) => item.subsectionId === currentSubsectionId
  );

  if (currentIndex === -1) {
    return { previous: null, next: null };
  }

  return {
    previous: currentIndex > 0 ? allSubsections[currentIndex - 1] : null,
    next:
      currentIndex < allSubsections.length - 1
        ? allSubsections[currentIndex + 1]
        : null,
  };
}

/**
 * Filter blocks to get table of contents items
 */
export function extractTableOfContentsSections(
  blocks: any[],
  maxItems: number = 5
): any[] {
  return blocks
    .filter((block: any) => {
      if (block.type === 'section') return true;
      if (block.type === 'code') return true;
      
      // For heading blocks, only include if they're short (likely actual headings)
      if (
        block.type === 'heading' &&
        block.content &&
        block.content.length < 200 &&
        !block.content.includes('<ul')
      ) {
        return true;
      }

      return false;
    })
    .slice(0, maxItems);
}

/**
 * Calculate subsection progress based on position
 */
export function calculateSubsectionProgress(
  subsectionId: string,
  currentSubsectionId: string,
  subsectionIndex: number,
  allSubsections: any[],
  activeProgress: number = 40
): number {
  const isActive = subsectionId === currentSubsectionId;
  
  if (isActive) return activeProgress;

  const currentIndex = allSubsections.findIndex(
    (s: any) => s._id === currentSubsectionId
  );

  // Previous subsections are completed (100%)
  if (subsectionIndex < currentIndex) return 100;

  // Future subsections are not started (0%)
  return 0;
}

/**
 * Check if content contains HTML tags
 */
export function isHtmlContent(content: string): boolean {
  return /<\/?[a-z][\s\S]*>/i.test(content);
}

/**
 * Toggle item in Set (immutable)
 */
export function toggleSetItem<T>(set: Set<T>, item: T): Set<T> {
  const newSet = new Set(set);
  if (newSet.has(item)) {
    newSet.delete(item);
  } else {
    newSet.add(item);
  }
  return newSet;
}
