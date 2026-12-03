import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { testT } from '@/test-helpers/i18n';

import { KeyboardShortcutsDialog } from '../keyboard-shortcuts-dialog';

describe('KeyboardShortcutsDialog', () => {
  it('toggles via ? keydown outside editable elements and ignores ? inside inputs', () => {
    const onOpenChange = vi.fn();
    render(
      <div>
        <input aria-label="Editor" />
        <KeyboardShortcutsDialog open={false} onOpenChange={onOpenChange} />
      </div>
    );

    const input = screen.getByLabelText('Editor');
    fireEvent.keyDown(input, { key: '?' });
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.keyDown(window, { key: '?', ctrlKey: true });
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.keyDown(window, { key: '?' });
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('renders all shortcut sections when open', () => {
    render(<KeyboardShortcutsDialog open onOpenChange={vi.fn()} />);

    expect(screen.getByRole('dialog')).toBeDefined();
    expect(screen.getByText(testT('shortcuts.title'))).toBeDefined();
    expect(screen.getByText(testT('shortcuts.section.general'))).toBeDefined();
    expect(screen.getByText(testT('shortcuts.section.sidebar'))).toBeDefined();
    expect(screen.getByText(testT('shortcuts.section.workspace'))).toBeDefined();
    expect(screen.getByText(testT('shortcuts.action.spatialHorizontal'))).toBeDefined();
  });
});
