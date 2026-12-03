import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CookieConsent } from '../cookie-consent';

describe('CookieConsent', () => {
  const defaultProps = {
    title: 'Cookie Settings',
    description: 'We use cookies to improve your experience.',
    primaryLabel: 'Accept Necessary',
    secondaryLabel: 'Accept All',
    onPrimaryCallback: vi.fn(),
    onSecondaryCallback: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    document.cookie = 'cookieConsent=; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should render default variant with optional learn more link', () => {
    render(<CookieConsent {...defaultProps} learnMoreLabel="Privacy Policy" learnMoreHref="/privacy" />);

    expect(screen.getByText('Cookie Settings')).toBeDefined();
    expect(screen.getByText('We use cookies to improve your experience.')).toBeDefined();
    const link = screen.getByRole('link', { name: 'Privacy Policy ↗' });
    expect(link.getAttribute('href')).toBe('/privacy');
  });

  it('should handle primary and secondary callbacks and hide after timeout', () => {
    const { rerender } = render(<CookieConsent {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Accept Necessary' }));
    expect(defaultProps.onPrimaryCallback).toHaveBeenCalledTimes(1);
    expect(document.cookie).toContain('cookieConsent=analytics');

    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.queryByText('Cookie Settings')).toBeNull();

    document.cookie = 'cookieConsent=; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    rerender(<CookieConsent key="second" {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Accept All' }));
    expect(defaultProps.onSecondaryCallback).toHaveBeenCalledTimes(1);
    expect(document.cookie).toContain('cookieConsent=full');

    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.queryByText('Cookie Settings')).toBeNull();
  });

  it('should work with default no-op callbacks when callbacks are omitted', () => {
    render(
      <CookieConsent
        title="Cookie Settings"
        description="Desc"
        primaryLabel="Primary"
        secondaryLabel="Secondary"
        onPrimaryCallback={undefined as unknown as () => void}
        onSecondaryCallback={undefined as unknown as () => void}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Primary' }));
    fireEvent.click(screen.getByRole('button', { name: 'Secondary' }));
    expect(document.cookie).toContain('cookieConsent=full');
  });

  it('should support small, mini, and unknown variants', () => {
    const { rerender, container } = render(<CookieConsent {...defaultProps} variant="small" />);
    expect(screen.getByText('Cookie Settings')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Accept All' })).toBeDefined();

    rerender(<CookieConsent {...defaultProps} variant="mini" />);
    expect(screen.getByText('We use cookies to improve your experience.')).toBeDefined();
    expect(screen.getByRole('button', { name: /Accept Necessary/ })).toBeDefined();

    rerender(<CookieConsent {...defaultProps} variant={'unknown' as 'default'} />);
    expect(container.firstChild).toBeNull();
  });

  it('should hide automatically when consent cookie exists unless demo is true', () => {
    document.cookie = 'cookieConsent=analytics';

    const { rerender } = render(<CookieConsent {...defaultProps} demo />);
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.getByText('Cookie Settings')).toBeDefined();

    rerender(<CookieConsent {...defaultProps} demo={false} />);
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.queryByText('Cookie Settings')).toBeNull();
  });

  it('should warn if reading document.cookie throws', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const cookieSpy = vi.spyOn(document, 'cookie', 'get').mockImplementation(() => {
      throw new Error('cookie blocked');
    });

    render(<CookieConsent {...defaultProps} />);

    expect(warnSpy).toHaveBeenCalledWith('Cookie consent error:', expect.any(Error));
    cookieSpy.mockRestore();
  });
});
