import { useState } from 'react';
import { Question } from '../types';
import QuestionPreview from './QuestionPreview';

interface SettingsPanelProps {
  question: Question;
  onUpdateQuestion: (updates: Partial<Question>) => void;
}

export default function SettingsPanel({ question, onUpdateQuestion }: SettingsPanelProps) {
  const [newTopic, setNewTopic] = useState('');

  const handleDifficultyChange = (difficulty: 'Easy' | 'Medium' | 'Hard') => {
    onUpdateQuestion({ difficulty });
  };

  const handleToggleCurriculum = (curriculum: string) => {
    const curriculums = question.curriculums.includes(curriculum)
      ? question.curriculums.filter(c => c !== curriculum)
      : [...question.curriculums, curriculum];
    onUpdateQuestion({ curriculums });
  };

  const handleAddTopic = () => {
    if (newTopic.trim() && !question.topics.includes(newTopic.trim())) {
      onUpdateQuestion({ topics: [...question.topics, newTopic.trim()] });
      setNewTopic('');
    }
  };

  const handleRemoveTopic = (topic: string) => {
    onUpdateQuestion({ topics: question.topics.filter(t => t !== topic) });
  };

  const handleTopicKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAddTopic();
    }
  };

  return (
    <div className="xl:col-span-1 flex flex-col gap-6">
      <div className="bg-surface-light dark:bg-surface-dark rounded-[2rem] p-6 shadow-sm border border-border-light dark:border-border-dark flex flex-col gap-6 xl:sticky xl:top-24 xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto">
        <h3 className="text-xl font-bold text-text-main dark:text-white border-b border-border-light dark:border-border-dark pb-4">
          Settings
        </h3>

        {/* Difficulty */}
        <div className="flex flex-col gap-3">
          <span className="text-sm font-bold text-text-secondary uppercase tracking-wider">Difficulty</span>
          <div className="flex p-1 bg-background-light dark:bg-black/20 rounded-xl">
            {(['Easy', 'Medium', 'Hard'] as const).map((difficulty) => (
              <button
                key={difficulty}
                onClick={() => handleDifficultyChange(difficulty)}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                  question.difficulty === difficulty
                    ? 'bg-primary text-text-main font-bold shadow-sm'
                    : 'text-text-secondary hover:text-text-main hover:bg-white dark:hover:bg-surface-dark'
                }`}
              >
                {difficulty}
              </button>
            ))}
          </div>
        </div>

        {/* Curriculum */}
        <div className="flex flex-col gap-3">
          <span className="text-sm font-bold text-text-secondary uppercase tracking-wider">Curriculum</span>
          <div className="flex flex-col gap-2">
            {['AP CS A', 'GCSE Comp Sci'].map((curriculum) => (
              <label
                key={curriculum}
                className="flex items-center gap-3 p-3 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-black/10 cursor-pointer hover:border-primary transition-colors"
              >
                <input
                  type="checkbox"
                  checked={question.curriculums.includes(curriculum)}
                  onChange={() => handleToggleCurriculum(curriculum)}
                  className="size-5 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium text-text-main dark:text-white">{curriculum}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Topics */}
        <div className="flex flex-col gap-3">
          <span className="text-sm font-bold text-text-secondary uppercase tracking-wider">Topics</span>
          <div className="flex flex-wrap gap-2 mb-2">
            {question.topics.map((topic) => (
              <span
                key={topic}
                className="inline-flex items-center gap-1 rounded-full bg-primary/20 px-3 py-1 text-sm font-bold text-green-800 dark:text-green-300"
              >
                {topic}
                <button
                  onClick={() => handleRemoveTopic(topic)}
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
              onKeyPress={handleTopicKeyPress}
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

        {/* Preview */}
        <div className="mt-2 pt-6 border-t border-border-light dark:border-border-dark">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-text-secondary uppercase">Preview</span>
            <span className="text-xs text-primary font-bold bg-primary/10 px-2 py-0.5 rounded">Live</span>
          </div>
          <div className="scale-95 origin-top-left">
            <QuestionPreview question={question} />
          </div>
        </div>
      </div>
    </div>
  );
}
