import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseAPI } from '../../services/api';
import { getProgramDisplayName } from '../../utils/programMapping';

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

export default function CourseManagement() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBoard, setFilterBoard] = useState('all');
  const [filterLevel, setFilterLevel] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourses();
  }, [searchQuery, filterBoard, filterLevel, filterStatus]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await courseAPI.getAll({
        examBoard: filterBoard,
        level: filterLevel,
        status: filterStatus,
        search: searchQuery,
      });
      setCourses(data);
    } catch (err: any) {
      console.error('Error fetching courses:', err);
      setError(err.message || 'Failed to load courses');
      // Fallback to mock data if API fails
      const mockCourses: Course[] = [
        {
          _id: '1',
          title: 'Computer Science A-Level',
          program: 'A-Level',
          level: 'AS & A2',
          examCode: '9618',
          examBoard: 'Cambridge',
          visibility: 'published',
          updatedAt: new Date().toISOString(),
          units: [],
        },
        {
          _id: '2',
          title: 'IGCSE Computer Science',
          program: 'GCSE',
          level: 'IGCSE',
          examCode: '0478',
          examBoard: 'Cambridge',
          visibility: 'published',
          updatedAt: new Date().toISOString(),
          units: [],
        },
        {
          _id: '3',
          title: 'AP Computer Science A',
          program: 'AP',
          level: 'AP',
          examCode: 'AP CSA',
          examBoard: 'College Board',
          visibility: 'draft',
          updatedAt: new Date().toISOString(),
          units: [],
        },
      ];
      setCourses(mockCourses);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      try {
        await courseAPI.delete(id);
        await fetchCourses(); // Refresh the list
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
    if (filterStatus !== 'all' && course.visibility !== filterStatus) return false;
    return true;
  });

  const statusCounts = {
    all: courses.length,
    published: courses.filter(c => c.visibility === 'published').length,
    draft: courses.filter(c => c.visibility === 'draft').length,
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="max-w-[1280px] mx-auto p-6 lg:p-10 flex flex-col gap-8">
      {/* Breadcrumbs & Header */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-2 text-[#4e7397] text-sm">
          <Link to="/admin" className="hover:text-primary transition-colors">
            Home
          </Link>
          <span className="text-[#d0dbe7]">/</span>
          <span className="text-[#0e141b] font-medium">Courses</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex flex-col gap-2 max-w-2xl">
            <h2 className="text-[#0e141b] text-3xl font-bold tracking-tight">Course Management</h2>
            <p className="text-[#4e7397] text-sm leading-relaxed">
              Create and manage Computer Science courses for different exam boards and
              qualification levels. Each course contains structured units and sections.
            </p>
          </div>
          <Link
            to="/admin/courses/new"
            className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary hover:bg-blue-600 text-white px-5 py-2.5 text-sm font-medium transition-colors shadow-sm shadow-blue-200 focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            <span>New Course</span>
          </Link>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-xl border border-[#d0dbe7] shadow-sm flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1 min-w-[280px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#93adc8] material-symbols-outlined select-none">
              search
            </span>
            <input
              className="w-full pl-10 pr-4 h-11 rounded-lg border border-[#d0dbe7] bg-slate-50 text-[#0e141b] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder:text-[#93adc8] text-sm transition-all"
              placeholder="Search by course name or code..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Filters */}
          <div className="flex gap-3 flex-wrap sm:flex-nowrap">
            <div className="relative min-w-[180px] w-full sm:w-auto">
              <select
                className="w-full appearance-none pl-4 pr-10 h-11 rounded-lg border border-[#d0dbe7] bg-slate-50 text-[#0e141b] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm cursor-pointer"
                value={filterBoard}
                onChange={(e) => setFilterBoard(e.target.value)}
              >
                <option value="">Exam Board: All</option>
                <option value="AQA">AQA</option>
                <option value="Cambridge">Cambridge</option>
                <option value="OCR">OCR</option>
                <option value="Pearson">Pearson</option>
                <option value="College Board">College Board</option>
              </select>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4e7397] material-symbols-outlined pointer-events-none select-none">
                expand_more
              </span>
            </div>

            <div className="relative min-w-[160px] w-full sm:w-auto">
              <select
                className="w-full appearance-none pl-4 pr-10 h-11 rounded-lg border border-[#d0dbe7] bg-slate-50 text-[#0e141b] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm cursor-pointer"
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
              >
                <option value="">Level: All</option>
                <option value="GCSE">GCSE</option>
                <option value="IGCSE">IGCSE</option>
                <option value="A-Level">A-Level</option>
                <option value="AS-Level">AS-Level</option>
                <option value="AP">AP</option>
              </select>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4e7397] material-symbols-outlined pointer-events-none select-none">
                expand_more
              </span>
            </div>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-3 overflow-x-auto pb-1 border-t border-[#e7edf3] pt-4 mt-1">
          <span className="text-xs font-semibold text-[#4e7397] uppercase tracking-wide mr-1 shrink-0">
            Status
          </span>
          <button
            onClick={() => setFilterStatus('all')}
            className={`shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors shadow-sm ${
              filterStatus === 'all'
                ? 'bg-primary text-white'
                : 'text-[#4e7397] hover:bg-slate-50 hover:text-[#0e141b]'
            }`}
          >
            <span>All</span>
            <span className="text-xs">{statusCounts.all}</span>
          </button>
          <button
            onClick={() => setFilterStatus('published')}
            className={`shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              filterStatus === 'published'
                ? 'bg-primary text-white'
                : 'text-[#4e7397] hover:bg-slate-50 hover:text-[#0e141b]'
            }`}
          >
            <span>Published</span>
            <span className="text-xs">{statusCounts.published}</span>
          </button>
          <button
            onClick={() => setFilterStatus('draft')}
            className={`shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              filterStatus === 'draft'
                ? 'bg-primary text-white'
                : 'text-[#4e7397] hover:bg-slate-50 hover:text-[#0e141b]'
            }`}
          >
            <span>Draft</span>
            <span className="text-xs">{statusCounts.draft}</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#d0dbe7] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-slate-50 border-b border-[#d0dbe7]">
                <th className="py-4 px-6 text-xs font-bold text-[#4e7397] uppercase tracking-wider w-[30%]">
                  Course Name
                </th>
                <th className="py-4 px-6 text-xs font-bold text-[#4e7397] uppercase tracking-wider w-[15%]">
                  Program
                </th>
                <th className="py-4 px-6 text-xs font-bold text-[#4e7397] uppercase tracking-wider w-[12%]">
                  Exam Board
                </th>
                <th className="py-4 px-6 text-xs font-bold text-[#4e7397] uppercase tracking-wider w-[10%]">
                  Code
                </th>
                <th className="py-4 px-6 text-xs font-bold text-[#4e7397] uppercase tracking-wider w-[10%]">
                  Level
                </th>
                <th className="py-4 px-6 text-xs font-bold text-[#4e7397] uppercase tracking-wider w-[13%]">
                  Status
                </th>
                <th className="py-4 px-6 text-xs font-bold text-[#4e7397] uppercase tracking-wider w-[15%] text-right">
                  Last Modified
                </th>
                <th className="py-4 px-6 text-xs font-bold text-[#4e7397] uppercase tracking-wider w-[10%] text-center">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e7edf3]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#4e7397]">
                    Loading courses...
                  </td>
                </tr>
              ) : filteredCourses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#4e7397]">
                    No courses found
                  </td>
                </tr>
              ) : (
                filteredCourses.map((course) => (
                  <tr key={course._id} className="hover:bg-slate-50 transition-colors group">
                    <td className="py-4 px-6">
                      <Link
                        to={`/admin/courses/${course._id}`}
                        className="text-sm font-semibold text-[#0e141b] hover:text-primary transition-colors block"
                      >
                        {course.title}
                      </Link>
                      {course.units && course.units.length > 0 && (
                        <p className="text-xs text-[#4e7397] mt-1">{course.units.length} units</p>
                      )}
                    </td>
                    <td className="py-4 px-6 text-sm text-[#0e141b] font-medium">
                      {getProgramDisplayName(course.program)}
                    </td>
                    <td className="py-4 px-6 text-sm text-[#4e7397]">{course.examBoard}</td>
                    <td className="py-4 px-6 text-sm font-mono text-[#0e141b]">{course.examCode}</td>
                    <td className="py-4 px-6 text-sm text-[#0e141b]">{course.level}</td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          course.visibility === 'published'
                            ? 'bg-primary/10 text-primary border-primary/20'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                            course.visibility === 'published' ? 'bg-primary' : 'bg-amber-500'
                          }`}
                        />
                        {course.visibility === 'published' ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-[#4e7397] text-right">{formatDate(course.updatedAt)}</td>
                    <td className="py-4 px-6 text-center">
                      <div className="relative group/menu inline-block">
                        <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                          <span className="material-symbols-outlined text-[#4e7397]">more_vert</span>
                        </button>
                        <div className="hidden group-hover/menu:block absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-[#d0dbe7] py-1 z-10">
                          <Link
                            to={`/admin/courses/${course._id}`}
                            className="flex items-center gap-2 px-4 py-2 text-sm text-[#0e141b] hover:bg-slate-50"
                          >
                            <span className="material-symbols-outlined text-[18px]">edit</span>
                            <span>Edit</span>
                          </Link>
                          <Link
                            to={`/admin/courses/${course._id}/units`}
                            className="flex items-center gap-2 px-4 py-2 text-sm text-[#0e141b] hover:bg-slate-50"
                          >
                            <span className="material-symbols-outlined text-[18px]">book_2</span>
                            <span>Manage Units</span>
                          </Link>
                          <button
                            onClick={() => {
                              // TODO: Implement duplicate
                            }}
                            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[#0e141b] hover:bg-slate-50"
                          >
                            <span className="material-symbols-outlined text-[18px]">content_copy</span>
                            <span>Duplicate</span>
                          </button>
                          <div className="border-t border-[#e7edf3] my-1" />
                          <button
                            onClick={() => handleDelete(course._id)}
                            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
