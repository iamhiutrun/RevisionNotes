import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

interface Question {
  _id: string;
  type: 'mcq' | 'code-output' | 'short-answer';
  questionText: string;
  codeBlock?: string;
  codeLanguage?: string;
  options?: string[];
  correctAnswer: string | number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  tags: string[];
  examObjective?: string;
  status: 'active' | 'archived';
}

export default function QuestionManagement() {
  const { courseId, unitId, sectionId } = useParams();
  
  const [questions, setQuestions] = useState<Question[]>([
    {
      _id: '1',
      type: 'mcq',
      questionText: 'What is the index of the first element in an array?',
      options: ['0', '1', '-1', 'Depends on the language'],
      correctAnswer: 0,
      explanation: 'In most programming languages, array indexing starts at 0.',
      difficulty: 'easy',
      points: 1,
      tags: ['Arrays', 'Indexing'],
      examObjective: '1.2.1',
      status: 'active',
    },
    {
      _id: '2',
      type: 'code-output',
      questionText: 'What will be the output of the following code?',
      codeBlock: `numbers = [10, 20, 30, 40, 50]
print(numbers[2])`,
      codeLanguage: 'python',
      correctAnswer: '30',
      explanation: 'Index 2 refers to the third element, which is 30.',
      difficulty: 'easy',
      points: 2,
      tags: ['Arrays', 'Python', 'Indexing'],
      examObjective: '1.2.2',
      status: 'active',
    },
    {
      _id: '3',
      type: 'short-answer',
      questionText: 'Explain the difference between an array and a list in Python.',
      correctAnswer: 'Arrays store elements of the same type and are more memory efficient, while lists can store elements of different types and are more flexible.',
      explanation: 'Arrays are type-constrained and optimized for numerical operations, while lists are dynamic and can hold mixed types.',
      difficulty: 'medium',
      points: 3,
      tags: ['Arrays', 'Lists', 'Python', 'Data Structures'],
      examObjective: '1.2.3',
      status: 'active',
    },
  ]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [questionType, setQuestionType] = useState<'mcq' | 'code-output' | 'short-answer'>('mcq');
  const [formData, setFormData] = useState({
    questionText: '',
    codeBlock: '',
    codeLanguage: 'python',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: '',
    difficulty: 'easy' as 'easy' | 'medium' | 'hard',
    points: 1,
    tags: [] as string[],
    examObjective: '',
  });

  const handleCreate = () => {
    // TODO: API call to create question
    const newQuestion: Question = {
      _id: Date.now().toString(),
      type: questionType,
      questionText: formData.questionText,
      ...(questionType === 'code-output' && {
        codeBlock: formData.codeBlock,
        codeLanguage: formData.codeLanguage,
      }),
      ...(questionType === 'mcq' && {
        options: formData.options.filter(Boolean),
        correctAnswer: parseInt(formData.correctAnswer),
      }),
      ...(questionType === 'short-answer' && {
        correctAnswer: formData.correctAnswer,
      }),
      explanation: formData.explanation,
      difficulty: formData.difficulty,
      points: formData.points,
      tags: formData.tags,
      examObjective: formData.examObjective,
      status: 'active',
    };
    setQuestions([...questions, newQuestion]);
    setShowCreateModal(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      questionText: '',
      codeBlock: '',
      codeLanguage: 'python',
      options: ['', '', '', ''],
      correctAnswer: '',
      explanation: '',
      difficulty: 'easy',
      points: 1,
      tags: [],
      examObjective: '',
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this question?')) {
      setQuestions(questions.filter(q => q._id !== id));
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#f8f9fc]">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <nav className="flex items-center text-xs text-slate-500 mb-4 gap-1">
          <Link to="/admin/courses" className="hover:text-primary">Courses</Link>
          <span>/</span>
          <Link to={`/admin/courses/${courseId}/units`} className="hover:text-primary">Units</Link>
          <span>/</span>
          <Link to={`/admin/courses/${courseId}/units/${unitId}/sections`} className="hover:text-primary">Sections</Link>
          <span>/</span>
          <span className="text-slate-900 font-medium">Questions</span>
        </nav>
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Question Bank</h1>
            <p className="text-sm text-slate-500 mt-1">Manage assessment questions for this section</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 bg-primary hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors shadow-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            Add Question
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-white border-b border-slate-200 px-8 py-4">
        <div className="flex items-center gap-8">
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">Total Questions</p>
            <p className="text-2xl font-bold text-slate-900">{questions.length}</p>
          </div>
          <div className="w-px h-10 bg-slate-200" />
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">MCQ</p>
            <p className="text-xl font-bold text-blue-600">{questions.filter(q => q.type === 'mcq').length}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">Code Output</p>
            <p className="text-xl font-bold text-purple-600">{questions.filter(q => q.type === 'code-output').length}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">Short Answer</p>
            <p className="text-xl font-bold text-amber-600">{questions.filter(q => q.type === 'short-answer').length}</p>
          </div>
          <div className="w-px h-10 bg-slate-200" />
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">Total Points</p>
            <p className="text-xl font-bold text-slate-900">{questions.reduce((sum, q) => sum + q.points, 0)}</p>
          </div>
        </div>
      </div>

      {/* Questions List */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-5xl mx-auto space-y-4">
          {questions.map((question, index) => (
            <div key={question._id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              {/* Header */}
              <div className="p-5 border-b border-slate-100">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded">
                        Q{index + 1}
                      </span>
                      <span className={`px-2 py-1 text-xs font-bold rounded ${
                        question.type === 'mcq' ? 'bg-blue-100 text-blue-700' :
                        question.type === 'code-output' ? 'bg-purple-100 text-purple-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {question.type === 'mcq' ? 'Multiple Choice' :
                         question.type === 'code-output' ? 'Code Output' : 'Short Answer'}
                      </span>
                      <span className={`px-2 py-1 text-xs font-bold rounded ${
                        question.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                        question.difficulty === 'medium' ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {question.difficulty}
                      </span>
                      <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded">
                        {question.points} {question.points === 1 ? 'point' : 'points'}
                      </span>
                    </div>
                    <p className="text-base font-semibold text-slate-900 mb-2">{question.questionText}</p>
                    {question.examObjective && (
                      <p className="text-xs text-slate-500">
                        <span className="font-semibold">Objective:</span> {question.examObjective}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                      <span className="material-symbols-outlined text-[20px]">edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(question._id)}
                      className="p-2 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
                    >
                      <span className="material-symbols-outlined text-[20px]">delete</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-5 space-y-4">
                {/* Code Block */}
                {question.codeBlock && (
                  <div className="bg-slate-900 text-slate-100 p-4 rounded-lg font-mono text-sm">
                    <pre className="whitespace-pre-wrap">{question.codeBlock}</pre>
                  </div>
                )}

                {/* Options (MCQ) */}
                {question.type === 'mcq' && question.options && (
                  <div className="space-y-2">
                    {question.options.map((option, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-lg border ${
                          idx === question.correctAnswer
                            ? 'border-green-300 bg-green-50'
                            : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            idx === question.correctAnswer
                              ? 'bg-green-500 text-white'
                              : 'bg-slate-300 text-slate-700'
                          }`}>
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className={idx === question.correctAnswer ? 'font-semibold text-green-900' : 'text-slate-700'}>
                            {option}
                          </span>
                          {idx === question.correctAnswer && (
                            <span className="material-symbols-outlined text-green-600 ml-auto">check_circle</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Correct Answer (Short Answer / Code Output) */}
                {(question.type === 'short-answer' || question.type === 'code-output') && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-xs font-semibold text-green-700 uppercase mb-2">Correct Answer</p>
                    <p className="text-sm text-green-900 font-mono">{question.correctAnswer}</p>
                  </div>
                )}

                {/* Explanation */}
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs font-semibold text-blue-700 uppercase mb-2">Explanation</p>
                  <p className="text-sm text-blue-900">{question.explanation}</p>
                </div>

                {/* Tags */}
                {question.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {question.tags.map((tag, idx) => (
                      <span key={idx} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-900">Create New Question</h2>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Question Type */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Question Type</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['mcq', 'code-output', 'short-answer'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setQuestionType(type)}
                      className={`p-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                        questionType === type
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {type === 'mcq' ? 'Multiple Choice' :
                       type === 'code-output' ? 'Code Output' : 'Short Answer'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question Text */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Question Text</label>
                <textarea
                  value={formData.questionText}
                  onChange={(e) => setFormData({ ...formData, questionText: e.target.value })}
                  placeholder="Enter the question..."
                  rows={3}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                />
              </div>

              {/* Code Block (for code-output) */}
              {questionType === 'code-output' && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Code Language</label>
                    <select
                      value={formData.codeLanguage}
                      onChange={(e) => setFormData({ ...formData, codeLanguage: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="python">Python</option>
                      <option value="java">Java</option>
                      <option value="javascript">JavaScript</option>
                      <option value="cpp">C++</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Code Block</label>
                    <textarea
                      value={formData.codeBlock}
                      onChange={(e) => setFormData({ ...formData, codeBlock: e.target.value })}
                      placeholder="Enter the code..."
                      rows={6}
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary resize-none bg-slate-900 text-slate-100"
                    />
                  </div>
                </>
              )}

              {/* Options (for MCQ) */}
              {questionType === 'mcq' && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Answer Options</label>
                  <div className="space-y-2">
                    {formData.options.map((option, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <input
                          type="text"
                          value={option}
                          onChange={(e) => {
                            const newOptions = [...formData.options];
                            newOptions[idx] = e.target.value;
                            setFormData({ ...formData, options: newOptions });
                          }}
                          placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                          className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="mt-3">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Correct Answer</label>
                    <select
                      value={formData.correctAnswer}
                      onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="">Select correct answer...</option>
                      {formData.options.map((_, idx) => (
                        <option key={idx} value={idx}>Option {String.fromCharCode(65 + idx)}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Correct Answer (for other types) */}
              {questionType !== 'mcq' && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Correct Answer</label>
                  <textarea
                    value={formData.correctAnswer}
                    onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                    placeholder="Enter the correct answer..."
                    rows={2}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  />
                </div>
              )}

              {/* Explanation */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Explanation</label>
                <textarea
                  value={formData.explanation}
                  onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                  placeholder="Explain why this is the correct answer..."
                  rows={3}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>

              {/* Difficulty & Points */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Difficulty</label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Points</label>
                  <input
                    type="number"
                    value={formData.points}
                    onChange={(e) => setFormData({ ...formData, points: parseInt(e.target.value) || 1 })}
                    min="1"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Exam Objective */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Exam Objective (Optional)</label>
                <input
                  type="text"
                  value={formData.examObjective}
                  onChange={(e) => setFormData({ ...formData, examObjective: e.target.value })}
                  placeholder="e.g., 1.2.1"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={formData.tags.join(', ')}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                  placeholder="Arrays, Data Structures, Python"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="p-6 border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  resetForm();
                }}
                className="px-4 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!formData.questionText || !formData.correctAnswer || !formData.explanation}
                className="px-4 py-2 bg-primary hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Question
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
