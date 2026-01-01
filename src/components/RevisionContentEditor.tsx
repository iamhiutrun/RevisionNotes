import { ContentBlock } from '../types';
import { useState } from 'react';
import TitleBlock from './blocks/TitleBlock';
import TextBlock from './blocks/TextBlock';
import SectionCard from './blocks/SectionCard';
import CalloutBlock from './blocks/CalloutBlock';
import RevisionCodeBlock from './blocks/RevisionCodeBlock';

interface RevisionContentEditorProps {
  blocks: ContentBlock[];
  onChange: (id: string, updates: Partial<ContentBlock>) => void;
  onDelete: (id: string) => void;
  onAdd: (type: string) => void;
  onReorder?: (startIndex: number, endIndex: number) => void;
}

export default function RevisionContentEditor({ blocks, onChange, onDelete, onAdd, onReorder }: RevisionContentEditorProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    // Add a transparent drag image
    const dragImage = document.createElement('div');
    dragImage.style.opacity = '0';
    document.body.appendChild(dragImage);
    e.dataTransfer.setDragImage(dragImage, 0, 0);
    setTimeout(() => document.body.removeChild(dragImage), 0);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null) return;
    setDragOverIndex(index);
  };

  const handleDragEnd = () => {
    if (draggedIndex !== null && dragOverIndex !== null && draggedIndex !== dragOverIndex) {
      onReorder?.(draggedIndex, dragOverIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleDragEnd();
  };
  const renderBlock = (block: ContentBlock, index: number) => {
    const isDragging = draggedIndex === index;
    const isOver = dragOverIndex === index && draggedIndex !== index;
    
    const blockProps = { block, onChange, onDelete };

    let blockContent;
    switch (block.type) {
      case 'title':
        blockContent = <TitleBlock {...blockProps} />;
        break;
      case 'text':
        blockContent = <TextBlock {...blockProps} />;
        break;
      case 'section':
        blockContent = <SectionCard {...blockProps} />;
        break;
      case 'callout':
        blockContent = <CalloutBlock {...blockProps} />;
        break;
      case 'code':
        blockContent = <RevisionCodeBlock {...blockProps} />;
        break;
      default:
        return null;
    }

    return (
      <div
        key={block.id}
        draggable
        onDragStart={(e) => handleDragStart(e, index)}
        onDragOver={(e) => handleDragOver(e, index)}
        onDragEnd={handleDragEnd}
        onDrop={handleDrop}
        className={`relative group transition-all duration-200 ${
          isDragging ? 'opacity-50 scale-95' : ''
        } ${
          isOver ? 'ring-2 ring-primary ring-offset-2' : ''
        }`}
      >
        {/* Drag Handle */}
        <div className="absolute -left-8 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing">
          <span className="material-symbols-outlined text-gray-400 hover:text-gray-600 text-[20px]">
            drag_indicator
          </span>
        </div>
        
        {/* Drop indicator line */}
        {isOver && draggedIndex !== null && draggedIndex < index && (
          <div className="absolute -top-1 left-0 right-0 h-0.5 bg-primary rounded-full" />
        )}
        {isOver && draggedIndex !== null && draggedIndex > index && (
          <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary rounded-full" />
        )}
        
        {blockContent}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <label className="admin-label pl-1">Page Content</label>
      
      <div className="space-y-4 ml-8">
        {blocks.map((block, index) => renderBlock(block, index))}
      </div>

      <div className="flex justify-center pt-4 pb-12">
        <button 
          onClick={() => onAdd('text')}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 text-gray-500 transition-colors text-sm font-bold uppercase tracking-wide"
        >
          <span className="material-symbols-outlined">add</span>
          Add Content Block
        </button>
      </div>
    </div>
  );
}
