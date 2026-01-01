import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_CONFIG, API_ENDPOINTS } from '../constants/apiConstants';

interface Course {
  _id: string;
  title: string;
  program: string;
  examBoard: string;
  examCode: string;
  level: string;
  description: string;
  visibility: string;
  units?: any[];
}

// Color mapping for different programs
const PROGRAM_COLORS: Record<string, { bg: string; icon: string; text: string; accent: string }> = {
  'GCSE': { bg: 'bg-emerald-50 dark:bg-emerald-900/20', icon: 'school', text: 'text-emerald-500', accent: 'emerald' },
  'A-Level': { bg: 'bg-purple-50 dark:bg-purple-900/20', icon: 'terminal', text: 'text-purple-500', accent: 'purple' },
  'AP': { bg: 'bg-blue-50 dark:bg-blue-900/20', icon: 'code_blocks', text: 'text-blue-500', accent: 'blue' },
  'IB': { bg: 'bg-indigo-50 dark:bg-indigo-900/20', icon: 'language', text: 'text-indigo-500', accent: 'indigo' },
};

// Difficulty color mapping
const DIFFICULTY_COLORS: Record<string, { color: string; bars: number }> = {
  'beginner': { color: 'text-primary', bars: 1 },
  'intermediate': { color: 'text-yellow-500', bars: 2 },
  'advanced': { color: 'text-orange-500', bars: 3 },
};

