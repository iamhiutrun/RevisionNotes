import { useState, useEffect } from 'react';
import { Metadata, ContentBlock } from '../types';

interface RevisionContent {
  _id: string;
  metadata: Metadata;
  blocks: ContentBlock[];
  createdAt: string;
  updatedAt: string;
}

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
    contentId: string;
    metadata: Metadata;
    createdAt: string;
  }[];
  total: number;
}

interface AdminDashboardProps {
  onCreateNew: () => void;
  onEditContent: (id: string) => void;
  onViewAsStudent: () => void;
}

export default function AdminDashboard({ onCreateNew, onEditContent, onViewAsStudent }: AdminDashboardProps) {
  const [contents, setContents] = useState<RevisionContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    fetchContents();
  }, []);

  const fetchContents = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3001/api/revision-content');
      const data = await response.json();
      setContents(data.data || []);
      setError(null);
    } catch (err) {
      setError('Failed to load content. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (deleteConfirm !== id) {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
      return;
    }

    try {
      await fetch(`http://localhost:3001/api/revision-content/${id}`, {
        method: 'DELETE',
      });
      setContents(contents.filter((c) => c._id !== id));
      setDeleteConfirm(null);
    } catch (err) {
      console.error('Failed to delete:', err);
      alert('Failed to delete content');
    }
  };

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
          total: 0,
        });
      }

      const section = topicsMap.get(topic)!;
      section.subtopics.push({
        id: content._id,
        title: content.metadata.subtopic || 'Untitled',
        contentId: content._id,
        metadata: content.metadata,
        createdAt: content.createdAt,
      });
      section.total = section.subtopics.length;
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
      {/* Admin Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="w-full max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 group">
              <div className="size-10 rounded-xl bg-primary flex items-center justify-center text-text-main shadow-sm">
                <span className="material-symbols-outlined font-bold">admin_panel_settings</span>
              </div>
              <span className="font-bold text-xl tracking-tight hidden sm:block">Admin Portal</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onViewAsStudent}
              className="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold text-gray-500 hover:bg-gray-50 hover:text-text-main transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">visibility</span>
              View as Student
            </button>
            <button
              onClick={onCreateNew}
              className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-primary text-text-main text-sm font-bold shadow-btn hover:shadow-btn-hover hover:translate-y-[2px] active:translate-y-[4px] active:shadow-btn-active transition-all border border-green-400/20"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              <span className="hidden sm:inline">Create New</span>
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
              <span className="text-text-main">Admin Dashboard</span>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="text-text-main bg-primary-pale px-2 py-0.5 rounded text-[10px] text-green-700">
                Content Manager
              </span>
            </nav>

            {/* Title */}
            <div className="mb-10">
              <h1 className="text-3xl md:text-5xl font-bold text-text-main mb-4 tracking-tight leading-tight">
                Revision Notes Manager
              </h1>
              <div className="flex flex-col md:flex-row md:items-center gap-4 text-text-muted text-lg mb-4">
                <p className="font-medium">Create, edit, and manage all revision content.</p>
                <span className="hidden md:inline w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                <div className="flex items-center gap-2 text-sm font-bold bg-amber-100 px-3 py-1 rounded-full w-fit">
                  <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
                  <span>Admin Access</span>
                </div>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                  <p className="mt-4 text-gray-600 font-medium">Loading content...</p>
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

                      {/* Content Count */}
                      <div className="mt-5 flex items-center justify-between">
                        <div className="text-sm font-bold text-gray-600">
                          {topic.total} {topic.total === 1 ? 'item' : 'items'}
                        </div>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            onCreateNew();
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold transition-colors"
                        >
                          <span className="material-symbols-outlined text-[16px]">add</span>
                          Add New
                        </button>
                      </div>
                    </summary>

                    {/* Subtopics with Admin Controls */}
                    <div className="px-6 pb-6 pt-0 border-t border-gray-50 mt-2">
                      <ul className="flex flex-col gap-2 mt-4">
                        {topic.subtopics.map((subtopic) => (
                          <li key={subtopic.id} className="group/item">
                            <div className="flex items-center gap-2 p-3 rounded-2xl hover:bg-gray-50 transition-colors">
                              <div className="flex-1 min-w-0">
                                <div className="font-bold text-text-main truncate">{subtopic.title}</div>
                                <div className="text-xs text-gray-400 mt-0.5">
                                  {subtopic.metadata.difficulty} • {subtopic.metadata.estimatedTime} min
                                  <span className="mx-2">•</span>
                                  {new Date(subtopic.createdAt).toLocaleDateString()}
                                </div>
                              </div>

                              {/* Admin Action Buttons */}
                              <div className="flex items-center gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity">
                                <button
                                  onClick={() => onEditContent(subtopic.contentId)}
                                  className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                                  title="Edit"
                                >
                                  <span className="material-symbols-outlined text-[20px]">edit</span>
                                </button>
                                <button
                                  onClick={() => window.open(`http://localhost:3000/content/${subtopic.contentId}`, '_blank')}
                                  className="p-2 rounded-lg hover:bg-green-50 text-green-600 transition-colors"
                                  title="Preview"
                                >
                                  <span className="material-symbols-outlined text-[20px]">visibility</span>
                                </button>
                                <button
                                  onClick={() => handleDelete(subtopic.contentId)}
                                  className={`p-2 rounded-lg transition-colors ${
                                    deleteConfirm === subtopic.contentId
                                      ? 'bg-red-500 text-white'
                                      : 'hover:bg-red-50 text-red-600'
                                  }`}
                                  title={deleteConfirm === subtopic.contentId ? 'Click again to confirm' : 'Delete'}
                                >
                                  <span className="material-symbols-outlined text-[20px]">
                                    {deleteConfirm === subtopic.contentId ? 'warning' : 'delete'}
                                  </span>
                                </button>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                ))}

                {/* Create New Card */}
                <button
                  onClick={onCreateNew}
                  className="bg-primary/5 rounded-3xl border-2 border-dashed border-primary/30 hover:border-primary/50 hover:bg-primary/10 flex flex-col items-center justify-center p-8 text-center min-h-[200px] transition-all group"
                >
                  <div className="size-16 rounded-2xl bg-primary/20 group-hover:bg-primary/30 flex items-center justify-center mb-4 transition-colors">
                    <span className="material-symbols-outlined text-4xl text-primary">add_circle</span>
                  </div>
                  <h3 className="font-bold text-primary text-lg">Create New Content</h3>
                  <p className="text-sm text-gray-500 mt-2">Add a new revision note or topic</p>
                </button>
              </div>
            )}
          </div>

          {/* Admin Sidebar */}
          <aside className="w-full lg:w-80 shrink-0 space-y-8">
            {/* Quick Stats */}
            <div className="bg-white p-6 rounded-3xl shadow-card border border-gray-100">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[24px]">analytics</span>
                Quick Stats
              </h3>
              <div className="grid gap-4">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-green-50">
                  <div>
                    <div className="text-sm text-gray-600">Total Content</div>
                    <div className="text-2xl font-bold text-green-600">{contents.length}</div>
                  </div>
                  <span className="material-symbols-outlined text-3xl text-green-600">description</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-2xl bg-blue-50">
                  <div>
                    <div className="text-sm text-gray-600">Topics</div>
                    <div className="text-2xl font-bold text-blue-600">{topics.length}</div>
                  </div>
                  <span className="material-symbols-outlined text-3xl text-blue-600">folder</span>
                </div>
              </div>
            </div>

            {/* Admin Tools */}
            <div className="bg-white p-6 rounded-3xl shadow-card border border-gray-100">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-gray-400 text-[24px]">build</span>
                Admin Tools
              </h3>
              <div className="grid gap-3">
                <button className="flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 transition-colors group text-left">
                  <div className="size-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shadow-sm">
                    <span className="material-symbols-outlined">download</span>
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-sm text-text-main group-hover:text-purple-600 transition-colors">
                      Export Data
                    </div>
                    <div className="text-xs text-gray-400">Download all content</div>
                  </div>
                </button>
                <button className="flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 transition-colors group text-left">
                  <div className="size-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shadow-sm">
                    <span className="material-symbols-outlined">upload</span>
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-sm text-text-main group-hover:text-orange-600 transition-colors">
                      Import Content
                    </div>
                    <div className="text-xs text-gray-400">Bulk upload</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Help Card */}
            <div className="relative overflow-hidden p-6 rounded-3xl bg-gradient-to-br from-gray-900 to-gray-800 text-white shadow-lg">
              <div className="relative z-10">
                <div className="size-10 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-primary">help</span>
                </div>
                <h3 className="font-bold text-lg mb-1">Need Help?</h3>
                <p className="text-sm text-gray-300 mb-4">
                  Check out the admin documentation for tips and best practices.
                </p>
                <button className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition-colors">
                  View Docs
                </button>
              </div>
              <div className="absolute -top-10 -right-10 size-32 rounded-full bg-primary/20 blur-2xl"></div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
