import { useCallback, useEffect, useRef } from 'react';

import { getVisibleElements, isElementVisible, setActiveTabStop } from './dom';

interface BaseRovingFocusOptions {
  /** Selector for primary items navigated along the primary axis. */
  itemSelector?: string;
  /** Selector for the preferred initial tabbable item when focus is outside the container. */
  activeSelector?: string;
  /** Value whose changes re-sync the active tabIndex (e.g. pathname or open state). */
  syncKey?: unknown;
}

export interface VerticalRovingFocusOptions extends BaseRovingFocusOptions {
  /** Axis for primary arrow-key navigation. Defaults to `'vertical'`. */
  orientation?: 'vertical';
  /** Selector for secondary items within the same row. */
  secondarySelector?: string;
  /** Selector for the row wrapper connecting a primary item to its secondary item. */
  rowSelector?: string;
  /** Selector for the group wrapper connecting child items to their parent trigger. */
  groupSelector?: string;
  /** Selector for the collapsible trigger inside a group. */
  groupTriggerSelector?: string;
}

export interface HorizontalRovingFocusOptions extends BaseRovingFocusOptions {
  /** Axis for primary arrow-key navigation. */
  orientation: 'horizontal';
}

export type UseRovingFocusOptions = VerticalRovingFocusOptions | HorizontalRovingFocusOptions;

const DEFAULT_ITEM_SELECTOR = 'button:not([disabled]):not([aria-hidden="true"]), a[href]:not([aria-hidden="true"])';

/**
 * Manages roving `tabIndex` and arrow-key navigation inside a composite container.
 *
 * `Tab` enters the container at a single active/first item and exits on the next `Tab`,
 * while arrow keys, `Home`, and `End` move focus between items.
 */
export const useRovingFocus = <T extends HTMLElement = HTMLElement>(options: UseRovingFocusOptions = {}) => {
  const {
    orientation = 'vertical',
    itemSelector = DEFAULT_ITEM_SELECTOR,
    activeSelector = '[data-active="true"]',
    syncKey,
  } = options;

  const secondarySelector = options.orientation === 'horizontal' ? undefined : options.secondarySelector;
  const rowSelector = options.orientation === 'horizontal' ? undefined : options.rowSelector;
  const groupSelector = options.orientation === 'horizontal' ? undefined : options.groupSelector;
  const groupTriggerSelector = options.orientation === 'horizontal' ? undefined : options.groupTriggerSelector;
  const containerRef = useRef<T | null>(null);

  const getAllManagedItems = useCallback(
    (container: T): HTMLElement[] => {
      const selector = secondarySelector ? `${itemSelector}, ${secondarySelector}` : itemSelector;

      return Array.from(container.querySelectorAll<HTMLElement>(selector));
    },
    [itemSelector, secondarySelector]
  );

  const syncTabStops = useCallback(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const managed = getAllManagedItems(container);
    const activeElement = document.activeElement as HTMLElement | null;
    if (activeElement && container.contains(activeElement) && isElementVisible(activeElement)) {
      setActiveTabStop(managed, activeElement);

      return;
    }

    const visiblePrimary = getVisibleElements(container, itemSelector);
    const preferred = visiblePrimary.find((item) => item.matches(activeSelector)) ?? visiblePrimary[0] ?? null;
    setActiveTabStop(managed, preferred);
  }, [activeSelector, getAllManagedItems, itemSelector]);

  useEffect(() => {
    syncTabStops();

    const container = containerRef.current;
    if (!container || typeof MutationObserver === 'undefined') {
      return;
    }

    const observer = new MutationObserver(syncTabStops);
    observer.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-state', 'data-active', 'hidden', 'disabled'],
    });

    return () => observer.disconnect();
  }, [syncTabStops, syncKey]);

  const focusItem = useCallback(
    (container: T, target: HTMLElement) => {
      setActiveTabStop(getAllManagedItems(container), target);
      target.focus();
    },
    [getAllManagedItems]
  );

  const onFocus = useCallback(
    (e: React.FocusEvent<T>) => {
      const container = containerRef.current;
      const target = e.target as HTMLElement;
      if (!container) {
        return;
      }

      const managed = getAllManagedItems(container);
      if (managed.includes(target)) {
        setActiveTabStop(managed, target);
      }
    },
    [getAllManagedItems]
  );

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<T>) => {
      const container = containerRef.current;
      const current = document.activeElement as HTMLElement | null;
      if (!container || !current || !container.contains(current)) {
        return;
      }

      const visiblePrimary = getVisibleElements(container, itemSelector);
      if (!visiblePrimary.length) {
        return;
      }

      const nextKey = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
      const prevKey = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
      const rowPrimary =
        secondarySelector && rowSelector && current.matches(secondarySelector)
          ? current.closest<HTMLElement>(rowSelector)?.querySelector<HTMLElement>(itemSelector)
          : null;
      const currentIndex = visiblePrimary.indexOf(rowPrimary ?? current);

      if (e.key === nextKey) {
        e.preventDefault();
        focusItem(container, visiblePrimary[currentIndex === -1 ? 0 : (currentIndex + 1) % visiblePrimary.length]);

        return;
      }

      if (e.key === prevKey) {
        e.preventDefault();
        focusItem(
          container,
          visiblePrimary[currentIndex <= 0 ? visiblePrimary.length - 1 : (currentIndex - 1) % visiblePrimary.length]
        );

        return;
      }

      if (e.key === 'Home') {
        e.preventDefault();
        focusItem(container, visiblePrimary[0]);

        return;
      }

      if (e.key === 'End') {
        e.preventDefault();
        focusItem(container, visiblePrimary[visiblePrimary.length - 1]);

        return;
      }

      if (orientation !== 'vertical') {
        return;
      }

      if (e.key === 'ArrowRight') {
        if (current.getAttribute('aria-expanded') === 'false') {
          e.preventDefault();
          current.click();

          return;
        }
        if (rowSelector && secondarySelector) {
          const secondary = current.closest<HTMLElement>(rowSelector)?.querySelector<HTMLElement>(secondarySelector);
          if (secondary && isElementVisible(secondary)) {
            e.preventDefault();
            focusItem(container, secondary);
          }
        }

        return;
      }

      if (e.key === 'ArrowLeft') {
        if (secondarySelector && current.matches(secondarySelector) && rowSelector) {
          const primary = current.closest<HTMLElement>(rowSelector)?.querySelector<HTMLElement>(itemSelector);
          if (primary && isElementVisible(primary)) {
            e.preventDefault();
            focusItem(container, primary);
          }

          return;
        }

        if (current.getAttribute('aria-expanded') === 'true') {
          e.preventDefault();
          current.click();

          return;
        }

        if (groupSelector && groupTriggerSelector) {
          const group = current.closest<HTMLElement>(groupSelector);
          const trigger = group ? getVisibleElements(group, groupTriggerSelector)[0] : undefined;
          if (trigger && trigger !== current) {
            e.preventDefault();
            focusItem(container, trigger);
          }
        }
      }
    },
    [focusItem, groupSelector, groupTriggerSelector, itemSelector, orientation, rowSelector, secondarySelector]
  );

  return { containerRef, rovingProps: { onFocus, onKeyDown } };
};
