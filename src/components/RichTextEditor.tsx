import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';
import { useEffect, useState } from 'react';

const lowlight = createLowlight(common);

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({ content, onChange, placeholder }: RichTextEditorProps) {
  const [showRaw, setShowRaw] = useState(false);
  const [rawContent, setRawContent] = useState(content);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
      }),
      CodeBlockLowlight.configure({
        lowlight,
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      setRawContent(html);
      onChange(html);
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[120px] p-4 dark:prose-invert',
      },
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
      setRawContent(content);
    }
  }, [content, editor]);

  const handleRawContentChange = (value: string) => {
    setRawContent(value);
    onChange(value);
    if (editor) {
      editor.commands.setContent(value);
    }
  };

  if (!editor) {
    return null;
  }

  return (
    <div className="border border-border-light dark:border-border-dark rounded-xl bg-background-light dark:bg-black/20 overflow-hidden">
      <div className="border-b border-border-light dark:border-border-dark bg-white dark:bg-surface-dark/50 p-2 flex flex-wrap gap-1 items-center justify-between">
        <div className="flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          onMouseDown={(e) => e.preventDefault()}
          className={`p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
            editor.isActive('bold') ? 'bg-primary/20 text-primary' : 'text-text-secondary'
          }`}
          title="Bold"
        >
          <span className="material-symbols-outlined text-[20px]">format_bold</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          onMouseDown={(e) => e.preventDefault()}
          className={`p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
            editor.isActive('italic') ? 'bg-primary/20 text-primary' : 'text-text-secondary'
          }`}
          title="Italic"
        >
          <span className="material-symbols-outlined text-[20px]">format_italic</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCode().run()}
          onMouseDown={(e) => e.preventDefault()}
          className={`p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
            editor.isActive('code') ? 'bg-primary/20 text-primary' : 'text-text-secondary'
          }`}
          title="Inline Code"
        >
          <span className="material-symbols-outlined text-[20px]">code</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          onMouseDown={(e) => e.preventDefault()}
          className={`p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
            editor.isActive('codeBlock') ? 'bg-primary/20 text-primary' : 'text-text-secondary'
          }`}
          title="Code Block"
        >
          <span className="material-symbols-outlined text-[20px]">terminal</span>
        </button>
        <div className="w-px bg-border-light dark:bg-border-dark mx-1"></div>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          onMouseDown={(e) => e.preventDefault()}
          className={`p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
            editor.isActive('heading', { level: 1 }) ? 'bg-primary/20 text-primary' : 'text-text-secondary'
          }`}
          title="Heading 1"
        >
          <span className="text-sm font-bold">H1</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          onMouseDown={(e) => e.preventDefault()}
          className={`p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
            editor.isActive('heading', { level: 2 }) ? 'bg-primary/20 text-primary' : 'text-text-secondary'
          }`}
          title="Heading 2"
        >
          <span className="text-sm font-bold">H2</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          onMouseDown={(e) => e.preventDefault()}
          className={`p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
            editor.isActive('bulletList') ? 'bg-primary/20 text-primary' : 'text-text-secondary'
          }`}
          title="Bullet List"
        >
          <span className="material-symbols-outlined text-[20px]">format_list_bulleted</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          onMouseDown={(e) => e.preventDefault()}
          className={`p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
            editor.isActive('orderedList') ? 'bg-primary/20 text-primary' : 'text-text-secondary'
          }`}
          title="Numbered List"
        >
          <span className="material-symbols-outlined text-[20px]">format_list_numbered</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          onMouseDown={(e) => e.preventDefault()}
          className={`p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
            editor.isActive('blockquote') ? 'bg-primary/20 text-primary' : 'text-text-secondary'
          }`}
          title="Quote"
        >
          <span className="material-symbols-outlined text-[20px]">format_quote</span>
        </button>
        </div>
        <button
          type="button"
          onClick={() => setShowRaw(!showRaw)}
          className={`p-2 rounded text-xs font-bold transition-colors ${
            showRaw ? 'bg-primary/20 text-primary' : 'text-text-secondary hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
          title={showRaw ? 'Show Visual Editor' : 'Show Raw HTML'}
        >
          {showRaw ? 'Visual' : 'Raw HTML'}
        </button>
      </div>
      {showRaw ? (
        <textarea
          value={rawContent}
          onChange={(e) => handleRawContentChange(e.target.value)}
          className="w-full resize-y font-mono text-sm p-4 min-h-[180px] bg-background-light dark:bg-black/20 text-text-main dark:text-white focus:outline-none border-none"
          placeholder={placeholder}
        />
      ) : (
        <div className="resize-y overflow-auto min-h-[180px]">
          <EditorContent editor={editor} />
        </div>
      )}
    </div>
  );
}
