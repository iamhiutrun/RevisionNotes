import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { courseAPI, unitAPI } from '../../services/api';

interface Unit {
  _id: string;
  number: string;
  title: string;
  code: string;
  sections: any[];
  lessons: number;
  status: 'published' | 'draft';
}

export default function UnitManagement() {
  const { courseId } = useParams();
  const [units, setUnits] = useState<Unit[]>([]);
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUnit, setNewUnit] = useState({ number: '', title: '', code: '' });
  const [submitting, setSubmitting] = useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState<string | null>(null);

  useEffect(() => {
    if (courseId) {
      fetchCourse();
    }
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      setLoading(true);
      const response = await courseAPI.getById(courseId!);
      console.log('Course response:', response);
      const courseData = response.data || response;
      setCourse(courseData);
      setUnits(courseData.units || []);
    } catch (error) {
      console.error('Error fetching course:', error);
      alert('Failed to load course data: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnit.number || !newUnit.title || !newUnit.code) {
      alert('Please fill in all fields');
      return;
    }

    try {
      setSubmitting(true);
      await unitAPI.create(courseId!, newUnit);
      await fetchCourse();
      setShowAddModal(false);
      setNewUnit({ number: '', title: '', code: '' });
    } catch (error: any) {
      console.error('Error creating unit:', error);
      alert('Failed to create unit: ' + (error.message || 'Unknown error'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUnit = async (unitId: string) => {
    if (!window.confirm('Are you sure you want to delete this unit? This action cannot be undone.')) {
      return;
    }

    try {
      await unitAPI.delete(courseId!, unitId);
      await fetchCourse();
    } catch (error: any) {
      console.error('Error deleting unit:', error);
      alert('Failed to delete unit: ' + (error.message || 'Unknown error'));
    }
  };

  const handleUpdateStatus = async (unitId: string, newStatus: 'draft' | 'published') => {
    try {
      await unitAPI.update(courseId!, unitId, { status: newStatus });
      await fetchCourse();
      setStatusDropdownOpen(null);
    } catch (error: any) {
      console.error('Error updating unit status:', error);
      alert('Failed to update status: ' + (error.message || 'Unknown error'));
    }
  };

  const filteredUnits = units.filter((unit) =>
    unit.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    unit.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
          <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">Loading units...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full flex flex-col h-full">
        {/* Breadcrumbs */}
        <nav className="flex items-center text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mb-4 sm:mb-6 overflow-x-auto pb-2 sm:pb-0">
          <Link to="/admin/courses" className="hover:text-primary transition-colors whitespace-nowrap">
            Courses
          </Link>
          <span className="material-symbols-outlined text-base sm:text-lg mx-1 shrink-0">chevron_right</span>
          <span className="hover:text-primary transition-colors cursor-pointer truncate max-w-[150px] sm:max-w-none">
            {course?.title || 'Loading...'}
          </span>
          <span className="material-symbols-outlined text-base sm:text-lg mx-1 shrink-0">chevron_right</span>
          <span className="text-slate-900 dark:text-white font-semibold whitespace-nowrap">Units</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="flex flex-col gap-2">
            <h1 className="text-slate-900 dark:text-white text-2xl sm:text-3xl font-bold tracking-tight">Unit Management</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base font-light">
              Start defining the curriculum structure for {course?.title || 'this course'}. Units act as containers for your lessons and topics.
            </p>
          </div>
        </div>

        {/* Empty State or Unit List */}
        {units.length === 0 ? (
          <div className="flex-1 flex items-center justify-center min-h-[400px]">
            <div className="flex flex-col items-center justify-center w-full max-w-lg mx-auto p-8 sm:p-12 bg-white dark:bg-slate-900 rounded-2xl sm:rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
              <div className="size-20 sm:size-24 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-4 sm:mb-6 group">
                <span className="material-symbols-outlined text-4xl sm:text-5xl text-slate-300 dark:text-slate-600 group-hover:text-primary transition-colors duration-300">
                  library_add
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2 sm:mb-3">This course has no units yet</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base mb-6 sm:mb-8 max-w-xs mx-auto leading-relaxed">
                Let's add your first one! Start building your course structure now.
              </p>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center justify-center gap-2 rounded-xl bg-primary hover:bg-green-400 active:bg-green-500 text-slate-900 text-sm sm:text-base font-bold h-11 sm:h-12 px-6 sm:px-8 transition-all shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5"
              >
                <span className="material-symbols-outlined text-[20px]">add_circle</span>
                <span>Add New Unit</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Toolbar */}
            <div className="bg-white rounded-xl border border-slate-200 p-2 sm:p-2 shadow-sm flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between mb-4 sm:mb-6">
              <div className="flex items-center flex-1 min-w-0 sm:min-w-[280px] sm:max-w-md bg-slate-50 rounded-lg px-3 h-10 border border-transparent focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
                <span className="material-symbols-outlined text-slate-400 text-[20px]">search</span>
                <input
                  className="bg-transparent border-none focus:ring-0 text-sm w-full text-[#0e141b] placeholder-slate-400 ml-2"
                  placeholder="Search units..."
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="hidden sm:block h-6 w-px bg-slate-200 mx-1" />
                <button
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center justify-center gap-2 px-4 h-10 text-sm font-bold bg-primary text-slate-900 hover:bg-green-400 rounded-lg transition-colors shadow-sm w-full sm:w-auto"
                >
                  <span className="material-symbols-outlined text-[20px]">add</span>
                  <span>Add Unit</span>
                </button>
              </div>
            </div>

            {/* Unit List */}
            <div className="flex flex-col gap-3 pb-10">
              {/* Header Row - Hidden on mobile */}
              <div className="hidden md:flex px-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <div className="w-10" /> {/* Spacer for drag handle */}
                <div className="flex-1">Unit Details</div>
                <div className="w-32">Status</div>
                <div className="w-24 text-right">Actions</div>
              </div>

              {/* Units */}
              {filteredUnits.length === 0 ? (
                <div className="bg-white p-8 sm:p-12 rounded-xl border border-slate-200 shadow-sm text-center">
                  <span className="material-symbols-outlined text-5xl sm:text-6xl text-slate-300 mb-3 sm:mb-4">library_books</span>
                  <p className="text-[#4e7397] text-base sm:text-lg">
                    No units found matching your search
                  </p>
                </div>
              ) : (
                filteredUnits.map((unit) => (
                  <div
                    key={unit._id}
                    className="group relative flex flex-col md:flex-row md:items-center bg-white p-3 sm:p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-primary/50 transition-all"
                  >
                    {/* Mobile Layout */}
                    <div className="flex md:hidden w-full gap-3">
                      {/* Drag Handle - Mobile */}
                      <div className="flex items-start justify-center pt-1 text-slate-300 cursor-move hover:text-slate-500">
                        <span className="material-symbols-outlined text-[20px]">drag_indicator</span>
                      </div>

                      <div className="flex-1 min-w-0">
                        {/* Title and Code */}
                        <div className="flex items-start gap-2 mb-2">
                          <span className="bg-slate-100 text-[#4e7397] text-xs font-bold px-2 py-0.5 rounded border border-slate-200 shrink-0">
                            {unit.number}
                          </span>
                          <h3 className="text-sm sm:text-base font-semibold text-[#0e141b] group-hover:text-primary transition-colors break-words">
                            {unit.title}
                          </h3>
                        </div>
                        
                        {/* Metadata */}
                        <div className="flex items-center gap-2 text-xs sm:text-sm text-[#4e7397] mb-2">
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">tag</span>
                            <span className="truncate max-w-[120px]">{unit.code}</span>
                          </span>
                          <span className="w-1 h-1 rounded-full bg-slate-300" />
                          <span>{unit.sections?.length || 0} Sections</span>
                        </div>

                        {/* Status and Actions Row */}
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                          {/* Status Badge */}
                          <button
                            onClick={() => setStatusDropdownOpen(statusDropdownOpen === unit._id ? null : unit._id)}
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border ${
                              unit.status === 'published'
                                ? 'bg-primary/10 text-primary border-primary/20'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${unit.status === 'published' ? 'bg-primary' : 'bg-amber-500'}`} />
                            <span className="capitalize">{unit.status}</span>
                          </button>

                          {/* Actions */}
                          <div className="flex items-center gap-1">
                            <Link
                              to={`/admin/courses/${courseId}/units/${unit._id}/sections`}
                              className="p-1.5 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors"
                            >
                              <span className="material-symbols-outlined text-[18px]">library_books</span>
                            </Link>
                            <button className="p-1.5 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors">
                              <span className="material-symbols-outlined text-[18px]">edit</span>
                            </button>
                            <button 
                              onClick={() => handleDeleteUnit(unit._id)}
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Desktop Layout */}
                    <div className="hidden md:flex md:items-center w-full gap-0">
                      {/* Drag Handle */}
                      <div className="flex items-center justify-center w-10 text-slate-300 cursor-move hover:text-slate-500">
                        <span className="material-symbols-outlined">drag_indicator</span>
                      </div>

                      {/* Content */}
                      <div className="flex flex-1 items-center gap-4">
                        <div className="flex flex-col gap-1 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="bg-slate-100 text-[#4e7397] text-xs font-bold px-2 py-0.5 rounded border border-slate-200">
                              {unit.number}
                            </span>
                            <h3 className="text-base font-semibold text-[#0e141b] group-hover:text-primary transition-colors">
                              {unit.title}
                            </h3>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-[#4e7397]">
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-[16px]">tag</span>
                              {unit.code}
                            </span>
                            <span className="w-1 h-1 rounded-full bg-slate-300" />
                            <span>{unit.sections?.length || 0} Sections</span>
                          </div>
                        </div>
                      </div>

                      {/* Status */}
                      <div className="w-32 flex items-center relative">
                        <button
                          onClick={() => setStatusDropdownOpen(statusDropdownOpen === unit._id ? null : unit._id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer hover:shadow-md transition-all ${
                            unit.status === 'published'
                              ? 'bg-primary/10 text-primary border-primary/20 hover:bg-primary/20'
                              : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${unit.status === 'published' ? 'bg-primary' : 'bg-amber-500'}`} />
                          <span className="capitalize">{unit.status}</span>
                          <span className="material-symbols-outlined text-[16px]">expand_more</span>
                        </button>
                        {statusDropdownOpen === unit._id && (
                          <>
                            <div 
                              className="fixed inset-0 z-10" 
                              onClick={() => setStatusDropdownOpen(null)}
                            />
                            <div className="absolute top-full mt-1 left-0 w-40 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-20">
                              <button
                                onClick={() => handleUpdateStatus(unit._id, 'draft')}
                                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[#0e141b] hover:bg-slate-50 transition-colors"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                <span>Draft</span>
                                {unit.status === 'draft' && <span className="material-symbols-outlined text-primary text-[16px] ml-auto">check</span>}
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(unit._id, 'published')}
                                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[#0e141b] hover:bg-slate-50 transition-colors"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                                <span>Published</span>
                                {unit.status === 'published' && <span className="material-symbols-outlined text-primary text-[16px] ml-auto">check</span>}
                              </button>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="w-24 flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/courses/${courseId}/units/${unit._id}/sections`}
                          className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors"
                          title="Manage Sections"
                        >
                          <span className="material-symbols-outlined text-[20px]">library_books</span>
                        </Link>
                        <button className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors" title="Edit Unit">
                          <span className="material-symbols-outlined text-[20px]">edit</span>
                        </button>
                        <button 
                          onClick={() => handleDeleteUnit(unit._id)}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" 
                          title="Delete Unit"
                        >
                          <span className="material-symbols-outlined text-[20px]">delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>

      {/* Add Unit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-bold text-[#0e141b]">Add New Unit</h2>
              <p className="text-sm text-[#4e7397] mt-1">Create a new unit for this course</p>
            </div>
            <form onSubmit={handleAddUnit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#0e141b] mb-2">
                  Unit Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newUnit.number}
                  onChange={(e) => setNewUnit({ ...newUnit, number: e.target.value })}
                  placeholder="e.g., 1 or Unit 01"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0e141b] mb-2">
                  Unit Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newUnit.title}
                  onChange={(e) => setNewUnit({ ...newUnit, title: e.target.value })}
                  placeholder="e.g., Introduction to Programming"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0e141b] mb-2">
                  Unit Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newUnit.code}
                  onChange={(e) => setNewUnit({ ...newUnit, code: e.target.value })}
                  placeholder="e.g., CS-101-A"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  required
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setNewUnit({ number: '', title: '', code: '' });
                  }}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
                  disabled={submitting}
                >
                  {submitting ? 'Creating...' : 'Create Unit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
