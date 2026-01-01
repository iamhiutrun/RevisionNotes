import { useState } from 'react';
import Editor from '@monaco-editor/react';

interface CodeEditorWithRunnerProps {
  code: string;
  language: string;
  onChange: (code: string) => void;
  onLanguageChange: (language: string) => void;
  onRemove?: () => void;
}

export default function CodeEditorWithRunner({
  code,
  language,
  onChange,
  onLanguageChange,
  onRemove
}: CodeEditorWithRunnerProps) {
  const [output, setOutput] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);
  const [showOutput, setShowOutput] = useState(false);

  const handleRunCode = async () => {
    setIsRunning(true);
    setShowOutput(true);
    setOutput('Running code...');

    try {
      // For demonstration, we'll use different execution strategies based on language
      if (language.toLowerCase() === 'javascript') {
        try {
          // Capture console.log output
          const logs: string[] = [];
          const originalLog = console.log;
          console.log = (...args) => {
            logs.push(args.map(arg => String(arg)).join(' '));
          };

          // Execute the code
          const result = eval(code);
          
          // Restore console.log
          console.log = originalLog;

          setOutput(logs.length > 0 ? logs.join('\n') : String(result));
        } catch (error: any) {
          setOutput(`Error: ${error.message}`);
        }
      } else if (language.toLowerCase() === 'python') {
        // For Python, we'd need a backend service or use Pyodide
        setOutput('Python execution requires a backend service.\nConsider using: https://piston.readthedocs.io/');
      } else if (language.toLowerCase() === 'java') {
        // For Java, we'd need a backend service
        setOutput('Java execution requires a backend service.\nConsider using: https://piston.readthedocs.io/');
      } else {
        setOutput(`Code execution for ${language} requires a backend service.\nConsider integrating Judge0 or Piston API.`);
      }
    } catch (error: any) {
      setOutput(`Execution Error: ${error.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  const languageToMonaco = (lang: string) => {
    const mapping: { [key: string]: string } = {
      'JavaScript': 'javascript',
      'TypeScript': 'typescript',
      'Python': 'python',
      'Java': 'java',
      'C++': 'cpp',
      'Go': 'go',
      'Ruby': 'ruby',
      'PHP': 'php',
      'C#': 'csharp',
      'HTML': 'html',
      'CSS': 'css'
    };
    return mapping[lang] || lang.toLowerCase();
  };

  return (
    <div className="bg-surface-light dark:bg-surface-dark rounded-2xl lg:rounded-[2rem] p-4 sm:p-6 md:p-8 shadow-sm border border-border-light dark:border-border-dark">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3 sm:gap-4">
        <span className="text-base sm:text-lg font-bold text-text-main dark:text-white flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">code</span>
          Code Snippet
        </span>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none sm:w-40">
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="w-full appearance-none rounded-xl border border-border-light dark:border-border-dark bg-background-light dark:bg-black/20 py-2 pl-4 pr-10 text-sm font-medium focus:border-primary focus:ring-0 dark:text-white cursor-pointer"
            >
              <option>Java</option>
              <option>Python</option>
              <option>JavaScript</option>
              <option>TypeScript</option>
              <option>C++</option>
              <option>Go</option>
              <option>Ruby</option>
              <option>PHP</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-text-secondary">
              <span className="material-symbols-outlined">expand_more</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRunCode}
            disabled={isRunning}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-text-main font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-primary/20"
          >
            <span className="material-symbols-outlined text-[20px]">
              {isRunning ? 'hourglass_empty' : 'play_arrow'}
            </span>
            <span>{isRunning ? 'Running...' : 'Run Code'}</span>
          </button>
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 font-bold transition-all text-sm"
              title="Remove Code Snippet"
            >
              <span className="material-symbols-outlined text-[18px]">delete</span>
              <span className="hidden lg:inline">Remove</span>
            </button>
          )}
        </div>
      </div>
      
      <div className="relative group rounded-xl overflow-hidden border border-border-light dark:border-border-dark">
        <Editor
          height="300px"
          language={languageToMonaco(language)}
          value={code}
          onChange={(value) => onChange(value || '')}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            roundedSelection: false,
            scrollBeyondLastLine: false,
            readOnly: false,
            automaticLayout: true,
            tabSize: 2,
            wordWrap: 'on',
            suggest: {
              showKeywords: true,
              showSnippets: true,
            },
            quickSuggestions: {
              other: true,
              comments: false,
              strings: false,
            },
          }}
        />
      </div>

      {showOutput && (
        <div className="mt-4 rounded-xl border border-border-light dark:border-border-dark overflow-hidden">
          <div className="flex items-center justify-between bg-surface-light dark:bg-surface-dark border-b border-border-light dark:border-border-dark px-4 py-2">
            <span className="text-sm font-bold text-text-main dark:text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-primary">terminal</span>
              Output
            </span>
            <button
              type="button"
              onClick={() => setShowOutput(false)}
              className="text-text-secondary hover:text-red-500 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
          <pre className="bg-[#1e1e1e] text-gray-300 p-4 text-sm font-mono overflow-x-auto max-h-48 overflow-y-auto">
            {output}
          </pre>
        </div>
      )}
    </div>
  );
}
