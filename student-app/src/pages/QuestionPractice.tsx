import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { questionSetsAPI } from '../services/api';
import type { QuestionSet } from '../types';
import ReactMarkdown from 'react-markdown';

interface Answer {
  questionId: string;
  selectedOptionId: string;
}

export default function QuestionPractice() {
  const navigate = useNavigate();
  const { setId } = useParams<{ setId: string }>();
  const [questionSet, setQuestionSet] = useState<QuestionSet | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set());
  const [elapsedTime, setElapsedTime] = useState(0);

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
    // TODO: Submit answers to backend
    alert('Submit functionality coming soon!');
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
              const typeInfo = getQuestionTypeInfo(question.type);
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
                            <ReactMarkdown>{question.question}</ReactMarkdown>
                          </div>

                          {/* Code Block */}
                          {question.codeBlock && (
                            <div className="bg-code-bg rounded-lg p-4 border border-gray-700 shadow-inner overflow-x-auto mt-4">
                              <pre className="font-mono text-sm leading-relaxed text-gray-300">
                                {question.codeBlock}
                              </pre>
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
                              <span className="font-medium">{option.text}</span>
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
