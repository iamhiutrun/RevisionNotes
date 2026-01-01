/**
 * Code Block Component
 * Renders syntax-highlighted code with copy functionality
 */

interface CodeBlockProps {
  block: any;
}

export function CodeBlock({ block }: CodeBlockProps) {
  const handleCopyCode = () => {
    navigator.clipboard.writeText(block.content);
  };

  const filename = block.filename || `code.${block.language || 'txt'}`;

  return (
    <section
      id={block._id || block.id}
      className="mb-10 scroll-mt-32"
    >
      {block.title && (
        <>
          <h2 className="text-2xl font-bold mb-4">{block.title}</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Example implementation in {block.language || 'code'}:
          </p>
        </>
      )}
      
      <div className="rounded-xl overflow-hidden bg-[#1e293b] shadow-lg border border-gray-700">
        {/* Code Editor Header */}
        <div className="flex items-center justify-between px-4 py-2 bg-[#0f172a] border-b border-gray-700">
          <div className="flex items-center gap-2">
            <span className="size-3 rounded-full bg-red-500"></span>
            <span className="size-3 rounded-full bg-yellow-500"></span>
            <span className="size-3 rounded-full bg-green-500"></span>
            <span className="ml-2 text-xs font-mono text-gray-400">
              {filename}
            </span>
          </div>
          <button
            onClick={handleCopyCode}
            className="flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">content_copy</span>
            Copy Code
          </button>
        </div>

        {/* Code Content */}
        <div className="p-6 overflow-x-auto code-scroll">
          <pre className="font-mono text-sm leading-relaxed text-gray-300">
            <code dangerouslySetInnerHTML={{ __html: block.content }} />
          </pre>
        </div>
      </div>
    </section>
  );
}
