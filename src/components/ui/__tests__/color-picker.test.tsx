import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  ColorPickerAlpha,
  ColorPickerEyeDropper,
  ColorPickerHue,
  ColorPickerSelection,
  ColorPickerWidget,
  PercentageInput,
  useColorPicker,
} from '../color-picker';

describe('ColorPicker', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete (globalThis as { EyeDropper?: unknown }).EyeDropper;
  });

  it('should throw when useColorPicker is used outside ColorPickerWidget', () => {
    const BadConsumer = () => {
      useColorPicker();
      return null;
    };

    expect(() => render(<BadConsumer />)).toThrow('useColorPicker must be used within a ColorPickerProvider');
  });

  it('should sync controlled value changes and invoke onColorChange', () => {
    const onColorChange = vi.fn();
    const { rerender } = render(
      <ColorPickerWidget value="#ff0000" onColorChange={onColorChange}>
        <ColorPickerSelection data-testid="selection" />
      </ColorPickerWidget>
    );

    expect(onColorChange).not.toHaveBeenCalled();

    rerender(
      <ColorPickerWidget value="#00ff00" onColorChange={onColorChange}>
        <ColorPickerSelection data-testid="selection" />
      </ColorPickerWidget>
    );

    expect(onColorChange).toHaveBeenCalledWith(expect.objectContaining({ mode: 'hsl', h: 120 }));

    rerender(
      <ColorPickerWidget value="invalid-color" onColorChange={onColorChange}>
        <ColorPickerSelection data-testid="selection" />
      </ColorPickerWidget>
    );

    rerender(
      <ColorPickerWidget value="" onColorChange={onColorChange}>
        <ColorPickerSelection data-testid="selection" />
      </ColorPickerWidget>
    );

    // Without onColorChange callback
    const { rerender: rerenderNoCb } = render(
      <ColorPickerWidget value="#ff0000">
        <ColorPickerSelection />
      </ColorPickerWidget>
    );
    rerenderNoCb(
      <ColorPickerWidget value="#ffffff">
        <ColorPickerSelection />
      </ColorPickerWidget>
    );
  });

  it('should update saturation and lightness on pointer drag', () => {
    const onColorChange = vi.fn();
    render(
      <ColorPickerWidget defaultValue="hsl(200, 50%, 50%)" onColorChange={onColorChange}>
        <ColorPickerSelection data-testid="selection" />
      </ColorPickerWidget>
    );

    const selection = screen.getByTestId('selection');
    vi.spyOn(selection, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 100,
      height: 100,
      right: 100,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => {},
    });

    fireEvent.pointerDown(selection, { clientX: 50, clientY: 25 });
    expect(onColorChange).toHaveBeenCalled();

    fireEvent.pointerMove(window, { clientX: 0, clientY: 50 });
    fireEvent.pointerUp(window);

    onColorChange.mockClear();
    fireEvent.pointerMove(window, { clientX: 80, clientY: 80 });
    expect(onColorChange).not.toHaveBeenCalled();
  });

  it('should update hue and alpha via slider keyboard interaction', () => {
    const onColorChange = vi.fn();
    render(
      <ColorPickerWidget defaultValue="#ff0000" onColorChange={onColorChange}>
        <ColorPickerHue />
        <ColorPickerAlpha />
      </ColorPickerWidget>
    );

    const sliders = screen.getAllByRole('slider');
    fireEvent.keyDown(sliders[0], { key: 'ArrowRight' });
    expect(onColorChange).toHaveBeenCalledWith(expect.objectContaining({ h: 1 }));

    fireEvent.keyDown(sliders[1], { key: 'ArrowLeft' });
    expect(onColorChange).toHaveBeenCalledWith(expect.objectContaining({ alpha: 0.99 }));
  });

  it('should pick color using EyeDropper API and handle errors', async () => {
    const onColorChange = vi.fn();
    const openMock = vi
      .fn()
      .mockResolvedValueOnce({ sRGBHex: '#0000ff' })
      .mockResolvedValueOnce({ sRGBHex: 'invalid' });

    (globalThis as { EyeDropper?: unknown }).EyeDropper = class {
      open = openMock;
    };

    render(
      <ColorPickerWidget onColorChange={onColorChange}>
        <ColorPickerEyeDropper aria-label="Pick color" />
      </ColorPickerWidget>
    );

    const button = screen.getByRole('button', { name: 'Pick color' });
    fireEvent.click(button);

    await waitFor(() => {
      expect(onColorChange).toHaveBeenCalledWith(expect.objectContaining({ h: 240, alpha: 1 }));
    });

    fireEvent.click(button);
    await waitFor(() => {
      expect(onColorChange).toHaveBeenCalledWith(expect.objectContaining({ h: 0, s: 0, l: 1, alpha: 1 }));
    });

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    openMock.mockRejectedValueOnce(new Error('cancelled'));
    fireEvent.click(button);

    await waitFor(() => {
      expect(errorSpy).toHaveBeenCalledWith('EyeDropper failed:', expect.any(Error));
    });
  });

  it('should render PercentageInput as readOnly with percent sign', () => {
    render(<PercentageInput value="50" aria-label="Opacity" />);

    const input = screen.getByRole('textbox', { name: 'Opacity' }) as HTMLInputElement;
    expect(input.readOnly).toBe(true);
    expect(input.value).toBe('50');
    expect(screen.getByText('%')).toBeDefined();
  });
});
