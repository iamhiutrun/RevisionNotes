import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';

interface QuestionSet {
  _id: string;
  title: string;
  description: string;
  course: string;
  program: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  questionCount: number;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
}

export default function QuestionSetManagement() {
  const navigate = useNavigate();
  const [questionSets, setQuestionSets] = useState<QuestionSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'title'>('newest');

  // Fetch question sets from backend
  useEffect(() => {
    const fetchQuestionSets = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('authToken');
        const response = await fetch('http://localhost:3001/api/question-sets', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const result = await response.json();
          const backendSets = result.data || result;
          
          // Transform backend data to frontend format
          const transformedSets = backendSets.map((set: any) => ({
            _id: set._id,
            title: set.title,
            description: set.description || '',
            course: set.course || 'Uncategorized',
            program: set.program || [],
            difficulty: set.questions?.[0]?.difficulty || 'medium',
            questionCount: set.questions?.length || 0,
            status: set.status || 'draft',
            createdAt: set.createdAt,
            updatedAt: set.updatedAt,
          }));
          
          setQuestionSets(transformedSets);
        } else {
          console.error('Failed to fetch question sets');
          // Fallback to empty array on error
          setQuestionSets([]);
        }
      } catch (error) {
        console.error('Error fetching question sets:', error);
        // Fallback to empty array on error
        setQuestionSets([]);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestionSets();
  }, []);

  const filteredSets = questionSets.filter((set) => {
    const matchesSearch =
      set.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      set.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
      set._id.includes(searchQuery);

    const matchesDifficulty = filterDifficulty === 'all' || set.difficulty === filterDifficulty;

    return matchesSearch && matchesDifficulty;
  });

  const sortedSets = [...filteredSets].sort((a, b) => {
    if (sortOrder === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortOrder === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return a.title.localeCompare(b.title);
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800/50';
      case 'medium':
        return 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/50';
      case 'hard':
        return 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800/50';
      default:
        return '';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  };

  const handleCreateNew = () => {
    navigate('/admin/question-sets/new');
  };

  const handleEditSet = (setId: string) => {
    navigate(`/admin/question-sets/${setId}/edit`);
  };

  const handleDuplicateSet = (setId: string) => {
    // TODO: Implement duplicate logic
    alert('Duplicate question set: ' + setId);
  };

  return (
    <AdminLayout>
      <div className="max-w-[1200px] mx-auto px-8 py-8 w-full flex flex-col gap-6">
        {/* Breadcrumb */}
        <nav className="flex items-center text-sm font-medium text-slate-500 dark:text-slate-400">
          <a href="/admin" className="hover:text-primary transition-colors">
            Dashboard
          </a>
          <span className="material-symbols-outlined text-lg mx-1">chevron_right</span>
          <a href="/admin/resources" className="hover:text-primary transition-colors">
            Library
          </a>
          <span className="material-symbols-outlined text-lg mx-1">chevron_right</span>
          <a href="#" className="hover:text-primary transition-colors">
            Assessment
          </a>
          <span className="material-symbols-outlined text-lg mx-1">chevron_right</span>
          <span className="text-slate-900 dark:text-white font-semibold">Question Sets</span>
        </nav>

        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2 max-w-2xl">
            <h1 className="text-slate-900 dark:text-white text-3xl font-bold tracking-tight">
              Question Set Management
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-base font-light">
              Create, organize, and manage question repositories for course assessments. Track difficulty
              levels and publication status across all programs.
            </p>
          </div>
          <button
            onClick={handleCreateNew}
            className="flex items-center justify-center gap-2 rounded-lg bg-primary hover:bg-green-400 active:bg-green-500 text-slate-900 text-sm font-bold h-10 px-5 transition-all shadow-sm shadow-primary/20"
          >
            <span className="material-symbols-outlined text-[20px]">add_circle</span>
            <span>Create Question Set</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-2 shadow-sm flex flex-wrap gap-2 items-center justify-between sticky top-0 z-10">
          <div className="flex items-center flex-1 min-w-[280px] max-w-md bg-slate-50 dark:bg-slate-800 rounded-lg px-3 h-10 border border-transparent focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
            <span className="material-symbols-outlined text-slate-400">search</span>
            <input
              type="text"
              placeholder="Search by title, topic or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-sm w-full text-slate-900 dark:text-white placeholder-slate-400 ml-2"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>
            <div className="relative group">
              <button className="flex items-center gap-2 px-3 h-10 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors">
                <span className="material-symbols-outlined text-[20px]">filter_list</span>
                <span>Filter</span>
              </button>
              <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all p-2 space-y-1 z-20">
                {['all', 'easy', 'medium', 'hard'].map((difficulty) => (
                  <button
                    key={difficulty}
                    onClick={() => setFilterDifficulty(difficulty as any)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      filterDifficulty === difficulty
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {difficulty === 'all' ? 'All Difficulties' : getDifficultyLabel(difficulty)}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative group">
              <button className="flex items-center gap-2 px-3 h-10 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors">
                <span className="material-symbols-outlined text-[20px]">sort</span>
                <span>Sort: {sortOrder === 'newest' ? 'Newest' : sortOrder === 'oldest' ? 'Oldest' : 'Title'}</span>
              </button>
              <div className="absolute right-0 mt-1 w-40 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all p-2 space-y-1 z-20">
                {['newest', 'oldest', 'title'].map((order) => (
                  <button
                    key={order}
                    onClick={() => setSortOrder(order as any)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      sortOrder === order
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {order === 'newest' ? 'Newest First' : order === 'oldest' ? 'Oldest First' : 'Title (A-Z)'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Question Sets Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
              <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">Loading question sets...</p>
            </div>
          </div>
        ) : sortedSets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-10">
            {sortedSets.map((set) => (
              <div
                key={set._id}
                className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-primary/50 transition-all group relative overflow-hidden"
              >
                <div className="p-5 flex flex-col gap-4 flex-1">
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                        <span className="material-symbols-outlined text-[16px]">school</span>
                        <span>{set.course}</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight group-hover:text-primary transition-colors">
                        {set.title}
                      </h3>
                    </div>
                    <div className="relative group/menu">
                      <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                        <span className="material-symbols-outlined">more_vert</span>
                      </button>
                      <div className="absolute right-0 mt-1 w-40 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all p-2 space-y-1 z-20">
                        <button
                          onClick={() => handleEditSet(set._id)}
                          className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDuplicateSet(set._id)}
                          className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        >
                          Duplicate
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-1">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border ${getDifficultyColor(
                        set.difficulty
                      )}`}
                    >
                      {getDifficultyLabel(set.difficulty)}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                      <span className="material-symbols-outlined text-[14px]">format_list_numbered</span>
                      {set.questionCount} Questions
                    </span>
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {set.status === 'published' ? (
                      <>
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                        </span>
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Published</span>
                      </>
                    ) : (
                      <>
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Draft</span>
                      </>
                    )}
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity focus-within:opacity-100">
                    <button
                      onClick={() => handleDuplicateSet(set._id)}
                      className="text-xs font-bold text-slate-500 hover:text-primary transition-colors uppercase tracking-wide"
                      title="Duplicate"
                    >
                      Duplicate
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      onClick={() => handleEditSet(set._id)}
                      className="text-xs font-bold text-primary hover:text-green-600 transition-colors uppercase tracking-wide"
                      title="Edit Questions"
                    >
                      Edit
                    </button>
                  </div>
                  <button
                    onClick={() => handleEditSet(set._id)}
                    className="sm:hidden text-xs font-bold text-primary uppercase tracking-wide"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}

            {/* New Question Set Card */}
            <div
              onClick={handleCreateNew}
              className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:border-primary/40 transition-all cursor-pointer group min-h-[220px]"
            >
              <div className="size-14 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center group-hover:scale-110 group-hover:bg-primary/10 transition-all mb-4">
                <span className="material-symbols-outlined text-slate-400 group-hover:text-primary text-3xl">
                  add
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors text-center">
                New Question Set
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 text-center mt-1">Start from scratch or import</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-700 mb-4">
              folder_open
            </span>
            <p className="text-slate-600 dark:text-slate-400 text-lg font-medium">No question sets found</p>
            <p className="text-slate-500 dark:text-slate-500 text-sm mt-2">Create your first question set to get started</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
