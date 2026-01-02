import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { questionSetsAPI } from '../services/api';
import type { QuestionSet } from '../types';

// Icon and color mapping for question sets
const ICON_COLORS = [
  { icon: 'memory', bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-500' },
  { icon: 'hub', bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-500' },
  { icon: 'emoji_objects', bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-500' },
  { icon: 'code', bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-500' },
  { icon: 'storage', bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-500' },
  { icon: 'security', bg: 'bg-teal-100 dark:bg-teal-900/30', text: 'text-teal-500' },
];

const DIFFICULTY_STYLES = {
  Easy: 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400',
  Medium: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400',
  Hard: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
};

const PROGRAMS = ['All', 'IGCSE 0478', 'A Level 9618', 'AP CSA', 'AP CSP'];

export default function QuestionSetSelection() {
  const navigate = useNavigate();
  const [questionSets, setQuestionSets] = useState<QuestionSet[]>([]);
  const [filteredSets, setFilteredSets] = useState<QuestionSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProgram, setSelectedProgram] = useState('All');
  const [userProgress] = useState<Record<string, { completed: number; total: number }>>({});

  useEffect(() => {
    fetchQuestionSets();
  }, []);

  useEffect(() => {
    filterQuestionSets();
  }, [selectedProgram, questionSets]);

  const fetchQuestionSets = async () => {
    try {
      setLoading(true);
      const response = await questionSetsAPI.getAll();
      const sets = response.data || response;
      // Only show published question sets
      const publishedSets = sets.filter((set: QuestionSet) => set.status === 'published');
      setQuestionSets(publishedSets);
    } catch (error) {
      console.error('Error fetching question sets:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterQuestionSets = () => {
    if (selectedProgram === 'All') {
      setFilteredSets(questionSets);
    } else {
      setFilteredSets(
        questionSets.filter((set) =>
          set.program.some((prog) => prog.includes(selectedProgram))
        )
      );
    }
  };

  const getIconForSet = (index: number) => {
    return ICON_COLORS[index % ICON_COLORS.length];
  };

  const getProgress = (setId: string, totalQuestions: number) => {
    const progress = userProgress[setId];
    if (!progress) {
      return { completed: 0, total: totalQuestions, percentage: 0, status: 'Not Started' };
    }
    const percentage = (progress.completed / progress.total) * 100;
    let status = 'Progress';
    if (percentage === 0) status = 'Not Started';
    else if (percentage === 100) status = 'Completed!';
    else if (percentage >= 80) status = 'Almost there';
    return { ...progress, percentage, status };
  };

  const getButtonText = (progress: ReturnType<typeof getProgress>) => {
    if (progress.percentage === 0) return { text: 'Start Practice', icon: 'play_arrow', style: 'primary' };
    if (progress.percentage === 100) return { text: 'Review Set', icon: 'history', style: 'secondary' };
    if (progress.percentage >= 80) return { text: 'Finish Set', icon: 'play_arrow', style: 'primary' };
    return { text: 'Resume Practice', icon: 'play_arrow', style: 'primary' };
  };

  return (
    <div className="min-h-screen bg-background text-text-main flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between border-b-2 border-gray-200 bg-white/95 backdrop-blur px-6 py-3 lg:px-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center size-10 rounded-xl bg-primary/20 text-primary-dark">
            <span className="material-symbols-outlined !text-3xl">school</span>
          </div>
          <h2 className="text-xl font-extrabold tracking-tight text-text-main hidden sm:block">
            Revision CS
          </h2>
        </div>
        <div className="flex items-center gap-4 lg:gap-6">
          <div className="hidden sm:flex items-center gap-3">
            <div className="flex cursor-pointer items-center gap-2 rounded-xl border-2 border-transparent bg-orange-100 px-3 py-1.5 hover:bg-orange-200 transition">
              <span className="material-symbols-outlined text-orange-500" style={{ fontVariationSettings: '"FILL" 1' }}>
                local_fire_department
              </span>
              <span className="text-sm font-bold text-orange-600">12</span>
            </div>
            <div className="flex cursor-pointer items-center gap-2 rounded-xl border-2 border-transparent bg-blue-100 px-3 py-1.5 hover:bg-blue-200 transition">
              <span className="material-symbols-outlined text-blue-500" style={{ fontVariationSettings: '"FILL" 1' }}>
                diamond
              </span>
              <span className="text-sm font-bold text-blue-600">450</span>
            </div>
          </div>
          <div
            className="bg-center bg-no-repeat bg-cover rounded-xl size-10 border-2 border-gray-200 cursor-pointer hover:opacity-80 transition"
            style={{
              backgroundImage:
                'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCuDLRTihbNrBdG040pMb9q54Dehzl3HNd843fVP-uaBm6cFIhxMknzcUMBVILvIdkbSgXEk4C5GQ5kDOf4Cdm9axIoOTUpc0TMNMAXkyHkbUKVoiefBZ1mgLwMOwoI25zPykqvA6MSdCbCgKSK3NYrV_J5BlIpj6ZTP5523K8g0JmfUZi8chNNsaPuKJLETYnW9t_iPCNHB129olW7IbXHE7m52joqnARlGuzK_Jl9oVrHcCbXw4E-U0fAsZVF2bA-FKgPb6hfLmPT")',
            }}
          ></div>
        </div>
      </header>

      {/* Main Content */}
      <div className="layout-container flex h-full grow flex-col px-4 md:px-8 lg:px-40 py-6">
        <div className="layout-content-container mx-auto flex w-full max-w-[1024px] flex-1 flex-col">
          {/* Breadcrumb */}
          <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm font-medium">
            <Link to="/" className="text-gray-500 hover:text-primary transition-colors">
              Home
            </Link>
            <span className="text-gray-400">/</span>
            <span className="text-text-main">Question Sets</span>
          </nav>

          {/* Title */}
          <div className="mb-8 flex flex-col gap-2">
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-text-main">
              Choose Your Question Set
            </h1>
            <p className="text-gray-600 text-lg">Pick a set to practice your skills and earn points.</p>
          </div>

          {/* Filters */}
          <div className="mb-10 flex flex-col gap-4">
            {/* Program Filter */}
            <div className="flex flex-wrap gap-3">
              {PROGRAMS.map((program) => (
                <button
                  key={program}
                  onClick={() => setSelectedProgram(program)}
                  className={`px-5 py-2.5 rounded-xl font-bold transition-all text-sm ${
                    selectedProgram === program
                      ? 'bg-primary text-text-main shadow-btn border-b-4 border-green-600 active:border-b-0 active:translate-y-1'
                      : 'bg-white border-2 border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {program}
                </button>
              ))}
            </div>

            {/* Additional Filters */}
            <div className="flex flex-wrap items-center gap-3 border-t border-gray-200 pt-4">
              <span className="text-sm font-bold text-gray-400 uppercase tracking-wider mr-2">
                Filter by:
              </span>
              <div className="relative group">
                <button className="flex items-center gap-2 bg-transparent hover:bg-gray-100 text-gray-700 px-4 py-2 rounded-full font-medium transition border border-gray-300">
                  <span className="material-symbols-outlined text-lg">topic</span>
                  <span>Topic</span>
                  <span className="material-symbols-outlined text-lg">expand_more</span>
                </button>
              </div>
              <div className="relative group">
                <button className="flex items-center gap-2 bg-transparent hover:bg-gray-100 text-gray-700 px-4 py-2 rounded-full font-medium transition border border-gray-300">
                  <span className="material-symbols-outlined text-lg">signal_cellular_alt</span>
                  <span>Difficulty</span>
                  <span className="material-symbols-outlined text-lg">expand_more</span>
                </button>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-gray-600 font-medium">Loading question sets...</p>
              </div>
            </div>
          )}

          {/* Question Sets Grid */}
          {!loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSets.map((set, index) => {
                const iconStyle = getIconForSet(index);
                const totalQuestions = set.questions.length;
                const progress = getProgress(set._id, totalQuestions);
                const buttonConfig = getButtonText(progress);

                return (
                  <div
                    key={set._id}
                    className="group flex flex-col bg-white rounded-2xl border-2 border-gray-200 shadow-hard hover:-translate-y-1 transition-transform duration-200 overflow-hidden"
                  >
                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex justify-between items-start mb-4">
                        <div className={`size-14 rounded-2xl ${iconStyle.bg} flex items-center justify-center ${iconStyle.text}`}>
                          <span className="material-symbols-outlined !text-3xl">{iconStyle.icon}</span>
                        </div>
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${DIFFICULTY_STYLES[set.difficulty]}`}>
                          {set.difficulty}
                        </span>
                      </div>
                      <h3 className="text-xl font-extrabold text-text-main mb-2 leading-tight">
                        {set.title}
                      </h3>
                      <p className="text-sm text-gray-500 mb-6 font-medium">
                        {set.program.join(' • ')} {set.topics.length > 0 && `• ${set.topics.join(', ')}`}
                      </p>
                      <div className="mt-auto">
                        <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                          <span className={progress.percentage === 100 ? 'text-yellow-600' : ''}>
                            {progress.status}
                          </span>
                          <span>
                            {progress.completed}/{progress.total} Qs
                          </span>
                        </div>
                        <div className="h-4 w-full rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              progress.percentage === 100 ? 'bg-yellow-400' : 'bg-primary'
                            }`}
                            style={{ width: `${progress.percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                    <div className="px-5 pb-5 pt-0">
                      <button
                        onClick={() => navigate(`/question-sets/${set._id}/practice`)}
                        className={`w-full font-bold py-3 rounded-xl border-b-4 active:border-b-0 active:translate-y-1 transition-all uppercase tracking-wide text-sm flex items-center justify-center gap-2 ${
                          buttonConfig.style === 'primary'
                            ? 'bg-primary hover:bg-primary-hover text-text-main border-green-600'
                            : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-300'
                        }`}
                      >
                        <span className="material-symbols-outlined text-lg">{buttonConfig.icon}</span>
                        {buttonConfig.text}
                      </button>
                    </div>
                  </div>
                );
              })}

              {filteredSets.length === 0 && !loading && (
                <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
                  <span className="material-symbols-outlined text-6xl text-gray-300 mb-4">
                    quiz
                  </span>
                  <h3 className="text-xl font-bold text-gray-400 mb-2">No question sets found</h3>
                  <p className="text-gray-500">Try selecting a different program or check back later.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
