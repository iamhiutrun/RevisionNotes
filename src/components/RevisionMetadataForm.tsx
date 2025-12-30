import { Metadata } from '../types';
import { useState, useRef, useEffect } from 'react';

interface SearchableSelectProps {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

function SearchableSelect({ label, value, options, onChange, placeholder, disabled }: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [localOptions, setLocalOptions] = useState<string[]>(options);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalOptions(options);
  }, [options]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = localOptions.filter(opt =>
    opt.toLowerCase().includes(search.toLowerCase())
  );

  const exactMatch = localOptions.some(opt => 
    opt.toLowerCase() === search.toLowerCase()
  );

  const handleSelect = (option: string) => {
    onChange(option);
    setIsOpen(false);
    setSearch('');
  };

  const handleCreateNew = () => {
    if (search.trim() && !exactMatch) {
      const newOption = search.trim();
      setLocalOptions([...localOptions, newOption]);
      onChange(newOption);
      setIsOpen(false);
      setSearch('');
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="admin-label">{label}</label>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          className={`admin-input pr-8 ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          value={isOpen ? search : value}
          onChange={(e) => {
            if (disabled) return;
            setSearch(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => !disabled && setIsOpen(true)}
          placeholder={placeholder || `Select or type ${label.toLowerCase()}...`}
          disabled={disabled}
        />
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          disabled={disabled}
        >
          <span className="material-symbols-outlined text-[20px]">
            {isOpen ? 'expand_less' : 'expand_more'}
          </span>
        </button>
      </div>
      
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {filteredOptions.length === 0 && !search.trim() && (
            <div className="px-4 py-3 text-sm text-gray-500">
              No options available
            </div>
          )}
          
          {filteredOptions.map((option, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleSelect(option)}
              className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-sm transition-colors flex items-center justify-between"
            >
              <span>{option}</span>
              {value === option && (
                <span className="material-symbols-outlined text-primary text-[18px]">check</span>
              )}
            </button>
          ))}
          
          {search.trim() && !exactMatch && (
            <button
              type="button"
              onClick={handleCreateNew}
              className="w-full text-left px-4 py-2 bg-primary/5 hover:bg-primary/10 text-primary font-medium text-sm transition-colors flex items-center gap-2 border-t border-gray-200 dark:border-gray-700"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Create "{search}"</span>
            </button>
          )}
          
          {filteredOptions.length === 0 && search.trim() && exactMatch && (
            <div className="px-4 py-3 text-sm text-gray-500">
              No matches found
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface RevisionMetadataFormProps {
  metadata: Metadata;
  onChange: (updates: Partial<Metadata>) => void;
  isSubsection?: boolean;
}

export default function RevisionMetadataForm({ metadata, onChange, isSubsection }: RevisionMetadataFormProps) {
  return (
    <div className="bg-white dark:bg-surface-dark p-4 md:p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <span className="material-symbols-outlined text-gray-400">tune</span>
        <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">
          {isSubsection ? 'Subsection Metadata' : 'Metadata'}
        </h3>
      </div>

      {/* Row 1: Exam Board, Subject, Level */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="admin-label">Exam Board</label>
          <select
            className="admin-input"
            value={metadata.examBoard}
            onChange={(e) => onChange({ examBoard: e.target.value })}
          >
            <option>AP Computer Science A</option>
            <option>GCSE (AQA)</option>
            <option>IGCSE (CIE)</option>
            <option>A-Level (OCR)</option>
          </select>
        </div>
        <div>
          <label className="admin-label">Subject</label>
          <select
            className="admin-input"
            value={metadata.subject}
            onChange={(e) => onChange({ subject: e.target.value })}
          >
            <option>Computer Science</option>
            <option>Mathematics</option>
            <option>Physics</option>
          </select>
        </div>
        <div>
          <label className="admin-label">Level</label>
          <select
            className="admin-input"
            value={metadata.level}
            onChange={(e) => onChange({ level: e.target.value })}
          >
            <option>High School</option>
            <option>University</option>
            <option>Professional</option>
          </select>
        </div>
      </div>

      {/* Row 2: Topic, Subtopic */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <SearchableSelect
          label="Topic (Unit)"
          value={metadata.topic}
          options={[
            '1. Data Representation',
            '2. Computer Systems',
            '3. Networks',
            '4. Algorithms',
            '5. Programming Fundamentals',
            '6. Data Structures',
          ]}
          onChange={(value) => onChange({ topic: value })}
          placeholder="Select or create new topic..."
          disabled={isSubsection}
        />
        <SearchableSelect
          label="Subtopic (Section)"
          value={metadata.subtopic}
          options={[
            '1.1 Binary',
            '1.2 Number Systems',
            '1.3 Hexadecimal',
            '1.4 Character Encoding',
            '1.5 Images',
            '1.6 Sound',
          ]}
          onChange={(value) => onChange({ subtopic: value })}
          placeholder="Select or create new subtopic..."
          disabled={isSubsection}
        />
      </div>

      {/* Sub-sub-topic field (only for subsections) */}
      {isSubsection && (
        <div className="mb-4">
          <label className="admin-label">Sub-sub-topic (Subsection Name) *</label>
          <input
            type="text"
            className="admin-input"
            value={metadata.subSubtopic || ''}
            onChange={(e) => onChange({ subSubtopic: e.target.value })}
            placeholder="e.g., Converting Binary to Decimal"
          />
          <p className="text-xs text-gray-500 mt-1">This will be the title of the subsection</p>
        </div>
      )}

      {/* Row 3: Type, Difficulty, Time */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        <div className="col-span-2 sm:col-span-1">
          <label className="admin-label">Type</label>
          <select
            className="admin-input"
            value={metadata.contentType}
            onChange={(e) => onChange({ contentType: e.target.value })}
          >
            <option>Revision Note</option>
            <option>Quiz</option>
            <option>Exercise</option>
            <option>Practice</option>
          </select>
        </div>
        <div>
          <label className="admin-label">Difficulty</label>
          <select
            className="admin-input"
            value={metadata.difficulty}
            onChange={(e) => onChange({ difficulty: e.target.value })}
          >
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </div>
        <div className="col-span-1">
          <label className="admin-label">Est. Time</label>
          <div className="relative">
            <input
              className="admin-input pr-10"
              type="number"
              value={metadata.estimatedTime}
              onChange={(e) => onChange({ estimatedTime: parseInt(e.target.value) || 0 })}
            />
            <span className="absolute right-3 top-2.5 text-xs text-gray-400 font-bold">
              min
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
