import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import CodeBlock from '../../components/blocks/CodeBlock';
import type { ContentBlock } from '../../types';

interface Option {
  id: string;
  text: string;
  isCorrect: boolean;
}

interface Question {
  _id: string;
  questionText: string;
  codeBlock?: string;
  codeLanguage?: string;
  options: Option[];
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'mcq' | 'code-output' | 'short-answer' | 'multiple-choice';
  tags: string[];
}

interface QuestionSet {
  _id: string;
  title: string;
  description: string;
  course: string;
  program: string[];
  questions: Question[];
  status: 'draft' | 'published';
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
            <div className="not-prose text-sm my-4">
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
            <code className={`${className} bg-gray-100 dark:bg-gray-800 text-pink-500 rounded px-1.5 py-0.5 font-mono text-sm`} {...props}>
              {children}
            </code>
          );
        },
        // Force links to open in new tabs and look styled
        a: ({ node, ...props }) => (
          <a target="_blank" rel="noopener noreferrer" className="text-primary hover:underline" {...props} />
        ),
        // Style tables properly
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
        // Style lists
        ul: ({ node, ...props }) => (
          <ul className="list-disc list-inside my-2 space-y-1" {...props} />
        ),
        ol: ({ node, ...props }) => (
          <ol className="list-decimal list-inside my-2 space-y-1" {...props} />
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
};

