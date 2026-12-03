export const ROVING_SECONDARY_ATTR = 'data-roving-secondary' as const;
export const ROVING_SECONDARY_SELECTOR = `[${ROVING_SECONDARY_ATTR}="true"]`;

export const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [role="combobox"]:not([disabled]), [tabindex]:not([tabindex="-1"]):not([disabled])';

export const isElementVisible = (element: HTMLElement): boolean => {
  if (element.hasAttribute('disabled') || element.getAttribute('aria-disabled') === 'true') {
    return false;
  }

  let current: HTMLElement | null = element;
  while (current) {
    if (current.hasAttribute('hidden') || current.getAttribute('aria-hidden') === 'true') {
      return false;
    }
    const style = window.getComputedStyle(current);
    if (style.display === 'none' || style.visibility === 'hidden') {
      return false;
    }
    current = current.parentElement;
  }

  return true;
};

export const getVisibleElements = (container: HTMLElement, selector: string): HTMLElement[] =>
  Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(isElementVisible);

export const setActiveTabStop = (items: HTMLElement[], target: HTMLElement | null): void => {
  items.forEach((item) => {
    item.tabIndex = item === target ? 0 : -1;
  });
};

export const focusFirstIn = (
  container: HTMLElement | null | undefined,
  selector: string = FOCUSABLE_SELECTOR
): boolean => {
  if (!container) {
    return false;
  }

  const target = getVisibleElements(container, selector)[0];
  if (!target) {
    return false;
  }

  target.focus();

  return true;
};
