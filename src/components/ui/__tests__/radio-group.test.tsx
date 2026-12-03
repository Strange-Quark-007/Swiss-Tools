import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { RadioGroup, RadioGroupItem } from '../radio-group';

describe('RadioGroup', () => {
  it('should render radio group and items', () => {
    render(
      <RadioGroup defaultValue="a">
        <RadioGroupItem value="a" aria-label="Option A" />
        <RadioGroupItem value="b" aria-label="Option B" />
      </RadioGroup>
    );

    expect(screen.getByRole('radio', { name: 'Option A' })).toBeDefined();
    expect(screen.getByRole('radio', { name: 'Option B' })).toBeDefined();
  });
});
