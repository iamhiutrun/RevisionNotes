/**
 * Bottom Navigation Component
 * Provides previous/next navigation between subsections
 */

import { useNavigate } from 'react-router-dom';
import { NavigationInfo } from '../../../utils/courseHelpers';
import { DEFAULT_VALUES } from '../../../constants/contentConstants';

interface BottomNavigationProps {
  navigation: NavigationInfo;
  courseId?: string;
  difficulty?: string;
  estimatedTime?: number;
}

export function BottomNavigation({
  navigation,
  courseId,
  difficulty = DEFAULT_VALUES.DIFFICULTY,
  estimatedTime = DEFAULT_VALUES.ESTIMATED_TIME,
}: BottomNavigationProps) {
  const navigate = useNavigate();

  const handlePrevious = () => {
    if (navigation.previous) {
      navigate(`/courses/${courseId}/subsections/${navigation.previous.subsectionId}`);
    } else {
      navigate(`/courses/${courseId}`);
    }
  };

  const handleNext = () => {
    if (navigation.next) {
      navigate(`/courses/${courseId}/subsections/${navigation.next.subsectionId}`);
    } else {
      navigate(`/courses/${courseId}`);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 w-full bg-white dark:bg-[#15281e] border-t border-[#e7f3ec] dark:border-[#1f3528] py-4 z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 flex items-center justify-between gap-4">
        {/* Previous Button */}
        <button
          onClick={handlePrevious}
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

        {/* Content Info */}
        <div className="hidden sm:block text-center">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
            {difficulty} Level
          </p>
          <p className="text-sm font-bold text-[#0d1b13] dark:text-white">
            {estimatedTime} min read
          </p>
        </div>

        {/* Next/Continue Button */}
        <button
          onClick={handleNext}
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
  );
}
