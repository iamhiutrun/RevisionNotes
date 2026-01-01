import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

interface Section {
  _id: string;
  number: string;
  title: string;
  status: 'published' | 'draft' | 'empty';
  lastEdited: string;
}

export default function SectionManagement() {
  const { courseId, unitId } = useParams();
  const [sections, setSections] = useState<Section[]>([
    { _id: '1', number: '1.1', title: 'Introduction to Arrays', status: 'published', lastEdited: '2 days ago' },
    { _id: '2', number: '1.2', title: 'Array Traversal Algorithms', status: 'draft', lastEdited: '5 hours ago' },
    { _id: '3', number: '1.3', title: 'Multidimensional Arrays', status: 'empty', lastEdited: 'Created just now' },
  ]);

  return (
    <div className="flex-1 overflow-y-auto w-full max-w-[1200px] mx-auto p-6 md:p-8 flex flex-col gap-8">
      {/* Breadcrumbs */}
      <nav className="flex flex-wrap gap-2 items-center text-sm">
        <Link to="/admin" className="text-primary hover:text-[#2a5e3e] font-medium transition-colors">
          Dashboard
        </Link>
        <span className="material-symbols-outlined text-primary text-[16px]">chevron_right</span>
        <Link to="/admin/courses" className="text-primary hover:text-[#2a5e3e] font-medium transition-colors">
          Courses
        </Link>
        <span className="material-symbols-outlined text-primary text-[16px]">chevron_right</span>
        <Link to={`/admin/courses/${courseId}/units`} className="text-primary hover:text-[#2a5e3e] font-medium transition-colors">
          Units
        </Link>
        <span className="material-symbols-outlined text-primary text-[16px]">chevron_right</span>
        <span className="text-[#0e141b] font-semibold">Sections</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex flex-col gap-2 max-w-2xl">
          <h1 className="text-[#0e141b] text-3xl md:text-4xl font-black leading-tight tracking-tight">
            Section Management
          </h1>
          <p className="text-gray-600 text-lg">
            Manage the learning sections within this unit. Add content, exercises, and assessments to each section.
          </p>
        </div>
        <button className="flex items-center gap-2 h-12 px-6 bg-primary hover:bg-[#20d466] text-[#0d1b13] rounded-xl font-bold transition-all shadow-sm hover:shadow active:scale-95">
          <span className="material-symbols-outlined">add</span>
          <span>New Section</span>
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row justify-between gap-4 items-center bg-white p-2 rounded-xl border border-[#e7f3ec] shadow-sm">
        <div className="flex items-center gap-2 w-full md:w-auto p-1">
          <div className="relative w-full md:w-80">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <span className="material-symbols-outlined text-[20px]">search</span>
            </span>
            <input
              className="w-full h-10 pl-10 pr-4 rounded-lg bg-[#f8fcf9] border-transparent focus:bg-white focus:border-primary focus:ring-0 text-sm transition-all text-[#0d1b13]"
              placeholder="Search sections by title..."
              type="text"
            />
          </div>
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto justify-end px-2">
          <span className="text-sm font-medium text-gray-500 hidden sm:inline">Filter by:</span>
          <div className="flex bg-[#f8fcf9] p-1 rounded-lg border border-[#e7f3ec]">
            <button className="px-3 py-1.5 rounded-md text-xs font-bold bg-white shadow-sm text-[#0d1b13]">All</button>
            <button className="px-3 py-1.5 rounded-md text-xs font-medium text-gray-500 hover:text-[#0d1b13] hover:bg-gray-100">Drafts</button>
            <button className="px-3 py-1.5 rounded-md text-xs font-medium text-gray-500 hover:text-[#0d1b13] hover:bg-gray-100">Published</button>
          </div>
          <div className="w-px h-6 bg-gray-200 mx-1" />
          <button className="size-9 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 transition-colors" title="Sort">
            <span className="material-symbols-outlined text-[20px]">sort</span>
          </button>
        </div>
      </div>

      {/* Sections Table */}
      <div className="bg-white rounded-xl border border-[#cfe7d8] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f8fcf9] border-b border-[#cfe7d8]">
                <th className="px-4 py-4 w-12 text-center text-gray-400">
                  <span className="material-symbols-outlined text-[20px]">drag_indicator</span>
                </th>
                <th className="px-4 py-4 text-xs uppercase tracking-wider font-bold text-gray-500 w-24">Order</th>
                <th className="px-4 py-4 text-xs uppercase tracking-wider font-bold text-gray-500 w-[300px]">Section Title</th>
                <th className="px-4 py-4 text-xs uppercase tracking-wider font-bold text-gray-500 w-32">Status</th>
                <th className="px-4 py-4 text-xs uppercase tracking-wider font-bold text-gray-500">Quick Actions</th>
                <th className="px-4 py-4 w-16" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e7f3ec]">
              {sections.map((section) => (
                <tr key={section._id} className="group hover:bg-[#f2fcf5] transition-colors">
                  <td className="px-4 py-4 text-center">
                    <button className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 p-1 rounded">
                      <span className="material-symbols-outlined text-[20px]">drag_indicator</span>
                    </button>
                  </td>
                  <td className="px-4 py-4 font-mono text-sm font-semibold text-gray-500">{section.number}</td>
                  <td className="px-4 py-4">
                    <p className="font-bold text-[#0d1b13]">{section.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Last edited {section.lastEdited}</p>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        section.status === 'published'
                          ? 'bg-[#dafce7] text-green-800 border-green-200'
                          : section.status === 'draft'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-gray-100 text-gray-600 border-gray-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                          section.status === 'published'
                            ? 'bg-green-500'
                            : section.status === 'draft'
                            ? 'bg-amber-500'
                            : 'bg-gray-400'
                        }`}
                      />
                      <span className="capitalize">{section.status}</span>
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/admin/courses/${courseId}/units/${unitId}/sections/${section._id}/edit`}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-gray-200 text-sm font-bold text-gray-700 hover:border-primary hover:text-primary transition-all shadow-sm mr-2"
                        title="Edit Main Content"
                      >
                        <span className="material-symbols-outlined text-[18px]">edit_document</span>
                        <span>Edit</span>
                      </Link>
                      <div className="h-6 w-px bg-gray-200 mx-1" />
                      <Link
                        to={`/admin/courses/${courseId}/units/${unitId}/sections/${section._id}/edit`}
                        className="size-8 flex items-center justify-center rounded-full text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="Add Revision Notes"
                      >
                        <span className="material-symbols-outlined text-[20px]">description</span>
                      </Link>
                      <Link
                        to={`/admin/courses/${courseId}/units/${unitId}/sections/${section._id}/edit`}
                        className="size-8 flex items-center justify-center rounded-full text-gray-400 hover:text-purple-600 hover:bg-purple-50 transition-colors"
                        title="Add Code Example"
                      >
                        <span className="material-symbols-outlined text-[20px]">code</span>
                      </Link>
                      <Link
                        to={`/admin/courses/${courseId}/units/${unitId}/sections/${section._id}/flashcards`}
                        className="size-8 flex items-center justify-center rounded-full text-gray-400 hover:text-orange-600 hover:bg-orange-50 transition-colors"
                        title="Add Flashcards"
                      >
                        <span className="material-symbols-outlined text-[20px]">style</span>
                      </Link>
                      <Link
                        to={`/admin/courses/${courseId}/units/${unitId}/sections/${section._id}/questions`}
                        className="size-8 flex items-center justify-center rounded-full text-gray-400 hover:text-pink-600 hover:bg-pink-50 transition-colors"
                        title="Add Questions"
                      >
                        <span className="material-symbols-outlined text-[20px]">quiz</span>
                      </Link>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-black/5">
                      <span className="material-symbols-outlined">more_vert</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
