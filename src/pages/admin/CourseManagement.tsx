import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { courseAPI } from '../../services/api';

interface Course {
  _id: string;
  title: string;
  program: string;
  level: string;
  examCode: string;
  examBoard: string;
  visibility: 'draft' | 'published';
  updatedAt: string;
  units?: any[];
}

// Icon and color mapping for different programs
const PROGRAM_STYLES: Record<string, { bg: string; text: string; icon: string }> = {
  'GCSE': { bg: 'bg-primary-light', text: 'text-primary-dark', icon: 'code_blocks' },
  'A-Level': { bg: 'bg-purple-50', text: 'text-purple-500', icon: 'terminal' },
  'AP': { bg: 'bg-blue-50', text: 'text-blue-500', icon: 'hub' },
  'IB': { bg: 'bg-pink-50', text: 'text-pink-500', icon: 'language' },
};

export default function CourseManagement() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBoard, setFilterBoard] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await courseAPI.getAll({});
      setCourses(response.data || []);
    } catch (err: any) {
      console.error('Error fetching courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      try {
        await courseAPI.delete(id);
        await fetchCourses();
      } catch (err: any) {
        alert('Failed to delete course: ' + err.message);
      }
    }
  };

  const filteredCourses = courses.filter((course) => {
    if (searchQuery) {
      const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.examCode.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;
    }
    if (filterBoard !== 'all' && course.examBoard !== filterBoard) return false;
    if (filterStatus !== 'all' && course.visibility !== filterStatus) return false;
    return true;
  });

  const getProgramStyle = (program: string) => {
    return PROGRAM_STYLES[program] || PROGRAM_STYLES['GCSE'];
  };

  return (
    <>
      {/* Header */}
      <header className="h-20 bg-surface border-b border-border-subtle flex items-center justify-between px-8 sticky top-0 z-10">
        <div>
          <nav className="flex text-sm text-text-muted mb-1">
            <span className="hover:text-slate-700 cursor-pointer">Admin</span>
            <span className="mx-2">/</span>
            <span className="font-medium text-text-main">Course Management</span>
          </nav>
          <h1 className="text-2xl font-bold font-display text-text-main tracking-tight">Courses</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">
              search
            </span>
            <input
              className="pl-10 pr-4 py-2.5 w-64 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary focus:ring-0 text-sm transition-all shadow-sm"
              placeholder="Search courses..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button
            onClick={() => navigate('/admin/courses/new')}
            className="flex items-center gap-2 bg-slate-900 text-white hover:bg-slate-800 px-5 py-2.5 rounded-xl text-sm font-bold shadow-soft transition-all transform active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            Create Course
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-6xl mx-auto">
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <button
              onClick={() => setFilterBoard('all')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium shadow-sm transition-colors ${
                filterBoard === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-primary hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">filter_list</span>
              All Exam Boards
            </button>
            <button
              onClick={() => setFilterStatus('all')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium shadow-sm transition-colors ${
                filterStatus === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-primary hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">sort</span>
              Status: Any
            </button>
            <div className="flex-1"></div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              Showing {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Courses List */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-slate-600 font-medium">Loading courses...</p>
              </div>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredCourses.length === 0 ? (
                <div className="text-center py-20">
                  <span className="material-symbols-outlined text-6xl text-slate-300 mb-4">school_off</span>
                  <p className="text-slate-500 mb-4">No courses found.</p>
                  <button
                    onClick={() => navigate('/admin/courses/new')}
                    className="px-6 py-2.5 bg-primary text-slate-900 rounded-xl font-bold hover:bg-primary-dark transition-colors"
                  >
                    Create Your First Course
                  </button>
                </div>
              ) : (
                filteredCourses.map((course) => {
                  const style = getProgramStyle(course.program);
                  return (
                    <div
                      key={course._id}
                      className="group bg-surface rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-card hover:border-primary/50 transition-all duration-200"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        {/* Course Info */}
                        <div className="flex items-start gap-5 flex-1">
                          <div className={`size-14 rounded-xl ${style.bg} flex items-center justify-center ${style.text} shrink-0`}>
                            <span className="material-symbols-outlined text-[28px]">{style.icon}</span>
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                              <h3 className="text-lg font-bold font-display text-slate-900 group-hover:text-primary-dark transition-colors">
                                {course.title}
                              </h3>
                              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-500 uppercase tracking-wider border border-slate-200">
                                {course.examCode}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-slate-500">
                              <span className="flex items-center gap-1">
                                <span className="material-symbols-outlined text-[16px]">school</span>
                                {course.examBoard}
                              </span>
                              <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                              <span className="font-medium text-slate-600">{course.level}</span>
                              <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                              <span>{course.units?.length || 0} Units</span>
                            </div>
                          </div>
                        </div>

                        {/* Status Badge */}
                        <div className="flex items-center md:justify-center w-32 shrink-0">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                            course.visibility === 'published'
                              ? 'bg-green-50 text-green-700 border-green-100'
                              : 'bg-amber-50 text-amber-700 border-amber-100'
                          }`}>
                            <span className={`w-2 h-2 rounded-full ${
                              course.visibility === 'published' ? 'bg-green-500' : 'bg-amber-500'
                            }`}></span>
                            {course.visibility === 'published' ? 'Published' : 'Draft'}
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            onClick={() => navigate(`/admin/courses/${course._id}`)}
                            className="px-4 py-2 bg-primary text-slate-900 font-bold text-sm rounded-lg shadow-[0_3px_0_0_#24c762] hover:bg-primary-dark hover:shadow-[0_2px_0_0_#1ea350] hover:translate-y-[1px] active:translate-y-[3px] active:shadow-none transition-all flex items-center gap-2"
                          >
                            <span className="material-symbols-outlined text-[18px]">edit_document</span>
                            Manage Content
                          </button>
                          <div className="w-px h-8 bg-slate-200 mx-1"></div>
                          <button
                            onClick={() => navigate(`/admin/courses/${course._id}/edit`)}
                            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                            title="Edit details"
                          >
                            <span className="material-symbols-outlined">edit</span>
                          </button>
                          <button
                            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                            title="Duplicate"
                          >
                            <span className="material-symbols-outlined">content_copy</span>
                          </button>
                          <button
                            onClick={() => handleDelete(course._id)}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <span className="material-symbols-outlined">delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {filteredCourses.length > 0 && (
            <div className="mt-8 flex justify-center">
              <button className="text-sm font-medium text-slate-500 hover:text-primary transition-colors">
                Load more courses...
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
