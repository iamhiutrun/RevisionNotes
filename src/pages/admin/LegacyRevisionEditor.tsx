import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { unitAPI, courseAPI } from '../../services/api';
import Header from '../../components/Header';
import QuestionList from '../../components/QuestionList';
import QuestionEditor from '../../components/QuestionEditor';
import SettingsPanel from '../../components/SettingsPanel';
import RevisionToolbar from '../../components/RevisionToolbar';
import RevisionMetadataForm from '../../components/RevisionMetadataForm';
import RevisionContentEditor from '../../components/RevisionContentEditor';
import RevisionPreviewPanel from '../../components/RevisionPreviewPanel';
import AdminDashboard from '../../components/AdminDashboard';

// Types remain the same...
type Question = {
  id: number;
  text: string;
  code: string;
  language: string;
  options: string[];
  explanation: string;
  difficulty: string;
  curriculums: string[];
  topics: string[];
  status: 'editing' | 'complete';
};

type Metadata = {
  examBoard: string;
  subject: string;
  level: string;
  topic: string;
  subtopic: string;
  subSubtopic?: string;
  contentType: string;
  difficulty: string;
  estimatedTime: number;
};

type ContentBlock = {
  id: string;
  type: 'title' | 'text' | 'section' | 'callout' | 'code';
  content: string;
  title?: string;
  imageUrl?: string;
  imagePosition?: 'left' | 'right' | 'top' | 'bottom' | 'none';
  calloutType?: string;
  language?: string;
  filename?: string;
};

