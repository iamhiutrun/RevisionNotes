import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface Course {
  _id: string;
  title: string;
  program: string;
  examBoard: string;
  examCode: string;
  level: string;
  description: string;
  visibility: 'draft' | 'published';
  units?: any[];
  updatedAt: string;
}

interface AdminDashboardProps {
  onCreateNew: () => void;
  onEditContent: (id: string) => void;
  onViewAsStudent: () => void;
}

// Color mapping for different programs
const PROGRAM_COLORS: Record<string, { bg: string; icon: string; text: string; accent: string }> = {
  'GCSE': { bg: 'bg-emerald-50 dark:bg-emerald-900/20', icon: 'school', text: 'text-emerald-500', accent: 'emerald' },
  'A-Level': { bg: 'bg-purple-50 dark:bg-purple-900/20', icon: 'terminal', text: 'text-purple-500', accent: 'purple' },
  'AP': { bg: 'bg-blue-50 dark:bg-blue-900/20', icon: 'code_blocks', text: 'text-blue-500', accent: 'blue' },
  'IB': { bg: 'bg-indigo-50 dark:bg-indigo-900/20', icon: 'language', text: 'text-indigo-500', accent: 'indigo' },
};

export default function AdminDashboard({ onCreateNew, onEditContent, onViewAsStudent }: AdminDashboardProps) {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<string>('all');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: '',
    program: 'GCSE',
    examBoard: 'Cambridge',
    examCode: '',
    level: '',
    description: '',
    visibility: 'draft' as 'draft' | 'published'
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:3001/api/courses', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setCourses(data.data || []);
      setError(null);
    } catch (err) {
      setError('Failed to load courses. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCourse = (courseId: string) => {
    // Navigate to course management (units, sections, etc.)
    navigate(`/admin/courses/${courseId}`);
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:3001/api/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newCourse)
      });
      
      if (!response.ok) throw new Error('Failed to create course');
      
      await fetchCourses();
      setShowCreateModal(false);
      setNewCourse({
        title: '',
        program: 'GCSE',
        examBoard: 'Cambridge',
        examCode: '',
        level: '',
        description: '',
        visibility: 'draft'
      });
    } catch (err) {
      console.error('Failed to create course:', err);
      alert('Failed to create course');
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (deleteConfirm !== id) {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
      return;
    }

    try {
      const token = localStorage.getItem('authToken');
      await fetch(`http://localhost:3001/api/courses/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setCourses(courses.filter((c) => c._id !== id));
      setDeleteConfirm(null);
    } catch (err) {
      console.error('Failed to delete:', err);
      alert('Failed to delete course');
    }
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
              <span className="font-bold text-xl tracking-tight hidden sm:block">Course Admin</span>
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
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-primary text-text-main text-sm font-bold shadow-btn hover:shadow-btn-hover hover:translate-y-[2px] active:translate-y-[4px] active:shadow-btn-active transition-all border border-green-400/20"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              <span className="hidden sm:inline">New Course</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Heading */}
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-3 tracking-tight">
            Course Management
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl">
            Create, edit, and manage computer science courses. Click on a course to manage its units and content.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-gray-600 font-medium">Loading courses...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="text-center py-20">
            <p className="text-red-500 text-lg font-medium">{error}</p>
            <button
              onClick={fetchCourses}
              className="mt-4 px-8 py-3 bg-primary text-text-main rounded-2xl hover:translate-y-[-2px] transition-transform font-bold shadow-btn"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Filter Chips */}
        {!loading && !error && (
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
        )}

        {/* Courses Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-12">
            {filteredCourses.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-600 mb-4">school_off</span>
                <p className="text-slate-500 dark:text-slate-400 mb-4">No courses available yet.</p>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="px-6 py-2.5 bg-primary text-text-main rounded-xl font-bold hover:bg-primary/90 transition-colors"
                >
                  Create Your First Course
                </button>
              </div>
            ) : (
              filteredCourses.map((course) => {
                const colorScheme = PROGRAM_COLORS[course.program] || PROGRAM_COLORS['GCSE'];
                
                return (
                  <div
                    key={course._id}
                    className="group relative flex flex-col bg-surface-light dark:bg-surface-dark rounded-2xl p-6 border-2 border-transparent hover:border-slate-200 dark:hover:border-slate-600 shadow-soft hover:shadow-lg cursor-pointer transform hover:-translate-y-1 transition-all duration-300"
                    onClick={() => handleSelectCourse(course._id)}
                  >
                    {/* Admin Actions */}
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 z-10">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          // Handle edit course
                        }}
                        className="p-1.5 rounded-lg bg-white dark:bg-slate-800 shadow-md hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-600 transition-colors"
                        title="Edit Course"
                      >
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                      </button>
                      <button
                        onClick={(e) => handleDelete(course._id, e)}
                        className={`p-1.5 rounded-lg shadow-md transition-colors ${
                          deleteConfirm === course._id
                            ? 'bg-red-500 text-white'
                            : 'bg-white dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600'
                        }`}
                        title={deleteConfirm === course._id ? 'Click to confirm deletion' : 'Delete Course'}
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {deleteConfirm === course._id ? 'warning' : 'delete'}
                        </span>
                      </button>
                    </div>

                    <div className="flex justify-between items-start mb-4">
                      <div className={`size-12 rounded-xl ${colorScheme.bg} flex items-center justify-center ${colorScheme.text} mb-2`}>
                        <span className="material-symbols-outlined text-[28px]">{colorScheme.icon}</span>
                      </div>
                      <div className="flex flex-col gap-2">
                        <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold uppercase tracking-wide">
                          {course.examCode}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          course.visibility === 'published'
                            ? 'bg-primary/10 text-primary border-primary/20'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {course.visibility}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-primary transition-colors">
                      {course.title}
                    </h3>

                    <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-2 min-h-[2.5rem]">
                      {course.description || 'Comprehensive computer science curriculum covering essential topics and practical skills.'}
                    </p>

                    <div className="mt-auto pt-4 border-t border-slate-100 dark:border-white/5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Content</span>
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                          {course.units?.length || 0} units
                        </span>
                      </div>

                      <button className="w-full py-3 rounded-xl bg-primary text-slate-900 font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-[0_4px_0_0_#24c762] active:shadow-[0_2px_0_0_#24c762] active:translate-y-[2px]">
                        <span className="material-symbols-outlined text-[20px]">folder_open</span>
                        Manage Course
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      {/* Create Course Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Create New Course</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Add a new computer science course</p>
            </div>
            
            <form onSubmit={handleCreateCourse} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Course Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                  placeholder="e.g., IGCSE Computer Science"
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Program</label>
                  <select
                    value={newCourse.program}
                    onChange={(e) => setNewCourse({ ...newCourse, program: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="GCSE">GCSE</option>
                    <option value="A-Level">A-Level</option>
                    <option value="AP">AP</option>
                    <option value="IB">IB</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Exam Board</label>
                  <select
                    value={newCourse.examBoard}
                    onChange={(e) => setNewCourse({ ...newCourse, examBoard: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Cambridge">Cambridge</option>
                    <option value="AQA">AQA</option>
                    <option value="OCR">OCR</option>
                    <option value="Pearson">Pearson</option>
                    <option value="College Board">College Board</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Exam Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newCourse.examCode}
                    onChange={(e) => setNewCourse({ ...newCourse, examCode: e.target.value })}
                    placeholder="e.g., 0478"
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Level</label>
                  <input
                    type="text"
                    value={newCourse.level}
                    onChange={(e) => setNewCourse({ ...newCourse, level: e.target.value })}
                    placeholder="e.g., IGCSE"
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Description</label>
                <textarea
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                  placeholder="Brief description of the course..."
                  rows={3}
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Create Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
