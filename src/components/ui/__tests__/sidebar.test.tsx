import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, Mock, vi } from 'vitest';

import { useIsMobile } from '@/hooks/use-mobile';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from '../sidebar';

vi.mock('@/hooks/use-mobile', () => ({
  useIsMobile: vi.fn(() => false),
}));

describe('Sidebar', () => {
  const mockUseIsMobile = useIsMobile as Mock;

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseIsMobile.mockReturnValue(false);
  });

  it('should throw when useSidebar is used outside SidebarProvider', () => {
    const BadConsumer = () => {
      useSidebar();
      return null;
    };

    expect(() => render(<BadConsumer />)).toThrow('useSidebar must be used within a SidebarProvider.');
  });

  it('should toggle uncontrolled state, keyboard shortcut, and trigger/rail clicks', () => {
    const onTriggerClick = vi.fn();

    render(
      <SidebarProvider defaultOpen={true}>
        <Sidebar variant="floating" side="right">
          <SidebarHeader>Header</SidebarHeader>
          <SidebarContent>Content</SidebarContent>
          <SidebarFooter>Footer</SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset>
          <SidebarTrigger data-testid="first-trigger" onClick={onTriggerClick} />
          <SidebarTrigger aria-label="Second Trigger" />
        </SidebarInset>
      </SidebarProvider>
    );

    const sidebar = document.querySelector('[data-slot="sidebar"]');
    expect(sidebar?.getAttribute('data-state')).toBe('expanded');

    fireEvent.click(screen.getByTestId('first-trigger'));
    expect(onTriggerClick).toHaveBeenCalledTimes(1);
    expect(sidebar?.getAttribute('data-state')).toBe('collapsed');
    expect(document.cookie).toContain('sidebar_state=false');

    fireEvent.click(screen.getByRole('button', { name: 'Second Trigger' }));
    expect(sidebar?.getAttribute('data-state')).toBe('expanded');

    // Rail click
    fireEvent.click(screen.getByTitle('Toggle Sidebar'));
    expect(sidebar?.getAttribute('data-state')).toBe('collapsed');

    // Keyboard shortcuts (Ctrl+B, Cmd+B, and unrelated key)
    fireEvent.keyDown(window, { key: 'a', ctrlKey: true });
    expect(sidebar?.getAttribute('data-state')).toBe('collapsed');

    fireEvent.keyDown(window, { key: 'b', ctrlKey: true });
    expect(sidebar?.getAttribute('data-state')).toBe('expanded');

    fireEvent.keyDown(window, { key: 'b', metaKey: true });
    expect(sidebar?.getAttribute('data-state')).toBe('collapsed');
  });

  it('should support controlled open/onOpenChange and collapsible="none"', () => {
    const onOpenChange = vi.fn();

    render(
      <SidebarProvider open={false} onOpenChange={onOpenChange}>
        <Sidebar collapsible="none">
          <span>Static Sidebar</span>
        </Sidebar>
        <SidebarTrigger />
      </SidebarProvider>
    );

    expect(screen.getByText('Static Sidebar')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Toggle Sidebar' }));
    expect(onOpenChange).toHaveBeenCalledWith(true);

    // Default variant="sidebar" and direct boolean setOpen
    const DirectSetOpen = () => {
      const { setOpen } = useSidebar();
      return (
        <button type="button" onClick={() => setOpen(false)}>
          Close Direct
        </button>
      );
    };

    render(
      <SidebarProvider defaultOpen={true}>
        <Sidebar variant="sidebar">
          <DirectSetOpen />
        </Sidebar>
      </SidebarProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Close Direct' }));
    expect(document.cookie).toContain('sidebar_state=false');
  });

  it('should render mobile Sheet and toggle openMobile on mobile', () => {
    mockUseIsMobile.mockReturnValue(true);

    render(
      <SidebarProvider>
        <Sidebar>
          <span>Mobile Content</span>
        </Sidebar>
        <SidebarTrigger />
      </SidebarProvider>
    );

    expect(screen.queryByText('Mobile Content')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Toggle Sidebar' }));
    expect(screen.getByText('Mobile Content')).toBeDefined();
  });

  it('should render all sidebar primitives, variants, and asChild props', () => {
    render(
      <SidebarProvider defaultOpen={false}>
        <Sidebar variant="inset" side="left">
          <SidebarHeader>
            <SidebarInput placeholder="Search..." />
          </SidebarHeader>
          <SidebarSeparator />
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Group Label</SidebarGroupLabel>
              <SidebarGroupLabel asChild>
                <span>Child Label</span>
              </SidebarGroupLabel>
              <SidebarGroupAction aria-label="Group Action" />
              <SidebarGroupAction asChild aria-label="Child Group Action">
                <a href="#action">Action</a>
              </SidebarGroupAction>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive tooltip="String Tooltip">
                      Item 1
                    </SidebarMenuButton>
                    <SidebarMenuAction showOnHover aria-label="Menu Action" />
                    <SidebarMenuAction asChild aria-label="Child Menu Action">
                      <a href="#menu-action">Menu Action</a>
                    </SidebarMenuAction>
                    <SidebarMenuBadge>5</SidebarMenuBadge>
                    <SidebarMenuSub>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton size="sm" isActive>
                          Sub 1
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton asChild size="md">
                          <a href="#sub-2">Sub 2</a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip={{ children: 'Object Tooltip' }}>
                      <a href="#item-2">Item 2</a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton>Plain Item</SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
                <SidebarMenuSkeleton />
                <SidebarMenuSkeleton showIcon />
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    );

    expect(screen.getByPlaceholderText('Search...')).toBeDefined();
    expect(screen.getByText('Group Label')).toBeDefined();
    expect(screen.getByText('Child Label')).toBeDefined();
    expect(screen.getByText('Item 1')).toBeDefined();
    expect(screen.getByText('Item 2')).toBeDefined();
    expect(screen.getByText('Plain Item')).toBeDefined();
    expect(screen.getByText('Sub 1')).toBeDefined();
    expect(screen.getByText('Sub 2')).toBeDefined();
    expect(screen.getByText('5')).toBeDefined();
  });
});
