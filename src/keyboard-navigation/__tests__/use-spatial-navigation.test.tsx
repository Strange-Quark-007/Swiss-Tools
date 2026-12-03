import { fireEvent, render, screen } from '@testing-library/react';
import { useMemo, useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useSpatialNavigation } from '../use-spatial-navigation';

const SpatialFixture = ({ orientation }: { orientation: 'vertical' | 'horizontal' }) => {
  const firstRef = useRef<HTMLDivElement | null>(null);
  const unmountedRef = useRef<HTMLDivElement | null>(null);
  const middleRef = useRef<HTMLDivElement | null>(null);
  const lastRef = useRef<HTMLDivElement | null>(null);
  const regions = useMemo(() => [firstRef, unmountedRef, middleRef, lastRef], []);
  const { spatialProps } = useSpatialNavigation(regions, { orientation });

  return (
    <div data-testid="spatial-root" {...spatialProps}>
      <div ref={firstRef}>
        <button type="button">First</button>
      </div>
      <div ref={middleRef}>
        <button type="button" disabled>
          Middle Disabled
        </button>
      </div>
      <div ref={lastRef}>
        <textarea aria-label="Last Input" />
      </div>
    </div>
  );
};

describe('useSpatialNavigation', () => {
  it('jumps vertically with Alt+ArrowDown / Alt+ArrowUp and skips regions with no focusable items', () => {
    render(<SpatialFixture orientation="vertical" />);

    const root = screen.getByTestId('spatial-root');
    const first = screen.getByRole('button', { name: 'First' });
    const last = screen.getByLabelText('Last Input');

    first.focus();
    // Plain ArrowDown without Alt does not jump
    fireEvent.keyDown(root, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(first);

    // Alt+ArrowDown skips disabled middle region and lands on textarea
    fireEvent.keyDown(root, { key: 'ArrowDown', altKey: true });
    expect(document.activeElement).toBe(last);

    // Alt+ArrowUp jumps back to First
    fireEvent.keyDown(root, { key: 'ArrowUp', altKey: true });
    expect(document.activeElement).toBe(first);

    // Boundary Alt+ArrowUp stays on First
    fireEvent.keyDown(root, { key: 'ArrowUp', altKey: true });
    expect(document.activeElement).toBe(first);
  });

  it('jumps horizontally with Alt+ArrowRight / Alt+ArrowLeft and ignores extra modifiers or unknown keys', () => {
    render(<SpatialFixture orientation="horizontal" />);

    const root = screen.getByTestId('spatial-root');
    const first = screen.getByRole('button', { name: 'First' });
    const last = screen.getByLabelText('Last Input');

    first.focus();
    fireEvent.keyDown(root, { key: 'ArrowRight', altKey: true, ctrlKey: true });
    expect(document.activeElement).toBe(first);

    fireEvent.keyDown(root, { key: 'ArrowDown', altKey: true });
    expect(document.activeElement).toBe(first);

    fireEvent.keyDown(root, { key: 'ArrowRight', altKey: true });
    expect(document.activeElement).toBe(last);

    fireEvent.keyDown(root, { key: 'ArrowLeft', altKey: true });
    expect(document.activeElement).toBe(first);
  });

  it('no-ops when focus is outside regions', () => {
    render(
      <div>
        <button type="button">Outside</button>
        <SpatialFixture orientation="horizontal" />
      </div>
    );

    const outside = screen.getByRole('button', { name: 'Outside' });
    const root = screen.getByTestId('spatial-root');
    outside.focus();
    fireEvent.keyDown(root, { key: 'ArrowRight', altKey: true });
    expect(document.activeElement).toBe(outside);

    vi.spyOn(document, 'activeElement', 'get').mockReturnValueOnce(null);
    fireEvent.keyDown(root, { key: 'ArrowRight', altKey: true });
  });
});
