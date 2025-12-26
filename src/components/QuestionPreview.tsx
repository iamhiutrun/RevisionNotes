import { Question } from '../types';

interface QuestionPreviewProps {
  question: Question;
}

export default function QuestionPreview({ question }: QuestionPreviewProps) {
  // Strip HTML tags for preview text
  const stripHtml = (html: string) => {
    const temp = document.createElement('div');
    temp.innerHTML = html;
    return temp.textContent || temp.innerText || '';
  };

  const questionText = stripHtml(question.text);
  const hasCorrectAnswer = question.options.some(opt => opt.isCorrect);

  return (
    <div className="bg-white dark:bg-surface-dark rounded-xl p-4 border border-border-light dark:border-border-dark shadow-sm">
      {/* Difficulty Badge */}
      {question.difficulty && (
        <div className="mb-3">
          <span className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded ${
            question.difficulty === 'Easy' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
            question.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
            'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
          }`}>
            {question.difficulty}
          </span>
        </div>
      )}

      {/* Question Text */}
      <div className="mb-4">
        <p className="text-sm font-medium text-text-main dark:text-white line-clamp-3">
          {questionText || 'No question text...'}
        </p>
      </div>

      {/* Code Snippet Indicator */}
      {question.code && (
        <div className="mb-4 bg-gray-100 dark:bg-gray-900 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="material-symbols-outlined text-primary text-[14px]">code</span>
            <span className="text-[10px] font-bold text-text-secondary uppercase">{question.language}</span>
          </div>
          <pre className="text-[10px] font-mono text-gray-600 dark:text-gray-400 line-clamp-3 overflow-hidden">
            {question.code}
          </pre>
        </div>
      )}

      {/* Answer Options Preview */}
      <div className="space-y-2 mb-4">
        {question.options.slice(0, 3).map((option, index) => (
          <div
            key={option.id}
            className={`flex items-center gap-2 p-2 rounded-lg text-xs ${
              option.isCorrect
                ? 'bg-primary/10 border border-primary/30'
                : 'bg-gray-50 dark:bg-gray-800/50 border border-transparent'
            }`}
          >
            <div className={`size-4 rounded-full border-2 flex items-center justify-center ${
              option.isCorrect ? 'border-primary bg-primary' : 'border-gray-300 dark:border-gray-600'
            }`}>
              {option.isCorrect && (
                <span className="material-symbols-outlined text-white text-[10px]">check</span>
              )}
            </div>
            <span className="flex-1 truncate text-text-main dark:text-gray-300">
              {option.text || `Option ${index + 1}`}
            </span>
          </div>
        ))}
        {question.options.length > 3 && (
          <div className="text-center text-[10px] text-text-secondary">
            +{question.options.length - 3} more options
          </div>
        )}
        {question.options.length === 0 && (
          <div className="text-center text-xs text-text-secondary italic py-2">
            No options added yet
          </div>
        )}
      </div>

      {/* Status Indicators */}
      <div className="flex items-center justify-between pt-3 border-t border-border-light dark:border-border-dark">
        <div className="flex items-center gap-1">
          {question.topics.slice(0, 2).map(topic => (
            <span
              key={topic}
              className="text-[9px] font-bold bg-primary/10 text-green-700 dark:text-green-400 px-1.5 py-0.5 rounded"
            >
              {topic}
            </span>
          ))}
          {question.topics.length > 2 && (
            <span className="text-[9px] text-text-secondary">+{question.topics.length - 2}</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {hasCorrectAnswer ? (
            <span className="material-symbols-outlined text-green-500 text-[16px] filled">check_circle</span>
          ) : (
            <span className="material-symbols-outlined text-amber-500 text-[16px] filled">warning</span>
          )}
        </div>
      </div>
    </div>
  );
}
