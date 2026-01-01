/**
 * Loading and Error State Components
 * Reusable UI states for async operations
 */

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Loading content...' }: LoadingStateProps) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background-light dark:bg-background-dark">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
        <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">{message}</p>
      </div>
    </div>
  );
}

interface ErrorStateProps {
  error: string;
  onBack: () => void;
  backLabel?: string;
}

export function ErrorState({
  error,
  onBack,
  backLabel = 'Back to Course',
}: ErrorStateProps) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background-light dark:bg-background-dark">
      <div className="text-center">
        <p className="text-red-500 text-lg font-medium">{error}</p>
        <button
          onClick={onBack}
          className="mt-4 px-8 py-3 bg-primary text-text-main rounded-2xl hover:translate-y-[-2px] transition-transform font-bold shadow-[0_4px_0_0_#24c460]"
        >
          {backLabel}
        </button>
      </div>
    </div>
  );
}

interface EmptyContentStateProps {
  title?: string;
  description?: string;
}

export function EmptyContentState({
  title = 'Content is being prepared...',
  description = 'Check back later for the complete revision notes.',
}: EmptyContentStateProps) {
  return (
    <div className="text-center py-20">
      <div className="inline-flex items-center justify-center size-20 rounded-full bg-gray-100 dark:bg-white/5 mb-4">
        <span className="material-symbols-outlined text-4xl text-gray-400">description</span>
      </div>
      <p className="text-gray-600 dark:text-gray-400 text-lg font-medium">{title}</p>
      <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">{description}</p>
    </div>
  );
}
