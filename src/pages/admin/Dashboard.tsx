import React from 'react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const stats = [
    { label: 'Total Courses', value: '12', icon: 'school', color: 'bg-blue-50 text-blue-600' },
    { label: 'Active Units', value: '48', icon: 'book_2', color: 'bg-green-50 text-green-600' },
    { label: 'Published Sections', value: '234', icon: 'library_books', color: 'bg-purple-50 text-purple-600' },
    { label: 'Total Questions', value: '1,240', icon: 'quiz', color: 'bg-orange-50 text-orange-600' },
  ];

  const recentActivity = [
    { action: 'Course updated', item: 'A-Level Computer Science', time: '2 hours ago', user: 'Jane Doe' },
    { action: 'Section published', item: 'Unit 3.2 - Arrays', time: '4 hours ago', user: 'John Smith' },
    { action: 'Questions added', item: 'Data Structures Quiz', time: '1 day ago', user: 'Jane Doe' },
    { action: 'Course created', item: 'AP CS Principles', time: '2 days ago', user: 'Sarah Lee' },
  ];

  return (
    <div className="max-w-[1280px] mx-auto p-6 lg:p-10 flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-[#0e141b] text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-[#4e7397] text-sm leading-relaxed">
          Welcome to the Admin CMS. Manage your Computer Science curriculum and content.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white p-6 rounded-xl border border-[#d0dbe7] shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-lg ${stat.color} flex items-center justify-center`}>
                <span className="material-symbols-outlined text-[24px]">{stat.icon}</span>
              </div>
              <div className="flex flex-col">
                <p className="text-2xl font-bold text-[#0e141b]">{stat.value}</p>
                <p className="text-xs text-[#4e7397] font-medium">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-xl border border-[#d0dbe7] shadow-sm">
        <h2 className="text-lg font-bold text-[#0e141b] mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <Link
            to="/admin/courses"
            className="flex items-center gap-3 p-4 rounded-lg border border-[#d0dbe7] hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <span className="material-symbols-outlined text-primary">school</span>
            <span className="text-sm font-medium text-[#0e141b] group-hover:text-primary">Manage Courses</span>
          </Link>
          <Link
            to="/admin/question-sets"
            className="flex items-center gap-3 p-4 rounded-lg border border-[#d0dbe7] hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <span className="material-symbols-outlined text-primary">quiz</span>
            <span className="text-sm font-medium text-[#0e141b] group-hover:text-primary">Question Sets</span>
          </Link>
          <Link
            to="/admin/courses/new"
            className="flex items-center gap-3 p-4 rounded-lg border border-[#d0dbe7] hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <span className="material-symbols-outlined text-primary">add_circle</span>
            <span className="text-sm font-medium text-[#0e141b] group-hover:text-primary">New Course</span>
          </Link>
          <Link
            to="/admin/sections/new"
            className="flex items-center gap-3 p-4 rounded-lg border border-[#d0dbe7] hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <span className="material-symbols-outlined text-primary">note_add</span>
            <span className="text-sm font-medium text-[#0e141b] group-hover:text-primary">New Section</span>
          </Link>
          <Link
            to="/admin/questions/new"
            className="flex items-center gap-3 p-4 rounded-lg border border-[#d0dbe7] hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <span className="material-symbols-outlined text-primary">help</span>
            <span className="text-sm font-medium text-[#0e141b] group-hover:text-primary">New Question</span>
          </Link>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white p-6 rounded-xl border border-[#d0dbe7] shadow-sm">
        <h2 className="text-lg font-bold text-[#0e141b] mb-4">Recent Activity</h2>
        <div className="space-y-3">
          {recentActivity.map((activity, index) => (
            <div key={index} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-primary"></div>
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-[#0e141b]">{activity.action}</p>
                  <p className="text-xs text-[#4e7397]">{activity.item}</p>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <p className="text-xs text-[#4e7397]">{activity.user}</p>
                <p className="text-xs text-[#93adc8]">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
