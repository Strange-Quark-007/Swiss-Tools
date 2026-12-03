import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DraggableTooltipTrigger, Tooltip, TooltipContent, TooltipProvider } from '../tooltip';

describe('DraggableTooltipTrigger', () => {
  it('should handle focus without :focus-visible, with :focus-visible, and when matches throws', () => {
    const onFocus = vi.fn();
    const onClick = vi.fn();

    render(
      <TooltipProvider>
        <Tooltip>
          <DraggableTooltipTrigger onFocus={onFocus} onClick={onClick}>
            Trigger
          </DraggableTooltipTrigger>
          <TooltipContent>Tip</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });

    // Non-focus-visible focus
    vi.spyOn(trigger, 'matches').mockReturnValueOnce(false);
    fireEvent.focus(trigger);
    expect(onFocus).toHaveBeenCalledTimes(1);

    // Focus-visible focus
    vi.spyOn(trigger, 'matches').mockReturnValueOnce(true);
    fireEvent.focus(trigger);
    expect(onFocus).toHaveBeenCalledTimes(2);

    // matches throws
    vi.spyOn(trigger, 'matches').mockImplementationOnce(() => {
      throw new Error('unsupported');
    });
    fireEvent.focus(trigger);
    expect(onFocus).toHaveBeenCalledTimes(3);

    // Click blurs and invokes onClick
    fireEvent.click(trigger);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
