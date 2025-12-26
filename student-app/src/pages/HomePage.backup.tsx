import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { revisionContentAPI } from '../services/api';
import { RevisionContent } from '../types';

export default function HomePage() {
  const [contents, setContents] = useState<RevisionContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    subject: '',
    difficulty: '',
  });

  useEffect(() => {
    fetchContents();
    // eslint-disable-next-line
  }, [filters]);

  const fetchContents = async () => {
    try {
      setLoading(true);
      const response = await revisionContentAPI.getAll({
        subject: filters.subject || undefined,
        difficulty: filters.difficulty || undefined,
      });
      setContents(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load content. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner':
        return 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400';
      case 'Intermediate':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'Advanced':
        return 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-[#e7f3ec] dark:border-[#1f3528]">
        <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center size-12 rounded-2xl bg-primary/20 text-primary">
                <span className="material-symbols-outlined text-3xl font-bold">school</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-text-main dark:text-white">CS Revision Notes</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Learn at your own pace</p>
              </div>
            </div>
            <button className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full border-2 border-gray-200 dark:border-white/10 text-gray-500 dark:text-gray-400 font-bold hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
              <span className="material-symbols-outlined text-[20px]">person</span>
              <span>Profile</span>
            </button>
          </div>
        </div>
      </header>

      {/* Filters */}
      <div className="bg-surface-light dark:bg-surface-dark border-b border-[#e7f3ec] dark:border-[#1f3528]">
        <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                Subject
              </label>
              <select
                value={filters.subject}
                onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 dark:border-white/10 bg-white dark:bg-surface-dark text-text-main dark:text-white font-bold focus:border-primary focus:outline-none transition-colors"
              >
                <option value="">All Subjects</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
              </select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                Difficulty
              </label>
              <select
                value={filters.difficulty}
                onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 dark:border-white/10 bg-white dark:bg-surface-dark text-text-main dark:text-white font-bold focus:border-primary focus:outline-none transition-colors"
              >
                <option value="">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            {(filters.subject || filters.difficulty) && (
              <button
                onClick={() => setFilters({ subject: '', difficulty: '' })}
                className="px-6 py-3 rounded-2xl border-2 border-gray-200 dark:border-white/10 text-gray-500 dark:text-gray-400 font-bold hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content List */}
      <main className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">Loading content...</p>
            </div>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-red-500 text-lg font-medium">{error}</p>
            <button
              onClick={fetchContents}
              className="mt-4 px-8 py-3 bg-primary text-text-main rounded-2xl hover:translate-y-[-2px] transition-transform font-bold shadow-[0_4px_0_0_#24c460]"
            >
              Try Again
            </button>
          </div>
        ) : contents.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center size-20 rounded-full bg-gray-100 dark:bg-white/5 mb-4">
              <span className="material-symbols-outlined text-4xl text-gray-400">inbox</span>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-lg font-medium">No content available yet.</p>
            <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">Try adjusting your filters or check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {contents.map((content) => {
              const titleBlock = content.blocks?.find((b) => b.type === 'title');
              const textBlock = content.blocks?.find((b) => b.type === 'text');
              const hasBlocks = content.blocks && content.blocks.length > 0;

              return (
                <Link
                  key={content._id}
                  to={`/content/${content._id}`}
                  className="group bg-surface-light dark:bg-surface-dark rounded-2xl p-6 shadow-card border border-gray-100 dark:border-white/5 hover:shadow-lg hover:border-primary/30 hover:translate-y-[-4px] transition-all duration-200"
                >
                  {/* Badge */}
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e7f3ec] dark:bg-[#1f3528] text-text-main dark:text-white text-xs font-bold uppercase tracking-wider mb-3">
                    <span className="material-symbols-outlined text-[14px]">folder</span>
                    {content.metadata.topic}
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-bold text-text-main dark:text-white mb-3 line-clamp-2 group-hover:text-primary transition-colors">
                    {titleBlock?.content || content.metadata.subtopic || content.metadata.topic}
                  </h3>

                  {/* Description */}
                  {textBlock ? (
                    <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-3 mb-4 leading-relaxed">
                      {textBlock.content.replace(/<[^>]*>/g, '')}
                    </p>
                  ) : !hasBlocks ? (
                    <p className="text-amber-600 dark:text-amber-400 text-sm mb-4 italic">
                      Content is being prepared...
                    </p>
                  ) : null}

                  {/* Meta Info */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-white/5">
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${getDifficultyColor(content.metadata.difficulty)}`}>
                        {content.metadata.difficulty}
                      </span>
                      <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-500">
                        <span className="material-symbols-outlined text-[14px]">schedule</span>
                        <span>{content.metadata.estimatedTime} min</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-center size-8 rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-text-main transition-colors">
                      <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
                        arrow_forward
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
