/**
 * Content Header Component
 * Displays navigation, progress bar, and bookmark button
 */

import { useNavigate } from 'react-router-dom';

interface ContentHeaderProps {
  courseId?: string;
  progress: number;
  topic?: string;
}

export function ContentHeader({ courseId, progress, topic }: ContentHeaderProps) {
  const navigate = useNavigate();

  const handleClose = () => {
    if (courseId) {
      navigate(`/courses/${courseId}`);
    } else {
      navigate('/');
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-[#e7f3ec] dark:border-[#1f3528]">
      <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Close Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleClose}
              className="flex items-center justify-center size-10 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-gray-500 dark:text-gray-400"
            >
              <span className="material-symbols-outlined text-2xl">close</span>
            </button>
          </div>

          {/* Progress Bar */}
          <div className="flex flex-col items-center flex-1 max-w-md">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
              {topic || 'Course Content'}
            </h2>
            <div className="w-full h-3 bg-[#e7f3ec] dark:bg-[#1f3528] rounded-full overflow-hidden relative">
              <div
                className="absolute top-0 left-0 h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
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
  );
}