export default function CoursesPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProgram, setSelectedProgram] = useState<string>('all');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.COURSES}?status=published`, {
        headers: {
          'Cache-Control': 'no-cache',
        },
      });
      const data = await response.json();
      setCourses(data.data || []);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    // Navigate to course detail page
    navigate(`/courses/${courseId}`);
  };

  const filteredCourses = selectedProgram === 'all' 
    ? courses 
    : courses.filter(course => course.program === selectedProgram);

  const programs = ['all', ...Array.from(new Set(courses.map(c => c.program)))];

  const getProgramLabel = (program: string) => {
    const labels: Record<string, string> = {
      'all': 'All Programs',
      'GCSE': 'Cambridge GCSE',
      'A-Level': 'A-Level',
      'AP': 'Advanced Placement (AP)',
      'IB': 'International Baccalaureate'
    };
    return labels[program] || program;
  };

  const getDifficultyInfo = (level: string) => {
    const levelLower = level.toLowerCase();
    if (levelLower.includes('igcse') || levelLower.includes('o level') || levelLower.includes('principles')) {
      return { level: 'Beginner', ...DIFFICULTY_COLORS.beginner };
    } else if (levelLower.includes('as') || levelLower.includes('intermediate')) {
      return { level: 'Intermediate', ...DIFFICULTY_COLORS.intermediate };
    } else {
      return { level: 'Advanced', ...DIFFICULTY_COLORS.advanced };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
          <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">Loading courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen flex flex-col font-display text-text-main dark:text-white transition-colors duration-200">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 w-full border-b border-[#e7f3ec] dark:border-white/10 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo & Nav */}
            <div className="flex items-center gap-8">
              <a className="flex items-center gap-3 group" href="/">
                <div className="size-8 text-primary transition-transform group-hover:scale-110">
                  <svg className="w-full h-full" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8.57829 8.57829C5.52816 11.6284 3.451 15.5145 2.60947 19.7452C1.76794 23.9758 2.19984 28.361 3.85056 32.3462C5.50128 36.3314 8.29667 39.7376 11.8832 42.134C15.4698 44.5305 19.6865 45.8096 24 45.8096C28.3135 45.8096 32.5302 44.5305 36.1168 42.134C39.7033 39.7375 42.4987 36.3314 44.1494 32.3462C45.8002 28.361 46.2321 23.9758 45.3905 19.7452C44.549 15.5145 42.4718 11.6284 39.4217 8.57829L24 24L8.57829 8.57829Z" fill="currentColor" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">CS Revise</h2>
              </a>
              <nav className="hidden md:flex items-center gap-6">
                <a className="text-sm font-medium text-slate-900 dark:text-white border-b-2 border-primary" href="/">Courses</a>
                <a className="text-sm font-medium text-slate-600 hover:text-primary dark:text-slate-300 dark:hover:text-primary transition-colors" href="#">Practice</a>
              </nav>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex relative items-center h-10 w-64 bg-surface-light dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
                <span className="material-symbols-outlined absolute left-3 text-slate-400 text-[20px]">search</span>
                <input className="w-full h-full bg-transparent border-none pl-10 pr-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-0" placeholder="Search syllabus..." />
              </div>
              <button className="relative flex items-center justify-center size-10 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                <span className="material-symbols-outlined text-slate-600 dark:text-slate-300">notifications</span>
                <span className="absolute top-2 right-2 size-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
              </button>
              <div className="size-10 rounded-full bg-gradient-to-br from-primary to-emerald-400 flex items-center justify-center text-white font-bold text-sm border-2 border-white dark:border-slate-700 shadow-sm">
                {localStorage.getItem('userName')?.charAt(0).toUpperCase() || 'U'}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Heading */}
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-3 tracking-tight">
            Select Your Computer Science Program
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl">
            Choose the syllabus that matches your exam code. We'll personalize your learning path, quizzes, and revision notes.
          </p>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap gap-3 mb-8">
          {programs.map((program) => (
            <button
              key={program}
              onClick={() => setSelectedProgram(program)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all ${
                selectedProgram === program
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-lg transform hover:-translate-y-0.5'
                  : 'bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-primary hover:text-primary dark:hover:border-primary'
              }`}
            >
              {getProgramLabel(program)}
            </button>
          ))}
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-12">
          {filteredCourses.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-600 mb-4">school_off</span>
              <p className="text-slate-500 dark:text-slate-400">No courses available yet.</p>
            </div>
          ) : (
            filteredCourses.map((course) => {
              const isSelected = selectedCourseId === course._id;
              const colorScheme = PROGRAM_COLORS[course.program] || PROGRAM_COLORS['GCSE'];
              const difficultyInfo = getDifficultyInfo(course.level);

              return (
                <div
                  key={course._id}
                  className={`group relative flex flex-col bg-surface-light dark:bg-surface-dark rounded-2xl p-6 border-2 ${
                    isSelected
                      ? 'border-primary shadow-glow'
                      : 'border-transparent hover:border-slate-200 dark:hover:border-slate-600'
                  } shadow-soft hover:shadow-lg cursor-pointer transform hover:-translate-y-1 transition-all duration-300`}
                  onClick={() => handleSelectCourse(course._id)}
                >
                  {isSelected && (
                    <div className="absolute -top-3 -right-3 bg-primary text-slate-900 rounded-full p-1 shadow-md z-10">
                      <span className="material-symbols-outlined text-[20px] font-bold block">check</span>
                    </div>
                  )}

                  <div className="flex justify-between items-start mb-4">
                    <div className={`size-12 rounded-xl ${colorScheme.bg} flex items-center justify-center ${colorScheme.text} mb-2`}>
                      <span className="material-symbols-outlined text-[28px]">{colorScheme.icon}</span>
                    </div>
                    <span className={`px-3 py-1 rounded-full ${
                      isSelected 
                        ? 'bg-[#e7f3ec] dark:bg-primary/10 text-slate-800 dark:text-primary border border-primary/30'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    } text-xs font-bold uppercase tracking-wide transition-colors`}>
                      {course.examCode}
                    </span>
                  </div>

                  <h3 className={`text-xl font-bold text-slate-900 dark:text-white mb-2 ${
                    isSelected ? 'text-primary' : `group-hover:${colorScheme.text}`
                  } transition-colors`}>
                    {course.title}
                  </h3>

                  <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 line-clamp-2 min-h-[2.5rem]">
                    {course.description || 'Comprehensive computer science curriculum covering essential topics and practical skills.'}
                  </p>

                  <div className="mt-auto pt-4 border-t border-slate-100 dark:border-white/5">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Difficulty</span>
                      <span className={`text-xs font-bold ${difficultyInfo.color}`}>{difficultyInfo.level}</span>
                    </div>

                    {/* Progress Bar */}
                    <div className="flex gap-1 h-2 mb-6">
                      {[1, 2, 3].map((bar) => (
                        <div
                          key={bar}
                          className={`flex-1 rounded-full ${
                            bar <= difficultyInfo.bars
                              ? difficultyInfo.color.replace('text-', 'bg-')
                              : 'bg-slate-200 dark:bg-slate-700'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                        isSelected
                          ? 'bg-primary text-slate-900 shadow-[0_4px_0_0_#24c762] active:shadow-[0_2px_0_0_#24c762] active:translate-y-[2px]'
                          : 'bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 shadow-[0_4px_0_0_#e2e8f0] dark:shadow-[0_4px_0_0_#334155] group-hover:bg-slate-50 dark:group-hover:bg-slate-700 group-hover:border-slate-300 dark:group-hover:border-slate-500 active:shadow-none active:translate-y-[4px]'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Select Program'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Help */}
        <div className="flex justify-center mt-4">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Can't find your syllabus? <a className="text-primary font-bold hover:underline" href="#">Request a new program</a>
          </p>
        </div>
      </main>
    </div>
  );
}
