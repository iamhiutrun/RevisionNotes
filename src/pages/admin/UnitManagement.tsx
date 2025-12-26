import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

interface Unit {
  _id: string;
  number: string;
  title: string;
  code: string;
  sections: number;
  lessons: number;
  status: 'published' | 'draft';
}

export default function UnitManagement() {
  const { courseId } = useParams();
  const [units, setUnits] = useState<Unit[]>([
    {
      _id: '1',
      number: 'Unit 01',
      title: 'Introduction to Algorithms',
      code: 'CS-101-A',
      sections: 4,
      lessons: 12,
      status: 'published',
    },
    {
      _id: '2',
      number: 'Unit 02',
      title: 'Data Structures: Lists & Arrays',
      code: 'CS-101-B',
      sections: 3,
      lessons: 8,
      status: 'published',
    },
    {
      _id: '3',
      number: 'Unit 03',
      title: 'Sorting Algorithms',
      code: 'CS-101-C',
      sections: 2,
      lessons: 6,
      status: 'draft',
    },
  ]);

  const [searchQuery, setSearchQuery] = useState('');

  const filteredUnits = units.filter((unit) =>
    unit.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    unit.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-[1000px] mx-auto px-8 py-8 w-full flex flex-col gap-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center text-sm font-medium text-[#4e7397]">
          <Link to="/admin" className="hover:text-primary transition-colors">
            Dashboard
          </Link>
          <span className="material-symbols-outlined text-lg mx-1">chevron_right</span>
          <Link to="/admin/courses" className="hover:text-primary transition-colors">
            Courses
          </Link>
          <span className="material-symbols-outlined text-lg mx-1">chevron_right</span>
          <span className="text-[#0e141b] font-semibold">Units</span>
        </nav>

        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2 max-w-2xl">
            <h1 className="text-[#0e141b] text-3xl font-bold tracking-tight">Unit Management</h1>
            <p className="text-[#4e7397] text-base font-light">
              Organize and structure the curriculum for Python 101. Manage topics, drag to reorder units,
              and assign reference codes.
            </p>
          </div>
          <button className="flex items-center justify-center gap-2 rounded-lg bg-primary hover:bg-green-400 active:bg-green-500 text-slate-900 text-sm font-bold h-10 px-5 transition-all shadow-sm shadow-primary/20">
            <span className="material-symbols-outlined text-[20px]">add</span>
            <span>Add Unit</span>
          </button>
        </div>

        {/* Toolbar */}
        <div className="bg-white rounded-xl border border-slate-200 p-2 shadow-sm flex flex-wrap gap-2 items-center justify-between">
          <div className="flex items-center flex-1 min-w-[280px] max-w-md bg-slate-50 rounded-lg px-3 h-10 border border-transparent focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
            <span className="material-symbols-outlined text-slate-400">search</span>
            <input
              className="bg-transparent border-none focus:ring-0 text-sm w-full text-[#0e141b] placeholder-slate-400 ml-2"
              placeholder="Search units by title or code..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-6 w-px bg-slate-200 mx-1" />
            <button className="flex items-center gap-2 px-3 h-10 text-sm font-medium text-[#4e7397] hover:bg-slate-50 rounded-lg transition-colors">
              <span className="material-symbols-outlined text-[20px]">filter_list</span>
              <span>Filter</span>
            </button>
            <button className="flex items-center gap-2 px-3 h-10 text-sm font-medium text-[#4e7397] hover:bg-slate-50 rounded-lg transition-colors">
              <span className="material-symbols-outlined text-[20px]">sort</span>
              <span>Sort</span>
            </button>
          </div>
        </div>

        {/* Unit List */}
        <div className="flex flex-col gap-3 pb-10">
          {/* Header Row */}
          <div className="flex px-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <div className="w-10" /> {/* Spacer for drag handle */}
            <div className="flex-1">Unit Details</div>
            <div className="w-32 hidden sm:block">Status</div>
            <div className="w-24 text-right">Actions</div>
          </div>

          {/* Units */}
          {filteredUnits.map((unit) => (
            <div
              key={unit._id}
              className="group relative flex items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-primary/50 transition-all cursor-default"
            >
              {/* Drag Handle */}
              <div className="flex items-center justify-center w-10 text-slate-300 cursor-move hover:text-slate-500">
                <span className="material-symbols-outlined">drag_indicator</span>
              </div>

              {/* Content */}
              <div className="flex flex-1 flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex flex-col gap-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="bg-slate-100 text-[#4e7397] text-xs font-bold px-2 py-0.5 rounded border border-slate-200">
                      {unit.number}
                    </span>
                    <h3 className="text-base font-semibold text-[#0e141b] group-hover:text-green-700 transition-colors">
                      {unit.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[#4e7397]">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">tag</span>
                      {unit.code}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                    <span>{unit.sections} Sections</span>
                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                    <span>{unit.lessons} Lessons</span>
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="w-32 hidden sm:flex items-center">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                    unit.status === 'published'
                      ? 'bg-green-50 text-green-700 border-green-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${unit.status === 'published' ? 'bg-green-500' : 'bg-amber-500'}`} />
                  <span className="capitalize">{unit.status}</span>
                </span>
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
                <button className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete Unit">
                  <span className="material-symbols-outlined text-[20px]">delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
