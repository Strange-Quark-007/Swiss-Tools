'use client';

import { useEffect } from 'react';

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useT } from '@/i18n/utils';

interface ShortcutEntry {
  keys: string[];
  labelKey: string;
}

interface ShortcutGroup {
  titleKey: string;
  items: ShortcutEntry[];
}

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    titleKey: 'shortcuts.section.general',
    items: [
      { keys: ['Ctrl / ⌘', 'K'], labelKey: 'shortcuts.action.commandPalette' },
      { keys: ['Ctrl / ⌘', 'B'], labelKey: 'shortcuts.action.toggleSidebar' },
      { keys: ['?'], labelKey: 'shortcuts.action.help' },
    ],
  },
  {
    titleKey: 'shortcuts.section.sidebar',
    items: [
      { keys: ['↑', '↓'], labelKey: 'shortcuts.action.sidebarMove' },
      { keys: ['←', '→'], labelKey: 'shortcuts.action.sidebarExpand' },
      { keys: ['Home', 'End'], labelKey: 'shortcuts.action.sidebarHomeEnd' },
    ],
  },
  {
    titleKey: 'shortcuts.section.workspace',
    items: [
      { keys: ['Alt', '↑ / ↓'], labelKey: 'shortcuts.action.spatialVertical' },
      { keys: ['Alt', '← / →'], labelKey: 'shortcuts.action.spatialHorizontal' },
      { keys: ['← / →', '↑ / ↓'], labelKey: 'shortcuts.action.toolbarMove' },
    ],
  },
];

const isEditableTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const KeyboardShortcutsDialog = ({ open, onOpenChange }: Props) => {
  const { t } = useT();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '?' || e.ctrlKey || e.metaKey || e.altKey || isEditableTarget(e.target)) {
        return;
      }

      e.preventDefault();
      onOpenChange(!open);
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpenChange, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('shortcuts.title')}</DialogTitle>
          <DialogDescription>{t('shortcuts.description')}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-1">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.titleKey} className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t(group.titleKey)}
              </h3>
              <ul className="space-y-1.5">
                {group.items.map((item) => (
                  <li key={item.labelKey} className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-foreground">{t(item.labelKey)}</span>
                    <span className="flex shrink-0 items-center gap-1">
                      {item.keys.map((key) => (
                        <kbd
                          key={key}
                          className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground"
                        >
                          {key}
                        </kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};
