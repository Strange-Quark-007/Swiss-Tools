import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useRovingFocus, UseRovingFocusOptions } from '../use-roving-focus';

const RovingFixture = ({
  options,
  activeItem,
  onTriggerClick,
  expanded = true,
  hideSecond = false,
}: {
  options?: UseRovingFocusOptions;
  activeItem?: string;
  onTriggerClick?: () => void;
  expanded?: boolean;
  hideSecond?: boolean;
}) => {
  const { containerRef, rovingProps } = useRovingFocus<HTMLDivElement>(options);

  return (
    <div ref={containerRef} data-testid="roving-container" {...rovingProps}>
      <div data-sidebar="group">
        <button type="button" data-sidebar="group-label" aria-expanded={expanded} onClick={onTriggerClick}>
          Group 1
        </button>
        <div data-sidebar="menu-item">
          <button type="button" data-sidebar="menu-button" data-active={activeItem === 'one' ? 'true' : 'false'}>
            Item One
          </button>
          <button type="button" data-roving-secondary="true">
            Fav One
          </button>
        </div>
        <div data-sidebar="menu-item" hidden={hideSecond}>
          <button type="button" data-sidebar="menu-button" data-active={activeItem === 'two' ? 'true' : 'false'}>
            Item Two
          </button>
        </div>
        <div data-sidebar="menu-item">
          <button type="button" data-sidebar="menu-button" disabled>
            Disabled Item
          </button>
        </div>
      </div>
    </div>
  );
};

const sidebarOptions: UseRovingFocusOptions = {
  itemSelector: '[data-sidebar="group-label"], [data-sidebar="menu-button"]',
  secondarySelector: '[data-roving-secondary="true"]',
  activeSelector: '[data-active="true"]',
  rowSelector: '[data-sidebar="menu-item"]',
  groupSelector: '[data-sidebar="group"]',
  groupTriggerSelector: '[data-sidebar="group-label"]',
};

