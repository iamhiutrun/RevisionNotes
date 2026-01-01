import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { revisionContentAPI } from '../services/api';
import { RevisionContent } from '../types';

export default function ContentViewPage() {
  const { id, courseId, subsectionId } = useParams<{ id?: string; courseId?: string; subsectionId?: string }>();
  const navigate = useNavigate();
  const [content, setContent] = useState<RevisionContent | null>(null);
  const [subsection, setSubsection] = useState<any>(null);
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress] = useState(40);
  const [expandedUnits, setExpandedUnits] = useState<Set<string>>(new Set());
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (id) {
      fetchContent();
    } else if (courseId && subsectionId) {
      fetchSubsection();
    }
  }, [id, courseId, subsectionId]);

  const fetchContent = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const response = await revisionContentAPI.getById(id);
      setContent(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load content. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubsection = async () => {
    if (!courseId || !subsectionId) return;

    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3001/api/courses/${courseId}`);
      const courseData = await response.json();
      const courseObj = courseData.data || courseData;
      setCourse(courseObj);
      
      // Find subsection in nested structure
      let foundSubsection: any = null;
      let parentSection: any = null;
      let parentUnit: any = null;
      
      for (const unit of courseObj.units || []) {
        for (const section of unit.sections || []) {
          const sub = (section.subsections || []).find((s: any) => s._id === subsectionId);
          if (sub) {
            foundSubsection = sub;
            parentSection = section;
            parentUnit = unit;
            break;
          }
        }
        if (foundSubsection) break;
      }
      
      if (foundSubsection && parentUnit && parentSection) {
        // Auto-expand the unit and section containing this subsection
        setExpandedUnits(new Set([parentUnit._id]));
        setExpandedSections(new Set([parentSection._id]));
        
        // Transform to match content structure
        setSubsection({
          ...foundSubsection,
          metadata: {
            topic: parentUnit?.title || '',
            subtopic: parentSection?.title || '',
            subSubtopic: foundSubsection.title
          }
        });
        setError(null);
      } else {
        setError('Subsection not found');
      }
    } catch (err) {
      setError('Failed to load content. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderBlock = (block: any, sectionNumber?: number) => {
    // Transform backend block type to frontend type
    const blockType = block.type === 'heading' ? 'title' : block.type;
    
    switch (blockType) {
      case 'title':
        // Check if content contains HTML tags
        const isHtmlContent = /<\/?[a-z][\s\S]*>/i.test(block.content);
        
        if (isHtmlContent) {
          // Render as HTML content
          return (
            <div
              key={block._id || block.id}
              className="text-lg md:text-xl text-gray-600 dark:text-gray-300 leading-relaxed mb-8"
              dangerouslySetInnerHTML={{ __html: block.content }}
            />
          );
        }
        
        return (
          <div className="mb-8" key={block._id || block.id}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e7f3ec] dark:bg-[#1f3528] text-[#0d1b13] dark:text-white text-xs font-bold uppercase tracking-wider mb-4">
              <span className="material-symbols-outlined text-[16px]">school</span>
              {(subsection?.metadata?.topic || content?.metadata?.topic)}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-[#0d1b13] dark:text-white mb-4">
              {block.content}
            </h1>
          </div>
        );

      case 'text':
        return (
          <div
            key={block._id || block.id}
            className="text-lg md:text-xl text-gray-600 dark:text-gray-300 leading-relaxed mb-8"
            dangerouslySetInnerHTML={{ __html: block.content }}
          />
        );

      case 'section':
        const imagePosition = block.imagePosition || 'top';
        const hasImage = block.imageUrl && imagePosition !== 'none';
        
        return (
          <section
            key={block._id || block.id}
            className="bg-surface-light dark:bg-surface-dark rounded-2xl p-6 md:p-8 shadow-card mb-8 border border-gray-100 dark:border-white/5 scroll-mt-32"
            id={block._id || block.id}
          >
            {block.title && (
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <span className="flex items-center justify-center size-8 rounded-full bg-primary/20 text-primary-dark dark:text-primary text-sm font-bold">
                  {sectionNumber || '1'}
                </span>
                {block.title}
              </h2>
            )}
            
            {/* Image Top */}
            {hasImage && imagePosition === 'top' && (
              <div className="mb-6">
                <img
                  src={block.imageUrl}
                  alt={block.title || 'Section image'}
                  className="w-full rounded-lg object-cover"
                />
              </div>
            )}
            
            {/* Image Left or Right */}
            {hasImage && (imagePosition === 'left' || imagePosition === 'right') ? (
              <div className={`flex flex-col md:flex-row gap-6 items-start ${
                imagePosition === 'right' ? 'md:flex-row-reverse' : ''
              }`}>
                <div className="md:w-1/2 shrink-0">
                  <img
                    src={block.imageUrl}
                    alt={block.title || 'Section image'}
                    className="w-full rounded-lg object-cover"
                  />
                </div>
                <div
                  className="flex-1 text-gray-600 dark:text-gray-300 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: block.content }}
                />
              </div>
            ) : (
              <div
                className="text-gray-600 dark:text-gray-300 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: block.content }}
              />
            )}
            
            {/* Image Bottom */}
            {hasImage && imagePosition === 'bottom' && (
              <div className="mt-6">
                <img
                  src={block.imageUrl}
                  alt={block.title || 'Section image'}
                  className="w-full rounded-lg object-cover"
                />
              </div>
            )}
          </section>
        );

      case 'callout':
        const calloutStyles: Record<string, any> = {
          'definition': {
            bg: 'bg-[#e0f2fe] dark:bg-[#0c4a6e]/30',
            border: 'border-blue-400',
            iconBg: 'bg-blue-100 dark:bg-blue-900/50',
            icon: 'menu_book',
            iconColor: 'text-blue-600 dark:text-blue-400',
            titleColor: 'text-blue-800 dark:text-blue-200',
            textColor: 'text-blue-900/80 dark:text-blue-100/80',
            label: 'Key Definition'
          },
          'tip': {
            bg: 'bg-amber-50 dark:bg-amber-900/20',
            border: 'border-amber-400',
            iconBg: 'bg-amber-100 dark:bg-amber-900/40',
            icon: 'lightbulb',
            iconColor: 'text-amber-600 dark:text-amber-400',
            titleColor: 'text-amber-800 dark:text-amber-200',
            textColor: 'text-amber-900/80 dark:text-amber-100/80',
            label: 'Exam Tip'
          },
          'warning': {
            bg: 'bg-red-50 dark:bg-red-900/20',
            border: 'border-red-400',
            iconBg: 'bg-red-100 dark:bg-red-900/40',
            icon: 'warning',
            iconColor: 'text-red-600 dark:text-red-400',
            titleColor: 'text-red-800 dark:text-red-200',
            textColor: 'text-red-900/80 dark:text-red-100/80',
            label: 'Warning'
          },
        };

        const calloutType = (block.calloutType || 'tip').toLowerCase();
        const style = calloutStyles[calloutType] || calloutStyles['tip'];

        return (
          <div
            key={block._id || block.id}
            className={`mb-8 p-6 rounded-2xl ${style.bg} border-l-4 ${style.border} flex gap-4 items-start relative overflow-hidden`}
          >
            <div className={`p-2 ${style.iconBg} rounded-full shrink-0 ${style.iconColor} z-10`}>
              <span className="material-symbols-outlined">{style.icon}</span>
            </div>
            <div className="z-10">
              <h3 className={`${style.titleColor} font-bold text-lg mb-1`}>
                {block.title || style.label}
              </h3>
              <div
                className={`${style.textColor} text-sm leading-relaxed`}
                dangerouslySetInnerHTML={{ __html: block.content }}
              />
            </div>
            {calloutType === 'tip' && (
              <span className="material-symbols-outlined absolute -right-4 -bottom-4 text-9xl text-amber-100 dark:text-amber-900/20 rotate-12 select-none">
                emoji_objects
              </span>
            )}
          </div>
        );

      case 'code':
        return (
          <section key={block._id || block.id} className="mb-10 scroll-mt-32" id={block._id || block.id}>
            {block.title && (
              <>
                <h2 className="text-2xl font-bold mb-4">{block.title}</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  Example implementation in {block.language || 'code'}:
                </p>
              </>
            )}
            <div className="rounded-xl overflow-hidden bg-[#1e293b] shadow-lg border border-gray-700">
              <div className="flex items-center justify-between px-4 py-2 bg-[#0f172a] border-b border-gray-700">
                <div className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-red-500"></span>
                  <span className="size-3 rounded-full bg-yellow-500"></span>
                  <span className="size-3 rounded-full bg-green-500"></span>
                  <span className="ml-2 text-xs font-mono text-gray-400">
                    {block.filename || `code.${block.language || 'txt'}`}
                  </span>
                </div>
                <button
                  onClick={() => navigator.clipboard.writeText(block.content)}
                  className="flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-white transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">content_copy</span>
                  Copy Code
                </button>
              </div>
              <div className="p-6 overflow-x-auto code-scroll">
                <pre className="font-mono text-sm leading-relaxed text-gray-300">
                  <code dangerouslySetInnerHTML={{ __html: block.content }} />
                </pre>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  const getSections = () => {
    const blocks = subsection?.blocks || content?.blocks || [];
    // Only include blocks that are actual sections or code blocks with meaningful structure
    return blocks.filter((b: any) => {
      // Include section blocks
      if (b.type === 'section') return true;
      
      // Include code blocks
      if (b.type === 'code') return true;
      
      // For heading blocks, only include if they're short (likely actual headings, not HTML content)
      if (b.type === 'heading' && b.content && b.content.length < 200 && !b.content.includes('<ul')) {
        return true;
      }
      
      return false;
    }).slice(0, 5);
  };
  
  const currentData = subsection || content;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background-light dark:bg-background-dark">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">Loading content...</p>
        </div>
      </div>
    );
  }

  if (error || !currentData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background-light dark:bg-background-dark">
        <div className="text-center">
          <p className="text-red-500 text-lg font-medium">{error || 'Content not found'}</p>
          <button
            onClick={() => courseId ? navigate(`/courses/${courseId}`) : navigate('/')}
            className="mt-4 px-8 py-3 bg-primary text-text-main rounded-2xl hover:translate-y-[-2px] transition-transform font-bold shadow-[0_4px_0_0_#24c460]"
          >
            Back to Course
          </button>
        </div>
      </div>
    );
  }

  const sections = getSections();

  const toggleUnit = (unitId: string) => {
    setExpandedUnits(prev => {
      const newSet = new Set(prev);
      if (newSet.has(unitId)) {
        newSet.delete(unitId);
      } else {
        newSet.add(unitId);
      }
      return newSet;
    });
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  // Get navigation info (previous/next subsections)
  const getNavigationInfo = () => {
    if (!course?.units || !subsectionId) {
      return { previous: null, next: null };
    }

    const allSubsections: Array<{ unitId: string; sectionId: string; subsectionId: string }> = [];
    
    // Flatten all subsections with their parent info
    course.units.forEach((unit: any) => {
      unit.sections?.forEach((section: any) => {
        section.subsections?.forEach((sub: any) => {
          allSubsections.push({
            unitId: unit._id,
            sectionId: section._id,
            subsectionId: sub._id
          });
        });
      });
    });

    // Find current index
    const currentIndex = allSubsections.findIndex(item => item.subsectionId === subsectionId);
    
    if (currentIndex === -1) {
      return { previous: null, next: null };
    }

    return {
      previous: currentIndex > 0 ? allSubsections[currentIndex - 1] : null,
      next: currentIndex < allSubsections.length - 1 ? allSubsections[currentIndex + 1] : null
    };
  };

  const navigation = getNavigationInfo();

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark text-[#0d1b13] dark:text-white flex flex-col pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-[#e7f3ec] dark:border-[#1f3528]">
        <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => courseId ? navigate(`/courses/${courseId}`) : navigate('/')}
                className="flex items-center justify-center size-10 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-gray-500 dark:text-gray-400"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            {/* Progress Bar */}
            <div className="flex flex-col items-center flex-1 max-w-md">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                {currentData?.metadata?.topic || 'Course Content'}
              </h2>
              <div className="w-full h-3 bg-[#e7f3ec] dark:bg-[#1f3528] rounded-full overflow-hidden relative">
                <div
                  className="absolute top-0 left-0 h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            {/* Bookmark Button */}
            <div className="flex items-center gap-2">
              <button className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-surface-dark border border-[#e7f3ec] dark:border-[#1f3528] text-sm font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                <span className="material-symbols-outlined text-[20px] text-primary">bookmark</span>
                <span>Save</span>
              </button>
              <button className="md:hidden flex items-center justify-center size-10 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-primary">
                <span className="material-symbols-outlined">bookmark</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto flex flex-col lg:flex-row gap-6 lg:gap-8 px-4 md:px-6 py-8">
        {/* Left Sidebar - Course Navigation */}
        <aside className="hidden lg:flex w-60 xl:w-64 shrink-0 flex-col h-[calc(100vh-120px)] sticky top-24 pr-2 overflow-hidden">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 px-2">
            Course Syllabus
          </h3>
          <nav className="flex flex-col gap-2 overflow-y-auto custom-scroll flex-1 pb-4">
            {course?.units && course.units.map((unit: any, unitIndex: number) => (
              <div key={unit._id}>
                {/* Unit Header */}
                <button
                  onClick={() => toggleUnit(unit._id)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white dark:bg-surface-dark shadow-sm border border-[#e7f3ec] dark:border-[#1f3528] hover:border-primary/30 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center size-6 rounded bg-primary text-[#0d1b13] text-xs font-bold">
                      {unitIndex + 1}
                    </span>
                    <span className="text-sm font-bold text-[#0d1b13] dark:text-white line-clamp-1">
                      {unit.title}
                    </span>
                  </div>
                  <span className={`material-symbols-outlined text-gray-400 text-sm transition-transform ${expandedUnits.has(unit._id) ? 'rotate-180' : ''}`}>
                    expand_more
                  </span>
                </button>

                {/* Sections */}
                {expandedUnits.has(unit._id) && unit.sections && (
                  <div className="ml-4 mt-2 border-l-2 border-gray-200 dark:border-white/10 pl-3 flex flex-col gap-2">
                    {unit.sections.map((section: any) => (
                      <div key={section._id}>
                        {/* Section Header */}
                        <button
                          onClick={() => toggleSection(section._id)}
                          className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors group"
                        >
                          <span className="text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider line-clamp-1">
                            {section.title}
                          </span>
                          <span className={`material-symbols-outlined text-gray-400 text-sm transition-transform ${expandedSections.has(section._id) ? 'rotate-180' : ''}`}>
                            expand_more
                          </span>
                        </button>

                        {/* Subsections */}
                        {expandedSections.has(section._id) && section.subsections && (
                          <div className="flex flex-col gap-1 mt-1">
                            {section.subsections.map((sub: any, subIndex: number) => {
                              const isActive = sub._id === subsectionId;
                              // Calculate progress (for demo: active=40%, others based on position)
                              const progress = isActive ? 40 : (subIndex < section.subsections.findIndex((s: any) => s._id === subsectionId) ? 100 : 0);
                              const circumference = 2 * Math.PI * 8; // radius = 8
                              const strokeDashoffset = circumference - (progress / 100) * circumference;
                              
                              return (
                                <button
                                  key={sub._id}
                                  onClick={() => navigate(`/courses/${courseId}/subsections/${sub._id}`)}
                                  className={`px-2 py-2 text-sm rounded-lg transition-colors flex items-center gap-2 ${
                                    isActive
                                      ? 'font-bold text-[#0d1b13] dark:text-white bg-primary/10 border border-primary/30'
                                      : 'font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5'
                                  }`}
                                >
                                  {/* Circular Progress Indicator */}
                                  <div className="relative shrink-0">
                                    <svg className="size-5 -rotate-90" viewBox="0 0 20 20">
                                      {/* Background circle */}
                                      <circle
                                        cx="10"
                                        cy="10"
                                        r="8"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        className="text-gray-200 dark:text-gray-700"
                                      />
                                      {/* Progress circle */}
                                      <circle
                                        cx="10"
                                        cy="10"
                                        r="8"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeDasharray={circumference}
                                        strokeDashoffset={strokeDashoffset}
                                        strokeLinecap="round"
                                        className={`transition-all duration-300 ${
                                          progress === 100 ? 'text-primary' : isActive ? 'text-amber-500' : 'text-gray-400'
                                        }`}
                                      />
                                    </svg>
                                    {/* Checkmark for completed */}
                                    {progress === 100 && (
                                      <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="material-symbols-outlined text-[12px] text-primary">check</span>
                                      </div>
                                    )}
                                  </div>
                                  <span className="line-clamp-1 flex-1 text-left">{sub.title}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="mt-auto pt-6">
            <div className="p-4 rounded-xl bg-gradient-to-br from-[#0d1b13] to-[#1a2e22] text-white shadow-lg">
              <p className="text-xs font-bold text-primary mb-1">PRO TIP</p>
              <p className="text-xs text-gray-300 mb-3">
                Unlock all past papers with a Pro account.
              </p>
              <button className="w-full py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold transition-colors">
                Learn More
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 w-full">
          {(currentData?.blocks && currentData.blocks.length > 0) ? (
            (() => {
              let sectionCount = 0;
              return currentData.blocks.map((block: any) => {
                if (block.type === 'section') {
                  sectionCount++;
                  return renderBlock(block, sectionCount);
                }
                return renderBlock(block);
              });
            })()
          ) : (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center size-20 rounded-full bg-gray-100 dark:bg-white/5 mb-4">
                <span className="material-symbols-outlined text-4xl text-gray-400">description</span>
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-lg font-medium">
                Content is being prepared...
              </p>
              <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">
                Check back later for the complete revision notes.
              </p>
            </div>
          )}
        </main>

        {/* Right Sidebar - Table of Contents */}
        <aside className="hidden xl:block w-60 shrink-0 h-[calc(100vh-120px)] sticky top-24 pl-2 overflow-hidden">
          <nav className="flex flex-col gap-6 overflow-y-auto custom-scroll h-full pb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 px-2">
                Table of Contents
              </h3>
              <div className="flex flex-col gap-2 relative">
                <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-gray-100 dark:bg-white/5 -z-10"></div>
                {sections.map((section: any, index: number) => (
                  <a
                    key={section._id || section.id}
                    href={`#${section._id || section.id}`}
                    className={
                      index === 0
                        ? 'flex items-center gap-3 px-4 py-3 rounded-xl bg-[#e7f3ec] dark:bg-[#1f3528] text-[#0d1b13] dark:text-white transition-colors border border-transparent shadow-sm'
                        : 'flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-300 transition-colors'
                    }
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {section.type === 'code' ? 'code' : 'book_2'}
                    </span>
                    <span className={index === 0 ? 'font-bold text-sm' : 'font-medium text-sm'}>
                      {section.title || section.content?.substring(0, 50) || `Section ${index + 1}`}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary">lightbulb</span>
                <div>
                  <p className="text-xs font-bold text-[#0d1b13] dark:text-white mb-1">
                    Daily Streak!
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-300">
                    Complete this topic to reach a 5-day streak.
                  </p>
                </div>
              </div>
            </div>
          </nav>
        </aside>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 w-full bg-white dark:bg-[#15281e] border-t border-[#e7f3ec] dark:border-[#1f3528] py-4 z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 flex items-center justify-between gap-4">
          <button
            onClick={() => navigation.previous ? navigate(`/courses/${courseId}/subsections/${navigation.previous.subsectionId}`) : navigate(`/courses/${courseId}`)}
            disabled={!navigation.previous}
            className={`flex-1 md:flex-none md:w-40 h-12 rounded-2xl border-2 font-bold uppercase tracking-wide flex items-center justify-center gap-2 transition-colors ${
              navigation.previous
                ? 'border-gray-200 dark:border-white/10 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5'
                : 'border-gray-100 dark:border-white/5 text-gray-300 dark:text-gray-600 cursor-not-allowed'
            }`}
          >
            <span className="material-symbols-outlined">arrow_back</span>
            <span className="hidden md:inline">Previous</span>
          </button>

          <div className="hidden sm:block text-center">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
              {currentData?.metadata?.difficulty || 'Beginner'} Level
            </p>
            <p className="text-sm font-bold text-[#0d1b13] dark:text-white">
              {currentData?.metadata?.estimatedTime || 10} min read
            </p>
          </div>

          <button
            onClick={() => navigation.next ? navigate(`/courses/${courseId}/subsections/${navigation.next.subsectionId}`) : navigate(`/courses/${courseId}`)}
            disabled={!navigation.next}
            className={`flex-1 md:flex-none md:w-auto px-8 h-12 rounded-2xl font-bold uppercase tracking-wide flex items-center justify-center gap-2 transition-all ${
              navigation.next
                ? 'bg-primary shadow-[0_4px_0_0_#24c460] hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#24c460] active:translate-y-[4px] active:shadow-none text-[#0d1b13]'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
            }`}
          >
            <span>{navigation.next ? 'Continue' : 'Completed'}</span>
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
}
