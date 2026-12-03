'use client';

import { cn } from 'cn';
import { Star } from 'lucide-react';

import { Button } from '@/components/common/button';
import { Heading } from '@/components/typography/heading';
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item';
import { appModules } from '@/constants/app-modules';
import { GA_EVENTS } from '@/constants/ga-events';
import { useModuleNavigation } from '@/hooks/use-module-navigation';
import { useT } from '@/i18n/utils';
import { useAppStore } from '@/store/app-store';
import * as Types from '@/types/app-module';

const ModuleCard = ({ id, icon: Icon, name, description }: Types.AppModuleItem) => {
  const { t } = useT();
  const navigate = useModuleNavigation();
  const isFavorite = useAppStore((state) => state.favorites.includes(id));
  const addFavorite = useAppStore((state) => state.addFavorite);
  const removeFavorite = useAppStore((state) => state.removeFavorite);

  const handleFavorite = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isFavorite) {
      removeFavorite(id);
    } else {
      addFavorite(id);
    }
  };

  return (
    <Item
      variant="muted"
      className="relative flex min-h-25 rounded-xl border-2 border-accent shadow-sm dark:shadow-secondary hover:shadow-md hover:border-accent-foreground/30 transition-all"
    >
      <button
        type="button"
        aria-label={name}
        onClick={() => navigate(id)}
        className="flex min-w-0 flex-1 items-center gap-4 text-left cursor-pointer outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
      >
        <ItemMedia
          variant="icon"
          className="flex size-10 bg-muted-foreground/15 group-has-[[data-slot=item-description]]/item:self-center"
        >
          <Icon className="size-5" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{name}</ItemTitle>
          <ItemDescription>{description}</ItemDescription>
        </ItemContent>
      </button>
      <ItemActions className="relative z-10">
        <Button
          type="button"
          eventName={isFavorite ? GA_EVENTS.FAV_REMOVE : GA_EVENTS.FAV_ADD}
          eventParams={{ name }}
          size="icon"
          variant="ghost"
          className="group/fav size-5 rounded-sm hover:bg-transparent dark:hover:bg-transparent"
          onClick={handleFavorite}
          aria-label={isFavorite ? t('label.removeFavorite') : t('label.addFavorite')}
        >
          <Star
            className={cn(
              'size-5',
              isFavorite
                ? 'fill-accent-foreground group-hover/fav:fill-accent-foreground/15'
                : 'group-hover/fav:fill-primary/75'
            )}
          />
        </Button>
      </ItemActions>
    </Item>
  );
};

export const ModulesList = () => {
  const { t } = useT();
  const modules = appModules(t);
  return (
    <>
      {modules.map((group) => (
        <section key={group.label} className="flex flex-col gap-4">
          <Heading level={2} className="tracking-wide">
            {group.label}
          </Heading>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 xxl:grid-cols-4 gap-4">
            {group.items.map((item) => (
              <ModuleCard key={item.id} {...item} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
};
