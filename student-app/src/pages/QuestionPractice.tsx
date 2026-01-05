import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { questionSetsAPI } from '../services/api';
import type { QuestionSet } from '../types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface Answer {
  questionId: string;
  selectedOptionId: string;
}

// Helper component to render Markdown with Syntax Highlighting uniformly
const MarkdownRenderer = ({ content }: { content: string }) => {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={{
        code({ node, inline, className, children, ...props }: any) {
          const match = /language-(\w+)/.exec(className || '');
          return !inline && match ? (
            <div className="not-prose my-4">
              <SyntaxHighlighter
                style={vscDarkPlus}
                language={match[1]}
                PreTag="div"
                customStyle={{ borderRadius: '0.75rem', padding: '1rem' }}
                {...props}
              >
                {String(children).replace(/\n$/, '')}
              </SyntaxHighlighter>
            </div>
          ) : (
            <code className="bg-gray-100 dark:bg-gray-800 text-pink-500 rounded px-1.5 py-0.5 font-mono text-sm" {...props}>
              {children}
            </code>
          );
        },
        a: ({ node, ...props }) => (
          <a target="_blank" rel="noopener noreferrer" className="text-primary hover:underline" {...props} />
        ),
        table: ({ node, ...props }) => (
          <div className="overflow-x-auto my-4">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg" {...props} />
          </div>
        ),
        th: ({ node, ...props }) => (
          <th className="px-4 py-2 bg-gray-50 dark:bg-gray-800 text-left text-xs font-bold uppercase tracking-wider" {...props} />
        ),
        td: ({ node, ...props }) => (
          <td className="px-4 py-2 border-t border-gray-200 dark:border-gray-700" {...props} />
        ),
        p: ({ node, ...props }) => (
          <p className="my-0" {...props} />
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
};

export default function QuestionPractice() {
  const navigate = useNavigate();
  const { setId } = useParams<{ setId: string }>();
  const [questionSet, setQuestionSet] = useState<QuestionSet | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set());
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [submittedAt, setSubmittedAt] = useState<number>(0);
  const [expandedExplanations, setExpandedExplanations] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (setId) {
      fetchQuestionSet();
    }
  }, [setId]);

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchQuestionSet = async () => {
    try {
      setLoading(true);
      const response = await questionSetsAPI.getById(setId!);
      setQuestionSet(response.data);
    } catch (error) {
      console.error('Error fetching question set:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (questionId: string, optionId: string) => {
    setAnswers((prev) => {
      const existing = prev.findIndex((a) => a.questionId === questionId);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { questionId, selectedOptionId: optionId };
        return updated;
      }
      return [...prev, { questionId, selectedOptionId: optionId }];
    });
  };

  const toggleFlag = (questionId: string) => {
    setFlaggedQuestions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const isAnswered = (questionId: string) => {
    return answers.some((a) => a.questionId === questionId);
  };

  const getQuestionStatus = (questionId: string) => {
    if (isAnswered(questionId)) return 'answered';
    if (flaggedQuestions.has(questionId)) return 'flagged';
    return 'pending';
  };

  const getQuestionTypeInfo = (type: string) => {
    const types: Record<string, { label: string; icon: string; color: string }> = {
      mcq: { label: 'Multiple Choice', icon: 'quiz', color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300' },
      'code-output': { label: 'Code Analysis', icon: 'code', color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300' },
      'short-answer': { label: 'Concept', icon: 'psychology', color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-300' },
      'multiple-choice': { label: 'Multiple Select', icon: 'checklist', color: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-300' },
    };
    return types[type] || types.mcq;
  };

  const handleSubmit = () => {
    if (answers.length < questionSet!.questions.length) {
      const unanswered = questionSet!.questions.length - answers.length;
      if (!confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) {
        return;
      }
    }
    setSubmittedAt(elapsedTime);
    setShowResults(true);
  };

  const handleRetake = () => {
    setShowResults(false);
    setAnswers([]);
    setFlaggedQuestions(new Set());
    setElapsedTime(0);
    setExpandedExplanations(new Set());
    window.scrollTo(0, 0);
  };

  const toggleExplanation = (questionId: string) => {
    setExpandedExplanations(prev => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const getQuestionResult = (questionId: string) => {
    const question = questionSet!.questions.find(q => q.id === questionId);
    const userAnswer = answers.find(a => a.questionId === questionId);
    const correctAnswer = question?.answers.find(a => a.isCorrect);
    
    return {
      isCorrect: userAnswer?.selectedOptionId === correctAnswer?.id,
      userAnswerId: userAnswer?.selectedOptionId,
      correctAnswerId: correctAnswer?.id,
    };
  };

  const calculateScore = () => {
    let correct = 0;
    questionSet!.questions.forEach(q => {
      if (getQuestionResult(q.id).isCorrect) {
        correct++;
      }
    });
    return {
      correct,
      total: questionSet!.questions.length,
      percentage: Math.round((correct / questionSet!.questions.length) * 100),
    };
  };

  const handleSaveForLater = () => {
    // TODO: Save progress
    navigate('/question-sets');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading questions...</p>
        </div>
      </div>
    );
  }

  if (!questionSet) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark">
        <div className="text-center">
          <span className="material-symbols-outlined text-6xl text-gray-300 mb-4">error</span>
          <p className="text-gray-600 text-lg">Question set not found</p>
          <button
            onClick={() => navigate('/question-sets')}
            className="mt-4 px-6 py-2 bg-primary text-background-dark font-bold rounded-lg hover:bg-primary-hover"
          >
            Back to Question Sets
          </button>
        </div>
      </div>
    );
  }

  const answeredCount = answers.length;
  const totalQuestions = questionSet.questions.length;
  const pendingCount = totalQuestions - answeredCount;
  const score = showResults ? calculateScore() : null;

  // Results View
  if (showResults) {
    return (
      <div className="bg-background-light dark:bg-background-dark font-display text-text-main-light dark:text-text-main-dark min-h-screen flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-surface-light/90 dark:bg-surface-dark/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-20 flex items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[24px]">terminal</span>
                </div>
                <div className="hidden sm:block">
                  <h2 className="text-lg font-bold leading-tight">{questionSet.title}</h2>
                  <p className="text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark">
                    Results • {questionSet.program.join(', ')}
                  </p>
                </div>
              </div>
              <div className="flex-1 max-w-lg flex justify-center">
                <div className="hidden md:flex items-center gap-1.5 text-orange-500 font-bold text-sm bg-orange-50 dark:bg-orange-900/20 px-4 py-1.5 rounded-full border border-orange-100 dark:border-orange-800/30">
                  <span className="material-symbols-outlined text-[18px] filled">local_fire_department</span>
                  <span>5 Streak maintained!</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1.5 rounded-full text-sm font-semibold border border-yellow-100 dark:border-yellow-800/30 text-yellow-700 dark:text-yellow-400">
                  <span className="material-symbols-outlined filled text-[20px]">star</span>
                  <span>+{score!.percentage} XP</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-grow flex flex-col items-center p-4 sm:p-6 lg:p-8">
          <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 items-start">
            <div className="flex-1 min-w-0 flex flex-col gap-6">
              {/* Score Summary */}
              <div className="bg-surface-light dark:bg-surface-dark rounded-2xl p-6 sm:p-8 shadow-soft border border-gray-100 dark:border-gray-800 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${score!.percentage >= 80 ? 'from-green-400 via-green-300 to-green-400' : score!.percentage >= 50 ? 'from-yellow-400 via-orange-400 to-green-400' : 'from-red-400 via-orange-400 to-yellow-400'}`}></div>
                <div className="relative flex-shrink-0">
                  <svg className="transform -rotate-90 w-32 h-32">
                    <circle className="text-gray-100 dark:text-gray-800" cx="64" cy="64" fill="transparent" r="56" stroke="currentColor" strokeWidth="12"></circle>
                    <circle 
                      className="text-primary transition-all duration-1000 ease-out" 
                      cx="64" 
                      cy="64" 
                      fill="transparent" 
                      r="56" 
                      stroke="currentColor" 
                      strokeDasharray="351.86" 
                      strokeDashoffset={351.86 - (351.86 * score!.percentage / 100)}
                      strokeLinecap="round" 
                      strokeWidth="12"
                    ></circle>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">{score!.percentage}%</span>
                    <span className="text-xs font-bold text-text-secondary-light uppercase tracking-wider">Score</span>
                  </div>
                </div>
                <div className="text-center md:text-left flex-1">
                  <h1 className="text-2xl sm:text-3xl font-bold mb-2">Practice Set Completed!</h1>
                  <p className="text-text-secondary-light dark:text-text-secondary-dark mb-6">
                    {score!.percentage >= 80 ? 'Excellent work! You\'ve mastered this topic.' : score!.percentage >= 50 ? 'Good effort! Review the explanations to improve.' : 'Keep practicing! Review the concepts and try again.'}
                  </p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-3">
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 font-bold text-sm">
                      <span className="material-symbols-outlined text-[20px]">check_circle</span>
                      <span>{score!.correct} Correct</span>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 font-bold text-sm">
                      <span className="material-symbols-outlined text-[20px]">cancel</span>
                      <span>{score!.total - score!.correct} Incorrect</span>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-bold text-sm">
                      <span className="material-symbols-outlined text-[20px]">schedule</span>
                      <span>{formatTime(submittedAt)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Questions with Results */}
              {questionSet.questions.map((question, index) => {
                const typeInfo = getQuestionTypeInfo(question.type || 'mcq');
                const result = getQuestionResult(question.id);

                return (
                  <div
                    key={question.id}
                    id={`q${index + 1}`}
                    className="bg-surface-light dark:bg-surface-dark rounded-xl sm:rounded-2xl p-6 shadow-soft border border-gray-100 dark:border-gray-800 relative overflow-hidden"
                  >
                    <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${result.isCorrect ? 'bg-success' : 'bg-error'}`}></div>

                    <div className="flex flex-col gap-6">
                      <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
                        <div className="flex items-center gap-3">
                          <span className={`w-8 h-8 rounded-full ${result.isCorrect ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'} flex items-center justify-center text-sm font-bold`}>
                            {index + 1}
                          </span>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${typeInfo.color}`}>
                            <span className="material-symbols-outlined text-[12px]">{typeInfo.icon}</span>
                            {typeInfo.label}
                          </span>
                        </div>
                        <div className={`flex items-center gap-1 ${result.isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'} font-bold text-sm`}>
                          <span className="material-symbols-outlined filled">{result.isCorrect ? 'check_circle' : 'close'}</span>
                          <span>{result.isCorrect ? 'Correct' : 'Incorrect'}</span>
                        </div>
                      </div>

                      <div className="flex flex-col lg:flex-row gap-8">
                        <div className="flex-1">
                          <div className="prose dark:prose-invert max-w-none mb-4">
                            <MarkdownRenderer content={question.question} />
                          </div>

                          {question.codeBlock && (
                            <div className="mb-4">
                              <SyntaxHighlighter
                                style={vscDarkPlus}
                                language={question.codeLanguage || 'javascript'}
                                PreTag="div"
                                customStyle={{ borderRadius: '0.75rem', padding: '1.25rem' }}
                              >
                                {question.codeBlock}
                              </SyntaxHighlighter>
                            </div>
                          )}
                        </div>

                        {/* Answer Options */}
                        <div className="lg:w-1/3 grid grid-cols-1 gap-3">
                          {question.answers.map((option) => {
                            const isUserAnswer = result.userAnswerId === option.id;
                            const isCorrectAnswer = result.correctAnswerId === option.id;
                            const isWrongAnswer = isUserAnswer && !result.isCorrect;

                            return (
                              <div
                                key={option.id}
                                className={`flex items-center p-3 rounded-xl ${
                                  isCorrectAnswer
                                    ? 'border-2 border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10 shadow-sm'
                                    : isWrongAnswer
                                    ? 'border-2 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10'
                                    : 'border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-background-dark opacity-60'
                                }`}
                              >
                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mr-3 ${
                                  isCorrectAnswer
                                    ? 'border-green-500 bg-green-500 text-white'
                                    : isWrongAnswer
                                    ? 'border-red-500 bg-red-500 text-white'
                                    : 'border-gray-300 dark:border-gray-600'
                                }`}>
                                  {isCorrectAnswer && <span className="material-symbols-outlined text-[16px] font-bold">check</span>}
                                  {isWrongAnswer && <span className="material-symbols-outlined text-[16px] font-bold">close</span>}
                                </div>
                                <div className="flex-1">
                                  <div className={`text-sm ${
                                    isCorrectAnswer
                                      ? 'font-bold text-green-900 dark:text-green-100'
                                      : isWrongAnswer
                                      ? 'font-bold text-red-900 dark:text-red-100'
                                      : 'text-gray-500'
                                  }`}>
                                    <MarkdownRenderer content={option.text} />
                                  </div>
                                  {isUserAnswer && (
                                    <span className={`block text-xs mt-1 font-medium ${
                                      isCorrectAnswer ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'
                                    }`}>
                                      Your Answer
                                    </span>
                                  )}
                                  {isCorrectAnswer && !isUserAnswer && (
                                    <span className="block text-xs mt-1 font-medium text-green-700 dark:text-green-300">
                                      Correct Answer
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Explanation - Collapsible */}
                      {question.explanation && (
                        <div className="mt-4">
                          <button
                            onClick={() => toggleExplanation(question.id)}
                            className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                              result.isCorrect
                                ? 'bg-surface-light border-gray-200 dark:bg-surface-dark dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                                : 'bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-800/30 hover:bg-blue-100 dark:hover:bg-blue-900/20'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={`material-symbols-outlined ${
                                result.isCorrect ? 'text-green-500' : 'text-blue-600 dark:text-blue-400'
                              } text-[20px]`}>
                                {result.isCorrect ? 'check' : 'lightbulb'}
                              </span>
                              <span className={`font-bold text-sm ${
                                result.isCorrect
                                  ? 'text-text-main-light dark:text-text-main-dark'
                                  : 'text-blue-900 dark:text-blue-100'
                              }`}>
                                {result.isCorrect ? 'Correct!' : 'View Explanation'}
                              </span>
                            </div>
                            <span className={`material-symbols-outlined transition-transform ${
                              expandedExplanations.has(question.id) ? 'rotate-180' : ''
                            }`}>
                              expand_more
                            </span>
                          </button>
                          
                          {expandedExplanations.has(question.id) && (
                            <div className={`mt-2 p-4 rounded-xl border ${
                              result.isCorrect
                                ? 'bg-surface-light border-gray-200 dark:bg-surface-dark dark:border-gray-700'
                                : 'bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-800/30'
                            }`}>
                              <div className={`text-sm leading-relaxed ${
                                result.isCorrect
                                  ? 'text-text-secondary-light dark:text-text-secondary-dark'
                                  : 'text-blue-800 dark:text-blue-200'
                              }`}>
                                <MarkdownRenderer content={question.explanation} />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Action Bar */}
              <div className="sticky bottom-4 z-40 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="hidden sm:flex items-center gap-2 text-sm text-text-secondary-light dark:text-text-secondary-dark">
                  <span className="material-symbols-outlined text-yellow-500">emoji_events</span>
                  <span>You're on a 5 day streak!</span>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    onClick={handleRetake}
                    className="flex-1 sm:flex-none py-3 px-6 rounded-xl font-bold text-text-secondary-light dark:text-text-secondary-dark hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    Retake Quiz
                  </button>
                  <button
                    onClick={() => navigate('/question-sets')}
                    className="flex-1 sm:flex-none group flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-background-dark text-base font-bold px-8 py-3 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 active:scale-95 transition-all duration-200"
                  >
                    <span>Continue Learning</span>
                    <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="hidden lg:block w-80 flex-shrink-0">
              <div className="sticky top-28 space-y-6">
                <div className="bg-surface-light dark:bg-surface-dark rounded-2xl p-6 shadow-soft border border-gray-100 dark:border-gray-800">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-lg">Results Overview</h3>
                  </div>

                  {/* Question Grid */}
                  <div className="grid grid-cols-5 gap-2 mb-6">
                    {questionSet.questions.map((q, idx) => {
                      const result = getQuestionResult(q.id);
                      return (
                        <a
                          key={q.id}
                          href={`#q${idx + 1}`}
                          className={`aspect-square rounded-xl flex items-center justify-center text-sm font-bold transition-all ${
                            result.isCorrect
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:border hover:border-green-400'
                              : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:border hover:border-red-400'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {result.isCorrect ? 'check' : 'close'}
                          </span>
                        </a>
                      );
                    })}
                  </div>

                  {/* Statistics */}
                  <div className="space-y-3 pt-6 border-t border-gray-100 dark:border-gray-800">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                        <span className="text-text-secondary-light">Correct</span>
                      </div>
                      <span className="font-mono font-bold">{score!.correct}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                        <span className="text-text-secondary-light">Incorrect</span>
                      </div>
                      <span className="font-mono font-bold">{score!.total - score!.correct}</span>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </main>

        {/* Footer */}
        <footer className="w-full bg-white dark:bg-surface-dark border-t border-gray-100 dark:border-gray-800 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left">
            <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
              © 2023 CS Master Academy. All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    );
  }

  // Practice View
  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-text-main-light dark:text-text-main-dark min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-surface-light/90 dark:bg-surface-dark/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-20 flex items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[24px]">terminal</span>
              </div>
              <div className="hidden sm:block">
                <h2 className="text-lg font-bold leading-tight">{questionSet.title}</h2>
                <p className="text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark">
                  Practice Set • {questionSet.program.join(', ')}
                </p>
              </div>
            </div>

            <div className="flex-1 max-w-lg flex flex-col justify-center items-center gap-1.5">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-orange-500 font-bold text-sm bg-orange-50 dark:bg-orange-900/20 px-3 py-1 rounded-full border border-orange-100 dark:border-orange-800/30">
                  <span className="material-symbols-outlined text-[18px] filled">local_fire_department</span>
                  <span>5 Streak</span>
                </div>
                <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-bold text-sm bg-blue-50 dark:bg-blue-900/20 px-3 py-1 rounded-full border border-blue-100 dark:border-blue-800/30">
                  <span className="material-symbols-outlined text-[18px]">assignment</span>
                  <span>{answeredCount} / {totalQuestions} Answered</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-1 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-full text-sm font-semibold">
                <span className="material-symbols-outlined text-yellow-500 filled text-[20px]">star</span>
                <span>350 XP</span>
              </div>
              <button
                onClick={() => navigate('/question-sets')}
                className="px-4 h-10 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 text-sm font-bold rounded-full transition-colors flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
                <span className="hidden sm:inline">Exit</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 items-start">
          {/* Questions */}
          <div className="flex-1 min-w-0 flex flex-col gap-8">
            <div className="flex justify-between items-end pb-2 border-b border-gray-200 dark:border-gray-800">
              <div>
                <h1 className="text-2xl font-bold">Review Questions</h1>
                <p className="text-text-secondary-light dark:text-text-secondary-dark mt-1">
                  Answer all questions to complete the practice set.
                </p>
              </div>
              <div className="text-sm font-medium text-text-secondary-light">
                Time elapsed: {formatTime(elapsedTime)}
              </div>
            </div>

            {questionSet.questions.map((question, index) => {
              const typeInfo = getQuestionTypeInfo(question.type || 'mcq');
              const isCurrentAnswered = isAnswered(question.id);
              const isFlagged = flaggedQuestions.has(question.id);

              return (
                <div
                  key={question.id}
                  id={`q${index + 1}`}
                  className="bg-surface-light dark:bg-surface-dark rounded-xl sm:rounded-2xl p-6 shadow-soft border border-gray-100 dark:border-gray-800 relative overflow-hidden"
                >
                  <div
                    className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                      isCurrentAnswered ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                  ></div>

                  <div className="flex flex-col gap-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <span className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-sm font-bold text-gray-500 dark:text-gray-400 mt-1">
                          {index + 1}
                        </span>
                        <div className="flex-1">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide mb-2 ${typeInfo.color}`}>
                            <span className="material-symbols-outlined text-[12px]">{typeInfo.icon}</span>
                            {typeInfo.label}
                          </span>
                          <div className="prose dark:prose-invert max-w-none">
                            <MarkdownRenderer content={question.question} />
                          </div>

                          {/* Code Block - Only shown if question has a separate code block */}
                          {question.codeBlock && (
                            <div className="mt-4">
                              <div className="text-xs font-bold text-text-secondary-light dark:text-text-secondary-dark mb-2 ml-1 uppercase tracking-wider">
                                Code Example
                              </div>
                              <SyntaxHighlighter
                                style={vscDarkPlus}
                                language={question.codeLanguage || 'javascript'}
                                PreTag="div"
                                customStyle={{ borderRadius: '0.75rem', padding: '1rem' }}
                              >
                                {question.codeBlock}
                              </SyntaxHighlighter>
                            </div>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => toggleFlag(question.id)}
                        className={`p-2 rounded-full transition-colors ${
                          isFlagged
                            ? 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 hover:bg-yellow-100 dark:hover:bg-yellow-900/30'
                            : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                      >
                        <span className={`material-symbols-outlined text-[20px] ${isFlagged ? 'filled' : ''}`}>
                          flag
                        </span>
                      </button>
                    </div>

                    {/* Answer Options */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 ml-11">
                      {question.answers.map((option) => {
                        const isSelected = answers.find(a => a.questionId === question.id)?.selectedOptionId === option.id;
                        return (
                          <label key={option.id} className="group relative cursor-pointer select-none">
                            <input
                              type="radio"
                              name={`question_${question.id}`}
                              value={option.id}
                              checked={isSelected}
                              onChange={() => handleAnswerChange(question.id, option.id)}
                              className="peer sr-only"
                            />
                            <div className="h-full flex items-center p-4 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-background-light dark:bg-background-dark/50 hover:bg-white dark:hover:bg-surface-dark hover:border-primary/50 transition-all duration-200 peer-checked:border-primary peer-checked:bg-primary/5 dark:peer-checked:bg-primary/10">
                              <div className="w-5 h-5 rounded-full border-2 border-gray-400 dark:border-gray-500 flex-shrink-0 mr-3 peer-checked:border-primary peer-checked:bg-primary peer-checked:ring-2 peer-checked:ring-offset-2 peer-checked:ring-offset-white dark:peer-checked:ring-offset-surface-dark"></div>
                              <div className="text-sm font-medium">
                                <MarkdownRenderer content={option.text} />
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Action Bar */}
            <div className="sticky bottom-4 z-40 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm text-text-secondary-light dark:text-text-secondary-dark">
                <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></span>
                <span>{pendingCount} questions pending review</span>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={handleSaveForLater}
                  className="flex-1 sm:flex-none py-3 px-6 rounded-xl font-bold text-text-secondary-light dark:text-text-secondary-dark hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  Save for later
                </button>
                <button
                  onClick={handleSubmit}
                  className="flex-1 sm:flex-none group flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-background-dark text-base font-bold px-8 py-3 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 active:scale-95 transition-all duration-200"
                >
                  <span>Submit All</span>
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">
                    check_circle
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="hidden lg:block w-80 flex-shrink-0">
            <div className="sticky top-28 space-y-6">
              <div className="bg-surface-light dark:bg-surface-dark rounded-2xl p-6 shadow-soft border border-gray-100 dark:border-gray-800">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-lg">Question Overview</h3>
                  <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-md">
                    {questionSet.program[0]}
                  </span>
                </div>

                {/* Question Grid */}
                <div className="grid grid-cols-5 gap-2 mb-6">
                  {questionSet.questions.map((q, idx) => {
                    const status = getQuestionStatus(q.id);
                    return (
                      <a
                        key={q.id}
                        href={`#q${idx + 1}`}
                        className={`aspect-square rounded-xl flex items-center justify-center text-sm font-bold hover:scale-105 transition-transform ${
                          status === 'answered'
                            ? 'bg-primary text-background-dark shadow-sm'
                            : status === 'flagged'
                            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 border-2 border-yellow-400'
                            : 'bg-white dark:bg-surface-dark border-2 border-gray-200 dark:border-gray-700 text-gray-500 hover:border-primary/50'
                        }`}
                      >
                        {status === 'answered' ? (
                          <span className="material-symbols-outlined text-[18px]">check</span>
                        ) : (
                          idx + 1
                        )}
                      </a>
                    );
                  })}
                </div>

                {/* Statistics */}
                <div className="space-y-3 pt-6 border-t border-gray-100 dark:border-gray-800">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-primary"></span>
                      <span className="text-text-secondary-light">Answered</span>
                    </div>
                    <span className="font-mono font-bold">{answeredCount}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-yellow-400"></span>
                      <span className="text-text-secondary-light">Flagged</span>
                    </div>
                    <span className="font-mono font-bold">{flaggedQuestions.size}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full border-2 border-gray-300 dark:border-gray-600"></span>
                      <span className="text-text-secondary-light">Pending</span>
                    </div>
                    <span className="font-mono font-bold">{pendingCount}</span>
                  </div>
                </div>
              </div>

              {/* Pro Tip */}
              <div className="bg-blue-50 dark:bg-blue-900/10 rounded-2xl p-5 border border-blue-100 dark:border-blue-800/30 flex gap-4 items-start">
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-800/50 flex items-center justify-center shrink-0 text-blue-600 dark:text-blue-400">
                  <span className="material-symbols-outlined text-[20px]">lightbulb</span>
                </div>
                <div>
                  <h4 className="font-bold text-sm text-blue-900 dark:text-blue-100 mb-1">Pro Tip</h4>
                  <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                    Review the loop conditions carefully. Off-by-one errors are common!
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full bg-white dark:bg-surface-dark border-t border-gray-100 dark:border-gray-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left">
          <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
            © 2023 CS Master Academy. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
