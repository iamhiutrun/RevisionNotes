import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { unitAPI } from '../../services/api';

interface ContentBlock {
  id: string;
  type: 'text' | 'heading' | 'code' | 'callout' | 'list';
  content: string;
  language?: string;
  calloutType?: 'info' | 'warning' | 'tip' | 'definition';
  listType?: 'bullet' | 'numbered';
}

export default function SectionEditor() {
  const { courseId, unitId, sectionId } = useParams();
  const navigate = useNavigate();
  const isNewSubsection = window.location.pathname.includes('/subsections/new');
  const parentSectionId = isNewSubsection ? sectionId : null;
  
  const [sectionTitle, setSectionTitle] = useState(isNewSubsection ? '' : 'Introduction to Arrays');
  const [sectionStatus, setSectionStatus] = useState<'draft' | 'published'>('draft');
  const [learningObjectives, setLearningObjectives] = useState<string[]>(
    isNewSubsection ? [] : [
      'Understand what arrays are and why they are used',
      'Learn how to declare and initialize arrays in Python and Java',
      'Practice accessing and modifying array elements',
    ]
  );
  
  const [blocks, setBlocks] = useState<ContentBlock[]>(
    isNewSubsection ? [] : [
      {
        id: '1',
        type: 'heading',
        content: 'What is an Array?',
      },
      {
        id: '2',
        type: 'text',
        content: 'An array is a data structure that stores a collection of elements of the same type in contiguous memory locations. Think of it like a row of boxes, each containing a value.',
      },
      {
        id: '3',
        type: 'callout',
        content: 'Arrays have a fixed size that must be specified when they are created. Once created, the size cannot be changed.',
        calloutType: 'definition',
      },
      {
        id: '4',
        type: 'code',
        content: `# Python array declaration
numbers = [1, 2, 3, 4, 5]

# Java array declaration
int[] numbers = {1, 2, 3, 4, 5};`,
        language: 'python',
      },
    ]
  );

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(blocks[0]?.id || null);

  const addBlock = (type: ContentBlock['type']) => {
    const newBlock: ContentBlock = {
      id: Date.now().toString(),
      type,
      content: '',
      ...(type === 'code' && { language: 'python' }),
      ...(type === 'callout' && { calloutType: 'info' }),
      ...(type === 'list' && { listType: 'bullet' }),
    };
    setBlocks([...blocks, newBlock]);
    setSelectedBlockId(newBlock.id);
  };

  const updateBlock = (id: string, updates: Partial<ContentBlock>) => {
    setBlocks(blocks.map(block => block.id === id ? { ...block, ...updates } : block));
  };

  const deleteBlock = (id: string) => {
    if (blocks.length === 1) return;
    setBlocks(blocks.filter(block => block.id !== id));
    if (selectedBlockId === id) {
      setSelectedBlockId(blocks[0]?.id || null);
    }
  };

  const moveBlock = (id: string, direction: 'up' | 'down') => {
    const index = blocks.findIndex(b => b.id === id);
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === blocks.length - 1)) return;
    
    const newBlocks = [...blocks];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newBlocks[index], newBlocks[targetIndex]] = [newBlocks[targetIndex], newBlocks[index]];
    setBlocks(newBlocks);
  };

  const selectedBlock = blocks.find(b => b.id === selectedBlockId);

  const handleSave = async () => {
    if (isNewSubsection) {
      if (!sectionTitle.trim()) {
        alert('Please enter a title for the sub-sub-unit');
        return;
      }
      
      try {
        // Create new subsection (sub-sub-unit)
        await unitAPI.create(courseId!, {
          title: sectionTitle,
          status: sectionStatus,
          parentId: parentSectionId,
          blocks: blocks,
          learningObjectives: learningObjectives
        });
        
        alert('Sub-sub-unit created successfully!');
        // Navigate back to course structure
        navigate(`/admin/courses/${courseId}/structure`);
      } catch (error) {
        console.error('Error creating sub-sub-unit:', error);
        alert('Failed to create sub-sub-unit');
      }
    } else {
      // TODO: API call to update existing section
      console.log('Saving section...', { sectionTitle, learningObjectives, blocks });
      alert('Section saved successfully!');
    }
  };

  const handleCancel = () => {
    if (isNewSubsection) {
      navigate(`/admin/courses/${courseId}/structure`);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Left Sidebar - Structure Navigation */}
      <div className="w-80 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6 border-b border-slate-200">
          <nav className="flex items-center text-xs text-slate-500 mb-4 gap-1">
            <Link to="/admin/courses" className="hover:text-primary">Courses</Link>
            <span>/</span>
            <Link to={`/admin/courses/${courseId}/structure`} className="hover:text-primary">Course Structure</Link>
            {isNewSubsection && (
              <>
                <span>/</span>
                <span className="text-slate-900 font-medium">New Sub-sub-unit</span>
              </>
            )}
          </nav>
          <h2 className="text-lg font-bold text-slate-900">
            {isNewSubsection ? 'Create Sub-sub-unit' : 'Content Structure'}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {/* Section Title */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Section Title</label>
            <input
              type="text"
              value={sectionTitle}
              onChange={(e) => setSectionTitle(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {/* Content Blocks */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-xs font-semibold text-slate-500 uppercase">Content Blocks</label>
              <span className="text-xs text-slate-400">{blocks.length} blocks</span>
            </div>
            <div className="space-y-2">
              {blocks.map((block, index) => (
                <button
                  key={block.id}
                  onClick={() => setSelectedBlockId(block.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg border transition-colors ${
                    selectedBlockId === block.id
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[16px]">
                        {block.type === 'heading' ? 'title' : block.type === 'code' ? 'code' : block.type === 'callout' ? 'info' : block.type === 'list' ? 'format_list_bulleted' : 'notes'}
                      </span>
                      <span className="text-xs font-medium capitalize">{block.type}</span>
                    </div>
                    <span className="text-xs text-slate-400">#{index + 1}</span>
                  </div>
                  {block.content && (
                    <p className="text-xs text-slate-500 mt-1 truncate">{block.content.substring(0, 40)}...</p>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Add Block Buttons */}
          <div className="border-t border-slate-200 pt-4">
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-3">Add Block</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => addBlock('text')}
                className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">notes</span>
                Text
              </button>
              <button
                onClick={() => addBlock('heading')}
                className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">title</span>
                Heading
              </button>
              <button
                onClick={() => addBlock('code')}
                className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">code</span>
                Code
              </button>
              <button
                onClick={() => addBlock('callout')}
                className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">info</span>
                Callout
              </button>
              <button
                onClick={() => addBlock('list')}
                className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">format_list_bulleted</span>
                List
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
          <h1 className="text-xl font-bold text-slate-900">
            {isNewSubsection ? 'New Sub-sub-unit' : 'Section Editor'}
          </h1>
          <div className="flex items-center gap-3">
            {isNewSubsection && (
              <button 
                onClick={handleCancel}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                Cancel
              </button>
            )}
            {!isNewSubsection && (
              <button className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
                Preview
              </button>
            )}
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-primary hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors shadow-sm flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">save</span>
              {isNewSubsection ? 'Create Sub-sub-unit' : 'Save Section'}
            </button>
          </div>
        </div>

        {/* Editor Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Metadata Section - Only show for new subsections */}
            {isNewSubsection && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                <h3 className="font-semibold text-slate-900 mb-4">Sub-sub-unit Details</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={sectionTitle}
                      onChange={(e) => setSectionTitle(e.target.value)}
                      placeholder="e.g., Binary Number Systems"
                      className="w-full px-4 py-2.5 rounded-lg border-slate-200 focus:border-primary focus:ring-primary text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Status</label>
                    <select 
                      value={sectionStatus}
                      onChange={(e) => setSectionStatus(e.target.value as 'draft' | 'published')}
                      className="w-full px-4 py-2.5 rounded-lg border-slate-200 focus:border-primary focus:ring-primary text-sm text-slate-700"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
            
            {selectedBlock ? (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
                {/* Block Header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-200">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary">
                      {selectedBlock.type === 'heading' ? 'title' : selectedBlock.type === 'code' ? 'code' : selectedBlock.type === 'callout' ? 'info' : selectedBlock.type === 'list' ? 'format_list_bulleted' : 'notes'}
                    </span>
                    <h3 className="font-semibold text-slate-900 capitalize">{selectedBlock.type} Block</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => moveBlock(selectedBlock.id, 'up')}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Move Up"
                    >
                      <span className="material-symbols-outlined text-[20px]">arrow_upward</span>
                    </button>
                    <button
                      onClick={() => moveBlock(selectedBlock.id, 'down')}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Move Down"
                    >
                      <span className="material-symbols-outlined text-[20px]">arrow_downward</span>
                    </button>
                    <button
                      onClick={() => deleteBlock(selectedBlock.id)}
                      className="p-2 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
                      title="Delete Block"
                    >
                      <span className="material-symbols-outlined text-[20px]">delete</span>
                    </button>
                  </div>
                </div>

                {/* Block Content Editor */}
                <div className="p-6">
                  {selectedBlock.type === 'code' && (
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Language</label>
                      <select
                        value={selectedBlock.language || 'python'}
                        onChange={(e) => updateBlock(selectedBlock.id, { language: e.target.value })}
                        className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      >
                        <option value="python">Python</option>
                        <option value="java">Java</option>
                        <option value="javascript">JavaScript</option>
                        <option value="cpp">C++</option>
                        <option value="pseudocode">Pseudocode</option>
                      </select>
                    </div>
                  )}

                  {selectedBlock.type === 'callout' && (
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Callout Type</label>
                      <select
                        value={selectedBlock.calloutType || 'info'}
                        onChange={(e) => updateBlock(selectedBlock.id, { calloutType: e.target.value as any })}
                        className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      >
                        <option value="info">Information</option>
                        <option value="tip">Tip</option>
                        <option value="warning">Warning</option>
                        <option value="definition">Definition</option>
                      </select>
                    </div>
                  )}

                  {selectedBlock.type === 'list' && (
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-slate-700 mb-2">List Type</label>
                      <select
                        value={selectedBlock.listType || 'bullet'}
                        onChange={(e) => updateBlock(selectedBlock.id, { listType: e.target.value as any })}
                        className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      >
                        <option value="bullet">Bullet List</option>
                        <option value="numbered">Numbered List</option>
                      </select>
                    </div>
                  )}

                  <label className="block text-sm font-medium text-slate-700 mb-2">Content</label>
                  <textarea
                    value={selectedBlock.content}
                    onChange={(e) => updateBlock(selectedBlock.id, { content: e.target.value })}
                    placeholder={`Enter ${selectedBlock.type} content here...`}
                    rows={selectedBlock.type === 'code' ? 12 : selectedBlock.type === 'heading' ? 2 : 6}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-mono resize-y"
                  />
                  <p className="text-xs text-slate-500 mt-2">
                    {selectedBlock.type === 'code' && 'Write your code with proper syntax'}
                    {selectedBlock.type === 'text' && 'Support for markdown formatting'}
                    {selectedBlock.type === 'heading' && 'Keep headings concise and descriptive'}
                    {selectedBlock.type === 'callout' && 'Highlight important information'}
                    {selectedBlock.type === 'list' && 'Enter one item per line'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                <span className="material-symbols-outlined text-[48px] mb-4">edit_document</span>
                <p>Select a block from the left sidebar to start editing</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Sidebar - Metadata */}
      <div className="w-80 bg-white border-l border-slate-200 flex flex-col overflow-y-auto">
        <div className="p-6 border-b border-slate-200">
          <h3 className="text-lg font-bold text-slate-900">Section Metadata</h3>
        </div>

        <div className="p-6 space-y-6">
          {/* Status */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Status</label>
            <select className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Learning Objectives */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Learning Objectives</label>
            <div className="space-y-2">
              {learningObjectives.map((obj, index) => (
                <div key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <input
                    type="text"
                    value={obj}
                    onChange={(e) => {
                      const newObjectives = [...learningObjectives];
                      newObjectives[index] = e.target.value;
                      setLearningObjectives(newObjectives);
                    }}
                    className="flex-1 px-2 py-1 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              ))}
              <button
                onClick={() => setLearningObjectives([...learningObjectives, ''])}
                className="text-xs text-primary hover:text-blue-700 font-medium flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                Add Objective
              </button>
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Difficulty</label>
            <select className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          {/* Estimated Time */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Estimated Time (minutes)</label>
            <input
              type="number"
              defaultValue={15}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Tags</label>
            <div className="flex flex-wrap gap-2 mb-2">
              <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded-md">Arrays</span>
              <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded-md">Data Structures</span>
            </div>
            <input
              type="text"
              placeholder="Add tag..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
