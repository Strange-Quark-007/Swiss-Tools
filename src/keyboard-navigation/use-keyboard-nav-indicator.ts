import { useEffect } from 'react';

const NAVIGATION_KEYS = new Set(['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End']);

/**
 * Toggles `data-keyboard-nav="true"` on `<html>` when keyboard navigation keys are used,
 * and clears it on pointer interaction so focus ring highlights only intensify for keyboard users.
 */
export const useKeyboardNavIndicator = () => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (NAVIGATION_KEYS.has(e.key)) {
        document.documentElement.dataset.keyboardNav = 'true';
      }
    };

    const handlePointerDown = () => {
      delete document.documentElement.dataset.keyboardNav;
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('pointerdown', handlePointerDown, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('pointerdown', handlePointerDown, true);
      delete document.documentElement.dataset.keyboardNav;
    };
  }, []);
};
