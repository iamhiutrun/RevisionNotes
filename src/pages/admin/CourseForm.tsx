import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { courseAPI } from '../../services/api';

export default function CourseForm() {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const isEdit = !!courseId;

  const [formData, setFormData] = useState({
    title: '',
    program: '',
    level: '',
    examCode: '',
    shortDescription: '',
    intendedLearners: '',
    language: 'en',
    studyTime: '',
    orderPriority: 0,
    published: false,
    requireLogin: true,
  });

  const [learningObjectives, setLearningObjectives] = useState<string[]>([
    'Understand the principles of data representation'
  ]);
  const [newObjective, setNewObjective] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAdditionalSettings, setShowAdditionalSettings] = useState(false);

  useEffect(() => {
    if (isEdit && courseId) {
      loadCourse();
    }
  }, [courseId, isEdit]);

  const loadCourse = async () => {
    try {
      setLoading(true);
      const response = await courseAPI.getById(courseId!);
      const course = response.data || response;
      setFormData({
        title: course.title || '',
        program: course.program || '',
        level: course.level || '',
        examCode: course.examCode || '',
        shortDescription: course.description || '',
        intendedLearners: course.intendedLearners || '',
        language: course.language || 'en',
        studyTime: course.studyTime || '',
        orderPriority: course.orderPriority || 0,
        published: course.status === 'published',
        requireLogin: course.requireLogin !== false,
      });
      if (course.learningObjectives?.length > 0) {
        setLearningObjectives(course.learningObjectives);
      }
    } catch (error) {
      console.error('Failed to load course:', error);
      alert('Failed to load course data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleToggleChange = (name: string) => {
    setFormData(prev => ({ ...prev, [name]: !prev[name as keyof typeof prev] }));
  };

  const handleAddObjective = () => {
    if (newObjective.trim()) {
      setLearningObjectives(prev => [...prev, newObjective.trim()]);
      setNewObjective('');
    }
  };

  const handleRemoveObjective = (index: number) => {
    setLearningObjectives(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (saveAsDraft = false) => {
    try {
      setLoading(true);
      
      const courseData = {
        title: formData.title,
        program: formData.program,
        level: formData.level,
        examCode: formData.examCode,
        description: formData.shortDescription,
        intendedLearners: formData.intendedLearners,
        learningObjectives,
        language: formData.language,
        studyTime: formData.studyTime,
        orderPriority: Number(formData.orderPriority),
        status: saveAsDraft ? 'draft' : (formData.published ? 'published' : 'draft'),
        requireLogin: formData.requireLogin,
      };

      if (isEdit && courseId) {
        await courseAPI.update(courseId, courseData);
        alert('Course updated successfully!');
      } else {
        await courseAPI.create(courseData);
        alert('Course created successfully!');
      }
      
      navigate('/admin/courses');
    } catch (error: any) {
      console.error('Failed to save course:', error);
      alert('Failed to save course: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEdit) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
          <p className="text-slate-600 text-sm font-medium">Loading course...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-[#f8f9fc]">
      {/* Header */}
      <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
        <div>
          <nav className="flex text-sm text-slate-500 mb-1">
            <Link to="/admin" className="hover:text-slate-700 transition-colors">
              Admin
            </Link>
            <span className="mx-2">/</span>
            <Link to="/admin/courses" className="hover:text-slate-700 transition-colors">
              Courses
            </Link>
            <span className="mx-2">/</span>
            <span className="font-medium text-slate-900">{isEdit ? 'Edit Course' : 'Create Course'}</span>
          </nav>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {isEdit ? 'Edit Course' : 'Create New Course'}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button 
            className="flex items-center justify-center size-10 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors" 
            title="Help"
          >
            <span className="material-symbols-outlined text-[24px]">help</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto py-10 px-8">
        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
          {/* Course Information */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="size-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <span className="material-symbols-outlined">info</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Course Information</h3>
                <p className="text-sm text-slate-500">Basic details about the qualification.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Course Title <span className="text-red-500">*</span>
                </label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-primary focus:ring-0 transition-all placeholder:text-slate-400"
                  placeholder="e.g. Cambridge IGCSE Computer Science"
                  required
                  type="text"
                />
                <p className="mt-1.5 text-xs text-slate-400">The full name of the course as it will appear to students.</p>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Program</label>
                <select
                  name="program"
                  value={formData.program}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-primary focus:ring-0 transition-all text-slate-700 cursor-pointer"
                >
                  <option value="" disabled>Select a program...</option>
                  <option value="CAMBRIDGE">Cambridge International</option>
                  <option value="AP">College Board AP</option>
                  <option value="IB">International Baccalaureate</option>
                  <option value="EDEXCEL"> Pearson Edexcel</option>

                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Level</label>
                <select
                  name="level"
                  value={formData.level}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-primary focus:ring-0 transition-all text-slate-700 cursor-pointer"
                >
                  <option value="" disabled>Select level...</option>
                  <option value="ICGSE">IGCSE</option>
                  <option value="GCSE">GCSE</option>
                  <option value="O Level">O Level</option>
                  <option value="AS Level">AS Level</option>
                  <option value="A Level">A Level</option>
                  <option value="AP">AP</option>
                  <option value="IB">IB</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-2">Exam Code</label>
                <div className="relative">
                  <input
                    name="examCode"
                    value={formData.examCode}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:border-primary focus:ring-0 transition-all placeholder:text-slate-400 font-mono text-slate-600"
                    placeholder="0478"
                    type="text"
                  />
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-slate-400">tag</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-400">e.g., 0478, 9618, AP CSA</p>
              </div>
            </div>
          </div>

          {/* Description & Content */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="size-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <span className="material-symbols-outlined">description</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Description & Content</h3>
                <p className="text-sm text-slate-500">What will students learn in this course?</p>
              </div>
            </div>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Short Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="shortDescription"
                  value={formData.shortDescription}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:bg-white focus:border-primary focus:ring-0 transition-all placeholder:text-slate-400 resize-none"
                  placeholder="A comprehensive introduction to computer science principles..."
                  rows={3}
                  maxLength={300}
                />
                <div className="mt-1 flex justify-between items-center">
                  <p className="text-xs text-slate-400">Markdown supported.</p>
                  <p className="text-xs text-slate-400">{formData.shortDescription.length}/300 characters</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Intended Learners (Optional)</label>
                <input
                  name="intendedLearners"
                  value={formData.intendedLearners}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-primary focus:ring-0 transition-all placeholder:text-slate-400"
                  placeholder="e.g. Students aged 14-16 preparing for IGCSEs"
                  type="text"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Learning Objectives</label>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <input
                        value={newObjective}
                        onChange={(e) => setNewObjective(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddObjective())}
                        className="w-full rounded-xl border-slate-200 bg-slate-50 pl-8 pr-4 py-2.5 text-sm focus:bg-white focus:border-primary focus:ring-0 transition-all placeholder:text-slate-400"
                        placeholder="Add a learning objective..."
                        type="text"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">•</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddObjective}
                      className="p-2.5 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[20px]">add</span>
                    </button>
                  </div>
                  {learningObjectives.length > 0 && (
                    <div className="pl-3 space-y-1">
                      {learningObjectives.map((objective, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm text-slate-600 py-1">
                          <span className="text-primary">✓</span>
                          <span>{objective}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveObjective(index)}
                            className="text-slate-400 hover:text-red-500 ml-auto p-1"
                          >
                            <span className="material-symbols-outlined text-[16px]">close</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Structure Preview */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="size-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                <span className="material-symbols-outlined">account_tree</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Structure Preview</h3>
                <p className="text-sm text-slate-500">This is how the course hierarchy will be organized.</p>
              </div>
            </div>
            <div className="bg-slate-50/50 rounded-xl border border-dashed border-slate-300 p-8 flex justify-center">
              <div className="flex flex-col items-center w-full max-w-lg">
                <div className="flex items-center gap-3 px-4 py-3 bg-white border-2 border-primary/30 rounded-xl shadow-sm z-10 w-48 justify-center">
                  <span className="material-symbols-outlined text-primary">school</span>
                  <span className="font-bold text-slate-800 text-sm">Course</span>
                </div>
                <div className="h-8 w-px bg-slate-300"></div>
                <div className="flex items-center gap-3 px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm z-10 w-48 justify-center">
                  <span className="material-symbols-outlined text-purple-500">folder_open</span>
                  <span className="font-medium text-slate-700 text-sm">Unit</span>
                </div>
                <div className="h-8 w-px bg-slate-300 relative"></div>
                <div className="w-full flex justify-center gap-8 relative">
                  <div className="absolute top-0 left-[25%] right-[25%] h-px bg-slate-300 -mt-[1px]"></div>
                  <div className="absolute top-0 left-[25%] h-4 w-px bg-slate-300"></div>
                  <div className="absolute top-0 right-[25%] h-4 w-px bg-slate-300"></div>
                  <div className="flex flex-col items-center pt-4">
                    <div className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg shadow-sm z-10">
                      <span className="material-symbols-outlined text-blue-500 text-[18px]">article</span>
                      <span className="font-medium text-slate-600 text-xs">Sub-unit</span>
                    </div>
                    <div className="h-4 w-px bg-slate-300"></div>
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-slate-400">
                      <span className="material-symbols-outlined text-[16px]">menu_book</span>
                      <span className="text-[10px] font-medium">Content</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-center pt-4">
                    <div className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg shadow-sm z-10">
                      <span className="material-symbols-outlined text-blue-500 text-[18px]">article</span>
                      <span className="font-medium text-slate-600 text-xs">Sub-unit</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-center text-xs text-slate-400 mt-4">You can add units and content after creating the course.</p>
          </div>

          {/* Visibility & Access */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="size-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
                <span className="material-symbols-outlined">visibility</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Visibility & Access</h3>
                <p className="text-sm text-slate-500">Control who can see and access this content.</p>
              </div>
            </div>
            <div className="space-y-6 divide-y divide-slate-100">
              <div className="flex items-center justify-between pt-2">
                <div>
                  <p className="font-bold text-slate-700 text-sm">Publish Status</p>
                  <p className="text-xs text-slate-500 mt-1">Draft courses are only visible to admins.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={() => handleToggleChange('published')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  <span className="ml-3 text-sm font-medium text-slate-700 peer-checked:hidden">Draft</span>
                  <span className="ml-3 text-sm font-medium text-slate-700 hidden peer-checked:block">Published</span>
                </label>
              </div>
              <div className="flex items-center justify-between pt-6">
                <div>
                  <p className="font-bold text-slate-700 text-sm">Require Login</p>
                  <p className="text-xs text-slate-500 mt-1">If disabled, the course overview is public.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.requireLogin}
                    onChange={() => handleToggleChange('requireLogin')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Additional Settings */}
          <details className="group bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" open={showAdditionalSettings}>
            <summary 
              className="flex items-center justify-between p-6 cursor-pointer bg-slate-50/50 hover:bg-slate-50 transition-colors"
              onClick={(e) => {
                e.preventDefault();
                setShowAdditionalSettings(!showAdditionalSettings);
              }}
            >
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center group-open:bg-slate-200 group-open:text-slate-700 transition-colors">
                  <span className="material-symbols-outlined">tune</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Additional Settings</h3>
                  <p className="text-sm text-slate-500">Language, timing, and sorting priority.</p>
                </div>
              </div>
              <span className={`material-symbols-outlined text-slate-400 transition-transform ${showAdditionalSettings ? 'rotate-180' : ''}`}>
                expand_more
              </span>
            </summary>
            {showAdditionalSettings && (
              <div className="p-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Language</label>
                  <select
                    name="language"
                    value={formData.language}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-primary focus:ring-0 transition-all text-slate-700"
                  >
                    <option value="en">English (UK)</option>
                    <option value="en-us">English (US)</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Estimated Study Time</label>
                  <input
                    name="studyTime"
                    value={formData.studyTime}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-primary focus:ring-0 transition-all placeholder:text-slate-400"
                    placeholder="e.g. 120 hours"
                    type="text"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Order Priority</label>
                  <input
                    name="orderPriority"
                    value={formData.orderPriority}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-primary focus:ring-0 transition-all placeholder:text-slate-400"
                    type="number"
                  />
                  <p className="mt-1 text-xs text-slate-400">Higher numbers appear first.</p>
                </div>
              </div>
            )}
          </details>

          <div className="h-24"></div>
        </form>
      </div>

      {/* Footer Actions */}
      <div className="bg-white border-t border-slate-200 p-4 px-8 flex items-center justify-between fixed bottom-0 left-64 right-0 z-20 shadow-[0_-4px_20px_rgba(0,0,0,0.02)]">
        <button
          type="button"
          onClick={() => navigate('/admin/courses')}
          className="px-6 py-2.5 rounded-xl text-slate-500 font-bold text-sm hover:bg-slate-50 hover:text-slate-800 transition-colors"
          disabled={loading}
        >
          Cancel
        </button>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => handleSubmit(true)}
            className="px-6 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-sm"
            disabled={loading}
          >
            Save as Draft
          </button>
          <button
            type="button"
            onClick={() => handleSubmit(false)}
            className="flex items-center gap-2 px-8 py-2.5 bg-primary text-slate-900 font-bold text-sm rounded-xl shadow-[0_4px_0_0_#24c762] hover:bg-[#24c762] hover:shadow-[0_2px_0_0_#1ea350] hover:translate-y-[2px] active:translate-y-[4px] active:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            <span className="material-symbols-outlined text-[20px]">add_circle</span>
            {loading ? 'Saving...' : (isEdit ? 'Update Course' : 'Create Course')}
          </button>
        </div>
      </div>
    </div>
  );
}
