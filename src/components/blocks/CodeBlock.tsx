import { ContentBlock } from '../types';

interface CodeBlockProps {
  block: ContentBlock;
  onChange: (id: string, updates: Partial<ContentBlock>) => void;
  onDelete: (id: string) => void;
}

export default function CodeBlock({ block, onChange, onDelete }: CodeBlockProps) {
  const languages = ['Java', 'Python', 'JavaScript', 'C++', 'Pseudocode'];

  return (
    <div className="group relative rounded-xl border border-gray-300 dark:border-gray-700 overflow-hidden bg-[#1e293b]">
      <div className="flex items-center justify-between px-3 py-2 bg-[#0f172a] border-b border-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 font-mono">Language:</span>
          <select
            className="text-xs bg-gray-800 border-gray-600 rounded text-gray-300 py-0.5 px-2"
            value={block.language || 'Java'}
            onChange={(e) => onChange(block.id, { language: e.target.value })}
          >
            {languages.map(lang => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>
        <input
          className="text-xs bg-transparent border-0 text-right text-gray-500 focus:ring-0 placeholder-gray-600 w-32"
          placeholder="Filename"
          type="text"
          value={block.filename || ''}
          onChange={(e) => onChange(block.id, { filename: e.target.value })}
        />
      </div>
      
      <textarea
        className="w-full h-40 bg-[#1e293b] text-gray-300 font-mono text-xs md:text-sm p-4 border-0 focus:ring-0 resize-none"
        spellCheck="false"
        placeholder="// Write your code here..."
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
