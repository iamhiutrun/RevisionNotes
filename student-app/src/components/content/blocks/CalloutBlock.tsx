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

  return (
    <div
      className={`mb-8 p-6 rounded-2xl ${style.bg} border-l-4 ${style.border} flex gap-4 items-start relative overflow-hidden`}
    >
      <div className={`p-2 ${style.iconBg} rounded-full shrink-0 ${style.iconColor} z-10`}>
        <span className="material-symbols-outlined">{style.icon}</span>
      </div>
      <div className="z-10">
        <h3 className={`${style.titleColor} font-bold text-lg mb-1`}>
          {block.title || style.label}
        </h3>
        <div
          className={`${style.textColor} text-sm leading-relaxed`}
          dangerouslySetInnerHTML={{ __html: block.content }}
        />
      </div>
      {calloutType === 'tip' && (
        <span className="material-symbols-outlined absolute -right-4 -bottom-4 text-9xl text-amber-100 dark:text-amber-900/20 rotate-12 select-none">
          emoji_objects
        </span>
      )}
    </div>
  );
}
