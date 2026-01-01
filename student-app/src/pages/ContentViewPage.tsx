/**
 * Content View Page - Refactored
 * Presentation layer component following Clean Architecture
 * 
 * Responsibilities:
 * - Route parameter handling
 * - Component orchestration
 * - User interaction delegation
 * 
 * Business logic delegated to:
 * - Custom hooks (data fetching)
 * - Utility functions (calculations)
 * - Child components (rendering)
 */

import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useContentData, useComponentDebug } from '../hooks';
import { BlockRenderer } from '../components/content/BlockRenderer';
import {
  ContentHeader,
  CourseSyllabus,
  TableOfContents,
  BottomNavigation,
  LoadingState,
  ErrorState,
  EmptyContentState,
} from '../components/content/layout';
import {
  getNavigationInfo,
  extractTableOfContentsSections,
  toggleSetItem,
} from '../utils/courseHelpers';
import {
  DEFAULT_VALUES,
  LAYOUT_CONFIG,
} from '../constants/contentConstants';

export default function ContentViewPage() {
  const { id, courseId, subsectionId } = useParams<{
    id?: string;
    courseId?: string;
    subsectionId?: string;
  }>();
  const navigate = useNavigate();
  const [scrollProgress, setScrollProgress] = useState(0);

  // Debug registration
  useComponentDebug({
    name: 'ContentViewPage',
    filePath: 'src/pages/ContentViewPage.tsx',
    props: { id, courseId, subsectionId },
  });

  // Data fetching and state management via custom hook
  const {
    content,
    subsection,
    course,
    loading,
    error,
    expandedUnits,
    expandedSections,
    setExpandedUnits,
    setExpandedSections,
  } = useContentData({ id, courseId, subsectionId });

  // Derived state
  const currentData = subsection || content;
  const blocks = currentData?.blocks || [];
  const sections = extractTableOfContentsSections(
    blocks,
    LAYOUT_CONFIG.TABLE_OF_CONTENTS_MAX_ITEMS
  );
  const navigation = getNavigationInfo(course, subsectionId || '');

  // Event handlers
  const handleToggleUnit = (unitId: string) => {
    setExpandedUnits((prev) => toggleSetItem(prev, unitId));
  };

  const handleToggleSection = (sectionId: string) => {
    setExpandedSections((prev) => toggleSetItem(prev, sectionId));
  };

  const handleBack = () => {
    if (courseId) {
      navigate(`/courses/${courseId}`);
    } else {
      navigate('/');
    }
  };

  // Calculate scroll progress
  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY;
      const totalScrollable = documentHeight - windowHeight;
      
      if (totalScrollable > 0) {
        const progress = (scrollTop / totalScrollable) * 100;
        setScrollProgress(Math.min(100, Math.max(0, progress)));
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Calculate initial progress
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Loading state
  if (loading) {
    return <LoadingState />;
  }

  // Error state
  if (error || !currentData) {
    return <ErrorState error={error || 'Content not found'} onBack={handleBack} />;
  }

  // Render main content
  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark text-[#0d1b13] dark:text-white flex flex-col pb-24">
      {/* Header */}
      <ContentHeader
        courseId={courseId}
        progress={scrollProgress}
        topic={currentData?.metadata?.topic}
      />

      {/* Main Layout */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto flex flex-col lg:flex-row gap-6 lg:gap-8 px-4 md:px-6 py-8">
        {/* Left Sidebar - Course Syllabus */}
        <CourseSyllabus
          course={course}
          courseId={courseId}
          subsectionId={subsectionId}
          expandedUnits={expandedUnits}
          expandedSections={expandedSections}
          onToggleUnit={handleToggleUnit}
          onToggleSection={handleToggleSection}
        />

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 w-full">
          {blocks.length > 0 ? (
            <>
              {(() => {
                let sectionCount = 0;
                return blocks.map((block: any) => {
                  if (block.type === 'section') {
                    sectionCount++;
                  }
                  return (
                    <BlockRenderer
                      key={block._id || block.id}
                      block={block}
                      sectionNumber={block.type === 'section' ? sectionCount : undefined}
                      topic={currentData?.metadata?.topic}
                    />
                  );
                });
              })()}
            </>
          ) : (
            <EmptyContentState />
          )}
        </main>

        {/* Right Sidebar - Table of Contents */}
        <TableOfContents sections={sections} />
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation
        navigation={navigation}
        courseId={courseId}
        difficulty={currentData?.metadata?.difficulty}
        estimatedTime={currentData?.metadata?.estimatedTime}
      />
    </div>
  );
}
