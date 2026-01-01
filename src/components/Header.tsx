interface HeaderProps {
  onDiscardSet: () => void;
  onSaveSet: () => void;
  hasUnsavedChanges: boolean;
}

export default function Header({ onDiscardSet, onSaveSet, hasUnsavedChanges }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between whitespace-nowrap border-b border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark px-4 py-3 md:px-10 shadow-sm transition-colors duration-200 select-none">
      <div className="flex items-center gap-4">
        <div className="size-8 flex items-center justify-center rounded-lg bg-primary/20 text-green-800 dark:text-green-400">
          <span className="material-symbols-outlined">layers</span>
        </div>
        <h2 className="text-text-main dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
          Bulk Admin Portal
        </h2>
      </div>
      <div className="flex items-center gap-3 md:gap-4">
        <button
          onClick={onDiscardSet}
          className="flex h-10 items-center justify-center overflow-hidden rounded-full bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark px-4 text-sm font-bold leading-normal text-text-main dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          <span className="truncate">Discard Set</span>
        </button>
        <button
          onClick={onSaveSet}
          className="flex h-10 items-center justify-center gap-2 overflow-hidden rounded-full bg-primary hover:bg-primary-hover px-6 text-text-main text-sm font-bold leading-normal transition-colors shadow-md shadow-primary/20"
        >
          <span className="material-symbols-outlined text-[20px]">save_as</span>
          <span className="truncate">Save Question Set</span>
        </button>
        <div
          className="ml-2 hidden sm:block bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 border-2 border-primary/20"
          style={{
            backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCezFuqtrvrJqKN1Bte1gF-0Vx4JIUf3KfqS0Ate6OzLSreJkbVcU9Ij2mL0ca0pwai4O91nxfML338hytvxn99mAVtPyGIhlkv1-q6rsTeCdoQTPAlw_tmV1WE8oLMHjYtd9_8Pnhk7UI6oKP9IkbX1RvNPzKKVtktupJUWk0BscdA8xoUvvFWDrP0T-47sHIEzY7bdk2Sk6Qr0FrS-7Xr1PrwDvjROs95LR7DLEUoZaTpt1PcMswUTpxRR352Nq_YpwN30E4iETx1")'
          }}
          title="Admin user profile picture"
        />
      </div>
    </header>
  );
}
