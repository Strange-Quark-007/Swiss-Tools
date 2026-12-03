import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Toaster } from '../sonner';

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'dark' }),
}));

describe('Toaster', () => {
  it('should render Sonner toaster with theme', () => {
    const { container } = render(<Toaster />);
    expect(container).toBeDefined();
  });
});
