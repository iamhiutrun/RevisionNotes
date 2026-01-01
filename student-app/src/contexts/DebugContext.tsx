/**
 * Debug Context
 * Tracks component hierarchy and active screen information
 */

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { DEBUG_CONFIG } from '../constants/debugConstants';

interface ComponentInfo {
  name: string;
  filePath: string;
  props?: Record<string, any>;
  renderCount?: number;
}

interface DebugContextType {
  currentComponent: ComponentInfo | null;
  componentTree: ComponentInfo[];
  isDebugVisible: boolean;
  registerComponent: (info: ComponentInfo) => void;
  unregisterComponent: (name: string) => void;
  toggleDebugOverlay: () => void;
}

const DebugContext = createContext<DebugContextType | null>(null);

export function DebugProvider({ children }: { children: ReactNode }) {
  const [currentComponent, setCurrentComponent] = useState<ComponentInfo | null>(null);
  const [componentTree, setComponentTree] = useState<ComponentInfo[]>([]);
  const [isDebugVisible, setIsDebugVisible] = useState(true); // Start visible in dev mode

  const registerComponent = useCallback((info: ComponentInfo) => {
    setCurrentComponent(info);
    setComponentTree((prev) => {
      const exists = prev.find((c) => c.name === info.name);
      if (exists) {
        return prev.map((c) =>
          c.name === info.name ? { ...c, renderCount: (c.renderCount || 0) + 1 } : c
        );
      }
      return [...prev, { ...info, renderCount: 1 }];
    });
  }, []);

  const unregisterComponent = useCallback((name: string) => {
    setComponentTree((prev) => prev.filter((c) => c.name !== name));
  }, []);

  const toggleDebugOverlay = useCallback(() => {
    setIsDebugVisible((prev) => !prev);
  }, []);

  // Only provide context if debug mode is enabled
  if (!DEBUG_CONFIG.ENABLED) {
    return <>{children}</>;
  }

  return (
    <DebugContext.Provider
      value={{
        currentComponent,
        componentTree,
        isDebugVisible,
        registerComponent,
        unregisterComponent,
        toggleDebugOverlay,
      }}
    >
      {children}
    </DebugContext.Provider>
  );
}

export function useDebug() {
  const context = useContext(DebugContext);
  
  // Return no-op functions if debug is disabled
  if (!DEBUG_CONFIG.ENABLED || !context) {
    return {
      currentComponent: null,
      componentTree: [],
      isDebugVisible: false,
      registerComponent: () => {},
      unregisterComponent: () => {},
      toggleDebugOverlay: () => {},
    };
  }
  
  return context;
}
