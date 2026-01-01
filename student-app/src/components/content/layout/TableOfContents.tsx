/**
 * Table of Contents Sidebar Component
 * Displays navigable section links
 */

import { useState, useEffect } from 'react';

interface TableOfContentsProps {
  sections: any[];
}

export function TableOfContents({ sections }: TableOfContentsProps) {
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    const handleScroll = () => {
      const sectionElements = sections.map(section => 
        document.getElementById(section._id || section.id)
      ).filter(Boolean);
      
      const currentSection = sectionElements.find(element => {
        if (!element) return false;
        const rect = element.getBoundingClientRect();
        return rect.top <= 150 && rect.bottom >= 150;
      });
      
      if (currentSection?.id) {
        setActiveSection(currentSection.id);
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, [sections]);

  if (sections.length === 0) return null;

  return (
    <aside className="hidden xl:block w-60 shrink-0 h-[calc(100vh-120px)] sticky top-24 pl-2 overflow-hidden">
      <nav className="flex flex-col gap-6 overflow-y-auto custom-scroll h-full pb-4">
        <div>
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 px-2">
            Table of Contents
          </h3>
          <div className="flex flex-col gap-2 relative">
            <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-primary/20 dark:bg-primary/10 -z-10" />
            {sections.map((section: any, index: number) => {
              const isActive = activeSection === (section._id || section.id);
              
              return (
              <a
                key={section._id || section.id}
                href={`#${section._id || section.id}`}
                onClick={() => setActiveSection(section._id || section.id)}
                className={
                  isActive
                    ? 'flex items-center gap-3 px-4 py-3 rounded-xl bg-[#e7f3ec] dark:bg-[#1f3528] text-[#0d1b13] dark:text-white transition-colors border border-transparent shadow-sm'
                    : 'flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-300 transition-colors'
                }
              >
                <span className={`material-symbols-outlined text-[20px] ${
                  isActive ? 'text-primary' : ''
                }`}>
                  {section.type === 'code' ? 'code' : 'book_2'}
                </span>
                <span className={isActive ? 'font-bold text-sm' : 'font-medium text-sm'}>
                  {section.title || section.content?.substring(0, 50) || `Section ${index + 1}`}
                </span>
              </a>
              );
            })}
          </div>
        </div>

        {/* Daily Streak Card */}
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
  );
}
