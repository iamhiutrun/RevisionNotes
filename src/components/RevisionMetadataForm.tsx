import { Metadata } from '../types';

interface RevisionMetadataFormProps {
  metadata: Metadata;
  onChange: (updates: Partial<Metadata>) => void;
}

export default function RevisionMetadataForm({ metadata, onChange }: RevisionMetadataFormProps) {
  return (
    <div className="bg-white dark:bg-surface-dark p-4 md:p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <span className="material-symbols-outlined text-gray-400">tune</span>
        <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">
          Metadata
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
        <div>
          <label className="admin-label">Topic</label>
          <select
            className="admin-input"
            value={metadata.topic}
            onChange={(e) => onChange({ topic: e.target.value })}
          >
            <option>1. Data Representation</option>
            <option>2. Computer Systems</option>
            <option>3. Networks</option>
            <option>4. Algorithms</option>
          </select>
        </div>
        <div>
          <label className="admin-label">Subtopic</label>
          <select
            className="admin-input"
            value={metadata.subtopic}
            onChange={(e) => onChange({ subtopic: e.target.value })}
          >
            <option>1.1 Binary</option>
            <option>1.2 Number Systems</option>
            <option>1.3 Hexadecimal</option>
          </select>
        </div>
      </div>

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
