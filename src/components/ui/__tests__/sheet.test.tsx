import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../sheet';

describe('Sheet', () => {
  it('should render SheetTrigger, SheetClose, SheetFooter, and side variants', () => {
    render(
      <Sheet open={true}>
        <SheetTrigger>Open Sheet</SheetTrigger>
        <SheetContent side="bottom" showCloseButton={false}>
          <SheetHeader>
            <SheetTitle>Sheet Title</SheetTitle>
            <SheetDescription>Sheet Description</SheetDescription>
          </SheetHeader>
          <SheetFooter>
            <SheetClose>Close Sheet</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    );

    expect(screen.getByText('Open Sheet')).toBeDefined();
    expect(screen.getByText('Close Sheet')).toBeDefined();
  });

  it('should support left, right, and top sides with close button', () => {
    const { rerender } = render(
      <Sheet open={true}>
        <SheetContent side="left">
          <SheetTitle>Left</SheetTitle>
          <SheetDescription>Left desc</SheetDescription>
        </SheetContent>
      </Sheet>
    );
    expect(screen.getByText('Left')).toBeDefined();

    rerender(
      <Sheet open={true}>
        <SheetContent side="top">
          <SheetTitle>Top</SheetTitle>
          <SheetDescription>Top desc</SheetDescription>
        </SheetContent>
      </Sheet>
    );
    expect(screen.getByText('Top')).toBeDefined();

    rerender(
      <Sheet open={true}>
        <SheetContent side="right">
          <SheetTitle>Right</SheetTitle>
          <SheetDescription>Right desc</SheetDescription>
        </SheetContent>
      </Sheet>
    );
    expect(screen.getByText('Right')).toBeDefined();
  });
});
