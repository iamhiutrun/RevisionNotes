import { Question } from '../types';

interface QuestionListProps {
  questions: Question[];
  currentQuestionId: number;
  onSelectQuestion: (id: number) => void;
  onAddQuestion: () => void;
}

export default function QuestionList({
  questions,
  currentQuestionId,
  onSelectQuestion,
  onAddQuestion
}: QuestionListProps) {
  const getStatusIcon = (question: Question) => {
    if (question.id === currentQuestionId) {
      return <span className="material-symbols-outlined text-primary text-[20px] filled">edit</span>;
    }
    if (question.status === 'warning') {
      return <span className="material-symbols-outlined text-amber-500 text-[20px] filled" title="Missing Correct Answer">warning</span>;
    }
    if (question.status === 'complete') {
      return <span className="material-symbols-outlined text-green-500 text-[20px] filled">check_circle</span>;
    }
    return null;
  };

  // Strip HTML tags for preview
  const stripHtml = (html: string) => {
    const temp = document.createElement('div');
    temp.innerHTML = html;
    return temp.textContent || temp.innerText || '';
  };

  return (
    <div className="lg:col-span-3 flex flex-col gap-6">
      <div className="lg:sticky lg:top-24 flex flex-col gap-6">
      <div className="flex items-center justify-between px-1">
        <h3 className="font-bold text-lg text-text-secondary uppercase tracking-wider">Questions</h3>
        <span className="text-xs font-bold bg-primary text-text-main px-2 py-0.5 rounded-md">
          {questions.length} Items
        </span>
      </div>
      <div className="flex flex-col gap-3">
        {questions.map((question, index) => (
          <button
            key={question.id}
            onClick={() => onSelectQuestion(question.id)}
            className={`text-left group relative p-4 rounded-2xl transition-all ${
              question.id === currentQuestionId
                ? 'bg-surface-light dark:bg-surface-dark border-2 border-primary shadow-lg shadow-primary/10 z-10'
                : 'bg-surface-light/50 dark:bg-surface-dark/40 border-2 border-transparent hover:bg-surface-light hover:border-border-light dark:hover:border-border-dark'
            }`}
          >
            {question.id === currentQuestionId && (
              <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-3 h-10 bg-primary rounded-l-lg"></div>
            )}
            <div className="flex justify-between items-start mb-2">
              <span className={`font-bold ${
                question.id === currentQuestionId
                  ? 'text-text-main dark:text-white'
                  : 'text-text-secondary dark:text-gray-400 group-hover:text-text-main dark:group-hover:text-white'
              } transition-colors`}>
                Question {index + 1}
              </span>
              {getStatusIcon(question)}
            </div>
            <p className={`text-xs line-clamp-3 leading-relaxed ${
              question.id === currentQuestionId
                ? 'text-text-secondary'
                : 'text-text-secondary/70'
            }`}>
              {stripHtml(question.text) || 'No question text yet...'}
            </p>
            <div className={`mt-3 flex items-center gap-2 ${question.id !== currentQuestionId && 'opacity-60'}`}>
              {question.language && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary bg-background-light dark:bg-black/20 px-2 py-1 rounded">
                  {question.language}
                </span>
              )}
              {question.difficulty && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary bg-background-light dark:bg-black/20 px-2 py-1 rounded">
                  {question.difficulty}
                </span>
              )}
            </div>
          </button>
        ))}
        <button
          onClick={onAddQuestion}
          className="flex items-center justify-center gap-2 p-4 mt-2 rounded-2xl border-2 border-dashed border-border-light dark:border-border-dark text-text-secondary hover:text-primary hover:border-primary hover:bg-primary/5 transition-all group"
        >
          <span className="material-symbols-outlined group-hover:scale-110 transition-transform">add_circle</span>
          <span className="font-bold text-sm">Add Another Question</span>
        </button>
      </div>
      </div>
    </div>
  );
}
