import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Badge } from '../badge';

describe('Badge', () => {
  it('should render as child element when asChild is true', () => {
    render(
      <Badge asChild variant="secondary">
        <a href="/tag">Tag</a>
      </Badge>
    );

    const link = screen.getByRole('link', { name: 'Tag' });
    expect(link.getAttribute('data-slot')).toBe('badge');
  });
});