export default function LegacyRevisionEditor() {
  const navigate = useNavigate();
  const { courseId, sectionId, subsectionId } = useParams();
  
  // Check if we're in new subsection mode or edit mode
  const isNewSubsection = window.location.pathname.includes('/subsections/new');
  const isEditSubsection = window.location.pathname.includes('/subsections/') && window.location.pathname.includes('/edit');
  
  const [currentView, setCurrentView] = useState<'dashboard' | 'questions' | 'revision'>(
    (isNewSubsection || isEditSubsection) ? 'revision' : 'dashboard'
  );
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isLoadingParentData, setIsLoadingParentData] = useState(isNewSubsection || isEditSubsection);

  // Question Editor State
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: 1,
      text: 'What is the time complexity of binary search?',
      code: '',
      language: 'Java',
      options: [],
      explanation: '',
      difficulty: 'Medium',
      curriculums: [],
      topics: [],
      status: 'editing'
    },
    {
      id: 2,
      text: 'Explain the difference between a stack and a queue.',
      code: '',
      language: 'Python',
      options: [],
      explanation: '',
      difficulty: 'Easy',
      curriculums: [],
      topics: [],
      status: 'complete'
    },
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
      const token = localStorage.getItem('authToken');

      if (currentView === 'questions') {
        // Save questions
        const response = await fetch('http://localhost:3001/api/question-sets', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            title: 'Question Set',
            questions: questions,
            createdAt: new Date().toISOString(),
          }),
        });
        
        if (!response.ok) throw new Error('Failed to save');
        const data = await response.json();
        console.log('Saved with ID:', data.id);
      } else if (isNewSubsection && courseId && sectionId) {
        // Create new subsection
        const transformedBlocks = blocks.map((block, index) => {
          // Map type to valid enum values
          let type = block.type;
          if (type === 'title') {
            type = 'heading';
          }
          // Keep 'section' as 'section' - it's now supported in backend
          
          // Map calloutType to valid enum values
          let calloutType = block.calloutType;
          if (calloutType === 'Key Definition') {
            calloutType = 'definition';
          } else if (calloutType === 'Important') {
            calloutType = 'warning';
          } else if (calloutType === 'Tip') {
            calloutType = 'tip';
          } else if (calloutType === 'Info') {
            calloutType = 'info';
          }
          
          return {
            type,
            content: block.content,
            language: block.language,
            calloutType,
            title: block.title,
            filename: block.filename,
            imageUrl: block.imageUrl,
            imagePosition: block.imagePosition,
            order: index
          };
        });
        
        const subsectionData = {
          title: metadata.subSubtopic || 'Untitled Subsection',
          status: 'draft',
          parentId: sectionId,
          blocks: transformedBlocks,
          learningObjectives: []
        };
        
        await unitAPI.create(courseId, subsectionData);
        setHasUnsavedChanges(false);
        alert('Subsection created successfully!');
        navigate(`/admin/courses/${courseId}/structure`);
        return;
      } else if (isEditSubsection && courseId && subsectionId) {
        // Update existing subsection
        const transformedBlocks = blocks.map((block, index) => {
          // Map type to valid enum values
          let type = block.type;
          if (type === 'title') {
            type = 'heading';
          }
          // Keep 'section' as 'section' - it's now supported in backend
          
          // Map calloutType to valid enum values
          let calloutType = block.calloutType;
          if (calloutType === 'Key Definition') {
            calloutType = 'definition';
          } else if (calloutType === 'Important') {
            calloutType = 'warning';
          } else if (calloutType === 'Tip') {
            calloutType = 'tip';
          } else if (calloutType === 'Info') {
            calloutType = 'info';
          }
          
          return {
            type,
            content: block.content,
            language: block.language,
            calloutType,
            title: block.title,
            filename: block.filename,
            imageUrl: block.imageUrl,
            imagePosition: block.imagePosition,
            order: index
          };
        });
        
        const response = await fetch(`http://localhost:3001/api/courses/${courseId}/subsections/${subsectionId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            title: metadata.subSubtopic || 'Untitled Subsection',
            status: 'draft',
            blocks: transformedBlocks,
            learningObjectives: []
          })
        });
        
        if (!response.ok) throw new Error('Failed to update subsection');
        setHasUnsavedChanges(false);
        alert('Subsection updated successfully!');
        navigate(`/admin/courses/${courseId}/structure`);
        return;
      } else {
        // Save revision content
        const response = await fetch('http://localhost:3001/api/revision-content', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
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
    subSubtopic: isNewSubsection ? '' : undefined,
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
      calloutType: 'definition',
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
      newBlock.calloutType = 'definition';
      newBlock.title = '';
    }

    if (type === 'code') {
      newBlock.language = 'Java';
      newBlock.filename = '';
    }

    if (type === 'section') {
      newBlock.title = '';
      newBlock.imageUrl = '';
      newBlock.imagePosition = 'top';
    }

    setBlocks(prev => [...prev, newBlock]);
    setHasUnsavedChanges(true);
  };

  const handleReorderBlocks = (startIndex: number, endIndex: number) => {
    const newBlocks = [...blocks];
    const [removed] = newBlocks.splice(startIndex, 1);
    newBlocks.splice(endIndex, 0, removed);
    setBlocks(newBlocks);
    setHasUnsavedChanges(true);
  };

  const handleBackToSelection = () => {
    if ((isNewSubsection || isEditSubsection) && courseId) {
      // If creating or editing a subsection, go back to course structure
      if (hasUnsavedChanges) {
        if (confirm('You have unsaved changes. Are you sure you want to go back?')) {
          navigate(`/admin/courses/${courseId}/structure`);
        }
      } else {
        navigate(`/admin/courses/${courseId}/structure`);
      }
    } else {
      // Normal flow - go back to dashboard
      if (hasUnsavedChanges) {
        if (confirm('You have unsaved changes. Are you sure you want to go back?')) {
          setCurrentView('dashboard');
          setHasUnsavedChanges(false);
        }
      } else {
        setCurrentView('dashboard');
      }
    }
  };

  const handleEditContent = async (id: string) => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:3001/api/revision-content/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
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

  // Fetch parent section data when creating a new subsection OR load existing subsection data when editing
  useEffect(() => {
    const fetchSubsectionData = async () => {
      if (isNewSubsection && courseId && sectionId) {
        try {
          setIsLoadingParentData(true);
          
          // Fetch the entire course to get section details
          const response = await courseAPI.getById(courseId);
          const courseData = response.data || response;
          
          // Find the section in the course structure
          let parentSection: any = null;
          let parentUnit: any = null;
          
          for (const unit of courseData.units || []) {
            const section = (unit.sections || []).find((s: any) => s._id === sectionId);
            if (section) {
              parentSection = section;
              parentUnit = unit;
              break;
            }
          }
          
          if (parentSection && parentUnit) {
            // Pre-fill metadata with parent section information
            setMetadata(prev => ({
              ...prev,
              topic: parentUnit.title || prev.topic,
              subtopic: parentSection.title || prev.subtopic,
              subSubtopic: ''
            }));
          } else {
            console.warn('Parent section not found');
          }
        } catch (error) {
          console.error('Error fetching parent section data:', error);
        } finally {
          setIsLoadingParentData(false);
        }
      } else if (isEditSubsection && courseId && subsectionId) {
        try {
          setIsLoadingParentData(true);
          
          // Fetch the entire course to get subsection details
          const response = await courseAPI.getById(courseId);
          const courseData = response.data || response;
          
          // Find the subsection in the nested structure
          let foundSubsection: any = null;
          let parentSection: any = null;
          let parentUnit: any = null;
          
          for (const unit of courseData.units || []) {
            for (const section of unit.sections || []) {
              const subsection = (section.subsections || []).find((s: any) => s._id === subsectionId);
              if (subsection) {
                foundSubsection = subsection;
                parentSection = section;
                parentUnit = unit;
                break;
              }
            }
            if (foundSubsection) break;
          }
          
          if (foundSubsection && parentSection && parentUnit) {
            // Load existing subsection data
            setMetadata(prev => ({
              ...prev,
              topic: parentUnit.title || prev.topic,
              subtopic: parentSection.title || prev.subtopic,
              subSubtopic: foundSubsection.title || ''
            }));
            
            // Load blocks - transform from backend format to frontend format
            if (foundSubsection.blocks && foundSubsection.blocks.length > 0) {
              const transformedBlocks = foundSubsection.blocks.map((block: any) => ({
                id: block._id || Date.now().toString() + Math.random(),
                type: block.type === 'heading' ? 'title' : block.type, // 'section' stays as 'section'
                content: block.content || '',
                language: block.language,
                calloutType: block.calloutType === 'definition' ? 'definition' : block.calloutType,
                title: block.title || '',
                filename: block.filename || '',
                imageUrl: block.imageUrl || '',
                imagePosition: block.imagePosition || 'top'
              }));
              setBlocks(transformedBlocks);
            }
          } else {
            console.warn('Subsection not found');
          }
        } catch (error) {
          console.error('Error fetching subsection data:', error);
        } finally {
          setIsLoadingParentData(false);
        }
      }
    };

    fetchSubsectionData();
  }, [isNewSubsection, isEditSubsection, courseId, sectionId, subsectionId]);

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
            <div className="max-w-[1600px] mx-auto flex items-center justify-between">
              <button
                onClick={handleBackToSelection}
                className="flex items-center gap-2 text-text-secondary dark:text-gray-400 text-sm font-medium hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                <span>{(isNewSubsection || isEditSubsection) ? 'Back to Course Structure' : 'Back to Selection'}</span>
              </button>
              {(isNewSubsection || isEditSubsection) && (
                <button
                  onClick={handleSaveSet}
                  className="px-6 py-2.5 bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg transition-colors"
                >
                  {isEditSubsection ? 'Update Subsection' : 'Create Subsection'}
                </button>
              )}
            </div>
          </div>

          {/* Revision Content Editor */}
          <div className="flex-1 flex min-h-0">
            {/* Editor Panel */}
            <div className="w-full lg:w-[60%] xl:w-[65%] flex flex-col bg-white dark:bg-background-dark border-r border-gray-200 dark:border-gray-800 overflow-y-auto">
              <RevisionToolbar onAddBlock={handleAddBlock} />
              
              {isLoadingParentData ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                    <p className="text-slate-600 text-sm font-medium">Loading parent section data...</p>
                  </div>
                </div>
              ) : (
                <div className="p-4 md:p-6 lg:p-10 bg-gray-50/50 dark:bg-background-dark">
                  <div className="max-w-3xl mx-auto space-y-6">
                    <RevisionMetadataForm 
                      metadata={metadata}
                      onChange={handleMetadataChange}
                      isSubsection={isNewSubsection || isEditSubsection}
                    />
                    
                    <RevisionContentEditor
                      blocks={blocks}
                      onChange={handleBlockChange}
                      onDelete={handleBlockDelete}
                      onAdd={handleAddBlock}
                      onReorder={handleReorderBlocks}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Preview Panel */}
            <RevisionPreviewPanel metadata={metadata} blocks={blocks} />
          </div>
        </div>
      )}
    </div>
  );
}
