import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import CourseManagement from './pages/admin/CourseManagement';
import CourseForm from './pages/admin/CourseForm';
import UnitManagement from './pages/admin/UnitManagement';
import SectionManagement from './pages/admin/SectionManagement';

function App() {
  return (
    <Router>
      <Routes>
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLayout><Dashboard /></AdminLayout>} />
        <Route path="/admin/courses" element={<AdminLayout><CourseManagement /></AdminLayout>} />
        <Route path="/admin/courses/new" element={<AdminLayout><CourseForm /></AdminLayout>} />
        <Route path="/admin/courses/:id" element={<AdminLayout><CourseForm /></AdminLayout>} />
        <Route path="/admin/courses/:courseId/units" element={<AdminLayout><UnitManagement /></AdminLayout>} />
        <Route path="/admin/courses/:courseId/units/:unitId/sections" element={<AdminLayout><SectionManagement /></AdminLayout>} />
        
        {/* Placeholder routes for future pages */}
        <Route path="/admin/units" element={<AdminLayout><div className="p-8"><h1 className="text-2xl font-bold">Units - Coming Soon</h1></div></AdminLayout>} />
        <Route path="/admin/sections" element={<AdminLayout><div className="p-8"><h1 className="text-2xl font-bold">Sections - Coming Soon</h1></div></AdminLayout>} />
        <Route path="/admin/questions" element={<AdminLayout><div className="p-8"><h1 className="text-2xl font-bold">Questions - Coming Soon</h1></div></AdminLayout>} />
        <Route path="/admin/flashcards" element={<AdminLayout><div className="p-8"><h1 className="text-2xl font-bold">Flashcards - Coming Soon</h1></div></AdminLayout>} />
        <Route path="/admin/users" element={<AdminLayout><div className="p-8"><h1 className="text-2xl font-bold">Users - Coming Soon</h1></div></AdminLayout>} />
        <Route path="/admin/analytics" element={<AdminLayout><div className="p-8"><h1 className="text-2xl font-bold">Analytics - Coming Soon</h1></div></AdminLayout>} />
        <Route path="/admin/settings" element={<AdminLayout><div className="p-8"><h1 className="text-2xl font-bold">Settings - Coming Soon</h1></div></AdminLayout>} />
        
        {/* Default route */}
        <Route path="/" element={<AdminLayout><Dashboard /></AdminLayout>} />
      </Routes>
    </Router>
  );
}
    {
      id: 3,
      text: 'Select the correct syntax for a Python list comprehension...',
      code: '',
      language: 'Python',
      options: [],
      explanation: '',
      difficulty: 'Easy',
      curriculums: [],
      topics: [],
      status: 'complete'
    }
  ]);
  const [currentQuestionId, setCurrentQuestionId] = useState(1);

  const currentQuestion = questions.find(q => q.id === currentQuestionId)!;
  const currentQuestionIndex = questions.findIndex(q => q.id === currentQuestionId);

  const handleUpdateQuestion = (updates: Partial<Question>) => {
    setQuestions(questions.map(q =>
      q.id === currentQuestionId ? { ...q, ...updates } : q
    ));
    setHasUnsavedChanges(true);
  };

  const handleDeleteQuestion = () => {
    if (questions.length === 1) {
      alert('Cannot delete the last question');
      return;
    }
    const filteredQuestions = questions.filter(q => q.id !== currentQuestionId);
    setQuestions(filteredQuestions);
    setCurrentQuestionId(filteredQuestions[0].id);
    setHasUnsavedChanges(true);
  };

  const handleAddQuestion = () => {
    const newQuestion: Question = {
      id: Math.max(...questions.map(q => q.id)) + 1,
      text: '',
      code: '',
      language: 'Java',
      options: [],
      explanation: '',
      difficulty: 'Medium',
      curriculums: [],
      topics: [],
      status: 'editing'
    };
    setQuestions([...questions, newQuestion]);
    setCurrentQuestionId(newQuestion.id);
    setHasUnsavedChanges(true);
  };

  const handleSaveSet = async () => {
    try {
      if (currentView === 'questions') {
        // Save questions
        const response = await fetch('http://localhost:3001/api/question-sets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: 'Question Set',
            questions: questions,
            createdAt: new Date().toISOString(),
          }),
        });
        
        if (!response.ok) throw new Error('Failed to save');
        const data = await response.json();
        console.log('Saved with ID:', data.id);
      } else {
        // Save revision content
        const response = await fetch('http://localhost:3001/api/revision-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            metadata,
            blocks,
            createdAt: new Date().toISOString(),
          }),
        });
        
        if (!response.ok) throw new Error('Failed to save');
        const data = await response.json();
        console.log('Saved with ID:', data.id);
      }
      
      setHasUnsavedChanges(false);
      alert('Content saved successfully!');
    } catch (error) {
      console.error('Save error:', error);
      alert('Failed to save. Please try again.');
    }
  };

  const handleDiscardSet = () => {
    if (confirm('Are you sure you want to discard all changes?')) {
      // Reset to initial state or fetch from server
      setHasUnsavedChanges(false);
    }
  };

  // Revision Admin State
  const [metadata, setMetadata] = useState<Metadata>({
    examBoard: 'AP Computer Science A',
    subject: 'Computer Science',
    level: 'High School',
    topic: '1. Data Representation',
    subtopic: '1.2 Number Systems',
    contentType: 'Revision Note',
    difficulty: 'Beginner',
    estimatedTime: 10,
  });

  const [blocks, setBlocks] = useState<ContentBlock[]>([
    {
      id: '1',
      type: 'title',
      content: 'Number Systems – Binary',
    },
    {
      id: '2',
      type: 'text',
      content: "Computers don't understand words or decimal numbers like we do. At their core, they only understand two states: **On** and **Off**.",
    },
    {
      id: '3',
      type: 'section',
      title: 'Why Binary?',
      content: 'Modern computers are built using billions of microscopic transistors. A transistor works exactly like a light switch—it allows electricity to flow (ON) or stops it (OFF).',
    },
    {
      id: '4',
      type: 'callout',
      calloutType: 'Key Definition',
      title: 'Bit',
      content: 'A Bit (short for Binary Digit) is the smallest unit of data in a computer. It has a single binary value, either 0 or 1.',
    },
    {
      id: '5',
      type: 'code',
      language: 'Java',
      filename: 'Main.java',
      content: `public class BinaryExample {
    public static void main(String[] args) {
        // A binary string representing the number 5
        String binaryString = "0101";
        int decimalValue = Integer.parseInt(binaryString, 2);
        System.out.println(decimalValue); // Output: 5
    }
}`,
    },
  ]);

  const handleMetadataChange = (updates: Partial<Metadata>) => {
    setMetadata(prev => ({ ...prev, ...updates }));
    setHasUnsavedChanges(true);
  };

  const handleBlockChange = (id: string, updates: Partial<ContentBlock>) => {
    setBlocks(prev => prev.map(block => 
      block.id === id ? { ...block, ...updates } : block
    ));
    setHasUnsavedChanges(true);
  };

  const handleBlockDelete = (id: string) => {
    setBlocks(prev => prev.filter(block => block.id !== id));
    setHasUnsavedChanges(true);
  };

  const handleAddBlock = (type: string) => {
    const newBlock: ContentBlock = {
      id: Date.now().toString(),
      type: type === 'callout' ? 'callout' : type === 'code' ? 'code' : type === 'section' ? 'section' : 'text',
      content: '',
    };

    if (type === 'callout') {
      newBlock.calloutType = 'Key Definition';
      newBlock.title = '';
    }

    if (type === 'code') {
      newBlock.language = 'Java';
      newBlock.filename = '';
    }

    if (type === 'section') {
      newBlock.title = '';
      newBlock.imageUrl = '';
    }

    setBlocks(prev => [...prev, newBlock]);
    setHasUnsavedChanges(true);
  };

  const handleBackToSelection = () => {
    if (hasUnsavedChanges) {
      if (confirm('You have unsaved changes. Are you sure you want to go back?')) {
        setCurrentView('dashboard');
        setHasUnsavedChanges(false);
      }
    } else {
      setCurrentView('dashboard');
    }
  };

  const handleEditContent = async (id: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/revision-content/${id}`);
      const data = await response.json();
      setMetadata(data.data.metadata);
      setBlocks(data.data.blocks || []);
      setCurrentView('revision');
      setHasUnsavedChanges(false);
    } catch (err) {
      console.error('Failed to load content:', err);
      alert('Failed to load content');
    }
  };

  const handleCreateNew = () => {
    // Reset to default state
    setMetadata({
      examBoard: 'AP Computer Science A',
      subject: 'Computer Science',
      level: 'High School',
      topic: '1. Data Representation',
      subtopic: '1.2 Number Systems',
      contentType: 'Revision Note',
      difficulty: 'Beginner',
      estimatedTime: 10,
    });
    setBlocks([]);
    setCurrentView('revision');
    setHasUnsavedChanges(false);
  };

  const handleViewAsStudent = () => {
    window.open('http://localhost:3000', '_blank');
  };

  // Show dashboard as default
  if (currentView === null || currentView === 'dashboard') {
    return (
      <AdminDashboard
        onCreateNew={handleCreateNew}
        onEditContent={handleEditContent}
        onViewAsStudent={handleViewAsStudent}
      />
    );
  }

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-text-main dark:text-gray-100 min-h-screen flex flex-col overflow-hidden">
      <Header
        onDiscardSet={handleDiscardSet}
        onSaveSet={handleSaveSet}
        hasUnsavedChanges={hasUnsavedChanges}
      />
      
      {currentView === 'questions' ? (
        <main className="flex-1 w-full max-w-[1600px] mx-auto p-4 md:p-8 lg:p-10">
          <div className="mb-8 flex flex-col gap-3">
            <button
              onClick={handleBackToSelection}
              className="flex items-center gap-2 text-text-secondary dark:text-gray-400 text-sm font-medium hover:text-primary transition-colors w-fit"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              <span>Back to Selection</span>
            </button>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-text-main dark:text-white text-3xl md:text-4xl font-black leading-tight tracking-[-0.033em]">
                  Create Question Set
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <QuestionList
              questions={questions}
              currentQuestionId={currentQuestionId}
              onSelectQuestion={setCurrentQuestionId}
              onAddQuestion={handleAddQuestion}
            />

            <div className="lg:col-span-9 bg-background-light dark:bg-background-dark/50 rounded-[2.5rem] p-4 lg:p-6">
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
                <QuestionEditor
                  question={currentQuestion}
                  questionIndex={currentQuestionIndex}
                  onUpdateQuestion={handleUpdateQuestion}
                  onDeleteQuestion={handleDeleteQuestion}
                />

                <SettingsPanel
                  question={currentQuestion}
                  onUpdateQuestion={handleUpdateQuestion}
                />
              </div>
            </div>
          </div>
        </main>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Back Button Bar */}
          <div className="bg-white dark:bg-surface-dark border-b border-gray-200 dark:border-gray-800 px-4 md:px-8 py-4 shrink-0">
            <div className="max-w-[1600px] mx-auto">
              <button
                onClick={handleBackToSelection}
                className="flex items-center gap-2 text-text-secondary dark:text-gray-400 text-sm font-medium hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                <span>Back to Selection</span>
              </button>
            </div>
          </div>

          {/* Revision Content Editor */}
          <div className="flex-1 flex min-h-0">
            {/* Editor Panel */}
            <div className="w-full lg:w-[60%] xl:w-[65%] flex flex-col bg-white dark:bg-background-dark border-r border-gray-200 dark:border-gray-800 overflow-y-auto">
              <RevisionToolbar onAddBlock={handleAddBlock} />
              
              <div className="p-4 md:p-6 lg:p-10 bg-gray-50/50 dark:bg-background-dark">
                <div className="max-w-3xl mx-auto space-y-6">
                  <RevisionMetadataForm 
                    metadata={metadata}
                    onChange={handleMetadataChange}
                  />
                  
                  <RevisionContentEditor
                    blocks={blocks}
                    onChange={handleBlockChange}
                    onDelete={handleBlockDelete}
                    onAdd={handleAddBlock}
                  />
                </div>
              </div>
            </div>

            {/* Preview Panel */}
            <RevisionPreviewPanel metadata={metadata} blocks={blocks} />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
