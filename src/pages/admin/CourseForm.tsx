import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { courseAPI } from '../../services/api';
import { PROGRAM_OPTIONS } from '../../utils/programMapping';

export default function CourseForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    title: '',
    program: '',
    level: '',
    examCode: '',
    examBoard: '',
    description: '',
    visibility: 'draft',
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit && id) {
      loadCourse();
    }
  }, [id, isEdit]);

  const loadCourse = async () => {
    try {
      setLoading(true);
      const course = await courseAPI.getById(id!);
      setFormData({
        title: course.title || '',
        program: course.program || '',
        level: course.level || '',
        examCode: course.examCode || '',
        examBoard: course.examBoard || '',
        description: course.description || '',
        visibility: course.visibility || 'draft',
      });
    } catch (error) {
      console.error('Failed to load course:', error);
      alert('Failed to load course data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    const newErrors: {[key: string]: string} = {};
    if (!formData.title) newErrors.title = 'Course title is required';
    if (!formData.program) newErrors.program = 'Program is required';
    if (!formData.level) newErrors.level = 'Level is required';
    if (!formData.examCode) newErrors.examCode = 'Exam code is required';
    if (!formData.examBoard) newErrors.examBoard = 'Exam board is required';
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      if (isEdit && id) {
        await courseAPI.update(id, formData);
      } else {
        await courseAPI.create(formData);
      }
      navigate('/admin/courses');
    } catch (error: any) {
      console.error('Failed to save course:', error);
      alert('Failed to save course: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 pt-6">
      <div className="max-w-[800px] mx-auto pb-12">
        {/* Breadcrumbs */}
        <nav className="flex items-center text-sm mb-6">
          <Link to="/admin" className="text-[#4e7397] hover:text-primary transition-colors">
            Dashboard
          </Link>
          <span className="mx-2 text-[#4e7397]">/</span>
          <Link to="/admin/courses" className="text-[#4e7397] hover:text-primary transition-colors">
            Courses
          </Link>
          <span className="mx-2 text-[#4e7397]">/</span>
          <span className="text-[#0e141b] font-medium">{isEdit ? 'Edit' : 'Create'} Course</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col gap-2 mb-8">
          <h1 className="text-3xl font-bold text-[#0e141b] tracking-tight">
            {isEdit ? 'Edit Course' : 'Create New Course'}
          </h1>
          <p className="text-[#4e7397] max-w-2xl">
            Fill in the details below to {isEdit ? 'update the' : 'create a new'} curriculum entry. Ensure
            the exam code matches the official syllabus.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-[#d0dbe7] overflow-hidden">
          {/* Basic Information */}
          <div className="p-8 border-b border-[#d0dbe7]">
            <h3 className="text-lg font-bold text-[#0e141b] mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">edit_document</span>
              <span>Basic Information</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Course Title */}
              <div className="col-span-1 md:col-span-2 space-y-1.5">
                <label className="block text-sm font-medium text-[#0e141b]" htmlFor="courseTitle">
                  Course Title
                </label>
                <input
                  className={`w-full rounded-md border ${
                    errors.title ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-500' : 'border-gray-200 bg-slate-50 focus:bg-white focus:border-primary focus:ring-primary'
                  } text-[#0e141b] placeholder:text-gray-400 text-sm py-2.5 transition-shadow`}
                  id="courseTitle"
                  placeholder="e.g. Introduction to Python Programming"
                  type="text"
                  value={formData.title}
                  onChange={(e) => {
                    setFormData({ ...formData, title: e.target.value });
                    setErrors({ ...errors, title: '' });
                  }}
                />
                {errors.title && (
                  <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                    <span className="material-symbols-outlined text-[14px]">error</span>
                    {errors.title}
                  </p>
                )}
              </div>

              {/* Program */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#0e141b]" htmlFor="program">
                  Program
                </label>
                <div className="relative">
                  <select
                    className={`w-full rounded-md border ${
                      errors.program ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-slate-50'
                    } focus:bg-white focus:border-primary focus:ring-primary text-[#0e141b] text-sm py-2.5 pr-10 appearance-none transition-shadow`}
                    id="program"
                    value={formData.program}
                    onChange={(e) => {
                      setFormData({ ...formData, program: e.target.value });
                      setErrors({ ...errors, program: '' });
                    }}
                  >
                    <option value="">Select program...</option>
                    {PROGRAM_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-[#4e7397]">
                    <span className="material-symbols-outlined text-lg">expand_more</span>
                  </div>
                </div>
                {errors.program && (
                  <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                    <span className="material-symbols-outlined text-[14px]">error</span>
                    {errors.program}
                  </p>
                )}
              </div>

              {/* Level */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#0e141b]" htmlFor="level">
                  Level
                </label>
                <div className="relative">
                  <select
                    className={`w-full rounded-md border ${
                      errors.level ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-slate-50'
                    } focus:bg-white focus:border-primary focus:ring-primary text-[#0e141b] text-sm py-2.5 pr-10 appearance-none transition-shadow`}
                    id="level"
                    value={formData.level}
                    onChange={(e) => {
                      setFormData({ ...formData, level: e.target.value });
                      setErrors({ ...errors, level: '' });
                    }}
                  >
                    <option value="">Select level...</option>
                    <option value="igcse">IGCSE</option>
                    <option value="gcse">GCSE</option>
                    <option value="as">AS Level</option>
                    <option value="a">A Level</option>
                    <option value="ap">AP</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-[#4e7397]">
                    <span className="material-symbols-outlined text-lg">expand_more</span>
                  </div>
                </div>
                {errors.level && (
                  <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                    <span className="material-symbols-outlined text-[14px]">error</span>
                    {errors.level}
                  </p>
                )}
              </div>

              {/* Exam Code */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#0e141b]" htmlFor="examCode">
                  Exam Code
                </label>
                <input
                  className={`w-full rounded-md border ${
                    errors.examCode ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-500' : 'border-gray-200 bg-slate-50 focus:bg-white focus:border-primary focus:ring-primary'
                  } text-[#0e141b] placeholder:text-gray-400 text-sm py-2.5 transition-shadow`}
                  id="examCode"
                  placeholder="e.g. 0478"
                  type="text"
                  value={formData.examCode}
                  onChange={(e) => {
                    setFormData({ ...formData, examCode: e.target.value });
                    setErrors({ ...errors, examCode: '' });
                  }}
                />
                {errors.examCode && (
                  <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                    <span className="material-symbols-outlined text-[14px]">error</span>
                    {errors.examCode}
                  </p>
                )}
              </div>

              {/* Exam Board */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#0e141b]" htmlFor="examBoard">
                  Exam Board
                </label>
                <input
                  className="w-full rounded-md border border-gray-200 bg-slate-50 focus:bg-white focus:border-primary focus:ring-primary text-[#0e141b] placeholder:text-gray-400 text-sm py-2.5 transition-shadow"
                  id="examBoard"
                  placeholder="e.g. Cambridge, AQA, OCR"
                  type="text"
                  value={formData.examBoard}
                  onChange={(e) => setFormData({ ...formData, examBoard: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="p-8 border-b border-[#d0dbe7]">
            <h3 className="text-lg font-bold text-[#0e141b] mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">description</span>
              <span>Course Details</span>
            </h3>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#0e141b]" htmlFor="description">
                Course Description
              </label>
              <textarea
                className="w-full border border-gray-200 rounded-md p-3 focus:ring-2 focus:ring-primary focus:border-transparent bg-slate-50 focus:bg-white text-sm text-[#0e141b] placeholder:text-gray-400 resize-y transition-shadow"
                id="description"
                placeholder="Enter a brief overview of the course curriculum, learning objectives, and prerequisites..."
                rows={5}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
              <div className="flex justify-end">
                <span className="text-xs text-[#4e7397]">{formData.description.length}/500 characters</span>
              </div>
            </div>
          </div>

          {/* Visibility Settings */}
          <div className="p-8">
            <h3 className="text-lg font-bold text-[#0e141b] mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">visibility</span>
              <span>Visibility Settings</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Draft */}
              <label className="relative flex cursor-pointer rounded-lg border border-gray-200 bg-slate-50 p-4 shadow-sm hover:border-gray-300 focus:outline-none transition-all has-[:checked]:border-primary has-[:checked]:ring-1 has-[:checked]:ring-primary has-[:checked]:bg-primary/5">
                <input
                  checked={formData.visibility === 'draft'}
                  className="sr-only"
                  name="visibility"
                  type="radio"
                  value="draft"
                  onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
                />
                <span className="flex flex-1">
                  <span className="flex flex-col">
                    <span className="flex items-center gap-2 block text-sm font-medium text-[#0e141b]">
                      <span className="material-symbols-outlined text-[18px] text-gray-500">lock</span>
                      <span>Draft</span>
                    </span>
                    <span className="mt-1 flex items-center text-xs text-[#4e7397]">
                      Only visible to administrators
                    </span>
                  </span>
                </span>
              </label>

              {/* Published */}
              <label className="relative flex cursor-pointer rounded-lg border border-gray-200 bg-slate-50 p-4 shadow-sm hover:border-gray-300 focus:outline-none transition-all has-[:checked]:border-primary has-[:checked]:ring-1 has-[:checked]:ring-primary has-[:checked]:bg-primary/5">
                <input
                  checked={formData.visibility === 'published'}
                  className="sr-only"
                  name="visibility"
                  type="radio"
                  value="published"
                  onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
                />
                <span className="flex flex-1">
                  <span className="flex flex-col">
                    <span className="flex items-center gap-2 block text-sm font-medium text-[#0e141b]">
                      <span className="material-symbols-outlined text-[18px] text-green-600">public</span>
                      <span>Published</span>
                    </span>
                    <span className="mt-1 flex items-center text-xs text-[#4e7397]">
                      Visible to all students
                    </span>
                  </span>
                </span>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="p-8 bg-slate-50 border-t border-[#d0dbe7] flex gap-3 justify-end">
            <Link
              to="/admin/courses"
              className="px-5 py-2.5 rounded-lg border border-gray-300 bg-white text-[#0e141b] text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-lg bg-primary hover:bg-blue-600 text-white text-sm font-medium transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading && <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>}
              <span>{isEdit ? 'Update' : 'Create'} Course</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
