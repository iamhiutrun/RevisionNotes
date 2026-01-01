import { Question, AnswerOption } from '../types';
import RichTextEditor from './RichTextEditor';
import CodeEditorWithRunner from './CodeEditorWithRunner';
import { useEffect, useRef } from 'react';

interface QuestionEditorProps {
  question: Question;
  questionIndex: number;
  onUpdateQuestion: (updates: Partial<Question>) => void;
  onDeleteQuestion: () => void;
}

export default function QuestionEditor({ question, questionIndex, onUpdateQuestion, onDeleteQuestion }: QuestionEditorProps) {
  const handleAddOption = () => {
    const newOption: AnswerOption = {
      id: Date.now(),
      text: '',
      isCorrect: false
    };
    onUpdateQuestion({ options: [...question.options, newOption] });
  };

  const handleUpdateOption = (optionId: number, text: string) => {
    const updatedOptions = question.options.map(opt =>
      opt.id === optionId ? { ...opt, text } : opt
    );
    onUpdateQuestion({ options: updatedOptions });
  };

  const handleSetCorrectAnswer = (optionId: number) => {
    const updatedOptions = question.options.map(opt => ({
      ...opt,
      isCorrect: opt.id === optionId
    }));
    onUpdateQuestion({ options: updatedOptions });
  };

  const handleDeleteOption = (optionId: number) => {
    const updatedOptions = question.options.filter(opt => opt.id !== optionId);
    onUpdateQuestion({ options: updatedOptions });
  };

  const autoResizeTextarea = (textarea: HTMLTextAreaElement) => {
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  };

  const handleRemoveCode = () => {
    onUpdateQuestion({ code: '', language: 'Java' });
  };

  const handleAddCode = () => {
    onUpdateQuestion({ code: '// Type your code here...', language: 'Java' });
  };

  useEffect(() => {
    // Auto-resize all textareas on mount and when options change
    const textareas = document.querySelectorAll<HTMLTextAreaElement>('textarea[data-option-textarea]');
    textareas.forEach(autoResizeTextarea);
  }, [question.options]);

  return (
    <div className="xl:col-span-2 flex flex-col gap-4 lg:gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-surface-light dark:bg-surface-dark p-4 px-4 sm:px-6 rounded-2xl border border-border-light dark:border-border-dark shadow-sm gap-3 sm:gap-0">
        <span className="font-bold text-base sm:text-lg dark:text-white">Editing Question {questionIndex + 1}</span>
        <button
          onClick={onDeleteQuestion}
          className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg transition-colors flex items-center justify-center sm:justify-start gap-2 text-sm font-bold w-full sm:w-auto"
        >
          <span className="material-symbols-outlined text-[18px]">delete</span>
          Delete
        </button>
      </div>

      {/* Question Text */}
      <div className="bg-surface-light dark:bg-surface-dark rounded-2xl lg:rounded-[2rem] p-4 sm:p-6 md:p-8 shadow-sm border border-border-light dark:border-border-dark">
        <label className="flex flex-col gap-3">
          <span className="text-base sm:text-lg font-bold text-text-main dark:text-white">Question Text</span>
          <RichTextEditor
            content={question.text}
            onChange={(content) => onUpdateQuestion({ text: content })}
            placeholder="Enter the main problem statement here... Use formatting tools above for rich text and code snippets."
          />
        </label>
      </div>

      {/* Code Snippet */}
      {question.code ? (
        <CodeEditorWithRunner
          code={question.code}
          language={question.language}
          onChange={(code) => onUpdateQuestion({ code })}
          onLanguageChange={(language) => onUpdateQuestion({ language })}
          onRemove={handleRemoveCode}
        />
      ) : (
        <button
          type="button"
          onClick={handleAddCode}
          className="w-full flex items-center justify-center gap-2 p-6 rounded-2xl lg:rounded-[2rem] border-2 border-dashed border-border-light dark:border-border-dark bg-surface-light/50 dark:bg-surface-dark/50 text-text-secondary hover:text-primary hover:border-primary hover:bg-primary/5 transition-all group"
        >
          <span className="material-symbols-outlined group-hover:scale-110 transition-transform">code</span>
          <span className="font-bold">Add Code Snippet</span>
        </button>
      )}

      {/* Answer Options */}
      <div className="bg-surface-light dark:bg-surface-dark rounded-2xl lg:rounded-[2rem] p-4 sm:p-6 md:p-8 shadow-sm border border-border-light dark:border-border-dark">
        <div className="flex items-center justify-between mb-6">
          <span className="text-base sm:text-lg font-bold text-text-main dark:text-white">Answer Options</span>
          <span className="text-xs font-bold text-text-secondary dark:text-gray-400 bg-background-light dark:bg-background-dark px-3 py-1 rounded-full uppercase tracking-wide">
            Single Select
          </span>
        </div>
        <div className="flex flex-col gap-4">
          {question.options.map((option) => (
            <div
              key={option.id}
              className="group flex items-center gap-4 p-2 rounded-xl hover:bg-background-light dark:hover:bg-surface-dark/50 transition-colors"
            >
              <label className="relative flex items-center justify-center cursor-pointer p-2">
                <input
                  type="radio"
                  name={`correct_answer_${question.id}`}
                  checked={option.isCorrect}
                  onChange={() => handleSetCorrectAnswer(option.id)}
                  className="peer sr-only"
                />
                <div className="size-6 rounded-full border-2 border-border-light dark:border-gray-600 peer-checked:border-primary peer-checked:bg-primary transition-all flex items-center justify-center">
                  <span className="material-symbols-outlined text-white text-[16px] opacity-0 peer-checked:opacity-100 font-bold">
                    check
                  </span>
                </div>
              </label>
              <div className="flex-1">
                <textarea
                  data-option-textarea
                  value={option.text}
                  onChange={(e) => {
                    handleUpdateOption(option.id, e.target.value);
                    autoResizeTextarea(e.target);
                  }}
                  onFocus={(e) => autoResizeTextarea(e.target)}
                  className="w-full resize-none rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-black/20 p-3 text-base text-text-main dark:text-white focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-text-secondary/50 min-h-[44px] overflow-hidden"
                  placeholder="Option text..."
                  rows={1}
                />
              </div>
              <button
                onClick={() => handleDeleteOption(option.id)}
                className="p-2 text-text-secondary hover:text-red-500 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <span className="material-symbols-outlined">delete</span>
              </button>
            </div>
          ))}
          <button
            onClick={handleAddOption}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border-light dark:border-border-dark p-3 text-text-secondary hover:border-primary hover:text-primary hover:bg-primary/5 transition-all group"
          >
            <span className="material-symbols-outlined group-hover:scale-110 transition-transform text-[20px]">
              add_circle
            </span>
            <span className="font-bold text-sm">Add Option</span>
          </button>
        </div>
      </div>

      {/* Explanation */}
      <div className="bg-surface-light dark:bg-surface-dark rounded-2xl lg:rounded-[2rem] p-4 sm:p-6 md:p-8 shadow-sm border border-border-light dark:border-border-dark">
        <label className="flex flex-col gap-3">
          <span className="text-base sm:text-lg font-bold text-text-main dark:text-white flex items-center gap-2">
            Explanation
          </span>
          <RichTextEditor
            content={question.explanation}
            onChange={(content) => onUpdateQuestion({ explanation: content })}
            placeholder="Explain why the correct answer is correct... Use formatting tools for rich text and code examples."
          />
        </label>
      </div>
    </div>
  );
}