describe('useRovingFocus', () => {
  it('sets tabIndex=0 on active item (or first visible item) and -1 on others', () => {
    const { rerender } = render(<RovingFixture options={sidebarOptions} activeItem="two" />);

    const group = screen.getByRole('button', { name: 'Group 1' });
    const itemOne = screen.getByRole('button', { name: 'Item One' });
    const favOne = screen.getByRole('button', { name: 'Fav One' });
    const itemTwo = screen.getByRole('button', { name: 'Item Two' });

    expect(group.tabIndex).toBe(-1);
    expect(itemOne.tabIndex).toBe(-1);
    expect(favOne.tabIndex).toBe(-1);
    expect(itemTwo.tabIndex).toBe(0);

    rerender(<RovingFixture options={{ ...sidebarOptions, syncKey: 'none' }} />);
    expect(group.tabIndex).toBe(0);
    expect(itemTwo.tabIndex).toBe(-1);

    // Re-syncing while an item inside container is focused preserves its tabIndex=0
    itemOne.focus();
    rerender(<RovingFixture options={{ ...sidebarOptions, syncKey: 'preserve' }} />);
    expect(itemOne.tabIndex).toBe(0);
  });

  it('navigates primary items with ArrowDown, ArrowUp, Home, and End', () => {
    render(<RovingFixture options={sidebarOptions} hideSecond />);

    const container = screen.getByTestId('roving-container');
    const group = screen.getByRole('button', { name: 'Group 1' });
    const itemOne = screen.getByRole('button', { name: 'Item One' });

    group.focus();
    fireEvent.keyDown(container, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(itemOne);
    expect(itemOne.tabIndex).toBe(0);
    expect(group.tabIndex).toBe(-1);

    fireEvent.keyDown(container, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(group);

    fireEvent.keyDown(container, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(itemOne);

    fireEvent.keyDown(container, { key: 'Home' });
    expect(document.activeElement).toBe(group);

    fireEvent.keyDown(container, { key: 'End' });
    expect(document.activeElement).toBe(itemOne);

    fireEvent.keyDown(container, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(group);
  });

  it('navigates horizontally with ArrowRight and ArrowLeft when orientation is horizontal', () => {
    render(<RovingFixture options={{ orientation: 'horizontal' }} />);

    const container = screen.getByTestId('roving-container');
    const group = screen.getByRole('button', { name: 'Group 1' });
    const itemOne = screen.getByRole('button', { name: 'Item One' });

    group.focus();
    fireEvent.keyDown(container, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(itemOne);

    fireEvent.keyDown(container, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(group);

    // Vertical keys are ignored in horizontal mode
    fireEvent.keyDown(container, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(group);
  });

  it('handles ArrowRight and ArrowLeft for expanding/collapsing groups and secondary row actions', () => {
    const onTriggerClick = vi.fn();
    const { rerender } = render(
      <RovingFixture options={sidebarOptions} expanded={false} onTriggerClick={onTriggerClick} />
    );

    const container = screen.getByTestId('roving-container');
    const group = screen.getByRole('button', { name: 'Group 1' });
    const itemOne = screen.getByRole('button', { name: 'Item One' });
    const favOne = screen.getByRole('button', { name: 'Fav One' });

    group.focus();
    fireEvent.keyDown(container, { key: 'ArrowRight' });
    expect(onTriggerClick).toHaveBeenCalledTimes(1);

    rerender(<RovingFixture options={sidebarOptions} expanded onTriggerClick={onTriggerClick} />);

    itemOne.focus();
    fireEvent.keyDown(container, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(favOne);

    // ArrowDown from secondary favorite button moves to next primary item (Item Two), not back to top
    const itemTwo = screen.getByRole('button', { name: 'Item Two' });
    fireEvent.keyDown(container, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(itemTwo);

    // Move back to favOne and test ArrowLeft returns to Item One
    itemOne.focus();
    fireEvent.keyDown(container, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(favOne);

    fireEvent.keyDown(container, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(itemOne);

    fireEvent.keyDown(container, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(group);

    fireEvent.keyDown(container, { key: 'ArrowLeft' });
    expect(onTriggerClick).toHaveBeenCalledTimes(2);

    // ArrowRight on an item with no secondary action does not move focus
    itemTwo.focus();
    fireEvent.keyDown(container, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(itemTwo);
  });

  it('handles vertical ArrowRight/ArrowLeft safely when group or row selectors are omitted or missing', () => {
    const MinimalFixture = () => {
      const { containerRef, rovingProps } = useRovingFocus<HTMLDivElement>({
        secondarySelector: '[data-roving-secondary="true"]',
        rowSelector: '[data-sidebar="menu-item"]',
        groupSelector: '[data-sidebar="group"]',
        groupTriggerSelector: '[data-sidebar="group-label"]',
      });

      return (
        <div ref={containerRef} data-testid="minimal" {...rovingProps}>
          <button type="button">Standalone</button>
          <div data-sidebar="menu-item">
            <button type="button" data-roving-secondary="true">
              Orphan Secondary
            </button>
          </div>
        </div>
      );
    };

    render(<MinimalFixture />);
    const container = screen.getByTestId('minimal');
    const standalone = screen.getByRole('button', { name: 'Standalone' });
    const orphanSecondary = screen.getByRole('button', { name: 'Orphan Secondary' });

    standalone.focus();
    fireEvent.keyDown(container, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(standalone);

    orphanSecondary.focus();
    fireEvent.keyDown(container, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(orphanSecondary);

    fireEvent.keyDown(container, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(standalone);

    // ArrowLeft from secondary when primary is disabled does not focus disabled primary
    const DisabledRowFixture = () => {
      const { containerRef, rovingProps } = useRovingFocus<HTMLDivElement>({
        itemSelector: '[data-roving-primary="true"]',
        secondarySelector: '[data-roving-secondary="true"]',
        rowSelector: '[data-sidebar="menu-item"]',
      });

      return (
        <div ref={containerRef} data-testid="disabled-row" {...rovingProps}>
          <div data-sidebar="menu-item">
            <button type="button" data-roving-primary="true" disabled>
              Disabled Primary
            </button>
            <button type="button" data-roving-secondary="true">
              Active Secondary
            </button>
          </div>
          <div data-sidebar="menu-item">
            <button type="button" data-roving-primary="true">
              Enabled Primary
            </button>
          </div>
        </div>
      );
    };

    render(<DisabledRowFixture />);
    const disabledRowContainer = screen.getByTestId('disabled-row');
    const activeSecondary = screen.getByRole('button', { name: 'Active Secondary' });
    const enabledPrimary = screen.getByRole('button', { name: 'Enabled Primary' });
    activeSecondary.focus();
    fireEvent.keyDown(disabledRowContainer, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(activeSecondary);

    fireEvent.keyDown(disabledRowContainer, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(enabledPrimary);

    // Default vertical options without row/group selectors
    const DefaultVerticalFixture = () => {
      const { containerRef, rovingProps } = useRovingFocus<HTMLDivElement>();

      return (
        <div ref={containerRef} data-testid="default-vertical" {...rovingProps}>
          <button type="button">Only</button>
        </div>
      );
    };

    render(<DefaultVerticalFixture />);
    const defaultContainer = screen.getByTestId('default-vertical');
    const only = screen.getByRole('button', { name: 'Only' });
    only.focus();
    fireEvent.keyDown(defaultContainer, { key: 'ArrowRight' });
    fireEvent.keyDown(defaultContainer, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(only);
  });

  it('ignores non-matching elements, hidden styles, and key presses when focus is outside container', () => {
    render(
      <div>
        <button type="button">Outside</button>
        <RovingFixture options={{ ...sidebarOptions, syncKey: 'v1' }} />
      </div>
    );

    const outside = screen.getByRole('button', { name: 'Outside' });
    const container = screen.getByTestId('roving-container');
    const group = screen.getByRole('button', { name: 'Group 1' });
    const itemTwo = screen.getByRole('button', { name: 'Item Two' });

    outside.focus();
    fireEvent.keyDown(container, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(outside);

    itemTwo.style.display = 'none';
    group.focus();
    fireEvent.keyDown(container, { key: 'End' });
    expect(document.activeElement).not.toBe(itemTwo);

    fireEvent.keyDown(container, { key: 'Tab' });
    fireEvent.focus(container);
  });

  it('handles empty visible items cleanly', () => {
    const EmptyFixture = () => {
      const { containerRef, rovingProps } = useRovingFocus<HTMLDivElement>();

      return <div ref={containerRef} data-testid="empty" tabIndex={0} {...rovingProps} />;
    };

    render(<EmptyFixture />);
    const el = screen.getByTestId('empty');
    el.focus();
    fireEvent.keyDown(el, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(el);
  });

  it('no-ops safely when containerRef is not attached', () => {
    const UnattachedFixture = () => {
      const { rovingProps } = useRovingFocus<HTMLDivElement>();

      return <div data-testid="unattached" tabIndex={0} {...rovingProps} />;
    };

    render(<UnattachedFixture />);
    const el = screen.getByTestId('unattached');
    el.focus();
    fireEvent.focus(el);
    fireEvent.keyDown(el, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(el);
  });
});
