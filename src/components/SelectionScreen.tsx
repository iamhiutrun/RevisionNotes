interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
  features: string[];
  color: string;
  onSelect: () => void;
}

function FeatureCard({ icon, title, description, features, color, onSelect }: FeatureCardProps) {
  return (
    <button
      onClick={onSelect}
      className="group relative bg-white dark:bg-surface-dark rounded-3xl p-8 border-2 border-gray-200 dark:border-gray-800 hover:border-primary dark:hover:border-primary transition-all duration-300 hover:shadow-2xl hover:scale-105 text-left w-full max-w-md"
    >
      {/* Icon Badge */}
      <div className={`inline-flex items-center justify-center size-16 rounded-2xl ${color} mb-6`}>
        <span className="material-symbols-outlined text-4xl filled">
          {icon}
        </span>
      </div>

      {/* Title & Description */}
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-primary transition-colors">
        {title}
      </h2>
      <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
        {description}
      </p>

      {/* Features List */}
      <ul className="space-y-3 mb-6">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
            <span className="material-symbols-outlined text-primary text-[18px] mt-0.5 shrink-0">
              check_circle
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {/* Arrow indicator */}
      <div className="flex items-center gap-2 text-primary font-bold text-sm">
        <span>Get Started</span>
        <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">
          arrow_forward
        </span>
      </div>

      {/* Hover gradient effect */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </button>
  );
}

interface SelectionScreenProps {
  onSelectQuestions: () => void;
  onSelectRevision: () => void;
}

export default function SelectionScreen({ onSelectQuestions, onSelectRevision }: SelectionScreenProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background-light via-white to-green-50/30 dark:from-background-dark dark:via-background-dark dark:to-green-900/5 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-surface-dark/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-12 rounded-xl bg-primary/10 text-primary">
              <span className="material-symbols-outlined text-3xl filled">school</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                CS Admin Platform
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Create and manage educational content
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12 md:py-20">
        <div className="max-w-6xl w-full">
          {/* Title Section */}
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tight">
              What would you like to create?
            </h2>
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Choose the type of content you want to build. You can switch between modes anytime.
            </p>
          </div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            <FeatureCard
              icon="quiz"
              title="Question Admin"
              description="Create comprehensive multiple-choice questions with rich text, code snippets, and detailed explanations."
              features={[
                "Monaco code editor with IntelliSense",
                "Rich text formatting with TipTap",
                "Live question preview cards",
                "Multiple answer options",
                "Difficulty & curriculum tagging"
              ]}
              color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
              onSelect={onSelectQuestions}
            />

            <FeatureCard
              icon="article"
              title="Revision Content"
              description="Build engaging revision notes with multiple content blocks, callouts, and interactive elements."
              features={[
                "Multiple content block types",
                "Live student preview with device frames",
                "Section cards and callout boxes",
                "Code blocks with syntax highlighting",
                "Comprehensive metadata management"
              ]}
              color="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400"
              onSelect={onSelectRevision}
            />
          </div>

          {/* Footer Info */}
          <div className="mt-12 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              💡 Tip: You can return to this screen anytime using the back button
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
