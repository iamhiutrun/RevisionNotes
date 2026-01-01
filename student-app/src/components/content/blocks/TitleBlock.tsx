/**
 * Title Block Component
 * Renders heading/title content with topic badge
 */

import { isHtmlContent } from '../../../utils/courseHelpers';

interface TitleBlockProps {
  block: any;
  topic?: string;
}

export function TitleBlock({ block, topic }: TitleBlockProps) {
  const htmlContent = isHtmlContent(block.content);

  if (htmlContent) {
    return (
      <div
        className="text-lg md:text-xl text-gray-600 dark:text-gray-300 leading-relaxed mb-8"
        dangerouslySetInnerHTML={{ __html: block.content }}
      />
    );
  }

  return (
    <div className="mb-8">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e7f3ec] dark:bg-[#1f3528] text-[#0d1b13] dark:text-white text-xs font-bold uppercase tracking-wider mb-4">
        <span className="material-symbols-outlined text-[16px]">school</span>
        {topic}
      </div>
      <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-[#0d1b13] dark:text-white mb-4">
        {block.content}
      </h1>
    </div>
  );
}
