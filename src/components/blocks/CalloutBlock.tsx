import { ContentBlock, CalloutType } from '../types';

interface CalloutBlockProps {
  block: ContentBlock;
  onChange: (id: string, updates: Partial<ContentBlock>) => void;
  onDelete: (id: string) => void;
}

export default function CalloutBlock({ block, onChange, onDelete }: CalloutBlockProps) {
  const calloutTypes: CalloutType[] = ['Key Definition', 'Exam Tip', 'Warning'];

  return (
    <div className="group relative p-4 rounded-xl border border-blue-200 bg-blue-50/50 dark:border-blue-900/50 dark:bg-blue-900/10">
      <div className="absolute -right-8 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
        <button 
          onClick={() => onDelete(block.id)}
          className="text-gray-400 hover:text-red-500"
        >
          <span className="material-symbols-outlined text-[18px]">delete</span>
        </button>
      </div>
      
      <div className="flex gap-2 mb-2">
        <select
          className="text-xs bg-white dark:bg-surface-dark border-blue-200 rounded text-blue-700 font-bold uppercase py-1 px-2"
          value={block.calloutType || 'Key Definition'}
          onChange={(e) => onChange(block.id, { calloutType: e.target.value as CalloutType })}
        >
          {calloutTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>
      
      <input
        className="w-full font-bold text-blue-800 dark:text-blue-200 bg-transparent border-0 focus:ring-0 p-0 mb-1"
        type="text"
        placeholder="Title"
        value={block.title || ''}
        onChange={(e) => onChange(block.id, { title: e.target.value })}
      />
      
      <textarea
        className="w-full bg-transparent border-0 focus:ring-0 p-0 text-sm text-blue-900/80 dark:text-blue-100/80 resize-none"
        rows={2}
        placeholder="Content..."
        value={block.content}
        onChange={(e) => onChange(block.id, { content: e.target.value })}
      />
    </div>
  );
}
