/**
 * Text Block Component
 * Renders rich text content
 */

interface TextBlockProps {
  block: any;
}

export function TextBlock({ block }: TextBlockProps) {
  return (
    <div
      className="text-lg md:text-xl text-gray-600 dark:text-gray-300 leading-relaxed mb-8"
      dangerouslySetInnerHTML={{ __html: block.content }}
    />
  );
}
