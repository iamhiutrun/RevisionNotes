import { ContentBlock } from '../types';
import { useRef, useEffect, useState } from 'react';

interface SectionCardProps {
  block: ContentBlock;
  onChange: (id: string, updates: Partial<ContentBlock>) => void;
  onDelete: (id: string) => void;
}

export default function SectionCard({ block, onChange, onDelete }: SectionCardProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState(block.imageUrl || '');
  const [showUrlInput, setShowUrlInput] = useState(false);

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

  const handleImageUrlSubmit = () => {
    if (imageUrl.trim()) {
      onChange(block.id, { imageUrl: imageUrl.trim() });
      setShowUrlInput(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Convert to base64 for preview (in production, upload to server)
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        onChange(block.id, { imageUrl: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    onChange(block.id, { imageUrl: '' });
    setImageUrl('');
  };

  return (
    <div className="group relative p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-surface-dark shadow-sm">
      <div className="absolute -right-8 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
        <button 
          onClick={() => onDelete(block.id)}
          className="text-gray-400 hover:text-red-500"
        >
          <span className="material-symbols-outlined text-[18px]">delete</span>
        </button>
      </div>
      
      <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-100 dark:border-gray-800">
        <span className="text-xs font-bold text-gray-400 uppercase">Section Card</span>
        <button className="text-gray-400 hover:text-gray-600">
          <span className="material-symbols-outlined text-[18px]">settings</span>
        </button>
      </div>
      
      <input
        className="w-full font-bold text-lg md:text-xl bg-transparent border-0 focus:ring-0 p-0 mb-2 text-gray-900 dark:text-white"
        type="text"
        placeholder="Section Title"
        value={block.title || ''}
        onChange={(e) => onChange(block.id, { title: e.target.value })}
      />
      
      <div
        ref={contentRef}
        contentEditable
        onInput={handleInput}
        className="w-full bg-transparent border-0 focus:outline-none p-0 text-gray-600 dark:text-gray-300 text-sm md:text-base min-h-[60px] empty:before:content-[attr(data-placeholder)] empty:before:text-gray-400"
        data-placeholder="Content..."
        suppressContentEditableWarning
      />
      
      {/* Image Position Controls */}
      <div className="mt-3 flex items-center gap-2">
        <label className="text-xs font-bold text-gray-500 dark:text-gray-400">Image Position:</label>
        <div className="flex gap-1">
          {['top', 'left', 'right', 'bottom', 'none'].map((position) => (
            <button
              key={position}
              onClick={() => onChange(block.id, { imagePosition: position as any })}
              className={`px-2 py-1 text-xs font-bold rounded transition-colors ${
                (block.imagePosition || 'top') === position
                  ? 'bg-primary text-green-900'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {position.charAt(0).toUpperCase() + position.slice(1)}
            </button>
          ))}
        </div>
      </div>
      
      {/* Image Section */}
      <div className="mt-4">
        {block.imageUrl ? (
          <div className="relative group/image rounded-lg overflow-hidden">
            <img 
              src={block.imageUrl} 
              alt={block.title || 'Section image'}
              className="w-full h-auto max-h-64 object-cover"
            />
            <button
              onClick={handleRemoveImage}
              className="absolute top-2 right-2 p-2 rounded-full bg-red-500 text-white opacity-0 group-hover/image:opacity-100 transition-opacity hover:bg-red-600"
            >
              <span className="material-symbols-outlined text-[18px]">delete</span>
            </button>
          </div>
        ) : (
          <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg p-4">
            {showUrlInput ? (
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Enter image URL..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                  onKeyDown={(e) => e.key === 'Enter' && handleImageUrlSubmit()}
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleImageUrlSubmit}
                    className="flex-1 px-3 py-2 bg-primary text-green-900 rounded-lg text-sm font-bold hover:bg-primary-dark transition-colors"
                  >
                    Add Image
                  </button>
                  <button
                    onClick={() => setShowUrlInput(false)}
                    className="px-3 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-bold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-gray-400 space-y-3">
                <span className="material-symbols-outlined text-4xl">add_photo_alternate</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  >
                    Upload File
                  </button>
                  <button
                    onClick={() => setShowUrlInput(true)}
                    className="px-3 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  >
                    Add URL
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
