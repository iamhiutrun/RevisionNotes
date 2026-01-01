/**
 * useComponentDebug Hook
 * Automatically registers component information for debug overlay
 */

import { useEffect, useRef } from 'react';
import { useDebug } from '../contexts/DebugContext';
import { DEBUG_CONFIG } from '../constants/debugConstants';

interface UseComponentDebugOptions {
  name: string;
  filePath: string;
  props?: Record<string, any>;
}

export function useComponentDebug({ name, filePath, props }: UseComponentDebugOptions) {
  const { registerComponent, unregisterComponent } = useDebug();
  const renderCount = useRef(0);

  useEffect(() => {
    if (!DEBUG_CONFIG.ENABLED) return;

    renderCount.current += 1;

    registerComponent({
      name,
      filePath,
      props: DEBUG_CONFIG.SHOW_PROPS ? props : undefined,
      renderCount: renderCount.current,
    });

    // Don't unregister on unmount to keep component in tree
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, filePath]); // Remove props, registerComponent, unregisterComponent from deps

  return {
    renderCount: renderCount.current,
  };
}
