import { ContentBlock, Metadata } from '../types';
import { useState } from 'react';

interface RevisionPreviewPanelProps {
  metadata: Metadata;
  blocks: ContentBlock[];
}

type DeviceView = 'desktop' | 'tablet' | 'mobile';

export default function RevisionPreviewPanel({ metadata, blocks }: RevisionPreviewPanelProps) {
  const [deviceView, setDeviceView] = useState<DeviceView>('desktop');

  const titleBlock = blocks.find(b => b.type === 'title');
  const introBlock = blocks.find(b => b.type === 'text');

  return (
    <div className="hidden lg:flex w-[40%] xl:w-[35%] bg-gray-100 dark:bg-black/20 flex-col border-l border-gray-200 dark:border-gray-800">
      {/* Header */}
      <div className="h-12 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-surface-dark text-xs font-bold text-gray-500 uppercase tracking-wide shrink-0">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">visibility</span>
          Live Student Preview
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDeviceView('desktop')}
            className={`p-1 rounded ${deviceView === 'desktop' ? 'text-primary bg-white dark:bg-white/10' : 'hover:bg-white dark:hover:bg-white/10'}`}
          >
            <span className="material-symbols-outlined text-[18px]">desktop_windows</span>
          </button>
          <button
            onClick={() => setDeviceView('tablet')}
            className={`p-1 rounded ${deviceView === 'tablet' ? 'text-primary bg-white dark:bg-white/10' : 'hover:bg-white dark:hover:bg-white/10'}`}
          >
            <span className="material-symbols-outlined text-[18px]">tablet</span>
          </button>
          <button
            onClick={() => setDeviceView('mobile')}
            className={`p-1 rounded ${deviceView === 'mobile' ? 'text-primary bg-white dark:bg-white/10' : 'hover:bg-white dark:hover:bg-white/10'}`}
          >
            <span className="material-symbols-outlined text-[18px]">phone_iphone</span>
          </button>
        </div>
      </div>

      {/* Preview Container */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className={`mx-auto bg-background-light dark:bg-background-dark shadow-2xl overflow-hidden relative ${
          deviceView === 'mobile' ? 'max-w-[375px] rounded-[2.5rem] border-[8px] border-white dark:border-gray-800 min-h-[800px]' :
          deviceView === 'tablet' ? 'max-w-[768px] rounded-3xl border-[6px] border-white dark:border-gray-800 min-h-[600px]' :
          'w-full rounded-xl border-[4px] border-white dark:border-gray-800 min-h-[500px]'
        }`}>
          {/* Phone Status Bar - only show on mobile */}
          {deviceView === 'mobile' && (
            <div className="h-6 bg-background-light dark:bg-background-dark w-full flex justify-between items-center px-6 pt-2">
              <div className="text-[10px] font-bold text-gray-400">9:41</div>
              <div className="flex gap-1">
                <div className="w-3 h-3 rounded-full bg-gray-200 dark:bg-white/10"></div>
                <div className="w-3 h-3 rounded-full bg-gray-200 dark:bg-white/10"></div>
              </div>
            </div>
          )}

          {/* Content */}
          <div className="overflow-y-auto custom-scrollbar p-4 pb-20" style={{ maxHeight: 'calc(100vh - 200px)' }}>
            {/* Header Controls */}
            <div className="flex items-center justify-between mb-6 pt-2">
              <button className="size-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-white/10 text-gray-500">
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
              <div className="flex-1 px-4">
                <div className="h-2 bg-[#e7f3ec] dark:bg-[#1f3528] rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-2/5"></div>
                </div>
              </div>
              <button className="size-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-white/10 text-primary">
                <span className="material-symbols-outlined text-lg">bookmark</span>
              </button>
            </div>

            {/* Topic Badge & Title */}
            <div className="mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e7f3ec] dark:bg-[#1f3528] text-[#0d1b13] dark:text-white text-[10px] font-bold uppercase tracking-wider mb-2">
                <span className="material-symbols-outlined text-[14px]">school</span>
                {metadata.topic}
              </div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[#0d1b13] dark:text-white mb-3">
                {titleBlock?.content || 'Page Title'}
              </h1>
              <div 
                className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: introBlock?.content || 'Start adding content...' }}
              />
            </div>

            {/* Content Blocks */}
            {blocks.map((block) => {
              if (block.type === 'title' || block.type === 'text') return null;

              if (block.type === 'section') {
                const imagePosition = block.imagePosition || 'top';
                const hasImage = block.imageUrl && imagePosition !== 'none';
                
                return (
                  <section
                    key={block.id}
                    className="bg-white dark:bg-surface-dark rounded-xl p-4 shadow-card mb-6 border border-gray-100 dark:border-white/5"
                  >
                    <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                      <span className="flex items-center justify-center size-6 rounded-full bg-primary/20 text-primary-dark dark:text-primary text-xs font-bold">
                        1
                      </span>
                      {block.title || 'Section Title'}
                    </h2>
                    
                    {/* Image Top */}
                    {hasImage && imagePosition === 'top' && (
                      <div className="mb-3">
                        <img 
                          src={block.imageUrl} 
                          alt={block.title || 'Section image'}
                          className="w-full rounded-lg object-cover"
                        />
                      </div>
                    )}
                    
                    {/* Image Left or Right */}
                    {hasImage && (imagePosition === 'left' || imagePosition === 'right') ? (
                      <div className={`flex gap-3 items-start ${
                        imagePosition === 'right' ? 'flex-row-reverse' : ''
                      }`}>
                        <div className="w-1/2 shrink-0">
                          <img 
                            src={block.imageUrl} 
                            alt={block.title || 'Section image'}
                            className="w-full rounded-lg object-cover"
                          />
                        </div>
                        <div 
                          className="flex-1 text-sm text-gray-600 dark:text-gray-300 leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: block.content }} 
                        />
                      </div>
                    ) : (
                      <div 
                        className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-3"
                        dangerouslySetInnerHTML={{ __html: block.content }} 
                      />
                    )}
                    
                    {/* Image Bottom */}
                    {hasImage && imagePosition === 'bottom' && (
                      <div className="mt-3">
                        <img 
                          src={block.imageUrl} 
                          alt={block.title || 'Section image'}
                          className="w-full rounded-lg object-cover"
                        />
                      </div>
                    )}
                  </section>
                );
              }

              if (block.type === 'callout') {
                return (
                  <div
                    key={block.id}
                    className="mb-6 p-4 rounded-xl bg-[#e0f2fe] dark:bg-[#0c4a6e]/30 border-l-4 border-blue-400 flex gap-3 items-start"
                  >
                    <div className="p-1.5 bg-blue-100 dark:bg-blue-900/50 rounded-full shrink-0 text-blue-600 dark:text-blue-400">
                      <span className="material-symbols-outlined text-lg">menu_book</span>
                    </div>
                    <div>
                      <h3 className="text-blue-800 dark:text-blue-200 font-bold text-sm mb-1">
                        {block.calloutType}: {block.title}
                      </h3>
                    <div 
                      className="text-blue-900/80 dark:text-blue-100/80 text-xs leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: block.content }}
                    />
                    </div>
                  </div>
                );
              }

              if (block.type === 'code') {
                return (
                  <section key={block.id} className="mb-6">
                    <h2 className="text-lg font-bold mb-2 text-[#0d1b13] dark:text-white">
                      In Code ({block.language || 'Java'})
                    </h2>
                    <div className="rounded-xl overflow-hidden bg-[#1e293b] shadow-lg border border-gray-700">
                      <div className="flex items-center justify-between px-3 py-1.5 bg-[#0f172a] border-b border-gray-700">
                        <div className="flex items-center gap-1.5">
                          <div className="flex gap-1">
                            <span className="size-2 rounded-full bg-red-500"></span>
                            <span className="size-2 rounded-full bg-yellow-500"></span>
                            <span className="size-2 rounded-full bg-green-500"></span>
                          </div>
                          <span className="ml-1 text-[10px] font-mono text-gray-400">
                            {block.filename || 'code.txt'}
                          </span>
                        </div>
                        <span className="material-symbols-outlined text-gray-500 text-[14px]">
                          content_copy
                        </span>
                      </div>
                      <div className="p-3 overflow-x-auto code-scroll">
                        <pre className="font-mono text-[10px] leading-relaxed text-gray-300">
                          {block.content || '// Code here...'}
                        </pre>
                      </div>
                    </div>
                  </section>
                );
              }

              return null;
            })}

            {/* Navigation Buttons */}
            <div className="flex gap-2 mt-8">
              <button className="flex-1 h-10 rounded-lg border-2 border-gray-200 dark:border-white/10 text-gray-400 font-bold uppercase text-[10px] flex items-center justify-center">
                <span className="material-symbols-outlined text-sm mr-1">arrow_back</span>
                Prev
              </button>
              <button className="flex-[2] h-10 rounded-lg bg-primary text-[#0d1b13] font-bold uppercase text-[10px] shadow-[0_3px_0_0_#24c460] flex items-center justify-center">
                Continue
                <span className="material-symbols-outlined text-sm ml-1">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
