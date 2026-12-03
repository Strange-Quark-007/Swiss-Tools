import { RefObject, useCallback } from 'react';

import { focusFirstIn } from './dom';

export interface UseSpatialNavigationOptions {
  /** Axis along which `Alt + Arrow` jumps between regions. */
  orientation: 'vertical' | 'horizontal';
  /** Optional selector to focus within a target region instead of the first focusable element. */
  focusSelector?: string;
}

/**
 * Enables `Alt + Arrow` spatial jumping between ordered region refs (e.g. selector ↔ textarea,
 * or left ↔ center ↔ right panels) without interfering with text editing or dropdown arrows.
 */
export const useSpatialNavigation = (
  regions: RefObject<HTMLElement | null>[],
  { orientation, focusSelector }: UseSpatialNavigationOptions
) => {
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) {
        return;
      }

      const nextKey = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
      const prevKey = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';

      const step = e.key === nextKey ? 1 : e.key === prevKey ? -1 : 0;
      if (!step) {
        return;
      }

      const active = document.activeElement as HTMLElement | null;
      if (!active) {
        return;
      }

      const currentIndex = regions.findIndex((ref) => ref.current?.contains(active));
      if (currentIndex === -1) {
        return;
      }

      for (let i = currentIndex + step; i >= 0 && i < regions.length; i += step) {
        if (focusFirstIn(regions[i]?.current, focusSelector)) {
          e.preventDefault();
          e.stopPropagation();

          return;
        }
      }
    },
    [focusSelector, orientation, regions]
  );

  return { spatialProps: { onKeyDownCapture: onKeyDown } };
};
