import { ContentBlock, CalloutType } from '../types';

interface CalloutBlockProps {
  block: ContentBlock;
  onChange: (id: string, updates: Partial<ContentBlock>) => void;
  onDelete: (id: string) => void;
}

const CALLOUT_CONFIG: Record<CalloutType, { bg: string; border: string; label: string }> = {
  definition: { bg: 'bg-blue-50/50 dark:bg-blue-900/10', border: 'border-blue-200 dark:border-blue-900/50', label: 'Key Definition' },
  tip: { bg: 'bg-amber-50/50 dark:bg-amber-900/10', border: 'border-amber-200 dark:border-amber-900/50', label: 'Exam Tip' },
  warning: { bg: 'bg-red-50/50 dark:bg-red-900/10', border: 'border-red-200 dark:border-red-900/50', label: 'Warning' },
  example: { bg: 'bg-purple-50/50 dark:bg-purple-900/10', border: 'border-purple-200 dark:border-purple-900/50', label: 'Example' },
  note: { bg: 'bg-green-50/50 dark:bg-green-900/10', border: 'border-green-200 dark:border-green-900/50', label: 'Note' },
  review: { bg: 'bg-indigo-50/50 dark:bg-indigo-900/10', border: 'border-indigo-200 dark:border-indigo-900/50', label: 'Self Review' },
};

export default function CalloutBlock({ block, onChange, onDelete }: CalloutBlockProps) {
  const calloutTypes: CalloutType[] = ['definition', 'tip', 'warning', 'example', 'note', 'review'];
  const calloutType = (block.calloutType || 'definition') as CalloutType;
  const config = CALLOUT_CONFIG[calloutType];

  return (
    <div className={`group relative p-4 md:p-6 rounded-xl border ${config.border} ${config.bg}`}>
      <div className="absolute -right-8 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
        <button 
          onClick={() => onDelete(block.id)}
          className="text-gray-400 hover:text-red-500"
        >
          <span className="material-symbols-outlined text-[18px]">delete</span>
        </button>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-2 mb-3">
        <select
          className="text-xs bg-white dark:bg-surface-dark border-gray-300 dark:border-gray-600 rounded px-3 py-1.5 font-bold uppercase focus:ring-2 focus:ring-primary"
          value={calloutType}
          onChange={(e) => onChange(block.id, { calloutType: e.target.value as CalloutType })}
        >
          {calloutTypes.map(type => (
            <option key={type} value={type}>{CALLOUT_CONFIG[type].label}</option>
          ))}
        </select>
      </div>
      
      <input
        className="w-full font-bold text-gray-800 dark:text-gray-200 bg-transparent border-0 focus:ring-0 p-0 mb-2 text-base md:text-lg"
        type="text"
        placeholder="Title (optional)"
        value={block.title || ''}
        onChange={(e) => onChange(block.id, { title: e.target.value })}
      />
      
      <textarea
        className="w-full bg-transparent border-0 focus:ring-0 p-0 text-sm md:text-base text-gray-700 dark:text-gray-300 resize-none"
        rows={4}
        placeholder="Content... (supports bullet points with - or •)"
        value={block.content}
        onChange={(e) => onChange(block.id, { content: e.target.value })}
      />
      
      <p className="text-xs text-gray-500 mt-2">💡 Tip: Use <code className="px-1 bg-gray-200 dark:bg-gray-700 rounded">-</code> or <code className="px-1 bg-gray-200 dark:bg-gray-700 rounded">•</code> at the start of lines for bullet points</p>
    </div>
  );
}
