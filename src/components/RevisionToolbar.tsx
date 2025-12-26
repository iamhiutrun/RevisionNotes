import { useState } from 'react';

interface RevisionToolbarProps {
  onAddBlock: (type: string) => void;
}

export default function RevisionToolbar({ onAddBlock }: RevisionToolbarProps) {
  const [activeFormats, setActiveFormats] = useState<Set<string>>(new Set());

  const applyFormat = (tag: string) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    if (!range.toString()) return; // No text selected

    const wrapper = document.createElement(tag);
    
    try {
      range.surroundContents(wrapper);
    } catch (e) {
      // If selection spans multiple elements, use execCommand fallback
      const commandMap: { [key: string]: string } = {
        'b': 'bold',
        'i': 'italic',
        'u': 'underline',
        'code': 'insertHTML'
      };
      
      const command = commandMap[tag];
      if (command === 'insertHTML' && tag === 'code') {
        document.execCommand('insertHTML', false, `<code>${range.toString()}</code>`);
      } else if (command) {
        document.execCommand(command, false);
      }
    }
  };

  const insertHeading = (level: number) => {
    const selection = window.getSelection();
    if (!selection) return;
    
    document.execCommand('formatBlock', false, `h${level}`);
  };

  const insertList = (ordered: boolean) => {
    const selection = window.getSelection();
    if (!selection) return;
    
    // Make sure we have focus on a contentEditable element
    const focusNode = selection.focusNode;
    if (!focusNode) return;
    
    const editableElement = focusNode.nodeType === Node.TEXT_NODE 
      ? focusNode.parentElement?.closest('[contenteditable="true"]')
      : (focusNode as HTMLElement).closest('[contenteditable="true"]');
    
    if (!editableElement) return;
    
    document.execCommand(ordered ? 'insertOrderedList' : 'insertUnorderedList', false);
  };

  const insertTable = () => {
    // Define global functions for table manipulation if not already defined
    if (!(window as any).tableShowMenu) {
      // Track selected cells
      (window as any).selectedCells = new Set();
      
      (window as any).tableCellClick = function(cell: HTMLElement, event: MouseEvent) {
        if (event.shiftKey) {
          // Multi-select mode
          event.preventDefault();
          if ((window as any).selectedCells.has(cell)) {
            (window as any).selectedCells.delete(cell);
            cell.style.backgroundColor = cell.tagName === 'TH' ? '#f3f4f6' : '';
          } else {
            (window as any).selectedCells.add(cell);
            cell.style.backgroundColor = '#dbeafe';
          }
        } else {
          // Clear selection on normal click
          (window as any).selectedCells.forEach((c: HTMLElement) => {
            c.style.backgroundColor = c.tagName === 'TH' ? '#f3f4f6' : '';
          });
          (window as any).selectedCells.clear();
        }
      };
      
      (window as any).tableShowMenu = function(cell: HTMLElement, event: MouseEvent) {
        event.preventDefault();
        event.stopPropagation();
        
        // If this cell isn't selected and there are other selections, clear them
        if (!(window as any).selectedCells.has(cell) && (window as any).selectedCells.size > 0) {
          (window as any).selectedCells.forEach((c: HTMLElement) => {
            c.style.backgroundColor = c.tagName === 'TH' ? '#f3f4f6' : '';
          });
          (window as any).selectedCells.clear();
        }
        
        // Remove any existing menu
        const existingMenu = document.querySelector('.table-context-menu');
        if (existingMenu) existingMenu.remove();
        
        // Create menu
        const menu = document.createElement('div');
        menu.className = 'table-context-menu';
        menu.style.cssText = `
          position: fixed;
          left: ${event.clientX}px;
          top: ${event.clientY}px;
          background: white;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          z-index: 1000;
          min-width: 180px;
          overflow: hidden;
        `;
        
        const options = [
          { label: '➕ Add Row Above', action: () => (window as any).tableAddRowAbove(cell) },
          { label: '➕ Add Row Below', action: () => (window as any).tableAddRowBelow(cell) },
          { label: '➖ Delete Row', action: () => (window as any).tableDelRow(cell) },
          { label: '➕ Add Column Left', action: () => (window as any).tableAddColLeft(cell) },
          { label: '➕ Add Column Right', action: () => (window as any).tableAddColRight(cell) },
          { label: '➖ Delete Column', action: () => (window as any).tableDelCol(cell) },
        ];
        
        // Add merge option if multiple cells selected
        if ((window as any).selectedCells.size > 1) {
          options.push({ label: '🔗 Merge Cells', action: () => (window as any).tableMergeCells() });
        }
        
        options.forEach(opt => {
          const btn = document.createElement('button');
          btn.textContent = opt.label;
          btn.style.cssText = `
            display: block;
            width: 100%;
            padding: 8px 12px;
            text-align: left;
            border: none;
            background: white;
            cursor: pointer;
            font-size: 14px;
            transition: background 0.2s;
          `;
          btn.onmouseover = () => btn.style.background = '#f3f4f6';
          btn.onmouseout = () => btn.style.background = 'white';
          btn.onclick = () => {
            opt.action();
            menu.remove();
          };
          menu.appendChild(btn);
        });
        
        document.body.appendChild(menu);
        
        // Close menu on outside click
        setTimeout(() => {
          document.addEventListener('click', function closeMenu() {
            menu.remove();
            document.removeEventListener('click', closeMenu);
          });
        }, 10);
      };
      
      (window as any).tableMergeCells = function() {
        const cells = Array.from((window as any).selectedCells) as HTMLElement[];
        if (cells.length < 2) return;
        
        // Get all row and column indices
        const positions = cells.map(cell => {
          const row = cell.closest('tr');
          const table = cell.closest('table');
          const rows = Array.from(table!.querySelectorAll('tr'));
          const rowIndex = rows.indexOf(row!);
          const colIndex = Array.from(row!.children).indexOf(cell);
          return { cell, rowIndex, colIndex };
        });
        
        // Find min/max rows and columns
        const minRow = Math.min(...positions.map(p => p.rowIndex));
        const maxRow = Math.max(...positions.map(p => p.rowIndex));
        const minCol = Math.min(...positions.map(p => p.colIndex));
        const maxCol = Math.max(...positions.map(p => p.colIndex));
        
        const rowSpan = maxRow - minRow + 1;
        const colSpan = maxCol - minCol + 1;
        
        // Collect all content
        const content = cells.map(c => c.textContent?.trim()).filter(t => t).join(' ');
        
        // Find the top-left cell
        const topLeftCell = positions.find(p => p.rowIndex === minRow && p.colIndex === minCol)?.cell;
        if (!topLeftCell) return;
        
        // Set rowspan and colspan
        if (rowSpan > 1) topLeftCell.setAttribute('rowspan', rowSpan.toString());
        if (colSpan > 1) topLeftCell.setAttribute('colspan', colSpan.toString());
        topLeftCell.textContent = content;
        topLeftCell.style.backgroundColor = topLeftCell.tagName === 'TH' ? '#f3f4f6' : '';
        
        // Remove other cells
        cells.forEach(cell => {
          if (cell !== topLeftCell) {
            cell.remove();
          }
        });
        
        (window as any).selectedCells.clear();
      };
      
      (window as any).tableAddRowAbove = function(cell: HTMLElement) {
        const row = cell.closest('tr');
        if (!row) return;
        const colCount = row.querySelectorAll('th, td').length;
        const newRow = document.createElement('tr');
        
        for (let i = 0; i < colCount; i++) {
          const newCell = document.createElement('td');
          newCell.style.cssText = 'border: 1px solid #d1d5db; padding: 0.5rem 1rem; cursor: pointer;';
          newCell.contentEditable = 'true';
          newCell.textContent = 'New cell';
          newCell.setAttribute('onclick', 'tableCellClick(this, event)');
          newCell.setAttribute('oncontextmenu', 'tableShowMenu(this, event)');
          newRow.appendChild(newCell);
        }
        
        row.insertAdjacentElement('beforebegin', newRow);
      };
      
      (window as any).tableAddRowBelow = function(cell: HTMLElement) {
        const row = cell.closest('tr');
        if (!row) return;
        const colCount = row.querySelectorAll('th, td').length;
        const newRow = document.createElement('tr');
        
        for (let i = 0; i < colCount; i++) {
          const newCell = document.createElement('td');
          newCell.style.cssText = 'border: 1px solid #d1d5db; padding: 0.5rem 1rem; cursor: pointer;';
          newCell.contentEditable = 'true';
          newCell.textContent = 'New cell';
          newCell.setAttribute('onclick', 'tableCellClick(this, event)');
          newCell.setAttribute('oncontextmenu', 'tableShowMenu(this, event)');
          newRow.appendChild(newCell);
        }
        
        row.insertAdjacentElement('afterend', newRow);
      };
      
      (window as any).tableDelRow = function(cell: HTMLElement) {
        const row = cell.closest('tr');
        if (!row) return;
        const tbody = row.closest('tbody');
        const thead = row.closest('thead');
        if (tbody && tbody.querySelectorAll('tr').length <= 1) {
          alert('Cannot delete the last row');
          return;
        }
        if (thead) {
          alert('Cannot delete header row');
          return;
        }
        row.remove();
      };
      
      (window as any).tableAddColLeft = function(cell: HTMLElement) {
        const table = cell.closest('table');
        if (!table) return;
        const cellIndex = Array.from(cell.parentElement!.children).indexOf(cell);
        const rows = table.querySelectorAll('tr');
        
        rows.forEach((row, index) => {
          const newCell = document.createElement(index === 0 ? 'th' : 'td');
          newCell.style.cssText = index === 0 
            ? 'border: 1px solid #d1d5db; padding: 0.5rem 1rem; text-align: left; font-weight: 600; background-color: #f3f4f6; cursor: pointer;'
            : 'border: 1px solid #d1d5db; padding: 0.5rem 1rem; cursor: pointer;';
          newCell.contentEditable = 'true';
          newCell.textContent = index === 0 ? 'Header' : 'New cell';
          newCell.setAttribute('onclick', 'tableCellClick(this, event)');
          newCell.setAttribute('oncontextmenu', 'tableShowMenu(this, event)');
          row.children[cellIndex].insertAdjacentElement('beforebegin', newCell);
        });
      };
      
      (window as any).tableAddColRight = function(cell: HTMLElement) {
        const table = cell.closest('table');
        if (!table) return;
        const cellIndex = Array.from(cell.parentElement!.children).indexOf(cell);
        const rows = table.querySelectorAll('tr');
        
        rows.forEach((row, index) => {
          const newCell = document.createElement(index === 0 ? 'th' : 'td');
          newCell.style.cssText = index === 0 
            ? 'border: 1px solid #d1d5db; padding: 0.5rem 1rem; text-align: left; font-weight: 600; background-color: #f3f4f6; cursor: pointer;'
            : 'border: 1px solid #d1d5db; padding: 0.5rem 1rem; cursor: pointer;';
          newCell.contentEditable = 'true';
          newCell.textContent = index === 0 ? 'Header' : 'New cell';
          newCell.setAttribute('onclick', 'tableCellClick(this, event)');
          newCell.setAttribute('oncontextmenu', 'tableShowMenu(this, event)');
          row.children[cellIndex].insertAdjacentElement('afterend', newCell);
        });
      };
      
      (window as any).tableDelCol = function(cell: HTMLElement) {
        const table = cell.closest('table');
        if (!table) return;
        const cellIndex = Array.from(cell.parentElement!.children).indexOf(cell);
        const headerRow = table.querySelector('thead tr');
        if (!headerRow || headerRow.children.length <= 1) {
          alert('Cannot delete the last column');
          return;
        }
        
        const rows = table.querySelectorAll('tr');
        rows.forEach(row => {
          if (row.children[cellIndex]) {
            row.children[cellIndex].remove();
          }
        });
      };
    }
    
    const tableHTML = `
      <table style="width: 100%; border-collapse: collapse; border: 1px solid #d1d5db; margin: 1rem 0;">
        <thead>
          <tr style="background-color: #f3f4f6;">
            <th style="border: 1px solid #d1d5db; padding: 0.5rem 1rem; text-align: left; font-weight: 600; cursor: pointer;" contenteditable="true" onclick="tableCellClick(this, event)" oncontextmenu="tableShowMenu(this, event)">Header 1</th>
            <th style="border: 1px solid #d1d5db; padding: 0.5rem 1rem; text-align: left; font-weight: 600; cursor: pointer;" contenteditable="true" onclick="tableCellClick(this, event)" oncontextmenu="tableShowMenu(this, event)">Header 2</th>
            <th style="border: 1px solid #d1d5db; padding: 0.5rem 1rem; text-align: left; font-weight: 600; cursor: pointer;" contenteditable="true" onclick="tableCellClick(this, event)" oncontextmenu="tableShowMenu(this, event)">Header 3</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #d1d5db; padding: 0.5rem 1rem; cursor: pointer;" contenteditable="true" onclick="tableCellClick(this, event)" oncontextmenu="tableShowMenu(this, event)">Cell 1</td>
            <td style="border: 1px solid #d1d5db; padding: 0.5rem 1rem; cursor: pointer;" contenteditable="true" onclick="tableCellClick(this, event)" oncontextmenu="tableShowMenu(this, event)">Cell 2</td>
            <td style="border: 1px solid #d1d5db; padding: 0.5rem 1rem; cursor: pointer;" contenteditable="true" onclick="tableCellClick(this, event)" oncontextmenu="tableShowMenu(this, event)">Cell 3</td>
          </tr>
          <tr>
            <td style="border: 1px solid #d1d5db; padding: 0.5rem 1rem; cursor: pointer;" contenteditable="true" onclick="tableCellClick(this, event)" oncontextmenu="tableShowMenu(this, event)">Cell 4</td>
            <td style="border: 1px solid #d1d5db; padding: 0.5rem 1rem; cursor: pointer;" contenteditable="true" onclick="tableCellClick(this, event)" oncontextmenu="tableShowMenu(this, event)">Cell 5</td>
            <td style="border: 1px solid #d1d5px; padding: 0.5rem 1rem; cursor: pointer;" contenteditable="true" onclick="tableCellClick(this, event)" oncontextmenu="tableShowMenu(this, event)">Cell 6</td>
          </tr>
        </tbody>
      </table>
      <p><br></p>
    `;
    
    document.execCommand('insertHTML', false, tableHTML);
  };

  return (
    <div className="h-12 border-b border-gray-200 dark:border-gray-800 flex items-center px-2 md:px-4 gap-2 bg-white dark:bg-surface-dark shrink-0 overflow-x-auto sticky top-0 z-40 select-none">
      {/* Undo/Redo */}
      <div className="flex items-center gap-1 pr-2 border-r border-gray-200 dark:border-gray-700">
        <button 
          onClick={() => document.execCommand('undo')}
          className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500"
          title="Undo"
        >
          <span className="material-symbols-outlined text-[20px]">undo</span>
        </button>
        <button 
          onClick={() => document.execCommand('redo')}
          className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500"
          title="Redo"
        >
          <span className="material-symbols-outlined text-[20px]">redo</span>
        </button>
      </div>

      {/* Text Formatting */}
      <div className="flex items-center gap-1 px-2 border-r border-gray-200 dark:border-gray-700">
        <button 
          onClick={() => applyFormat('b')}
          className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300 font-bold text-sm active:bg-primary/20"
          title="Bold"
        >
          B
        </button>
        <button 
          onClick={() => applyFormat('i')}
          className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300 italic text-sm active:bg-primary/20"
          title="Italic"
        >
          I
        </button>
        <button 
          onClick={() => applyFormat('u')}
          className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300 underline text-sm active:bg-primary/20"
          title="Underline"
        >
          U
        </button>
      </div>

      {/* Structure */}
      <div className="flex items-center gap-1 px-2 border-r border-gray-200 dark:border-gray-700">
        <button 
          onClick={() => insertHeading(2)}
          className="flex items-center gap-1 px-2 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-white/5 text-sm font-medium text-gray-600 dark:text-gray-300"
          title="Format as heading"
        >
          <span className="material-symbols-outlined text-[18px]">title</span>
          <span className="hidden lg:inline">Heading</span>
        </button>
        <button 
          onClick={() => insertList(false)}
          className="flex items-center gap-1 px-2 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-white/5 text-sm font-medium text-gray-600 dark:text-gray-300"
          title="Create bullet list"
        >
          <span className="material-symbols-outlined text-[18px]">format_list_bulleted</span>
          <span className="hidden lg:inline">List</span>
        </button>
        <button 
          onClick={insertTable}
          className="flex items-center gap-1 px-2 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-white/5 text-sm font-medium text-gray-600 dark:text-gray-300"
          title="Insert table"
        >
          <span className="material-symbols-outlined text-[18px]">table</span>
          <span className="hidden lg:inline">Table</span>
        </button>
      </div>

      {/* Content Blocks */}
      <div className="flex items-center gap-1 pl-2">
        <button 
          onClick={() => onAddBlock('section')}
          className="flex items-center gap-1 px-2 py-1.5 rounded bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400 text-sm font-medium hover:bg-purple-100 dark:hover:bg-purple-900/30"
          title="Add section with title, content, and image"
        >
          <span className="material-symbols-outlined text-[18px]">view_agenda</span>
          <span className="hidden lg:inline">Section</span>
        </button>
        <button 
          onClick={() => onAddBlock('callout')}
          className="flex items-center gap-1 px-2 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-white/5 text-sm font-medium text-gray-600 dark:text-gray-300"
          title="Add callout box (definition, tip, warning)"
        >
          <span className="material-symbols-outlined text-[18px]">add_box</span>
          <span className="hidden lg:inline">Callout</span>
        </button>
        <button 
          onClick={() => onAddBlock('code')}
          className="flex items-center gap-1 px-2 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-white/5 text-sm font-medium text-gray-600 dark:text-gray-300"
          title="Add code block"
        >
          <span className="material-symbols-outlined text-[18px]">code</span>
          <span className="hidden lg:inline">Code</span>
        </button>
      </div>
    </div>
  );
}
