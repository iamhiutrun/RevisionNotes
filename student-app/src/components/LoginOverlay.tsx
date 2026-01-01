import { useState } from 'react';

interface LoginOverlayProps {
  onClose: () => void;
  onLogin: () => void;
  onRegister: () => void;
}

export default function LoginOverlay({ onClose, onLogin, onRegister }: LoginOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark Overlay Backdrop */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"></div>

      {/* Modal Content */}
      <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden transform transition-all scale-100 border border-slate-100 dark:border-slate-700">
        {/* Dismiss Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"
        >
          <span className="material-symbols-outlined text-xl">close</span>
        </button>

        <div className="flex flex-col items-center text-center p-8 pt-10">
          {/* Hero Illustration */}
          <div className="mb-6 relative">
            <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center shadow-inner">
              <span className="material-symbols-outlined text-5xl text-primary">lock_open</span>
            </div>
            {/* Decorative sparkle */}
            <span className="material-symbols-outlined absolute -top-1 -right-2 text-yellow-400 text-2xl animate-pulse">
              auto_awesome
            </span>
          </div>

          {/* Header Text */}
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            Save your progress!
          </h2>
          <p className="text-slate-600 dark:text-slate-300 mb-8 max-w-xs leading-relaxed">
            Join thousands of students acing their AP CS & GCSE exams. Don't let your hard work disappear.
          </p>

          {/* Value Proposition List */}
          <div className="w-full space-y-3 mb-8 text-left bg-slate-50 dark:bg-slate-700/30 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center">
                <span className="material-symbols-outlined text-green-600 dark:text-green-400 text-sm font-bold">
                  check
                </span>
              </div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Track your progress across topics
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center">
                <span className="material-symbols-outlined text-green-600 dark:text-green-400 text-sm font-bold">
                  check
                </span>
              </div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Sync bookmarks across devices
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center">
                <span className="material-symbols-outlined text-green-600 dark:text-green-400 text-sm font-bold">
                  check
                </span>
              </div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Access exclusive practice tests
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="w-full space-y-3">
            <button
              onClick={onRegister}
              className="w-full bg-primary hover:bg-blue-600 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-blue-500/30 transition-all transform active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <span>Create free account</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
            <button
              onClick={onLogin}
              className="w-full bg-transparent hover:bg-slate-50 dark:hover:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-bold py-3 px-4 rounded-xl transition-colors"
            >
              I already have an account
            </button>
          </div>

          {/* Secondary Link */}
          <button
            onClick={onClose}
            className="mt-6 text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 font-medium transition-colors border-b border-transparent hover:border-slate-300"
          >
            Maybe later, continue browsing
          </button>
        </div>

        {/* Bottom decorative bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-300 via-primary to-blue-300"></div>
      </div>
    </div>
  );
}