export default function QuestionSetEditor() {
  const navigate = useNavigate();
  const { setId } = useParams<{ setId: string }>();
  const isCreateMode = !setId || setId === 'new';
  
  const [questionSet, setQuestionSet] = useState<QuestionSet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [includeCode, setIncludeCode] = useState(true);
  const [questionTextMode, setQuestionTextMode] = useState<'write' | 'preview'>('write');
  const [optionsMode, setOptionsMode] = useState<'write' | 'preview'>('write');
  const [explanationMode, setExplanationMode] = useState<'write' | 'preview'>('write');
  const [newTopic, setNewTopic] = useState('');
  const questionTextRef = useRef<HTMLTextAreaElement>(null);
  const explanationRef = useRef<HTMLTextAreaElement>(null);

  // Initialize or fetch question set on mount
  useEffect(() => {
    const initializeQuestionSet = async () => {
      try {
        setLoading(true);
        
        if (isCreateMode) {
          // Create new empty question set
          const newQuestionSet: QuestionSet = {
            _id: 'temp-' + Date.now(),
            title: 'New Question Set',
            description: '',
            course: '',
            program: [],
            status: 'draft',
            questions: [
              {
                _id: 'q-1',
                questionText: '',
                type: 'mcq',
                options: [
                  { id: 'opt-1', text: '', isCorrect: false },
                  { id: 'opt-2', text: '', isCorrect: false },
                  { id: 'opt-3', text: '', isCorrect: false },
                  { id: 'opt-4', text: '', isCorrect: false },
                ],
                explanation: '',
                difficulty: 'medium',
                tags: [],
              },
            ],
          };
          setQuestionSet(newQuestionSet);
          setSelectedQuestionId('q-1');
          setError(null);
        } else {
          // Fetch existing question set
          const token = localStorage.getItem('authToken');
          const response = await fetch(`http://localhost:3001/api/question-sets/${setId}`, {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            throw new Error('Failed to fetch question set');
          }

          const result = await response.json();
          const backendData = result.data || result;
          
          // Transform backend data to frontend format
          const transformedData: QuestionSet = {
            _id: backendData._id,
            title: backendData.title,
            description: backendData.description || '',
            course: backendData.course || '',
            program: backendData.program || [],
            status: backendData.status || 'draft',
            questions: backendData.questions.map((q: any) => ({
              _id: q.id || q._id,
              questionText: q.question || q.questionText,
              type: q.type || 'mcq',
              codeBlock: q.codeBlock,
              codeLanguage: q.codeLanguage,
              options: q.answers?.map((a: any) => ({
                id: a.id,
                text: a.text,
                isCorrect: a.isCorrect,
              })) || q.options || [],
              explanation: q.explanation || '',
              difficulty: q.difficulty || 'medium',
              tags: q.tags || [],
            })),
          };
          
          setQuestionSet(transformedData);
          setSelectedQuestionId(transformedData.questions[0]?._id || null);
          setError(null);
        }
      } catch (err) {
        console.error('Error initializing question set:', err);
        setError(err instanceof Error ? err.message : 'Failed to load question set');
      } finally {
        setLoading(false);
      }
    };

    initializeQuestionSet();
  }, [setId, isCreateMode]);

  const currentQuestion = questionSet?.questions.find((q) => q._id === selectedQuestionId);

  const handleTitleChange = (newTitle: string) => {
    if (questionSet) {
      setQuestionSet({ ...questionSet, title: newTitle });
      setHasUnsavedChanges(true);
    }
  };

  const handleQuestionTextChange = (text: string) => {
    if (currentQuestion) {
      const updatedQuestions = questionSet!.questions.map((q) =>
        q._id === currentQuestion._id ? { ...q, questionText: text } : q
      );
      setQuestionSet({ ...questionSet!, questions: updatedQuestions });
      setHasUnsavedChanges(true);
    }
  };

  const handleOptionChange = (optionId: string, text: string) => {
    if (currentQuestion) {
      const updatedQuestions = questionSet!.questions.map((q) =>
        q._id === currentQuestion._id
          ? {
              ...q,
              options: q.options.map((opt) =>
                opt.id === optionId ? { ...opt, text } : opt
              ),
            }
          : q
      );
      setQuestionSet({ ...questionSet!, questions: updatedQuestions });
      setHasUnsavedChanges(true);
    }
  };

  const handleCorrectAnswerChange = (optionId: string) => {
    if (currentQuestion) {
      const updatedQuestions = questionSet!.questions.map((q) =>
        q._id === currentQuestion._id
          ? {
              ...q,
              options: q.options.map((opt) =>
                opt.id === optionId ? { ...opt, isCorrect: true } : { ...opt, isCorrect: false }
              ),
            }
          : q
      );
      setQuestionSet({ ...questionSet!, questions: updatedQuestions });
      setHasUnsavedChanges(true);
    }
  };

  const handleExplanationChange = (text: string) => {
    if (currentQuestion) {
      const updatedQuestions = questionSet!.questions.map((q) =>
        q._id === currentQuestion._id ? { ...q, explanation: text } : q
      );
      setQuestionSet({ ...questionSet!, questions: updatedQuestions });
      setHasUnsavedChanges(true);
    }
  };

  const handleDifficultyChange = (difficulty: 'easy' | 'medium' | 'hard') => {
    if (currentQuestion) {
      const updatedQuestions = questionSet!.questions.map((q) =>
        q._id === currentQuestion._id ? { ...q, difficulty } : q
      );
      setQuestionSet({ ...questionSet!, questions: updatedQuestions });
      setHasUnsavedChanges(true);
    }
  };

  const handleAddQuestion = () => {
    if (questionSet) {
      const newQuestion: Question = {
        _id: 'q-' + Date.now(),
        questionText: '',
        type: 'mcq',
        options: [
          { id: 'opt-1', text: '', isCorrect: false },
          { id: 'opt-2', text: '', isCorrect: false },
          { id: 'opt-3', text: '', isCorrect: false },
          { id: 'opt-4', text: '', isCorrect: false },
        ],
        explanation: '',
        difficulty: 'medium',
        tags: [],
      };
      setQuestionSet({ ...questionSet, questions: [...questionSet.questions, newQuestion] });
      setSelectedQuestionId(newQuestion._id);
      setHasUnsavedChanges(true);
    }
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (questionSet && questionSet.questions.length > 1) {
      if (confirm('Delete this question?')) {
        const updatedQuestions = questionSet.questions.filter((q) => q._id !== questionId);
        setQuestionSet({ ...questionSet, questions: updatedQuestions });
        if (selectedQuestionId === questionId) {
          setSelectedQuestionId(updatedQuestions[0]._id);
        }
        setHasUnsavedChanges(true);
      }
    } else {
      alert('Cannot delete the last question.');
    }
  };

  const handleDeleteOption = (optionId: string) => {
    if (currentQuestion && currentQuestion.options.length > 2) {
      const updatedQuestions = questionSet!.questions.map((q) =>
        q._id === currentQuestion._id
          ? { ...q, options: q.options.filter((opt) => opt.id !== optionId) }
          : q
      );
      setQuestionSet({ ...questionSet!, questions: updatedQuestions });
      setHasUnsavedChanges(true);
    } else {
      alert('Must have at least 2 options.');
    }
  };

  const handleAddOption = () => {
    if (currentQuestion) {
      const newOption = { id: 'opt-' + Date.now(), text: '', isCorrect: false };
      const updatedQuestions = questionSet!.questions.map((q) =>
        q._id === currentQuestion._id
          ? { ...q, options: [...q.options, newOption] }
          : q
      );
      setQuestionSet({ ...questionSet!, questions: updatedQuestions });
      setHasUnsavedChanges(true);
    }
  };

  const handleToggleProgram = (program: string) => {
    if (questionSet) {
      setQuestionSet({
        ...questionSet,
        program: questionSet.program.includes(program)
          ? questionSet.program.filter((p) => p !== program)
          : [...questionSet.program, program],
      });
      setHasUnsavedChanges(true);
    }
  };

  const handleDescriptionChange = (description: string) => {
    if (questionSet) {
      setQuestionSet({ ...questionSet, description });
      setHasUnsavedChanges(true);
    }
  };

  const handleAddTopic = () => {
    if (currentQuestion && newTopic.trim()) {
      const updatedQuestions = questionSet!.questions.map((q) =>
        q._id === currentQuestion._id
          ? { ...q, tags: [...q.tags, newTopic.trim()] }
          : q
      );
      setQuestionSet({ ...questionSet!, questions: updatedQuestions });
      setNewTopic('');
      setHasUnsavedChanges(true);
    }
  };


  const insertMarkdown = (syntax: 'bold' | 'italic' | 'code' | 'link' | 'list', ref: React.RefObject<HTMLTextAreaElement>) => {
    const textarea = ref.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    const beforeText = textarea.value.substring(0, start);
    const afterText = textarea.value.substring(end);

    let newText = '';
    let cursorOffset = 0;

    switch (syntax) {
      case 'bold':
        newText = `**${selectedText || 'bold text'}**`;
        cursorOffset = selectedText ? newText.length : 2;
        break;
      case 'italic':
        newText = `*${selectedText || 'italic text'}*`;
        cursorOffset = selectedText ? newText.length : 1;
        break;
      case 'code':
        // If multiple lines or a newline is selected, wrap in triple backticks
        if (selectedText.includes('\n')) {
          newText = `\n\`\`\`java\n${selectedText || 'code block'}\n\`\`\`\n`;
          cursorOffset = selectedText ? newText.length - 5 : 8; // Adjust cursor position inside block
        } else {
          newText = `\`${selectedText || 'code'}\``;
          cursorOffset = selectedText ? newText.length : 1;
        }
        break;
      case 'link':
        newText = `[${selectedText || 'link text'}](url)`;
        cursorOffset = selectedText ? newText.length - 4 : 1;
        break;
      case 'list':
        newText = `\n- ${selectedText || 'list item'}`;
        cursorOffset = selectedText ? newText.length : 2;
        break;
    }

    const fullText = beforeText + newText + afterText;
    
    if (ref === questionTextRef) {
      handleQuestionTextChange(fullText);
    } else if (ref === explanationRef) {
      handleExplanationChange(fullText);
    }

    // Set cursor position after update
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + cursorOffset, start + cursorOffset);
    }, 0);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const token = localStorage.getItem('authToken');

      // Transform frontend data to backend format
      const backendData = {
        title: questionSet!.title,
        description: questionSet!.description,
        course: questionSet!.course,
        program: questionSet!.program,
        status: questionSet!.status,
        questions: questionSet!.questions.map((q) => ({
          id: q._id,
          question: q.questionText,
          type: q.type,
          codeBlock: q.codeBlock,
          codeLanguage: q.codeLanguage,
          answers: q.options.map((opt) => ({
            id: opt.id,
            text: opt.text,
            isCorrect: opt.isCorrect,
          })),
          explanation: q.explanation,
          difficulty: q.difficulty,
          tags: q.tags,
        })),
      };

      let response;
      if (isCreateMode) {
        // Create new question set
        response = await fetch('http://localhost:3001/api/question-sets', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(backendData),
        });
      } else {
        // Update existing question set
        response = await fetch(`http://localhost:3001/api/question-sets/${setId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(backendData),
        });
      }

      if (!response.ok) {
        throw new Error('Failed to save question set');
      }

      const result = await response.json();
      setHasUnsavedChanges(false);
      
      if (isCreateMode) {
        // Navigate to edit mode after creating
        alert('Question set created successfully!');
        navigate(`/admin/question-sets/${result.data._id}/edit`);
      } else {
        alert('Question set saved successfully!');
      }
    } catch (err) {
      console.error('Error saving question set:', err);
      alert('Failed to save question set. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    if (hasUnsavedChanges && !confirm('Discard unsaved changes?')) {
      return;
    }
    navigate('/admin/question-sets');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
          <p className="text-slate-600 text-sm font-medium">Loading question set...</p>
        </div>
      </div>
    );
  }

  if (error || !questionSet) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="material-symbols-outlined text-6xl text-red-500">error</span>
          <p className="text-slate-600 text-lg font-medium">{error || 'Question set not found'}</p>
          <button
            onClick={() => navigate('/admin/question-sets')}
            className="mt-4 px-6 py-2 bg-primary text-slate-900 font-bold rounded-lg hover:bg-primary-hover transition-colors"
          >
            Back to Question Sets
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-text-main dark:text-gray-100 min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between whitespace-nowrap border-b border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark px-4 py-3 md:px-10 shadow-sm transition-colors duration-200">
        <div className="flex items-center gap-4">
          <div className="size-8 flex items-center justify-center rounded-lg bg-primary/20 text-green-800 dark:text-green-400">
            <span className="material-symbols-outlined">layers</span>
          </div>
          <h2 className="text-text-main dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
            Bulk Admin Portal
          </h2>
        </div>
        <div className="flex items-center gap-3 md:gap-4">
          <button
            onClick={handleDiscard}
            className="flex h-10 items-center justify-center overflow-hidden rounded-full bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark px-4 text-sm font-bold leading-normal text-text-main dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <span className="truncate">Discard Set</span>
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || !hasUnsavedChanges}
            className="flex h-10 items-center justify-center gap-2 overflow-hidden rounded-full bg-primary hover:bg-primary-hover px-6 text-text-main text-sm font-bold leading-normal transition-colors shadow-md shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[20px]">save_as</span>
            <span className="truncate">{isSaving ? 'Saving...' : 'Save Question Set'}</span>
          </button>
          <div className="ml-2 hidden sm:block bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 border-2 border-primary/20" style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCezFuqtrvrJqKN1Bte1gF-0Vx4JIUf3KfqS0Ate6OzLSreJkbVcU9Ij2mL0ca0pwai4O91nxfML338hytvxn99mAVtPyGIhlkv1-q6rsTeCdoQTPAlw_tmV1WE8oLMHjYtd9_8Pnhk7UI6oKP9IkbX1RvNPzKKVtktupJUWk0BscdA8xoUvvFWDrP0T-47sHIEzY7bdk2Sk6Qr0FrS-7Xr1PrwDvjROs95LR7DLEUoZaTpt1PcMswUTpxRR352Nq_YpwN30E4iETx1")'}}></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto p-4 md:p-8 lg:p-10">
        <div className="mb-8 flex flex-col gap-3">
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="flex items-center gap-2 text-text-secondary dark:text-gray-400 text-sm font-medium mb-1 hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Back to Dashboard</span>
          </button>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-text-main dark:text-white text-3xl md:text-4xl font-black leading-tight tracking-[-0.033em]">
                {isCreateMode ? 'Create Question Set' : 'Edit Question Set'}
              </h1>
              <p className="text-text-secondary dark:text-gray-400 text-base font-normal max-w-2xl mt-2">
                Manage multiple questions for a single curriculum module. Questions are auto-saved as drafts.
              </p>
            </div>
            {hasUnsavedChanges && (
              <div className="flex items-center gap-2 text-sm font-bold text-text-secondary bg-white dark:bg-surface-dark px-4 py-2 rounded-xl border border-border-light dark:border-border-dark shadow-sm">
                <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse"></span>
                Unsaved Changes
              </div>
            )}
          </div>
        </div>

        {/* Question Set Title and Description */}
        <div className="mb-10 max-w-4xl space-y-6">
          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2 ml-1">
              Question Set Name
            </label>
            <div className="relative">
              <input
                type="text"
                value={questionSet.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full rounded-2xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark p-4 text-xl font-bold text-text-main dark:text-white focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-text-secondary/60 shadow-sm transition-all"
                placeholder="e.g. Java Fundamentals: Week 1 Quiz"
              />
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-text-secondary/30">edit</span>
              </div>
            </div>
            <p className="mt-2 ml-1 text-sm text-text-secondary dark:text-gray-400 font-medium">
              This title will be displayed in the admin dashboard and curriculum views.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2 ml-1">
              Description
            </label>
            <textarea
              value={questionSet.description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              className="w-full rounded-2xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark p-4 text-sm text-text-main dark:text-white focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-text-secondary/60 shadow-sm transition-all resize-none"
              placeholder="Brief description of what this question set covers..."
              rows={3}
            />
            <p className="mt-2 ml-1 text-sm text-text-secondary dark:text-gray-400 font-medium">
              Help students understand the scope and topics covered in this set.
            </p>
          </div>
        </div>

        {/* Questions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Questions Sidebar */}
          <div className="lg:col-span-3 flex flex-col gap-6 sticky top-24">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-bold text-lg text-text-secondary uppercase tracking-wider">Questions</h3>
              <span className="text-xs font-bold bg-primary text-text-main px-2 py-0.5 rounded-md">
                {questionSet.questions.length} Items
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {questionSet.questions.map((question, index) => {
                const hasCorrectAnswer = question.options.some(opt => opt.isCorrect);
                const isActive = selectedQuestionId === question._id;
                return (
                  <button
                    key={question._id}
                    onClick={() => setSelectedQuestionId(question._id)}
                    className={`text-left group relative p-4 rounded-2xl transition-all ${
                      isActive
                        ? 'bg-surface-light dark:bg-surface-dark border-2 border-primary shadow-lg shadow-primary/10 z-10'
                        : 'bg-surface-light/50 dark:bg-surface-dark/40 border-2 border-transparent hover:bg-surface-light hover:border-border-light dark:hover:border-border-dark'
                    }`}
                  >
                    {isActive && (
                      <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-3 h-10 bg-primary rounded-l-lg"></div>
                    )}
                    <div className="flex justify-between items-start mb-2">
                      <span className={`font-bold ${isActive ? 'text-text-main dark:text-white' : 'text-text-secondary dark:text-gray-400 group-hover:text-text-main dark:group-hover:text-white'} transition-colors`}>
                        Question {index + 1}
                      </span>
                      <span
                        className={`material-symbols-outlined text-[20px] filled ${
                          isActive ? 'text-primary' : !hasCorrectAnswer ? 'text-amber-500' : 'text-green-500'
                        }`}
                        title={!hasCorrectAnswer ? 'Missing Correct Answer' : ''}
                      >
                        {isActive ? 'edit' : !hasCorrectAnswer ? 'warning' : 'check_circle'}
                      </span>
                    </div>
                    <p className={`text-xs ${isActive ? 'text-text-secondary' : 'text-text-secondary/70'} line-clamp-2 leading-relaxed`}>
                      {question.questionText || 'No question text yet...'}
                    </p>
                    <div className={`mt-3 flex items-center gap-2 ${isActive ? '' : 'opacity-60'}`}>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary bg-background-light dark:bg-black/20 px-2 py-1 rounded">
                        {question.type === 'mcq' ? 'MCQ' : question.codeBlock ? 'Code' : 'Theory'}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary bg-background-light dark:bg-black/20 px-2 py-1 rounded">
                        {question.difficulty}
                      </span>
                    </div>
                  </button>
                );
              })}
              <button
                onClick={handleAddQuestion}
                className="flex items-center justify-center gap-2 p-4 mt-2 rounded-2xl border-2 border-dashed border-border-light dark:border-border-dark text-text-secondary hover:text-primary hover:border-primary hover:bg-primary/5 transition-all group"
              >
                <span className="material-symbols-outlined group-hover:scale-110 transition-transform">add_circle</span>
                <span className="font-bold text-sm">Add Another Question</span>
              </button>
            </div>
          </div>

          {/* Editor Area */}
          {currentQuestion && (
            <div className="lg:col-span-9 bg-background-light dark:bg-background-dark/50 rounded-[2.5rem] lg:p-1">
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 flex flex-col gap-6">
                  {/* Question Header */}
                  <div className="flex items-center justify-between bg-surface-light dark:bg-surface-dark p-4 px-6 rounded-2xl border border-border-light dark:border-border-dark shadow-sm">
                    <span className="font-bold text-lg dark:text-white">Editing Question {questionSet.questions.findIndex((q) => q._id === currentQuestion._id) + 1}</span>
                    <button
                      onClick={() => handleDeleteQuestion(currentQuestion._id)}
                      className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-bold"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                      Delete
                    </button>
                  </div>

                  {/* Question Text */}
                  <div className="bg-surface-light dark:bg-surface-dark rounded-[2rem] p-6 md:p-8 shadow-sm border border-border-light dark:border-border-dark flex flex-col gap-2">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex flex-col">
                        <span className="text-lg font-bold text-text-main dark:text-white">Question Text</span>
                        <span className="text-[10px] uppercase font-bold text-text-secondary mt-0.5">Supports Markdown</span>
                      </div>
                      <div className="flex items-center gap-1 bg-background-light dark:bg-black/20 p-1 rounded-lg">
                        <button
                          onClick={() => setQuestionTextMode('write')}
                          className={`px-3 py-1 text-xs font-${questionTextMode === 'write' ? 'bold bg-white dark:bg-surface-dark shadow-sm' : 'medium text-text-secondary hover:text-text-main hover:bg-white/50 dark:hover:bg-surface-dark/50'} rounded-md text-primary transition-all`}
                        >
                          Write
                        </button>
                        <button
                          onClick={() => setQuestionTextMode('preview')}
                          className={`px-3 py-1 text-xs font-${questionTextMode === 'preview' ? 'bold bg-white dark:bg-surface-dark shadow-sm' : 'medium text-text-secondary hover:text-text-main'} transition-colors rounded-md`}
                        >
                          Preview
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-1 px-1">
                        <button
                          onClick={() => insertMarkdown('bold', questionTextRef)}
                          className="p-1.5 text-text-secondary hover:text-primary hover:bg-primary/10 rounded transition-colors"
                          title="Bold **text**"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[20px]">format_bold</span>
                        </button>
                        <button
                          onClick={() => insertMarkdown('italic', questionTextRef)}
                          className="p-1.5 text-text-secondary hover:text-primary hover:bg-primary/10 rounded transition-colors"
                          title="Italic *text*"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[20px]">format_italic</span>
                        </button>
                        <button
                          onClick={() => insertMarkdown('code', questionTextRef)}
                          className="p-1.5 text-text-secondary hover:text-primary hover:bg-primary/10 rounded transition-colors"
                          title="Code `code` or ```block```"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[20px]">code</span>
                        </button>
                        <div className="w-px h-5 bg-border-light dark:border-border-dark mx-1"></div>
                        <button
                          onClick={() => insertMarkdown('link', questionTextRef)}
                          className="p-1.5 text-text-secondary hover:text-primary hover:bg-primary/10 rounded transition-colors"
                          title="Link [text](url)"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[20px]">link</span>
                        </button>
                        <button
                          onClick={() => insertMarkdown('list', questionTextRef)}
                          className="p-1.5 text-text-secondary hover:text-primary hover:bg-primary/10 rounded transition-colors"
                          title="List - item"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[20px]">list</span>
                        </button>
                        <div className="flex-1"></div>
                        <a href="https://www.markdownguide.org/basic-syntax/" target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-primary hover:underline flex items-center gap-1 opacity-80 hover:opacity-100">
                          <span className="material-symbols-outlined text-[16px]">markdown</span>
                          MD Guide
                        </a>
                      </div>
                      {questionTextMode === 'write' ? (
                        <textarea
                          ref={questionTextRef}
                          value={currentQuestion.questionText}
                          onChange={(e) => handleQuestionTextChange(e.target.value)}
                          className="w-full resize-none rounded-xl border border-border-light dark:border-border-dark bg-background-light dark:bg-black/20 focus:border-primary focus:ring-1 focus:ring-primary p-4 text-base min-h-[140px] placeholder:text-text-secondary/60 dark:text-white dark:placeholder:text-gray-600 transition-all font-mono text-sm leading-relaxed"
                          placeholder="Type your question here using **Markdown**..."
                        />
                      ) : (
                        <div className="w-full rounded-xl border border-border-light dark:border-border-dark bg-background-light/50 dark:bg-black/20 p-4 text-base min-h-[140px] prose prose-sm dark:prose-invert max-w-none leading-relaxed">
                          <MarkdownRenderer content={currentQuestion.questionText || 'No content yet...'} />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Code Block */}
                  <div className="bg-surface-light dark:bg-surface-dark rounded-[2rem] p-6 md:p-8 shadow-sm border border-border-light dark:border-border-dark">
                    <div className="flex flex-wrap items-center justify-between mb-4 gap-4">
                      <span className="text-lg font-bold text-text-main dark:text-white flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">code</span>
                        Code Snippet
                      </span>
                      <label className="relative inline-flex items-center cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={includeCode}
                          onChange={(e) => setIncludeCode(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
                        <span className="ml-2 text-sm font-bold text-text-secondary dark:text-gray-300 group-hover:text-text-main transition-colors">Include Code</span>
                      </label>
                    </div>
                    {includeCode && (
                      <div className="transition-all duration-300 ease-in-out origin-top">
                        <CodeBlock
                          block={{
                            id: 'code-' + currentQuestion._id,
                            type: 'code',
                            content: currentQuestion.codeBlock || '',
                            language: currentQuestion.codeLanguage || 'Java',
                            filename: ''
                          } as ContentBlock}
                          onChange={(_id, updates) => {
                            const updatedQuestions = questionSet.questions.map((q) =>
                              q._id === currentQuestion._id
                                ? {
                                    ...q,
                                    codeBlock: updates.content !== undefined ? updates.content : q.codeBlock,
                                    codeLanguage: updates.language !== undefined ? updates.language : q.codeLanguage
                                  }
                                : q
                            );
                            setQuestionSet({ ...questionSet, questions: updatedQuestions });
                            setHasUnsavedChanges(true);
                          }}
                          onDelete={() => setIncludeCode(false)}
                        />
                      </div>
                    )}
                  </div>

                  {/* Answer Options */}
                  {(currentQuestion.type === 'mcq' || currentQuestion.type === 'multiple-choice') && (
                    <div className="bg-surface-light dark:bg-surface-dark rounded-[2rem] p-6 md:p-8 shadow-sm border border-border-light dark:border-border-dark">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex flex-col">
                          <span className="text-lg font-bold text-text-main dark:text-white">Answer Options</span>
                          <span className="text-[10px] uppercase font-bold text-text-secondary flex items-center gap-1 mt-1">
                            <span className="material-symbols-outlined text-[14px]">markdown</span> Markdown Supported
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => {
                              // Toggle between single and multiple select
                              const updatedQuestions = questionSet.questions.map((q) =>
                                q._id === currentQuestion._id
                                  ? {
                                      ...q,
                                      type: (q.type === 'mcq' ? 'multiple-choice' : 'mcq') as Question['type'],
                                      // Reset correct answers when switching types
                                      options: q.options.map((opt, idx) => ({ ...opt, isCorrect: idx === 0 }))
                                    }
                                  : q
                              );
                              setQuestionSet({ ...questionSet, questions: updatedQuestions });
                              setHasUnsavedChanges(true);
                            }}
                            className="text-xs font-bold text-text-secondary dark:text-gray-400 bg-background-light dark:bg-background-dark px-3 py-1 rounded-full uppercase tracking-wide mr-2 hover:bg-primary/10 hover:text-primary transition-colors"
                          >
                            {currentQuestion.type === 'multiple-choice' ? 'Multiple Select' : 'Single Select'}
                          </button>
                          <div className="flex items-center gap-1 bg-background-light dark:bg-black/20 p-1 rounded-lg">
                            <button
                              onClick={() => setOptionsMode('write')}
                              className={`px-3 py-1 text-xs font-${optionsMode === 'write' ? 'bold bg-white dark:bg-surface-dark shadow-sm' : 'medium text-text-secondary hover:text-text-main hover:bg-white/50 dark:hover:bg-surface-dark/50'} rounded-md text-primary transition-all`}
                            >
                              Write
                            </button>
                            <button
                              onClick={() => setOptionsMode('preview')}
                              className={`px-3 py-1 text-xs font-${optionsMode === 'preview' ? 'bold bg-white dark:bg-surface-dark shadow-sm' : 'medium text-text-secondary hover:text-text-main'} transition-colors rounded-md`}
                            >
                              Preview
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-4">
                        {currentQuestion.options.map((option) => (
                          <div key={option.id} className="group flex items-start gap-4 p-2 rounded-xl hover:bg-background-light dark:hover:bg-surface-dark/50 transition-colors">
                            <label className="relative flex items-center justify-center cursor-pointer p-2 mt-1">
                              <input
                                type={currentQuestion.type === 'multiple-choice' ? 'checkbox' : 'radio'}
                                name={currentQuestion.type === 'multiple-choice' ? undefined : 'correct_answer'}
                                checked={option.isCorrect}
                                onChange={() => {
                                  if (currentQuestion.type === 'multiple-choice') {
                                    // Multiple select: toggle this option
                                    const updatedQuestions = questionSet.questions.map((q) =>
                                      q._id === currentQuestion._id
                                        ? {
                                            ...q,
                                            options: q.options.map((opt) =>
                                              opt.id === option.id ? { ...opt, isCorrect: !opt.isCorrect } : opt
                                            ),
                                          }
                                        : q
                                    );
                                    setQuestionSet({ ...questionSet, questions: updatedQuestions });
                                    setHasUnsavedChanges(true);
                                  } else {
                                    handleCorrectAnswerChange(option.id);
                                  }
                                }}
                                className="sr-only peer"
                              />
                              <div className={`size-6 ${currentQuestion.type === 'multiple-choice' ? 'rounded' : 'rounded-full'} border-2 border-border-light dark:border-gray-600 peer-checked:border-primary peer-checked:bg-primary transition-all flex items-center justify-center`}>
                                <span className="material-symbols-outlined text-white text-[16px] opacity-0 peer-checked:opacity-100 font-bold">
                                  check
                                </span>
                              </div>
                            </label>
                            <div className="flex-1 relative">
                              {optionsMode === 'write' ? (
                                <textarea
                                  value={option.text}
                                  onChange={(e) => handleOptionChange(option.id, e.target.value)}
                                  className="w-full resize-none rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-black/20 p-3 pr-10 text-base text-text-main dark:text-white focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-text-secondary/50 font-mono text-sm min-h-[60px]"
                                  placeholder="Option text (Markdown supported)..."
                                  rows={2}
                                />
                              ) : (
                                <div className="w-full rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-black/20 p-3 pr-10 text-base text-text-main dark:text-white prose prose-sm dark:prose-invert max-w-none min-h-[60px]">
                                  <MarkdownRenderer content={option.text || 'No text...'} />
                                </div>
                              )}
                              <span className="material-symbols-outlined absolute right-3 top-3 text-text-secondary/30 pointer-events-none text-[20px]">
                                markdown
                              </span>
                            </div>
                            <button
                              onClick={() => handleDeleteOption(option.id)}
                              className="p-2 mt-1 text-text-secondary hover:text-red-500 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                              <span className="material-symbols-outlined">delete</span>
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={handleAddOption}
                          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border-light dark:border-border-dark p-3 text-text-secondary hover:border-primary hover:text-primary hover:bg-primary/5 transition-all group"
                        >
                          <span className="material-symbols-outlined group-hover:scale-110 transition-transform text-[20px]">add_circle</span>
                          <span className="font-bold text-sm">Add Option</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Explanation */}
                  <div className="bg-surface-light dark:bg-surface-dark rounded-[2rem] p-6 md:p-8 shadow-sm border border-border-light dark:border-border-dark flex flex-col gap-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-lg font-bold text-text-main dark:text-white">Explanation</span>
                      <div className="flex items-center gap-1 bg-background-light dark:bg-black/20 p-1 rounded-lg">
                        <button
                          onClick={() => setExplanationMode('write')}
                          className={`px-3 py-1 text-xs font-${explanationMode === 'write' ? 'bold bg-white dark:bg-surface-dark shadow-sm text-primary' : 'medium text-text-secondary hover:text-text-main hover:bg-white/50 dark:hover:bg-surface-dark/50'} transition-colors rounded-md`}
                        >
                          Write
                        </button>
                        <button
                          onClick={() => setExplanationMode('preview')}
                          className={`px-3 py-1 text-xs font-${explanationMode === 'preview' ? 'bold bg-white dark:bg-surface-dark shadow-sm text-primary' : 'medium text-text-secondary hover:text-text-main'} transition-colors rounded-md`}
                        >
                          Preview
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-3 group">
                      <div className="flex items-center gap-1 px-1">
                        <button
                          onClick={() => insertMarkdown('bold', explanationRef)}
                          className="p-1.5 text-text-secondary rounded hover:text-primary hover:bg-primary/10 transition-colors"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[20px]">format_bold</span>
                        </button>
                        <button
                          onClick={() => insertMarkdown('italic', explanationRef)}
                          className="p-1.5 text-text-secondary rounded hover:text-primary hover:bg-primary/10 transition-colors"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[20px]">format_italic</span>
                        </button>
                        <button
                          onClick={() => insertMarkdown('code', explanationRef)}
                          className="p-1.5 text-text-secondary rounded hover:text-primary hover:bg-primary/10 transition-colors"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[20px]">code</span>
                        </button>
                        <div className="w-px h-5 bg-border-light dark:border-border-dark mx-1"></div>
                        <button
                          onClick={() => insertMarkdown('link', explanationRef)}
                          className="p-1.5 text-text-secondary rounded hover:text-primary hover:bg-primary/10 transition-colors"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[20px]">link</span>
                        </button>
                        <button
                          onClick={() => insertMarkdown('list', explanationRef)}
                          className="p-1.5 text-text-secondary rounded hover:text-primary hover:bg-primary/10 transition-colors"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[20px]">list</span>
                        </button>
                        <div className="flex-1"></div>
                      </div>
                      {explanationMode === 'write' ? (
                        <textarea
                          ref={explanationRef}
                          value={currentQuestion.explanation}
                          onChange={(e) => handleExplanationChange(e.target.value)}
                          className="w-full resize-none rounded-xl border border-border-light dark:border-border-dark bg-background-light dark:bg-black/20 p-6 text-sm text-text-main dark:text-gray-300 min-h-[140px] focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-text-secondary/60 transition-all font-mono"
                          placeholder="Explain why the correct answer is correct..."
                        />
                      ) : (
                        <div className="w-full rounded-xl border border-border-light dark:border-border-dark bg-background-light/50 dark:bg-black/20 p-6 text-sm text-text-main dark:text-gray-300 min-h-[140px] prose prose-sm dark:prose-invert max-w-none leading-relaxed">
                          <MarkdownRenderer content={currentQuestion.explanation || 'No explanation yet...'} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Settings Sidebar */}
                <div className="xl:col-span-1 flex flex-col gap-6">
                  <div className="bg-surface-light dark:bg-surface-dark rounded-[2rem] p-6 shadow-sm border border-border-light dark:border-border-dark flex flex-col gap-6 sticky top-24">
                    <h3 className="text-xl font-bold text-text-main dark:text-white border-b border-border-light dark:border-border-dark pb-4">
                      Settings
                    </h3>

                    {/* Difficulty */}
                    <div className="flex flex-col gap-3">
                      <span className="text-sm font-bold text-text-secondary uppercase tracking-wider">Difficulty</span>
                      <div className="flex p-1 bg-background-light dark:bg-black/20 rounded-xl">
                        {['easy', 'medium', 'hard'].map((diff) => (
                          <button
                            key={diff}
                            onClick={() => handleDifficultyChange(diff as 'easy' | 'medium' | 'hard')}
                            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                              currentQuestion.difficulty === diff
                                ? 'bg-primary text-text-main font-bold shadow-sm'
                                : 'text-text-secondary hover:text-text-main hover:bg-white dark:hover:bg-surface-dark'
                            }`}
                          >
                            {diff.charAt(0).toUpperCase() + diff.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Program */}
                    <div className="flex flex-col gap-3">
                      <span className="text-sm font-bold text-text-secondary uppercase tracking-wider">Program</span>
                      <p className="text-xs text-text-secondary/70">Select which programs this question set applies to</p>
                      <div className="flex flex-col gap-2">
                        {['IGCSE 0478', 'A Level 9618', 'AP CSA', 'AP CSP'].map((prog) => (
                          <label
                            key={prog}
                            className="flex items-center gap-3 p-3 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-black/10 cursor-pointer hover:border-primary transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={questionSet.program.includes(prog)}
                              onChange={() => handleToggleProgram(prog)}
                              className="size-5 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <span className="text-sm font-medium text-text-main dark:text-white">{prog}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Topics */}
                    <div className="flex flex-col gap-3">
                      <span className="text-sm font-bold text-text-secondary uppercase tracking-wider">Topics</span>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {currentQuestion.tags.map((tag) => (
                          <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-primary/20 px-3 py-1 text-sm font-bold text-green-800 dark:text-green-300">
                            {tag}
                            <button
                              onClick={() => {
                                const updatedQuestions = questionSet.questions.map((q) =>
                                  q._id === currentQuestion._id
                                    ? { ...q, tags: q.tags.filter((t) => t !== tag) }
                                    : q
                                );
                                setQuestionSet({ ...questionSet, questions: updatedQuestions });
                                setHasUnsavedChanges(true);
                              }}
                              className="hover:text-red-500"
                            >
                              <span className="material-symbols-outlined text-[14px] font-bold">close</span>
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          value={newTopic}
                          onChange={(e) => setNewTopic(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddTopic();
                            }
                          }}
                          className="w-full rounded-xl border border-border-light dark:border-border-dark bg-background-light dark:bg-black/20 p-3 pr-10 text-sm focus:border-primary focus:ring-1 focus:ring-primary dark:text-white"
                          placeholder="Add a topic..."
                        />
                        <button
                          onClick={handleAddTopic}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-primary hover:bg-primary/10 rounded-full transition-colors"
                        >
                          <span className="material-symbols-outlined">add</span>
                        </button>
                      </div>
                    </div>

                    {/* Status */}
                    <div className="flex flex-col gap-3">
                      <span className="text-sm font-bold text-text-secondary uppercase tracking-wider">Status</span>
                      <div className="flex p-1 bg-background-light dark:bg-black/20 rounded-xl">
                        <button
                          onClick={() => {
                            setQuestionSet({ ...questionSet, status: 'draft' });
                            setHasUnsavedChanges(true);
                          }}
                          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                            questionSet.status === 'draft'
                              ? 'bg-primary text-text-main font-bold shadow-sm'
                              : 'text-text-secondary hover:text-text-main hover:bg-white dark:hover:bg-surface-dark'
                          }`}
                        >
                          Draft
                        </button>
                        <button
                          onClick={() => {
                            setQuestionSet({ ...questionSet, status: 'published' });
                            setHasUnsavedChanges(true);
                          }}
                          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                            questionSet.status === 'published'
                              ? 'bg-primary text-text-main font-bold shadow-sm'
                              : 'text-text-secondary hover:text-text-main hover:bg-white dark:hover:bg-surface-dark'
                          }`}
                        >
                          Published
                        </button>
                      </div>
                    </div>

                    {/* Preview */}
                    <div className="mt-2 pt-6 border-t border-border-light dark:border-border-dark">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-text-secondary uppercase">Preview</span>
                        <span className="text-xs text-primary font-bold bg-primary/10 px-2 py-0.5 rounded">Live</span>
                      </div>
                      <div className="bg-gray-100 dark:bg-black rounded-xl p-4 flex flex-col gap-3 opacity-70 scale-95 origin-top-left w-full border border-border-light">
                        <div className="h-2 w-1/3 bg-gray-300 dark:bg-gray-700 rounded mb-1"></div>
                        <div className="h-16 w-full bg-gray-200 dark:bg-gray-800 rounded mb-2"></div>
                        {currentQuestion.options.slice(0, 2).map((_, i) => (
                          <div
                            key={i}
                            className={`h-8 w-full ${i === 0 ? 'bg-white dark:bg-gray-900 border border-primary' : 'bg-white dark:bg-gray-900'} rounded-lg`}
                          ></div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}