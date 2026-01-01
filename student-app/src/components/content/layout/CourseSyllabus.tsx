/**
 * Course Syllabus Sidebar Component
 * Displays course structure with units, sections, and subsections
 */

import { useNavigate } from 'react-router-dom';
import { calculateSubsectionProgress } from '../../../utils/courseHelpers';
import {
  calculateCircumference,
  calculateStrokeDashOffset,
  getProgressColorClass,
} from '../../../utils/progressCalculator';
import { PROGRESS_CONFIG } from '../../../constants/contentConstants';

interface CourseSyllabusProps {
  course: any;
  courseId?: string;
  subsectionId?: string;
  expandedUnits: Set<string>;
  expandedSections: Set<string>;
  onToggleUnit: (unitId: string) => void;
  onToggleSection: (sectionId: string) => void;
}

export function CourseSyllabus({
  course,
  courseId,
  subsectionId,
  expandedUnits,
  expandedSections,
  onToggleUnit,
  onToggleSection,
}: CourseSyllabusProps) {
  const navigate = useNavigate();

  if (!course?.units) return null;

  const circumference = calculateCircumference(PROGRESS_CONFIG.CIRCLE_RADIUS);

  return (
    <aside className="hidden lg:flex w-60 xl:w-64 shrink-0 flex-col h-[calc(100vh-120px)] sticky top-24 pr-2 overflow-hidden">
      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 px-2">
        Course Syllabus
      </h3>

      <nav className="flex flex-col gap-2 overflow-y-auto custom-scroll flex-1 pb-4">
        {course.units.map((unit: any, unitIndex: number) => {
          const isUnitExpanded = expandedUnits.has(unit._id);
          const hasActiveSubsection = unit.sections?.some((section: any) =>
            section.subsections?.some((sub: any) => sub._id === subsectionId)
          );
          
          return (
          <div key={unit._id}>
            {/* Unit Header */}
            <button
              onClick={() => onToggleUnit(unit._id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition-all ${
                hasActiveSubsection
                  ? 'bg-white dark:bg-surface-dark shadow-md border-2 border-primary/30'
                  : 'bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center size-8 rounded-full bg-primary text-[#0d1b13] text-sm font-bold">
                  {unitIndex + 1}
                </span>
                <span className="text-sm font-bold text-[#0d1b13] dark:text-white line-clamp-1">
                  {unit.title}
                </span>
              </div>
              <span
                className={`material-symbols-outlined text-gray-400 text-sm transition-transform ${
                  isUnitExpanded ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>

            {/* Sections */}
            {isUnitExpanded && unit.sections && (
              <div className="ml-4 mt-2 border-l-2 border-primary pl-3 flex flex-col gap-2">
                {unit.sections.map((section: any) => (
                  <div key={section._id}>
                    {/* Section Header */}
                    <button
                      onClick={() => onToggleSection(section._id)}
                      className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors group"
                    >
                      <span className="text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider line-clamp-1">
                        {section.title}
                      </span>
                      <span
                        className={`material-symbols-outlined text-gray-400 text-sm transition-transform ${
                          expandedSections.has(section._id) ? 'rotate-180' : ''
                        }`}
                      >
                        expand_more
                      </span>
                    </button>

                    {/* Subsections */}
                    {expandedSections.has(section._id) && section.subsections && (
                      <div className="flex flex-col gap-1 mt-1">
                        {section.subsections.map((sub: any, subIndex: number) => {
                          const isActive = sub._id === subsectionId;
                          const progress = calculateSubsectionProgress(
                            sub._id,
                            subsectionId || '',
                            subIndex,
                            section.subsections,
                            PROGRESS_CONFIG.ACTIVE_PROGRESS
                          );
                          const strokeDashoffset = calculateStrokeDashOffset(progress);
                          const progressColor = getProgressColorClass(progress, isActive);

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
                                    r={PROGRESS_CONFIG.CIRCLE_RADIUS}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="text-gray-200 dark:text-gray-700"
                                  />
                                  {/* Progress circle */}
                                  <circle
                                    cx="10"
                                    cy="10"
                                    r={PROGRESS_CONFIG.CIRCLE_RADIUS}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeDasharray={circumference}
                                    strokeDashoffset={strokeDashoffset}
                                    strokeLinecap="round"
                                    className={`transition-all duration-300 ${progressColor}`}
                                  />
                                </svg>
                                {/* Checkmark for completed */}
                                {progress === PROGRESS_CONFIG.COMPLETED_PROGRESS && (
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-[12px] text-primary">
                                      check
                                    </span>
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
          );
        })}
      </nav>

      {/* Pro Tip Card */}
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
  );
}
