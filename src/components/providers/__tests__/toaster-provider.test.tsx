import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ToasterProvider } from '../toaster-provider';

vi.mock('next/dynamic', () => ({
  default: (loader: () => Promise<React.ComponentType>) => {
    let Loaded: React.ComponentType | null = null;
    void loader().then((comp) => {
      Loaded = comp;
    });
    return function DynamicComponent(props: Record<string, unknown>) {
      return Loaded ? <Loaded {...props} /> : null;
    };
  },
}));

vi.mock('@/components/ui/sonner', () => ({
  Toaster: (props: Record<string, unknown>) => (
    <div data-testid="sonner-toaster" data-position={props.position as string} />
  ),
}));

describe('ToasterProvider', () => {
  it('renders the dynamically loaded Toaster with expected props', async () => {
    render(<ToasterProvider />);

    const toaster = await screen.findByTestId('sonner-toaster');
    expect(toaster).toBeDefined();
    expect(toaster.getAttribute('data-position')).toBe('top-center');
  });
});
