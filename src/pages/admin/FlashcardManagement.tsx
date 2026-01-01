import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

interface Flashcard {
  _id: string;
  front: string;
  back: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  examObjective?: string;
  status: 'active' | 'archived';
  createdAt: string;
}

export default function FlashcardManagement() {
  const { courseId, unitId, sectionId } = useParams();
  
  const [flashcards, setFlashcards] = useState<Flashcard[]>([
    {
      _id: '1',
      front: 'What is an array?',
      back: 'A data structure that stores a collection of elements of the same type in contiguous memory locations.',
      difficulty: 'easy',
      tags: ['Arrays', 'Data Structures'],
      examObjective: '1.2.1 - Understand arrays',
      status: 'active',
      createdAt: '2024-01-15',
    },
    {
      _id: '2',
      front: 'What is the time complexity of accessing an element in an array?',
      back: 'O(1) - constant time, because arrays allow direct access via index.',
      difficulty: 'medium',
      tags: ['Arrays', 'Time Complexity'],
      examObjective: '1.2.2 - Array operations',
      status: 'active',
      createdAt: '2024-01-15',
    },
    {
      _id: '3',
      front: 'How do you declare an array in Python?',
      back: 'Using square brackets: my_array = [1, 2, 3, 4, 5] or using the array module.',
      difficulty: 'easy',
      tags: ['Arrays', 'Python', 'Syntax'],
      examObjective: '1.2.1 - Understand arrays',
      status: 'active',
      createdAt: '2024-01-16',
    },
  ]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [formData, setFormData] = useState({
    front: '',
    back: '',
    difficulty: 'easy' as 'easy' | 'medium' | 'hard',
    tags: [] as string[],
    examObjective: '',
  });

  const handleCreate = () => {
    // TODO: API call to create flashcard
    const newCard: Flashcard = {
      _id: Date.now().toString(),
      ...formData,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    setFlashcards([...flashcards, newCard]);
    setShowCreateModal(false);
    setFormData({ front: '', back: '', difficulty: 'easy', tags: [], examObjective: '' });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this flashcard?')) {
      setFlashcards(flashcards.filter(card => card._id !== id));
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
          <span className="text-slate-900 font-medium">Flashcards</span>
        </nav>
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Flashcard Management</h1>
            <p className="text-sm text-slate-500 mt-1">Manage flashcards for this section</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2.5 bg-primary hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors shadow-sm flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              Add Flashcard
            </button>
            <button className="px-4 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">cloud_upload</span>
              Bulk Import
            </button>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-white border-b border-slate-200 px-8 py-4">
        <div className="flex items-center gap-8">
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">Total Flashcards</p>
            <p className="text-2xl font-bold text-slate-900">{flashcards.length}</p>
          </div>
          <div className="w-px h-10 bg-slate-200" />
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">Easy</p>
            <p className="text-xl font-bold text-green-600">{flashcards.filter(c => c.difficulty === 'easy').length}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">Medium</p>
            <p className="text-xl font-bold text-amber-600">{flashcards.filter(c => c.difficulty === 'medium').length}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">Hard</p>
            <p className="text-xl font-bold text-red-600">{flashcards.filter(c => c.difficulty === 'hard').length}</p>
          </div>
        </div>
      </div>

      {/* Flashcards List */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {flashcards.map((card) => (
            <div key={card._id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              {/* Difficulty Badge */}
              <div className={`h-2 ${
                card.difficulty === 'easy' ? 'bg-green-500' :
                card.difficulty === 'medium' ? 'bg-amber-500' : 'bg-red-500'
              }`} />
              
              {/* Card Content */}
              <div className="p-5">
                {/* Front */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="material-symbols-outlined text-primary text-[18px]">help</span>
                    <span className="text-xs font-semibold text-slate-500 uppercase">Question</span>
                  </div>
                  <p className="text-sm font-medium text-slate-900">{card.front}</p>
                </div>

                {/* Back */}
                <div className="mb-4 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="material-symbols-outlined text-green-600 text-[18px]">check_circle</span>
                    <span className="text-xs font-semibold text-slate-500 uppercase">Answer</span>
                  </div>
                  <p className="text-sm text-slate-700">{card.back}</p>
                </div>

                {/* Metadata */}
                <div className="space-y-2 mb-4">
                  {card.examObjective && (
                    <div className="text-xs text-slate-500">
                      <span className="font-semibold">Objective:</span> {card.examObjective}
                    </div>
                  )}
                  {card.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {card.tags.map((tag, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-md">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditingCard(card);
                      setFormData({
                        front: card.front,
                        back: card.back,
                        difficulty: card.difficulty,
                        tags: card.tags,
                        examObjective: card.examObjective || '',
                      });
                      setShowCreateModal(true);
                    }}
                    className="flex-1 px-3 py-1.5 border border-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(card._id)}
                    className="px-3 py-1.5 border border-red-200 text-red-600 text-xs font-medium rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-900">
                {editingCard ? 'Edit Flashcard' : 'Create New Flashcard'}
              </h2>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Front */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Front (Question)
                </label>
                <textarea
                  value={formData.front}
                  onChange={(e) => setFormData({ ...formData, front: e.target.value })}
                  placeholder="What is the question?"
                  rows={3}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                />
              </div>

              {/* Back */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Back (Answer)
                </label>
                <textarea
                  value={formData.back}
                  onChange={(e) => setFormData({ ...formData, back: e.target.value })}
                  placeholder="What is the answer?"
                  rows={4}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                />
              </div>

              {/* Difficulty */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Difficulty Level
                </label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              {/* Exam Objective */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Exam Objective (Optional)
                </label>
                <input
                  type="text"
                  value={formData.examObjective}
                  onChange={(e) => setFormData({ ...formData, examObjective: e.target.value })}
                  placeholder="e.g., 1.2.1 - Understand arrays"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.tags.join(', ')}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                  placeholder="Arrays, Data Structures, Python"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>

            <div className="p-6 border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingCard(null);
                  setFormData({ front: '', back: '', difficulty: 'easy', tags: [], examObjective: '' });
                }}
                className="px-4 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!formData.front || !formData.back}
                className="px-4 py-2 bg-primary hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editingCard ? 'Save Changes' : 'Create Flashcard'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
