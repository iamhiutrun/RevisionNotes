import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { revisionContentAPI } from '../services/api';
import { RevisionContent } from '../types';

export default function ContentViewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [content, setContent] = useState<RevisionContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(40);

  useEffect(() => {
    if (id) {
      fetchContent();
    }
  }, [id]);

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading content...</p>
        </div>
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark">
        <div className="text-center">
          <p className="text-red-500 text-lg mb-4">{error || 'Content not found'}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-primary text-text-main rounded-2xl hover:translate-y-[-2px] transition-transform font-bold"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const { metadata, blocks } = content;
  const titleBlock = blocks.find((b) => b.type === 'title');
  const contentBlocks = blocks.filter((b) => b.type !== 'title');

  const renderBlock = (block: any, index: number) => {
    switch (block.type) {
      case 'text':
        return (
          <section key={index} className="bg-surface-light dark:bg-surface-dark rounded-2xl p-6 md:p-8 shadow-card mb-8 border border-gray-100 dark:border-white/5">
            <div
              className="text-gray-600 dark:text-gray-300 leading-relaxed prose prose-lg max-w-none"
              dangerouslySetInnerHTML={{ __html: block.content }}
            />
          </section>
        );

      case 'section':
        return (
          <section key={index} className="bg-surface-light dark:bg-surface-dark rounded-2xl p-6 md:p-8 shadow-card mb-8 border border-gray-100 dark:border-white/5">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="flex-1">
                {block.title && (
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <span className="flex items-center justify-center size-8 rounded-full bg-primary/20 text-primary-dark dark:text-primary text-sm font-bold">
                      {index}
                    </span>
                    {block.title}
                  </h2>
                )}
                <div
                  className="text-gray-600 dark:text-gray-300 leading-relaxed prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: block.content }}
                />
              </div>
              {block.imageUrl && (
                <div className="w-full md:w-64 aspect-square rounded-xl overflow-hidden bg-gray-50 dark:bg-black/20 flex items-center justify-center">
                  <img src={block.imageUrl} alt={block.title} className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </section>
        );

      case 'callout':
        const calloutStyles = {
          'key-definition': {
            bg: 'bg-[#e0f2fe] dark:bg-[#0c4a6e]/30',
            border: 'border-blue-400',
            icon: 'menu_book',
            iconBg: 'bg-blue-100 dark:bg-blue-900/50',
            iconText: 'text-blue-600 dark:text-blue-400',
            title: 'text-blue-800 dark:text-blue-200',
            text: 'text-blue-900/80 dark:text-blue-100/80'
          },
          'tip': {
            bg: 'bg-amber-50 dark:bg-amber-900/20',
            border: 'border-amber-400',
            icon: 'lightbulb',
            iconBg: 'bg-amber-100 dark:bg-amber-900/40',
            iconText: 'text-amber-600 dark:text-amber-400',
            title: 'text-amber-800 dark:text-amber-200',
            text: 'text-amber-900/80 dark:text-amber-100/80'
          },
          'warning': {
            bg: 'bg-red-50 dark:bg-red-900/20',
            border: 'border-red-400',
            icon: 'warning',
            iconBg: 'bg-red-100 dark:bg-red-900/40',
            iconText: 'text-red-600 dark:text-red-400',
            title: 'text-red-800 dark:text-red-200',
            text: 'text-red-900/80 dark:text-red-100/80'
          }
        };

        const style = calloutStyles[block.calloutType as keyof typeof calloutStyles] || calloutStyles['key-definition'];

        return (
          <div key={index} className={`mb-8 p-6 rounded-2xl ${style.bg} border-l-4 ${style.border} flex gap-4 items-start`}>
            <div className={`p-2 ${style.iconBg} rounded-full shrink-0 ${style.iconText}`}>
              <span className="material-symbols-outlined">{style.icon}</span>
            </div>
            <div>
              {block.title && (
                <h3 className={`${style.title} font-bold text-lg mb-1`}>{block.title}</h3>
              )}
              <div
                className={`${style.text} text-sm leading-relaxed prose-sm max-w-none`}
                dangerouslySetInnerHTML={{ __html: block.content }}
              />
            </div>
          </div>
        );

      case 'code':
        return (
          <section key={index} className="mb-10">
            {block.title && (
              <h2 className="text-2xl font-bold mb-4">{block.title}</h2>
            )}
            {block.language && (
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Here is an example in {block.language}.
              </p>
            )}
            <div className="rounded-xl overflow-hidden bg-[#1e293b] shadow-lg border border-gray-700">
              <div className="flex items-center justify-between px-4 py-2 bg-[#0f172a] border-b border-gray-700">
                <div className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-red-500"></span>
                  <span className="size-3 rounded-full bg-yellow-500"></span>
                  <span className="size-3 rounded-full bg-green-500"></span>
                  {block.filename && (
                    <span className="ml-2 text-xs font-mono text-gray-400">{block.filename}</span>
                  )}
                </div>
                <button className="flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-white transition-colors">
                  <span className="material-symbols-outlined text-[16px]">content_copy</span>
                  Copy Code
                </button>
              </div>
              <div className="p-6 overflow-x-auto">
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

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-[#e7f3ec] dark:border-[#1f3528]">
        <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-3">
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={() => navigate('/')}
              className="flex items-center justify-center size-10 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-gray-500 dark:text-gray-400"
            >
              <span className="material-symbols-outlined text-2xl">close</span>
            </button>
            <div className="flex flex-col items-center flex-1 max-w-md">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                {metadata.topic}
              </h2>
              <div className="w-full h-3 bg-[#e7f3ec] dark:bg-[#1f3528] rounded-full overflow-hidden relative">
                <div className="absolute top-0 left-0 h-full bg-primary rounded-full" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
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
        <main className="flex-1 min-w-0 w-full pb-24">
          {/* Intro Section */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e7f3ec] dark:bg-[#1f3528] text-text-main dark:text-white text-xs font-bold uppercase tracking-wider mb-4">
              <span className="material-symbols-outlined text-[16px]">school</span>
              {metadata.subject}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-text-main dark:text-white mb-4">
              {titleBlock?.content || 'Untitled'}
            </h1>
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 leading-relaxed">
              {metadata.subtopic || `Learn about ${metadata.topic}`}
            </p>
          </div>

          {/* Content Blocks */}
          {contentBlocks.map((block, index) => renderBlock(block, index + 1))}
        </main>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 w-full bg-white dark:bg-[#15281e] border-t border-[#e7f3ec] dark:border-[#1f3528] py-4 z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex-1 md:flex-none md:w-40 h-12 rounded-2xl border-2 border-gray-200 dark:border-white/10 text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wide hover:bg-gray-50 dark:hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">arrow_back</span>
            <span className="hidden md:inline">Back</span>
          </button>
          <div className="hidden sm:block text-center">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Difficulty</p>
            <p className="text-sm font-bold text-text-main dark:text-white">{metadata.difficulty}</p>
          </div>
          <button className="flex-1 md:flex-none md:w-auto px-8 h-12 rounded-2xl bg-primary shadow-[0_4px_0_0_#24c460] hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#24c460] active:translate-y-[4px] active:shadow-none transition-all text-text-main font-bold uppercase tracking-wide flex items-center justify-center gap-2">
            <span>Continue</span>
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
}
