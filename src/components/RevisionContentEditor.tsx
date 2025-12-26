import { ContentBlock } from '../types';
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
}

export default function RevisionContentEditor({ blocks, onChange, onDelete, onAdd }: RevisionContentEditorProps) {
  const renderBlock = (block: ContentBlock) => {
    const props = { block, onChange, onDelete };

    switch (block.type) {
      case 'title':
        return <TitleBlock key={block.id} {...props} />;
      case 'text':
        return <TextBlock key={block.id} {...props} />;
      case 'section':
        return <SectionCard key={block.id} {...props} />;
      case 'callout':
        return <CalloutBlock key={block.id} {...props} />;
      case 'code':
        return <RevisionCodeBlock key={block.id} {...props} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      <label className="admin-label pl-1">Page Content</label>
      
      <div className="space-y-4">
        {blocks.map(renderBlock)}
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
