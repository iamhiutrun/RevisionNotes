import { ContentBlock } from '../types';

interface ContentRendererProps {
  blocks: ContentBlock[];
}

export default function ContentRenderer({ blocks }: ContentRendererProps) {
  const renderBlock = (block: ContentBlock) => {
    switch (block.type) {
      case 'title':
        return (
          <h1 key={block.id} className="text-4xl md:text-5xl font-bold tracking-tight text-text-main dark:text-white mb-6">
            {block.content}
          </h1>
        );

      case 'text':
        return (
          <div
            key={block.id}
            className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed mb-6"
            dangerouslySetInnerHTML={{ __html: block.content }}
          />
        );

      case 'section':
        return (
          <section key={block.id} className="bg-white dark:bg-surface-dark rounded-2xl p-6 md:p-8 shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
            {block.title && (
              <h2 className="text-2xl md:text-3xl font-bold mb-4 text-text-main dark:text-white">
                {block.title}
              </h2>
            )}
            <div
              className="text-gray-700 dark:text-gray-300 mb-4"
              dangerouslySetInnerHTML={{ __html: block.content }}
            />
            {block.imageUrl && (
              <div className="mt-4">
                <img
                  src={block.imageUrl}
                  alt={block.title || 'Section image'}
                  className="w-full rounded-lg"
                />
              </div>
            )}
          </section>
        );

      case 'callout':
        const calloutConfig: Record<string, any> = {
          'definition': {
            style: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
            icon: '📘',
            label: 'Key Definition'
          },
          'tip': {
            style: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800',
            icon: '💡',
            label: 'Exam Tip'
          },
          'warning': {
            style: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
            icon: '⚠️',
            label: 'Warning'
          }
        };
        
        const calloutType = (block.calloutType || 'tip').toLowerCase();
        const config = calloutConfig[calloutType] || calloutConfig['tip'];

        return (
          <div key={block.id} className={`rounded-xl p-6 border-l-4 mb-6 ${config.style}`}>
            <h3 className="font-bold text-lg mb-2 flex items-center gap-2 text-text-main dark:text-white">
              <span>{config.icon}</span>
              {block.title || config.label}
            </h3>
            <div
              className="text-gray-700 dark:text-gray-300"
              dangerouslySetInnerHTML={{ __html: block.content }}
            />
          </div>
        );

      case 'code':
        return (
          <div key={block.id} className="bg-gray-900 dark:bg-black rounded-xl overflow-hidden mb-6">
            <div className="bg-gray-800 dark:bg-gray-950 px-4 py-2 flex items-center justify-between border-b border-gray-700">
              <span className="text-gray-300 text-sm font-mono">{block.filename || 'Code'}</span>
              <span className="text-gray-400 text-xs uppercase">{block.language || 'Code'}</span>
            </div>
            <pre className="p-4 md:p-6 overflow-x-auto">
              <code className="text-gray-300 text-sm md:text-base font-mono whitespace-pre">{block.content}</code>
            </pre>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {blocks.map(renderBlock)}
    </div>
  );
}
