import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from '../item';

describe('Item', () => {
  it('should render ItemGroup, ItemSeparator, ItemHeader, ItemFooter, and asChild', () => {
    render(
      <ItemGroup>
        <Item asChild variant="outline" size="sm">
          <a href="/item">
            <ItemHeader>Header</ItemHeader>
            <ItemMedia variant="icon">I</ItemMedia>
            <ItemContent>
              <ItemTitle>Title</ItemTitle>
              <ItemDescription>Desc</ItemDescription>
            </ItemContent>
            <ItemActions>Act</ItemActions>
            <ItemFooter>Footer</ItemFooter>
          </a>
        </Item>
        <ItemSeparator />
      </ItemGroup>
    );

    expect(screen.getByText('Header')).toBeDefined();
    expect(screen.getByText('Footer')).toBeDefined();
    expect(screen.getByRole('list')).toBeDefined();
    expect(screen.getByRole('link')).toBeDefined();
  });
});
