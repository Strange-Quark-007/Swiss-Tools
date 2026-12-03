import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from '../navigation-menu';

describe('NavigationMenu', () => {
  it('should render navigation menu primitives including viewport and indicator', () => {
    render(
      <NavigationMenu value="item-1">
        <NavigationMenuList>
          <NavigationMenuItem value="item-1">
            <NavigationMenuTrigger>Menu</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="/test">Link</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
        <NavigationMenuIndicator />
        <NavigationMenuViewport />
      </NavigationMenu>
    );

    expect(screen.getByRole('button', { name: /Menu/ })).toBeDefined();
    expect(screen.getAllByText('Link').length).toBeGreaterThan(0);
  });
});
