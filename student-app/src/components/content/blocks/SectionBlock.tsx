/**
 * Section Block Component
 * Renders section content with optional images in various positions
 */

import { IMAGE_POSITIONS } from '../../../constants/contentConstants';

interface SectionBlockProps {
  block: any;
  sectionNumber?: number;
}

export function SectionBlock({ block, sectionNumber }: SectionBlockProps) {
  const imagePosition = block.imagePosition || IMAGE_POSITIONS.TOP;
  const hasImage = block.imageUrl && imagePosition !== IMAGE_POSITIONS.NONE;

  return (
    <section
      id={block._id || block.id}
      className="bg-surface-light dark:bg-surface-dark rounded-2xl p-6 md:p-8 shadow-card mb-8 border border-gray-100 dark:border-white/5 scroll-mt-32"
    >
      {block.title && (
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <span className="flex items-center justify-center size-8 rounded-full bg-primary/20 text-primary-dark dark:text-primary text-sm font-bold">
            {sectionNumber || '1'}
          </span>
          {block.title}
        </h2>
      )}

      {/* Image Top */}
      {hasImage && imagePosition === IMAGE_POSITIONS.TOP && (
        <div className="mb-6">
          <img
            src={block.imageUrl}
            alt={block.title || 'Section image'}
            className="w-full rounded-lg object-cover"
          />
        </div>
      )}

      {/* Image Left or Right */}
      {hasImage && (imagePosition === IMAGE_POSITIONS.LEFT || imagePosition === IMAGE_POSITIONS.RIGHT) ? (
        <div
          className={`flex flex-col md:flex-row gap-6 items-start ${
            imagePosition === IMAGE_POSITIONS.RIGHT ? 'md:flex-row-reverse' : ''
          }`}
        >
          <div className="md:w-1/2 shrink-0">
            <img
              src={block.imageUrl}
              alt={block.title || 'Section image'}
              className="w-full rounded-lg object-cover"
            />
          </div>
          <div
            className="flex-1 text-gray-600 dark:text-gray-300 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: block.content }}
          />
        </div>
      ) : (
        <div
          className="text-gray-600 dark:text-gray-300 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: block.content }}
        />
      )}

      {/* Image Bottom */}
      {hasImage && imagePosition === IMAGE_POSITIONS.BOTTOM && (
        <div className="mt-6">
          <img
            src={block.imageUrl}
            alt={block.title || 'Section image'}
            className="w-full rounded-lg object-cover"
          />
        </div>
      )}
    </section>
  );
}
