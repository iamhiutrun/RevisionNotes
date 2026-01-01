/**
 * Debug Overlay Component
 * Shows component information, file paths, and component tree
 * Only visible in debug mode
 */

import { useEffect } from 'react';
import { useDebug } from '../../contexts/DebugContext';
import { DEBUG_CONFIG, DEBUG_STYLES } from '../../constants/debugConstants';

export function DebugOverlay() {
  const { currentComponent, componentTree, isDebugVisible, toggleDebugOverlay } = useDebug();

  useEffect(() => {
    if (!DEBUG_CONFIG.ENABLED) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === DEBUG_CONFIG.TOGGLE_KEY) {
        e.preventDefault();
        toggleDebugOverlay();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [toggleDebugOverlay]);

  if (!DEBUG_CONFIG.ENABLED || !isDebugVisible) {
    return null;
  }

  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4',
  };

  return (
    <div
      className={`fixed ${positionClasses[DEBUG_CONFIG.POSITION]} z-[9999] font-mono text-xs max-w-md`}
      style={{
        backgroundColor: DEBUG_STYLES.OVERLAY_BG,
        color: DEBUG_STYLES.TEXT_COLOR,
        borderRadius: '8px',
        border: `2px solid ${DEBUG_STYLES.BORDER_COLOR}`,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
      }}
    >
      {/* Header */}
      <div
        className="px-4 py-2 font-bold flex items-center justify-between"
        style={{ borderBottom: `1px solid ${DEBUG_STYLES.BORDER_COLOR}` }}
      >
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">bug_report</span>
          <span>Debug Mode</span>
        </div>
        <button
          onClick={toggleDebugOverlay}
          className="hover:opacity-70 transition-opacity"
          title="Close (F12)"
        >
          <span className="material-symbols-outlined text-sm">close</span>
        </button>
      </div>

      {/* Current Component */}
      {currentComponent && (
        <div className="px-4 py-3" style={{ borderBottom: `1px solid ${DEBUG_STYLES.BORDER_COLOR}` }}>
          <div className="text-[10px] opacity-70 mb-1">CURRENT SCREEN</div>
          <div className="font-bold" style={{ color: DEBUG_STYLES.HIGHLIGHT_COLOR }}>
            {currentComponent.name}
          </div>
          {DEBUG_CONFIG.SHOW_FILE_PATH && (
            <div className="text-[10px] opacity-70 mt-1 break-all">
              {currentComponent.filePath}
            </div>
          )}
          {DEBUG_CONFIG.SHOW_RENDER_COUNT && currentComponent.renderCount && (
            <div className="text-[10px] opacity-70 mt-1">
              Renders: {currentComponent.renderCount}
            </div>
          )}
        </div>
      )}

      {/* Component Tree */}
      {DEBUG_CONFIG.SHOW_TREE && componentTree.length > 0 && (
        <div className="px-4 py-3 max-h-64 overflow-y-auto">
          <div className="text-[10px] opacity-70 mb-2">COMPONENT TREE ({componentTree.length})</div>
          <div className="space-y-1">
            {componentTree.map((component, index) => (
              <div
                key={`${component.name}-${index}`}
                className={`flex items-center justify-between py-1 px-2 rounded ${
                  component.name === currentComponent?.name ? 'bg-green-500/20' : 'hover:bg-white/5'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="truncate">{component.name}</div>
                  {DEBUG_CONFIG.SHOW_FILE_PATH && (
                    <div className="text-[9px] opacity-50 truncate">{component.filePath}</div>
                  )}
                </div>
                {DEBUG_CONFIG.SHOW_RENDER_COUNT && (
                  <div className="text-[9px] opacity-50 ml-2">×{component.renderCount}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div
        className="px-4 py-2 text-[9px] opacity-50 text-center"
        style={{ borderTop: `1px solid ${DEBUG_STYLES.BORDER_COLOR}` }}
      >
        Press {DEBUG_CONFIG.TOGGLE_KEY} to toggle • DEV MODE ONLY
      </div>
    </div>
  );
}
