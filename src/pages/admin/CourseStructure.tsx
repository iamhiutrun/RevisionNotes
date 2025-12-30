import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { courseAPI, unitAPI } from '../../services/api';

interface TreeNode {
  _id: string;
  title: string;
  type: 'unit' | 'section' | 'subsection';
  status: 'published' | 'draft' | 'empty';
  children?: TreeNode[];
  expanded?: boolean;
  parentId?: string;
  parentUnitId?: string;
}

export default function CourseStructure() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<any>(null);
  const [treeData, setTreeData] = useState<TreeNode[]>([]);
  const [selectedNode, setSelectedNode] = useState<TreeNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCreatingUnit, setIsCreatingUnit] = useState(false);
  const [newUnitData, setNewUnitData] = useState({
    title: '',
    status: 'draft' as 'published' | 'draft',
    description: ''
  });
  const [isCreatingSection, setIsCreatingSection] = useState(false);
  const [parentUnitId, setParentUnitId] = useState<string | null>(null);
  const [newSectionData, setNewSectionData] = useState({
    title: '',
    status: 'draft' as 'published' | 'draft',
    description: ''
  });
  const [editedNode, setEditedNode] = useState<{
    title: string;
    status: 'published' | 'draft';
    description: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [subsectionContent, setSubsectionContent] = useState<any>(null);
  const [loadingContent, setLoadingContent] = useState(false);

  useEffect(() => {
    if (courseId) {
      fetchCourseStructure();
    }
  }, [courseId]);

  const fetchCourseStructure = async () => {
    try {
      setLoading(true);
      const response = await courseAPI.getById(courseId!);
      const courseData = response.data || response;
      setCourse(courseData);
      
      // Transform units into tree structure with 3 levels: unit > section > subsection
      const units: TreeNode[] = (courseData.units || []).map((unit: any) => ({
        _id: unit._id,
        title: unit.title,
        type: 'unit',
        status: unit.status || 'draft',
        expanded: true,
        children: (unit.sections || []).map((section: any) => ({
          _id: section._id,
          title: section.title,
          type: 'section',
          status: section.status || 'empty',
          expanded: false,
          parentUnitId: unit._id,
          children: (section.subsections || []).map((subsection: any) => ({
            _id: subsection._id,
            title: subsection.title,
            type: 'subsection',
            status: subsection.status || 'draft',
            expanded: false,
            parentUnitId: unit._id,
            parentId: section._id,
            children: []
          }))
        }))
      }));
      
      setTreeData(units);
      if (units.length > 0 && units[0].children && units[0].children.length > 0) {
        setSelectedNode(units[0].children[0]);
      }
    } catch (error) {
      console.error('Error fetching course structure:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (nodeId: string) => {
    const updateTree = (nodes: TreeNode[]): TreeNode[] => {
      return nodes.map(node => {
        if (node._id === nodeId) {
          return { ...node, expanded: !node.expanded };
        }
        if (node.children) {
          return { ...node, children: updateTree(node.children) };
        }
        return node;
      });
    };
    setTreeData(updateTree(treeData));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-status-published';
      case 'draft': return 'bg-status-draft';
      default: return 'bg-status-empty';
    }
  };

  const handleCreateUnit = () => {
    setIsCreatingUnit(true);
    setSelectedNode(null);
    setNewUnitData({
      title: '',
      status: 'draft',
      description: ''
    });
  };

  const handleSaveNewUnit = async () => {
    if (!newUnitData.title.trim()) {
      alert('Please enter a unit title');
      return;
    }

    try {
      // Call API to create unit
      await unitAPI.create(courseId!, {
        title: newUnitData.title,
        status: newUnitData.status,
        description: newUnitData.description
      });
      
      // Refresh course structure
      await fetchCourseStructure();
      
      // Reset form
      setIsCreatingUnit(false);
      setNewUnitData({ title: '', status: 'draft', description: '' });
    } catch (error) {
      console.error('Error creating unit:', error);
      alert('Failed to create unit');
    }
  };

  const handleCancelNewUnit = () => {
    setIsCreatingUnit(false);
    setNewUnitData({ title: '', status: 'draft', description: '' });
  };

  const handleCreateSection = (unitId: string) => {
    setIsCreatingSection(true);
    setParentUnitId(unitId);
    setSelectedNode(null);
    setIsCreatingUnit(false);
    setNewSectionData({ title: '', status: 'draft', description: '' });
  };

  const handleSaveNewSection = async () => {
    if (!newSectionData.title.trim()) {
      alert('Please enter a sub-unit title');
      return;
    }

    try {
      // Call API to create section under unit
      await unitAPI.create(courseId!, {
        title: newSectionData.title,
        status: newSectionData.status,
        description: newSectionData.description,
        parentId: parentUnitId
      });
      
      // Refresh course structure
      await fetchCourseStructure();
      
      // Reset form
      setIsCreatingSection(false);
      setParentUnitId(null);
      setNewSectionData({ title: '', status: 'draft', description: '' });
    } catch (error) {
      console.error('Error creating section:', error);
      alert('Failed to create sub-unit');
    }
  };

  const handleCancelNewSection = () => {
    setIsCreatingSection(false);
    setParentUnitId(null);
    setNewSectionData({ title: '', status: 'draft', description: '' });
  };

  const handleCreateSubsection = (sectionId: string) => {
    // Navigate to section editor with parent section information
    navigate(`/admin/courses/${courseId}/sections/${sectionId}/subsections/new`);
  };

  const handleSelectNode = async (node: TreeNode) => {
    setSelectedNode(node);
    setEditedNode({
      title: node.title,
      status: node.status,
      description: ''
    });
    setIsEditing(false);
    
    // Fetch subsection content if it's a subsection
    if (node.type === 'subsection' && courseId) {
      setLoadingContent(true);
      try {
        // Fetch the full course to get subsection details
        const response = await courseAPI.getById(courseId);
        const courseData = response.data || response;
        
        // Find the subsection in the nested structure
        let foundSubsection = null;
        for (const unit of courseData.units || []) {
          for (const section of unit.sections || []) {
            const subsection = (section.subsections || []).find((s: any) => s._id === node._id);
            if (subsection) {
              foundSubsection = subsection;
              break;
            }
          }
          if (foundSubsection) break;
        }
        
        setSubsectionContent(foundSubsection);
      } catch (error) {
        console.error('Error fetching subsection content:', error);
      } finally {
        setLoadingContent(false);
      }
    } else {
      setSubsectionContent(null);
    }
  };

  const handleStartEdit = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    if (selectedNode) {
      setEditedNode({
        title: selectedNode.title,
        status: selectedNode.status,
        description: ''
      });
    }
    setIsEditing(false);
  };

  const handleSaveNodeChanges = async () => {
    if (!selectedNode || !editedNode || !courseId) return;

    if (!editedNode.title.trim()) {
      alert('Please enter a title');
      return;
    }

    try {
      setIsSaving(true);
      
      const updateData = {
        title: editedNode.title,
        status: editedNode.status,
        description: editedNode.description
      };

      // Use different API endpoints based on node type
      if (selectedNode.type === 'unit') {
        // Update unit
        await unitAPI.update(courseId, selectedNode._id, updateData);
      } else if (selectedNode.type === 'section' && selectedNode.parentUnitId) {
        // Update section
        const response = await fetch(`http://localhost:3001/api/courses/${courseId}/units/${selectedNode.parentUnitId}/sections/${selectedNode._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          },
          body: JSON.stringify(updateData)
        });
        if (!response.ok) throw new Error('Failed to update section');
      } else if (selectedNode.type === 'subsection') {
        // Update subsection
        const response = await fetch(`http://localhost:3001/api/courses/${courseId}/subsections/${selectedNode._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          },
          body: JSON.stringify(updateData)
        });
        if (!response.ok) throw new Error('Failed to update subsection');
      }

      // Refresh course structure
      await fetchCourseStructure();
      
      setIsEditing(false);
      alert('Changes saved successfully!');
    } catch (error) {
      console.error('Error saving changes:', error);
      alert('Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteNode = async () => {
    if (!selectedNode || !courseId) return;

    const nodeType = selectedNode.type === 'unit' ? 'unit' : selectedNode.type === 'section' ? 'sub-unit' : 'sub-sub-unit';
    
    if (!confirm(`Are you sure you want to delete this ${nodeType}? This action cannot be undone.`)) {
      return;
    }

    try {
      // Use different API endpoints based on node type
      if (selectedNode.type === 'unit') {
        await unitAPI.delete(courseId, selectedNode._id);
      } else if (selectedNode.type === 'section' && selectedNode.parentUnitId) {
        const response = await fetch(`http://localhost:3001/api/courses/${courseId}/units/${selectedNode.parentUnitId}/sections/${selectedNode._id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          }
        });
        if (!response.ok) throw new Error('Failed to delete section');
      } else if (selectedNode.type === 'subsection') {
        const response = await fetch(`http://localhost:3001/api/courses/${courseId}/subsections/${selectedNode._id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          }
        });
        if (!response.ok) throw new Error('Failed to delete subsection');
      }
      
      await fetchCourseStructure();
      setSelectedNode(null);
      setEditedNode(null);
      alert(`${nodeType} deleted successfully!`);
    } catch (error) {
      console.error('Error deleting node:', error);
      alert('Failed to delete');
    }
  };

  const renderTreeNode = (node: TreeNode, level: number = 0) => {
    const hasChildren = node.children && node.children.length > 0;
    const isSelected = selectedNode?._id === node._id;
    const showAddButton = node.type === 'unit' || node.type === 'section';

    return (
      <div key={node._id} className="mb-2">
        <div
          onClick={() => handleSelectNode(node)}
          className={`flex items-center gap-2 p-2 cursor-pointer group transition-all ${
            isSelected
              ? 'bg-primary/10 border-l-4 border-primary shadow-sm'
              : level === 0
              ? 'bg-surface-subtle border-l-4 border-transparent hover:border-slate-300'
              : 'hover:bg-slate-50 border-l-4 border-transparent hover:border-slate-200'
          }`}
          style={{ paddingLeft: `${level * 24 + 8}px` }}
        >
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(node._id);
              }}
              className="p-0.5 hover:bg-slate-200 rounded text-text-secondary"
            >
              <span className="material-symbols-outlined text-[20px]">
                {node.expanded ? 'arrow_drop_down' : 'arrow_right'}
              </span>
            </button>
          )}
          {!hasChildren && showAddButton && <div className="w-6" />}
          {!showAddButton && !hasChildren && <div className="w-6" />}
          
          <span className={`material-symbols-outlined ${isSelected ? 'text-primary-dark' : 'text-slate-500'} text-[20px]`}>
            {node.type === 'subsection' ? 'article' : (node.expanded ? 'folder_open' : 'folder')}
          </span>
          
          <div className="flex-grow">
            <div className={`font-semibold text-sm ${isSelected ? 'text-slate-900' : 'text-slate-800'}`}>
              {node.title}
            </div>
            <div className={`text-[10px] uppercase font-bold tracking-wider ${
              isSelected ? 'text-primary-dark' : 'text-slate-400'
            }`}>
              {node.type === 'section' ? 'Sub-unit' : node.type === 'subsection' ? 'Sub-sub-unit' : node.type} • {node.status}
            </div>
          </div>
          
          {level === 0 && (
            <span className="material-symbols-outlined text-slate-300 group-hover:text-slate-500 text-[18px]">
              drag_indicator
            </span>
          )}
          {level > 0 && (
            <div className={`size-2 rounded-full ${getStatusColor(node.status)}`} />
          )}
        </div>
        
        {hasChildren && node.expanded && (
          <div>
            {node.children!.map(child => renderTreeNode(child, level + 1))}
            
            {/* Draft new section preview under parent unit */}
            {node.type === 'unit' && isCreatingSection && parentUnitId === node._id && newSectionData.title && (
              <div className="opacity-60 mb-2" style={{ paddingLeft: `${(level + 1) * 24 + 8}px` }}>
                <div className="flex items-center gap-2 p-2 bg-amber-50 border-l-4 border-amber-400">
                  <span className="material-symbols-outlined text-amber-500 text-[20px]">folder</span>
                  <div className="flex-grow">
                    <div className="font-semibold text-sm text-slate-800">{newSectionData.title || 'New Sub-unit'}</div>
                    <div className="text-[10px] uppercase font-bold tracking-wider text-amber-600">
                      sub-unit • {newSectionData.status} • unsaved
                    </div>
                  </div>
                  <div className="size-2 rounded-full bg-amber-400"></div>
                </div>
              </div>
            )}
            
            {/* Add Sub-unit button for Units, Add Sub-sub-unit button for Sections */}
            {node.type === 'unit' && (
              <button 
                onClick={() => handleCreateSection(node._id)}
                className="w-full text-left py-2 px-2 hover:bg-slate-50 flex items-center gap-1 text-xs text-primary font-medium transition-colors"
                style={{ paddingLeft: `${(level + 1) * 24 + 8}px` }}
              >
                <span className="material-symbols-outlined text-[14px]">add</span> Add Sub-unit
              </button>
            )}
            {node.type === 'section' && (
              <button 
                onClick={() => handleCreateSubsection(node._id)}
                className="w-full text-left py-2 px-2 hover:bg-slate-50 flex items-center gap-1 text-xs text-primary font-medium transition-colors"
                style={{ paddingLeft: `${(level + 1) * 24 + 8}px` }}
              >
                <span className="material-symbols-outlined text-[14px]">add</span> Add Sub-sub-unit
              </button>
            )}
          </div>
        )}
        
        {/* Show Add Sub-unit button even when unit/section is collapsed or has no children */}
        {!hasChildren && node.type === 'unit' && (
          <>
            {/* Draft new section preview under parent unit (when unit has no children) */}
            {isCreatingSection && parentUnitId === node._id && newSectionData.title && (
              <div className="opacity-60 mb-2" style={{ paddingLeft: `${(level + 1) * 24 + 8}px` }}>
                <div className="flex items-center gap-2 p-2 bg-amber-50 border-l-4 border-amber-400">
                  <span className="material-symbols-outlined text-amber-500 text-[20px]">folder</span>
                  <div className="flex-grow">
                    <div className="font-semibold text-sm text-slate-800">{newSectionData.title || 'New Sub-unit'}</div>
                    <div className="text-[10px] uppercase font-bold tracking-wider text-amber-600">
                      sub-unit • {newSectionData.status} • unsaved
                    </div>
                  </div>
                  <div className="size-2 rounded-full bg-amber-400"></div>
                </div>
              </div>
            )}
            
            <button 
              onClick={() => handleCreateSection(node._id)}
              className="w-full text-left py-2 px-2 hover:bg-slate-50 flex items-center gap-1 text-xs text-primary font-medium transition-colors"
              style={{ paddingLeft: `${(level + 1) * 24 + 8}px` }}
            >
              <span className="material-symbols-outlined text-[14px]">add</span> Add Sub-unit
            </button>
          </>
        )}
        {!hasChildren && node.type === 'section' && (
          <button 
            onClick={() => handleCreateSubsection(node._id)}
            className="w-full text-left py-2 px-2 hover:bg-slate-50 flex items-center gap-1 text-xs text-primary font-medium transition-colors"
            style={{ paddingLeft: `${(level + 1) * 24 + 8}px` }}
          >
            <span className="material-symbols-outlined text-[14px]">add</span> Add Sub-sub-unit
          </button>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
          <p className="text-slate-600 text-sm font-medium">Loading course structure...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background-light overflow-hidden">
      {/* Header */}
      <header className="flex-none w-full border-b border-border-color bg-surface-light h-16 px-6 flex items-center justify-between shadow-soft z-20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 group">
            <div className="size-8 bg-primary rounded-lg flex items-center justify-center text-white">
              <span className="material-symbols-outlined text-[20px]">admin_panel_settings</span>
            </div>
            <span className="font-display font-bold text-lg text-text-main">EduAdmin</span>
          </div>
          <div className="h-6 w-px bg-slate-200"></div>
          <nav className="flex items-center gap-1 text-sm text-text-secondary">
            <button
              onClick={() => navigate('/admin/courses')}
              className="hover:text-text-main transition-colors px-2 py-1 rounded hover:bg-slate-50"
            >
              Courses
            </button>
            <span className="material-symbols-outlined text-base text-text-muted">chevron_right</span>
            <div className="flex items-center gap-2 px-2 py-1 bg-slate-100 rounded text-text-main font-medium">
              <span className="material-symbols-outlined text-base">school</span>
              {course?.title || 'Loading...'}
            </div>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 px-4 py-2 bg-text-main text-white rounded-lg text-sm font-semibold hover:bg-slate-800 transition-colors shadow-sm">
            <span className="material-symbols-outlined text-[18px]">visibility</span>
            Preview Course
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex w-full overflow-hidden">
        {/* Left Sidebar - Tree Structure */}
        <div className="w-[450px] flex-none border-r border-border-color bg-white flex flex-col h-full z-10 shadow-soft">
          <div className="p-4 border-b border-border-color flex items-center justify-between bg-white sticky top-0 z-10">
            <h2 className="font-display font-bold text-lg text-slate-800">Structure</h2>
            <div className="flex gap-1">
              <button className="p-1.5 text-text-secondary hover:bg-slate-100 rounded" title="Expand All">
                <span className="material-symbols-outlined text-[20px]">unfold_more</span>
              </button>
              <button className="p-1.5 text-text-secondary hover:bg-slate-100 rounded" title="Collapse All">
                <span className="material-symbols-outlined text-[20px]">unfold_less</span>
              </button>
              <button
                onClick={handleCreateUnit}
                className="p-1.5 text-primary hover:bg-primary/10 rounded"
                title="Add Unit"
              >
                <span className="material-symbols-outlined text-[20px]">add_circle</span>
              </button>
            </div>
          </div>
          
          <div className="flex-grow overflow-y-auto p-4 pb-20 relative">
            {treeData.map(node => renderTreeNode(node))}
            
            {/* Draft new unit preview */}
            {isCreatingUnit && newUnitData.title && (
              <div className="mb-2 opacity-60">
                <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-50 border border-amber-200 border-dashed">
                  <div className="w-6" />
                  <span className="material-symbols-outlined text-amber-500 text-[20px]">folder</span>
                  <div className="flex-grow">
                    <div className="font-semibold text-sm text-slate-800">{newUnitData.title || 'New Unit'}</div>
                    <div className="text-[10px] uppercase font-bold tracking-wider text-amber-600">
                      unit • {newUnitData.status} • unsaved
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-slate-300 text-[18px]">drag_indicator</span>
                </div>
              </div>
            )}
            
            <button
              onClick={handleCreateUnit}
              className="w-full py-3 border-2 border-dashed border-slate-200 rounded-lg text-slate-500 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2 text-sm font-semibold mt-4"
            >
              <span className="material-symbols-outlined">add</span> Create New Unit
            </button>
          </div>
        </div>

        {/* Right Panel - Node Details */}
        <div className="flex-grow bg-slate-50 overflow-y-auto p-8 lg:p-12 relative">
          {isCreatingSection ? (
            <div className="max-w-4xl mx-auto space-y-8">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                    <span>Course Structure</span>
                    <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                    <span className="text-slate-800 font-medium">New Sub-unit</span>
                  </div>
                  <h1 className="text-3xl font-display font-bold text-slate-900">Create New Sub-unit</h1>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-amber-600 font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">edit</span> Unsaved changes
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-card p-8 border border-slate-100">
                <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleSaveNewSection(); }}>
                  {/* Title and Level */}
                  <div className="grid grid-cols-3 gap-6">
                    <div className="col-span-2">
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        Node Title <span className="text-red-500">*</span>
                      </label>
                      <input
                        className="w-full px-4 py-3 rounded-lg border-slate-200 focus:border-primary focus:ring-primary font-display text-lg font-medium text-slate-900 placeholder:text-slate-400"
                        type="text"
                        placeholder="e.g., 1.1 Number Systems"
                        value={newSectionData.title}
                        onChange={(e) => setNewSectionData({ ...newSectionData, title: e.target.value })}
                        autoFocus
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Level</label>
                      <div className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 text-sm font-medium flex items-center gap-2 cursor-not-allowed">
                        <span className="material-symbols-outlined text-[18px]">folder</span> Sub-unit
                      </div>
                    </div>
                  </div>
                  
                  {/* Status and Order */}
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Status</label>
                      <select 
                        className="w-full px-4 py-2.5 rounded-lg border-slate-200 focus:border-primary focus:ring-primary text-sm text-slate-700"
                        value={newSectionData.status}
                        onChange={(e) => setNewSectionData({ ...newSectionData, status: e.target.value as 'published' | 'draft' })}
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Order Index</label>
                      <input
                        className="w-full px-4 py-2.5 rounded-lg border-slate-200 focus:border-primary focus:ring-primary text-sm text-slate-700"
                        type="number"
                        defaultValue={1}
                        disabled
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Internal Description (Optional)</label>
                    <textarea
                      className="w-full px-4 py-3 rounded-lg border-slate-200 focus:border-primary focus:ring-primary text-sm text-slate-700 placeholder:text-slate-400"
                      placeholder="Notes for other editors..."
                      rows={3}
                      value={newSectionData.description}
                      onChange={(e) => setNewSectionData({ ...newSectionData, description: e.target.value })}
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={handleCancelNewSection}
                      className="px-6 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex items-center gap-2 px-8 py-2.5 bg-primary text-slate-900 font-bold text-sm rounded-xl shadow-[0_4px_0_0_#24c762] hover:bg-[#24c762] hover:shadow-[0_2px_0_0_#1ea350] hover:translate-y-[2px] active:translate-y-[4px] active:shadow-none transition-all"
                    >
                      <span className="material-symbols-outlined text-[20px]">add_circle</span>
                      Create Sub-unit
                    </button>
                  </div>
                </form>
              </div>

              <div className="p-6 bg-blue-50 rounded-xl border border-blue-100 flex items-start gap-4">
                <span className="material-symbols-outlined text-blue-500 mt-1">info</span>
                <div>
                  <h4 className="font-bold text-blue-900 text-sm">Creating New Sub-unit</h4>
                  <p className="text-blue-700 text-sm mt-1">
                    This sub-unit will be added under the selected unit. You can add sub-sub-units and content after creation.
                  </p>
                </div>
              </div>
            </div>
          ) : isCreatingUnit ? (
            <div className="max-w-4xl mx-auto space-y-8">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                    <span>Course Structure</span>
                    <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                    <span className="text-slate-800 font-medium">New Unit</span>
                  </div>
                  <h1 className="text-3xl font-display font-bold text-slate-900">Create New Unit</h1>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-amber-600 font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">edit</span> Unsaved changes
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-card p-8 border border-slate-100">
                <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleSaveNewUnit(); }}>
                  {/* Title and Level */}
                  <div className="grid grid-cols-3 gap-6">
                    <div className="col-span-2">
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        Node Title <span className="text-red-500">*</span>
                      </label>
                      <input
                        className="w-full px-4 py-3 rounded-lg border-slate-200 focus:border-primary focus:ring-primary font-display text-lg font-medium text-slate-900 placeholder:text-slate-400"
                        type="text"
                        placeholder="e.g., Unit 1: Data Representation"
                        value={newUnitData.title}
                        onChange={(e) => setNewUnitData({ ...newUnitData, title: e.target.value })}
                        autoFocus
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Level</label>
                      <div className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 text-sm font-medium flex items-center gap-2 cursor-not-allowed">
                        <span className="material-symbols-outlined text-[18px]">folder_open</span> Unit
                      </div>
                    </div>
                  </div>
                  
                  {/* Status and Order */}
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Status</label>
                      <select 
                        className="w-full px-4 py-2.5 rounded-lg border-slate-200 focus:border-primary focus:ring-primary text-sm text-slate-700"
                        value={newUnitData.status}
                        onChange={(e) => setNewUnitData({ ...newUnitData, status: e.target.value as 'published' | 'draft' })}
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Order Index</label>
                      <input
                        className="w-full px-4 py-2.5 rounded-lg border-slate-200 focus:border-primary focus:ring-primary text-sm text-slate-700"
                        type="number"
                        defaultValue={treeData.length + 1}
                        disabled
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Internal Description (Optional)</label>
                    <textarea
                      className="w-full px-4 py-3 rounded-lg border-slate-200 focus:border-primary focus:ring-primary text-sm text-slate-700 placeholder:text-slate-400"
                      placeholder="Notes for other editors..."
                      rows={3}
                      value={newUnitData.description}
                      onChange={(e) => setNewUnitData({ ...newUnitData, description: e.target.value })}
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={handleCancelNewUnit}
                      className="px-6 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex items-center gap-2 px-8 py-2.5 bg-primary text-slate-900 font-bold text-sm rounded-xl shadow-[0_4px_0_0_#24c762] hover:bg-[#24c762] hover:shadow-[0_2px_0_0_#1ea350] hover:translate-y-[2px] active:translate-y-[4px] active:shadow-none transition-all"
                    >
                      <span className="material-symbols-outlined text-[20px]">add_circle</span>
                      Create Unit
                    </button>
                  </div>
                </form>
              </div>

              <div className="p-6 bg-blue-50 rounded-xl border border-blue-100 flex items-start gap-4">
                <span className="material-symbols-outlined text-blue-500 mt-1">info</span>
                <div>
                  <h4 className="font-bold text-blue-900 text-sm">Creating New Unit</h4>
                  <p className="text-blue-700 text-sm mt-1">
                    Fill in the unit details and click "Create Unit" to save. You can add sub-units and content after creation.
                  </p>
                </div>
              </div>
            </div>
          ) : selectedNode ? (
            <div className="max-w-4xl mx-auto space-y-8">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                    <span>Course Structure</span>
                    <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                    <span className="text-slate-800 font-medium">{selectedNode.title}</span>
                  </div>
                  <h1 className="text-3xl font-display font-bold text-slate-900">
                    Edit {selectedNode.type === 'unit' ? 'Unit' : selectedNode.type === 'section' ? 'Sub-unit' : 'Sub-sub-unit'}
                  </h1>
                </div>
                <div className="flex items-center gap-3">
                  {!isEditing ? (
                    <>
                      {selectedNode.type === 'subsection' && (
                        <>
                          <button
                            onClick={() => navigate(`/admin/courses/${courseId}/subsections/${selectedNode._id}/edit`)}
                            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg transition-colors"
                          >
                            <span className="material-symbols-outlined text-[18px]">edit_note</span>
                            Edit Content
                          </button>
                          <div className="h-6 w-px bg-slate-200"></div>
                        </>
                      )}
                      <button
                        onClick={handleStartEdit}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">edit</span>
                        Edit {selectedNode.type === 'subsection' ? 'Info' : ''}
                      </button>
                      <div className="h-6 w-px bg-slate-200"></div>
                      <button 
                        onClick={handleDeleteNode}
                        className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors" 
                        title="Delete Node"
                      >
                        <span className="material-symbols-outlined">delete</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={handleCancelEdit}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-[18px]">close</span>
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveNodeChanges}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
                      >
                        {isSaving ? (
                          <>
                            <span className="material-symbols-outlined text-[18px] animate-spin">refresh</span>
                            Saving...
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-[18px]">save</span>
                            Save Changes
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-card p-8 border border-slate-100">
                <form className="space-y-6">
                  {/* Title and Level */}
                  <div className="grid grid-cols-3 gap-6">
                    <div className="col-span-2">
                      <label className="block text-sm font-bold text-slate-700 mb-2">Node Title</label>
                      <input
                        className="w-full px-4 py-3 rounded-lg border-slate-200 focus:border-primary focus:ring-primary font-display text-lg font-medium text-slate-900 placeholder:text-slate-400 disabled:bg-gray-50 disabled:cursor-not-allowed"
                        type="text"
                        value={editedNode?.title || selectedNode.title}
                        onChange={(e) => setEditedNode(prev => prev ? { ...prev, title: e.target.value } : null)}
                        disabled={!isEditing}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Level</label>
                      <div className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 text-sm font-medium flex items-center gap-2 cursor-not-allowed">
                        <span className="material-symbols-outlined text-[18px]">
                          {selectedNode.type === 'unit' ? 'folder_open' : selectedNode.type === 'section' ? 'folder' : 'article'}
                        </span> 
                        {selectedNode.type === 'unit' ? 'Unit' : selectedNode.type === 'section' ? 'Sub-unit' : 'Sub-sub-unit'}
                      </div>
                    </div>
                  </div>
                  
                  {/* Status and Order */}
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Status</label>
                      <select 
                        className="w-full px-4 py-2.5 rounded-lg border-slate-200 focus:border-primary focus:ring-primary text-sm text-slate-700 disabled:bg-gray-50 disabled:cursor-not-allowed"
                        value={editedNode?.status || selectedNode.status}
                        onChange={(e) => setEditedNode(prev => prev ? { ...prev, status: e.target.value as 'published' | 'draft' } : null)}
                        disabled={!isEditing}
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Order Index</label>
                      <input
                        className="w-full px-4 py-2.5 rounded-lg border-slate-200 focus:border-primary focus:ring-primary text-sm text-slate-700"
                        type="number"
                        defaultValue="1"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Internal Description (Optional)</label>
                    <textarea
                      className="w-full px-4 py-3 rounded-lg border-slate-200 focus:border-primary focus:ring-primary text-sm text-slate-700 placeholder:text-slate-400 disabled:bg-gray-50 disabled:cursor-not-allowed"
                      placeholder="Notes for other editors..."
                      rows={3}
                      value={editedNode?.description || ''}
                      onChange={(e) => setEditedNode(prev => prev ? { ...prev, description: e.target.value } : null)}
                      disabled={!isEditing}
                    />
                  </div>
                </form>
              </div>

              {/* Content Preview for Subsections */}
              {selectedNode.type === 'subsection' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-display font-bold text-slate-900">Content Preview</h3>
                    <button
                      onClick={() => navigate(`/admin/courses/${courseId}/subsections/${selectedNode._id}/edit`)}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm bg-primary/10 hover:bg-primary/20 text-primary font-semibold rounded-lg transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                      Open in Editor
                    </button>
                  </div>
                  
                  {loadingContent ? (
                    <div className="bg-white rounded-xl border border-slate-100 p-8 flex items-center justify-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                        <p className="text-sm text-slate-500">Loading content...</p>
                      </div>
                    </div>
                  ) : subsectionContent && subsectionContent.blocks && subsectionContent.blocks.length > 0 ? (
                    <div className="bg-white rounded-xl border border-slate-100 p-6 space-y-4">
                      {subsectionContent.blocks.slice(0, 5).map((block: any, index: number) => (
                        <div key={index} className="border-b border-slate-100 pb-3 last:border-0">
                          {block.type === 'heading' && (
                            <h4 className="text-lg font-bold text-slate-900">{block.content}</h4>
                          )}
                          {block.type === 'text' && (
                            <p className="text-slate-700 text-sm">{block.content.substring(0, 150)}{block.content.length > 150 ? '...' : ''}</p>
                          )}
                          {block.type === 'code' && (
                            <div className="bg-slate-900 text-white p-3 rounded text-xs font-mono">
                              <div className="text-slate-400 mb-1">{block.language}</div>
                              <pre>{block.content.substring(0, 100)}{block.content.length > 100 ? '...' : ''}</pre>
                            </div>
                          )}
                          {block.type === 'callout' && (
                            <div className="bg-blue-50 border-l-4 border-blue-400 p-3 rounded">
                              <p className="text-sm text-blue-900">{block.content.substring(0, 100)}{block.content.length > 100 ? '...' : ''}</p>
                            </div>
                          )}
                        </div>
                      ))}
                      {subsectionContent.blocks.length > 5 && (
                        <p className="text-sm text-slate-500 italic text-center pt-2">
                          +{subsectionContent.blocks.length - 5} more blocks
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 p-8 text-center">
                      <span className="material-symbols-outlined text-slate-300 text-5xl mb-3">article</span>
                      <p className="text-slate-500 font-medium">No content yet</p>
                      <p className="text-sm text-slate-400 mt-1">Click "Edit Content" to add content blocks</p>
                    </div>
                  )}
                </div>
              )}

              <div>
                <h3 className="text-lg font-display font-bold text-slate-900 mb-4">Content Attachments</h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div
                    onClick={() => navigate(`/admin/courses/${courseId}/units/${selectedNode._id}/sections`)}
                    className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100 transition-colors">
                        <span className="material-symbols-outlined">menu_book</span>
                      </div>
                      <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">0</span>
                    </div>
                    <div className="font-bold text-slate-800 text-sm">Revision Notes</div>
                    <div className="text-xs text-slate-500 mt-1">Foundational theory</div>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-2 bg-purple-50 text-purple-600 rounded-lg group-hover:bg-purple-100 transition-colors">
                        <span className="material-symbols-outlined">code</span>
                      </div>
                      <span className="bg-slate-100 text-slate-500 text-xs font-bold px-2 py-0.5 rounded-full">0</span>
                    </div>
                    <div className="font-bold text-slate-800 text-sm">Code Examples</div>
                    <div className="text-xs text-slate-400 mt-1">Empty</div>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-2 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-amber-100 transition-colors">
                        <span className="material-symbols-outlined">style</span>
                      </div>
                      <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full">0</span>
                    </div>
                    <div className="font-bold text-slate-800 text-sm">Flashcards</div>
                    <div className="text-xs text-slate-500 mt-1">Active learning</div>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-2 bg-rose-50 text-rose-600 rounded-lg group-hover:bg-rose-100 transition-colors">
                        <span className="material-symbols-outlined">quiz</span>
                      </div>
                      <span className="bg-rose-100 text-rose-700 text-xs font-bold px-2 py-0.5 rounded-full">0</span>
                    </div>
                    <div className="font-bold text-slate-800 text-sm">Topic Tests</div>
                    <div className="text-xs text-slate-500 mt-1">Assessment</div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Node Actions</h3>
                <div className="flex flex-wrap gap-3">
                  <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm">
                    <span className="material-symbols-outlined text-[18px]">add_circle</span> Add Sub-section
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm">
                    <span className="material-symbols-outlined text-[18px]">content_copy</span> Duplicate
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm">
                    <span className="material-symbols-outlined text-[18px]">drive_file_move</span> Move
                  </button>
                </div>
              </div>

              {selectedNode.status === 'draft' && (
                <div className="mt-8 p-6 bg-blue-50 rounded-xl border border-blue-100 flex items-start gap-4">
                  <span className="material-symbols-outlined text-blue-500 mt-1">info</span>
                  <div>
                    <h4 className="font-bold text-blue-900 text-sm">Draft Mode Active</h4>
                    <p className="text-blue-700 text-sm mt-1">
                      This {selectedNode.type} is currently hidden from students. Add content before publishing to ensure quality.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <span className="material-symbols-outlined text-6xl text-slate-300 mb-4">account_tree</span>
                <p className="text-slate-500">Select a node from the tree to view details</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
