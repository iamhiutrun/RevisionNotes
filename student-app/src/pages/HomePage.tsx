import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { revisionContentAPI } from '../services/api';
import { RevisionContent } from '../types';
import LoginOverlay from '../components/LoginOverlay';

interface TopicSection {
  id: number;
  title: string;
  icon: string;
  color: string;
  borderColor: string;
  bgColor: string;
  ringColor: string;
  subtopics: {
    id: string;
    title: string;
    status: 'completed' | 'in-progress' | 'locked';
    contentId?: string;
    createdAt: string;
  }[];
  progress: number;
  completed: number;
  total: number;
}

export default function HomePage() {
  const navigate = useNavigate();
  const [contents, setContents] = useState<RevisionContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showLoginOverlay, setShowLoginOverlay] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    fetchContents();
    
    // Check authentication status
    const authStatus = localStorage.getItem('isAuthenticated') === 'true';
    setIsAuthenticated(authStatus);
    
    // Show login overlay after 10 seconds if not authenticated
    if (!authStatus) {
      const timer = setTimeout(() => {
        setShowLoginOverlay(true);
      }, 10000); // 10 seconds
      
      return () => clearTimeout(timer);
    }
  }, []);

  const fetchContents = async () => {
    try {
      setLoading(true);
      const response = await revisionContentAPI.getAll({});
      setContents(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load content. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Group contents by topic
  const groupContentsByTopic = (): TopicSection[] => {
    const topicColors = [
      { color: '#58cc02', borderColor: '#46a302', bgColor: 'bg-[#58cc02]', ringColor: 'ring-primary/10', icon: 'data_object' },
      { color: '#1cb0f6', borderColor: '#1899d6', bgColor: 'bg-[#1cb0f6]', ringColor: 'ring-blue-100', icon: 'wifi' },
      { color: '#ce82ff', borderColor: '#a568cc', bgColor: 'bg-[#ce82ff]', ringColor: 'ring-purple-100', icon: 'memory' },
      { color: '#ff9600', borderColor: '#cc7800', bgColor: 'bg-[#ff9600]', ringColor: 'ring-orange-100', icon: 'code' },
      { color: '#ff4b4b', borderColor: '#cc3c3c', bgColor: 'bg-[#ff4b4b]', ringColor: 'ring-red-100', icon: 'gavel' },
    ];

    const topicsMap = new Map<string, TopicSection>();

    contents.forEach((content) => {
      const topic = content.metadata.topic;
      if (!topicsMap.has(topic)) {
        const colorIndex = topicsMap.size % topicColors.length;
        const color = topicColors[colorIndex];
        topicsMap.set(topic, {
          id: topicsMap.size + 1,
          title: topic,
          icon: color.icon,
          color: color.color,
          borderColor: color.borderColor,
          bgColor: color.bgColor,
          ringColor: color.ringColor,
          subtopics: [],
          progress: 0,
          completed: 0,
          total: 0,
        });
      }

      const section = topicsMap.get(topic)!;
      section.subtopics.push({
        id: content._id,
        title: content.metadata.subtopic || 'Untitled',
        status: section.subtopics.length === 0 ? 'completed' : section.subtopics.length === 1 ? 'in-progress' : 'locked',
        contentId: content._id,
        createdAt: content.createdAt,
      });
      section.total = section.subtopics.length;
      section.completed = section.subtopics.filter((s) => s.status === 'completed').length;
      section.progress = section.total > 0 ? (section.completed / section.total) * 100 : 0;
    });

    // Sort subtopics by creation date (newest first)
    topicsMap.forEach(topic => {
      topic.subtopics.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    });

    return Array.from(topicsMap.values());
  };

  const topics = groupContentsByTopic();

  return (
    <div className="min-h-screen bg-background text-text-main flex flex-col selection:bg-primary/30">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="w-full max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="size-10 rounded-xl bg-primary flex items-center justify-center text-text-main shadow-sm group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined font-bold">terminal</span>
              </div>
              <span className="font-bold text-xl tracking-tight hidden sm:block">CS Notes</span>
            </Link>
            <div className="hidden md:flex relative">
              <button className="flex items-center gap-2 px-4 py-2 rounded-2xl hover:bg-gray-50 text-sm font-bold text-text-muted transition-colors border border-transparent hover:border-gray-200">
                <span>IGCSE Computer Science</span>
                <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </button>
            </div>
          </div>

          <div className="hidden lg:flex flex-1 max-w-lg mx-4">
            <div className="relative w-full group">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors">
                <span className="material-symbols-outlined">search</span>
              </span>
              <input
                className="w-full h-12 pl-12 pr-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-primary/50 focus:bg-white focus:ring-0 text-sm font-medium transition-all placeholder:text-gray-400"
                placeholder="Search for a topic, concept or keyword..."
                type="text"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="hidden sm:block text-sm font-medium text-gray-600">Welcome back!</span>
                <button
                  onClick={() => {
                    localStorage.removeItem('isAuthenticated');
                    setIsAuthenticated(false);
                  }}
                  className="px-5 py-2.5 rounded-2xl text-sm font-bold text-gray-500 hover:bg-gray-50 hover:text-text-main transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="hidden sm:block px-5 py-2.5 rounded-2xl text-sm font-bold text-gray-500 hover:bg-gray-50 hover:text-text-main transition-colors"
                >
                  Sign in
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="px-6 py-2.5 rounded-2xl bg-primary text-text-main text-sm font-bold shadow-btn hover:shadow-btn-hover hover:translate-y-[2px] active:translate-y-[4px] active:shadow-btn-active transition-all border border-green-400/20"
                >
                  Join for free
                </button>
              </>
            )}
            <button className="lg:hidden p-2 text-gray-500">
              <span className="material-symbols-outlined">search</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          <div className="flex-1 min-w-0">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wide mb-6 overflow-x-auto whitespace-nowrap pb-2">
              <a href="#" className="hover:text-primary transition-colors">
                Cambridge IGCSE
              </a>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <a href="#" className="hover:text-primary transition-colors">
                Computer Science
              </a>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="text-text-main bg-primary-pale px-2 py-0.5 rounded text-[10px] text-green-700">
                0478 / 0984
              </span>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="text-text-main">Revision Notes</span>
            </nav>

            {/* Title */}
            <div className="mb-10">
              <h1 className="text-3xl md:text-5xl font-bold text-text-main mb-4 tracking-tight leading-tight">
                Cambridge (CIE) IGCSE <br className="hidden md:block" />
                Computer Science Notes
              </h1>
              <div className="flex flex-col md:flex-row md:items-center gap-4 text-text-muted text-lg mb-4">
                <p className="font-medium">Everything you need to ace your exams.</p>
                <span className="hidden md:inline w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                <div className="flex items-center gap-2 text-sm font-bold bg-gray-100 px-3 py-1 rounded-full w-fit">
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                  <span>Updated for 2023-2025 Syllabus</span>
                </div>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                  <p className="mt-4 text-gray-600 font-medium">Loading topics...</p>
                </div>
              </div>
            )}

            {/* Error State */}
            {error && !loading && (
              <div className="text-center py-20">
                <p className="text-red-500 text-lg font-medium">{error}</p>
                <button
                  onClick={fetchContents}
                  className="mt-4 px-8 py-3 bg-primary text-text-main rounded-2xl hover:translate-y-[-2px] transition-transform font-bold shadow-btn"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Topic Cards Grid */}
            {!loading && !error && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {topics.map((topic) => (
                  <details
                    key={topic.id}
                    className={`topic-card group bg-white rounded-3xl shadow-soft border-2 border-transparent hover:border-gray-100 open:ring-4 open:${topic.ringColor} transition-all`}
                    open={topic.id === 1}
                  >
                    <summary className="flex flex-col p-6 cursor-pointer select-none">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div
                            className={`size-14 rounded-2xl ${topic.bgColor} flex items-center justify-center text-white shadow-sm border-b-4`}
                            style={{ borderBottomColor: topic.borderColor }}
                          >
                            <span className="material-symbols-outlined text-3xl">{topic.icon}</span>
                          </div>
                          <div>
                            <div
                              className="text-xs font-extrabold uppercase tracking-wider mb-1"
                              style={{ color: topic.color }}
                            >
                              Section {topic.id}
                            </div>
                            <h2 className="text-xl font-bold text-text-main">{topic.title}</h2>
                          </div>
                        </div>
                        <span className="material-symbols-outlined text-gray-300 group-hover:text-gray-400 transition-colors text-3xl expand-icon">
                          expand_circle_down
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-5 w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`${topic.bgColor} h-full rounded-full transition-all`}
                          style={{ width: `${topic.progress}%` }}
                        ></div>
                      </div>
                      <div className="mt-2 text-xs font-bold text-gray-400 text-right">
                        {topic.completed}/{topic.total} Completed
                      </div>
                    </summary>

                    {/* Subtopics */}
                    <div className="px-6 pb-6 pt-0 border-t border-gray-50 mt-2">
                      <ul className="flex flex-col gap-2 mt-4">
                        {topic.subtopics.map((subtopic, index) => (
                          <li key={subtopic.id}>
                            {subtopic.status === 'completed' ? (
                              <Link
                                to={`/content/${subtopic.contentId}`}
                                className="flex items-center justify-between p-3 rounded-2xl hover:bg-gray-50 transition-colors group/item"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-primary text-[20px]">
                                    check_circle
                                  </span>
                                  <span className="font-medium text-gray-600 group-hover/item:text-text-main">
                                    {subtopic.title}
                                  </span>
                                </div>
                                <span className="px-2 py-1 rounded bg-green-100 text-green-700 text-xs font-bold">
                                  Review
                                </span>
                              </Link>
                            ) : subtopic.status === 'in-progress' ? (
                              <Link
                                to={`/content/${subtopic.contentId}`}
                                className="flex items-center justify-between p-3 rounded-2xl bg-primary-pale/50 transition-colors group/item"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="relative flex items-center justify-center">
                                    <span className="material-symbols-outlined text-gray-300 text-[20px]">
                                      circle
                                    </span>
                                    <span className="absolute size-2 bg-primary rounded-full animate-pulse"></span>
                                  </div>
                                  <span className="font-bold text-text-main">{subtopic.title}</span>
                                </div>
                                <button className="px-3 py-1 rounded-lg bg-white border border-green-200 text-green-700 text-xs font-bold shadow-sm">
                                  Continue
                                </button>
                              </Link>
                            ) : (
                              <a
                                href="#"
                                className="flex items-center justify-between p-3 rounded-2xl hover:bg-gray-50 transition-colors group/item"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="material-symbols-outlined text-gray-300 text-[20px]">
                                    lock
                                  </span>
                                  <span className="font-medium text-gray-400 group-hover/item:text-gray-600">
                                    {subtopic.title}
                                  </span>
                                </div>
                              </a>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                ))}

                {/* Coming Soon Card */}
                <div className="bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center p-8 text-center min-h-[200px]">
                  <span className="material-symbols-outlined text-4xl text-gray-300 mb-2">
                    construction
                  </span>
                  <h3 className="font-bold text-gray-400">More Topics Coming Soon</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    We are updating the syllabus content weekly.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="w-full lg:w-80 shrink-0 space-y-8">
            {/* Study Tools */}
            <div className="bg-white p-6 rounded-3xl shadow-card border border-gray-100">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[24px]">school</span>
                Study Tools
              </h3>
              <div className="grid gap-3">
                <a
                  href="#"
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 transition-colors group"
                >
                  <div className="size-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shadow-sm">
                    <span className="material-symbols-outlined">style</span>
                  </div>
                  <div>
                    <div className="font-bold text-sm text-text-main group-hover:text-amber-600 transition-colors">
                      Flashcards
                    </div>
                    <div className="text-xs text-gray-400">Memorize terms</div>
                  </div>
                  <span className="material-symbols-outlined ml-auto text-gray-300 text-sm">
                    arrow_forward
                  </span>
                </a>
                <a
                  href="#"
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 transition-colors group"
                >
                  <div className="size-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shadow-sm">
                    <span className="material-symbols-outlined">quiz</span>
                  </div>
                  <div>
                    <div className="font-bold text-sm text-text-main group-hover:text-blue-600 transition-colors">
                      Exam Questions
                    </div>
                    <div className="text-xs text-gray-400">Practice tests</div>
                  </div>
                  <span className="material-symbols-outlined ml-auto text-gray-300 text-sm">
                    arrow_forward
                  </span>
                </a>
                <a
                  href="#"
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 transition-colors group"
                >
                  <div className="size-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shadow-sm">
                    <span className="material-symbols-outlined">library_books</span>
                  </div>
                  <div>
                    <div className="font-bold text-sm text-text-main group-hover:text-purple-600 transition-colors">
                      Past Papers
                    </div>
                    <div className="text-xs text-gray-400">2018 - 2023</div>
                  </div>
                  <span className="material-symbols-outlined ml-auto text-gray-300 text-sm">
                    arrow_forward
                  </span>
                </a>
              </div>
            </div>

            {/* Reference */}
            <div className="bg-white p-6 rounded-3xl shadow-card border border-gray-100">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-gray-400 text-[24px]">bookmark</span>
                Reference
              </h3>
              <div className="flex flex-wrap gap-2">
                <a
                  href="#"
                  className="px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-600 hover:bg-white hover:border-gray-300 transition-all flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">menu_book</span> Glossary
                </a>
                <a
                  href="#"
                  className="px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-600 hover:bg-white hover:border-gray-300 transition-all flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">assignment</span> Syllabus
                </a>
                <a
                  href="#"
                  className="px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-600 hover:bg-white hover:border-gray-300 transition-all flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">functions</span> Logic Gates
                </a>
              </div>
            </div>

            {/* Pro Upgrade */}
            <div className="relative overflow-hidden p-6 rounded-3xl bg-gradient-to-br from-gray-900 to-gray-800 text-white shadow-lg">
              <div className="relative z-10">
                <div className="size-10 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-primary">diamond</span>
                </div>
                <h3 className="font-bold text-lg mb-1">Go Pro</h3>
                <p className="text-sm text-gray-300 mb-4">
                  Unlock full access to past paper solutions and progress tracking.
                </p>
                <button className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-text-main font-bold text-sm shadow-btn transition-transform active:translate-y-1 active:shadow-none">
                  Upgrade Now
                </button>
              </div>
              <div className="absolute -top-10 -right-10 size-32 rounded-full bg-primary/20 blur-2xl"></div>
            </div>
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-gray-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm font-medium text-gray-400">© 2023 CS Notes. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="text-sm font-bold text-gray-400 hover:text-text-main transition-colors">
              Privacy
            </a>
            <a href="#" className="text-sm font-bold text-gray-400 hover:text-text-main transition-colors">
              Terms
            </a>
            <a href="#" className="text-sm font-bold text-gray-400 hover:text-text-main transition-colors">
              Contact
            </a>
          </div>
        </div>
      </footer>

      {/* Login Overlay - Shows after 10 seconds if not authenticated */}
      {showLoginOverlay && !isAuthenticated && (
        <LoginOverlay
          onClose={() => setShowLoginOverlay(false)}
          onLogin={() => navigate('/login')}
          onRegister={() => navigate('/register')}
        />
      )}
    </div>
  );
}
