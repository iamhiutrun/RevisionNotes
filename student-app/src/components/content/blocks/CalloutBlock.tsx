/**
 * Callout Block Component
 * Renders definition, tip, or warning callouts with styled backgrounds
 */

import { CALLOUT_STYLES } from '../../../constants/contentConstants';

interface CalloutBlockProps {
  block: any;
}

export function CalloutBlock({ block }: CalloutBlockProps) {
  const calloutType = (block.calloutType || 'tip').toLowerCase();
  const style = CALLOUT_STYLES[calloutType as keyof typeof CALLOUT_STYLES] || CALLOUT_STYLES.tip;

  // Process content to handle bullet points
  const processContent = (content: string) => {
    const lines = content.split('\n');
    const processedLines: JSX.Element[] = [];
    let isList = false;
    let listItems: string[] = [];

    const flushList = () => {
      if (listItems.length > 0) {
        processedLines.push(
          <ul key={`list-${processedLines.length}`} className="list-disc list-inside space-y-1 my-2">
            {listItems.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        );
        listItems = [];
      }
    };

    lines.forEach((line, idx) => {
      const trimmedLine = line.trim();
      
      // Check if line is a bullet point
      if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('• ')) {
        isList = true;
        listItems.push(trimmedLine.substring(2));
      } else if (trimmedLine) {
        // Not a bullet point, flush any pending list
        flushList();
        isList = false;
        processedLines.push(<p key={idx} className="my-1">{trimmedLine}</p>);
      } else if (!isList) {
        // Empty line when not in list
        processedLines.push(<br key={idx} />);
      }
    });

    // Flush any remaining list items
    flushList();

    return processedLines;
  };

  return (
    <div
      className={`mb-8 p-6 rounded-2xl ${style.bg} border-l-4 ${style.border} flex gap-4 items-start relative overflow-hidden`}
    >
      <div className={`p-2 ${style.iconBg} rounded-full shrink-0 ${style.iconColor} z-10`}>
        <span className="material-symbols-outlined">{style.icon}</span>
      </div>
      <div className="z-10 flex-1">
        <h3 className={`${style.titleColor} font-bold text-lg mb-2`}>
          {block.title || style.label}
        </h3>
        <div className={`${style.textColor} text-sm leading-relaxed`}>
          {processContent(block.content)}
        </div>
      </div>
      {calloutType === 'tip' && (
        <span className="material-symbols-outlined absolute -right-4 -bottom-4 text-9xl text-amber-100 dark:text-amber-900/20 rotate-12 select-none">
          emoji_objects
        </span>
      )}
    </div>
  );
}
