/**
 * Block Renderer Component
 * Orchestrates rendering of different block types
 * Follows Factory pattern for block type resolution
 */

import { TitleBlock, TextBlock, SectionBlock, CalloutBlock, CodeBlock } from './blocks';
import { BLOCK_TYPE_MAPPING } from '../../constants/contentConstants';

interface BlockRendererProps {
  block: any;
  sectionNumber?: number;
  topic?: string;
}

export function BlockRenderer({ block, sectionNumber, topic }: BlockRendererProps) {
  // Transform backend block type to frontend type
  const blockType = BLOCK_TYPE_MAPPING[block.type as keyof typeof BLOCK_TYPE_MAPPING] || block.type;

  const blockKey = block._id || block.id;

  switch (blockType) {
    case 'title':
      return <TitleBlock key={blockKey} block={block} topic={topic} />;

    case 'text':
      return <TextBlock key={blockKey} block={block} />;

    case 'section':
      return <SectionBlock key={blockKey} block={block} sectionNumber={sectionNumber} />;

    case 'callout':
      return <CalloutBlock key={blockKey} block={block} />;

    case 'code':
      return <CodeBlock key={blockKey} block={block} />;

    default:
      return null;
  }
}
