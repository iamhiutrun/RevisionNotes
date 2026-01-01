import { ContentBlock } from '../types';
import { useRef, useEffect } from 'react';

interface TextBlockProps {
  block: ContentBlock;
  onChange: (id: string, updates: Partial<ContentBlock>) => void;
  onDelete: (id: string) => void;
}

export default function TextBlock({ block, onChange, onDelete }: TextBlockProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current && contentRef.current.innerHTML !== block.content) {
      contentRef.current.innerHTML = block.content;
    }
  }, [block.content]);

  const handleInput = () => {
    if (contentRef.current) {
      onChange(block.id, { content: contentRef.current.innerHTML });
    }
  };

  return (
    <div className="group relative p-2 rounded-xl border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-colors">
      <div
        ref={contentRef}
        contentEditable
        onInput={handleInput}
        className="w-full bg-transparent border-0 focus:outline-none p-0 text-base md:text-lg text-gray-600 dark:text-gray-300 leading-relaxed min-h-[60px] empty:before:content-[attr(data-placeholder)] empty:before:text-gray-400"
        data-placeholder="Start typing..."
        suppressContentEditableWarning
      />
      <div className="absolute -right-8 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
        <button className="text-gray-400 hover:text-gray-600">
          <span className="material-symbols-outlined text-[18px]">drag_indicator</span>
        </button>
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
