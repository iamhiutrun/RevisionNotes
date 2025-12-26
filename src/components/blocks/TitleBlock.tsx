import { ContentBlock } from '../types';

interface TitleBlockProps {
  block: ContentBlock;
  onChange: (id: string, updates: Partial<ContentBlock>) => void;
  onDelete: (id: string) => void;
}

export default function TitleBlock({ block, onChange, onDelete }: TitleBlockProps) {
  return (
    <div className="group relative rounded-xl border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-colors">
      <input
        className="w-full text-3xl md:text-4xl font-bold bg-transparent border-0 focus:ring-0 p-2 placeholder-gray-300 text-gray-900 dark:text-white"
        placeholder="Page Title"
        type="text"
        value={block.content}
        onChange={(e) => onChange(block.id, { content: e.target.value })}
      />
      <div className="absolute -right-8 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
        <button 
          onClick={() => onDelete(block.id)}
          className="text-gray-400 hover:text-red-500"
        >
          <span className="material-symbols-outlined text-[18px]">delete</span>
        </button>
      </div>
    </div>
  );
}
