import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../card';

describe('Card', () => {
  it('should render CardAction and CardFooter alongside standard card parts', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Title</CardTitle>
          <CardDescription>Description</CardDescription>
          <CardAction>Action</CardAction>
        </CardHeader>
        <CardContent>Body</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>
    );

    expect(screen.getByText('Action')).toBeDefined();
    expect(screen.getByText('Footer')).toBeDefined();
  });
});
