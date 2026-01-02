import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [userName, setUserName] = useState('Admin User');

  useEffect(() => {
    const storedName = localStorage.getItem('userName');
    if (storedName) {
      setUserName(storedName);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const navItems = [
    { path: '/admin', icon: 'dashboard', label: 'Dashboard', exact: true },
    { path: '/admin/courses', icon: 'school', label: 'Courses' },
    { path: '/admin/question-sets', icon: 'quiz', label: 'Question Sets' },
    { path: '/admin/units', icon: 'book_2', label: 'Units' },
    { path: '/admin/sections', icon: 'library_books', label: 'Sections' },
    { path: '/revision-editor', icon: 'edit_document', label: 'Legacy Editor', color: 'text-amber-600' },
    { path: '/admin/flashcards', icon: 'style', label: 'Flashcards' },
    { path: '/admin/users', icon: 'group', label: 'Users' },
    { path: '/admin/analytics', icon: 'bar_chart', label: 'Analytics' },
    { path: '/admin/settings', icon: 'settings', label: 'Settings' },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      {/* Sidebar Navigation */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-[#d0dbe7] bg-slate-50 h-full shrink-0">
        <div className="flex items-center gap-3 p-5">
          <div
            className="bg-center bg-no-repeat bg-cover rounded-full size-10 shrink-0 shadow-sm"
            style={{
              backgroundImage:
                'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDyYEMcf5NyxtVTFZIuurMSk7rrKB_DI5ES6-VZnFg3WsxvBC4szGbL154UoqLYbdsfSO2sBfW7G-A5i2gl8Ia7kg4mjjAv6I0rPHWcFrnvR47Vq9H77muv5ZO5YxFXezS74Ufm0WZ6MBbZT_0MeZuYGQIXB-E0OSn-EAFYN2Fm1jpoCFPYnJLcQWAnn2mtQzeWo_bfsIHHIFK81oUc7e5xVHp4n6MXJK2gZOQnxP3CEWptvSWxSO9_VjbOuaCDu3c_7mi36yTnOGUM")',
            }}
          />
          <div className="flex flex-col">
            <h1 className="text-[#0e141b] text-base font-bold leading-normal">Admin CMS</h1>
            <p className="text-[#4e7397] text-xs font-normal leading-normal">CS Platform</p>
          </div>
        </div>

        <div className="flex flex-col gap-1 p-3 overflow-y-auto flex-1">
          {navItems.map((item) => {
            const active = item.exact
              ? location.pathname === item.path
              : isActive(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all group ${
                  active
                    ? 'bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20'
                    : 'text-[#4e7397] hover:bg-white hover:shadow-sm'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[20px] transition-colors ${
                    active ? 'fill-1' : 'group-hover:text-[#0e141b]'
                  }`}
                >
                  {item.icon}
                </span>
                <span
                  className={`text-sm font-medium transition-colors ${
                    active ? '' : 'group-hover:text-[#0e141b]'
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-[#d0dbe7] space-y-2">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-white shadow-sm">
            <div className="size-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col flex-1">
              <p className="text-[#0e141b] text-sm font-medium truncate">{userName}</p>
              <p className="text-[#4e7397] text-xs">Administrator</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-all group"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-background-light">
        {/* Mobile Menu Bar */}
        <div className="w-full px-6 py-3 flex lg:hidden items-center justify-between border-b border-[#d0dbe7] bg-white">
          <div className="flex items-center gap-3">
            <button className="text-[#4e7397]">
              <span className="material-symbols-outlined">menu</span>
            </button>
            <span className="font-bold text-[#0e141b]">Admin CMS</span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
