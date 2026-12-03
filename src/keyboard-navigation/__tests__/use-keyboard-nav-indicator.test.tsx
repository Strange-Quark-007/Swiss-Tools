import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useKeyboardNavIndicator } from '../use-keyboard-nav-indicator';

const IndicatorFixture = () => {
  useKeyboardNavIndicator();

  return null;
};

describe('useKeyboardNavIndicator', () => {
  it('sets data-keyboard-nav on navigation keys and clears it on pointerdown or unmount', () => {
    const { unmount } = render(<IndicatorFixture />);

    expect(document.documentElement.dataset.keyboardNav).toBeUndefined();

    fireEvent.keyDown(window, { key: 'a' });
    expect(document.documentElement.dataset.keyboardNav).toBeUndefined();

    fireEvent.keyDown(window, { key: 'Tab' });
    expect(document.documentElement.dataset.keyboardNav).toBe('true');

    fireEvent.pointerDown(window);
    expect(document.documentElement.dataset.keyboardNav).toBeUndefined();

    fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(document.documentElement.dataset.keyboardNav).toBe('true');

    unmount();
    expect(document.documentElement.dataset.keyboardNav).toBeUndefined();
  });
});
