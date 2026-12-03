'use client';

import { cn } from 'cn';
import { useMemo, useRef } from 'react';

import { useSpatialNavigation } from '@/keyboard-navigation/use-spatial-navigation';

interface Props {
  left: React.ReactNode;
  right: React.ReactNode;
  center?: React.ReactNode;
  className?: string;
}

export const SplitView = ({ left, right, center, className }: Props) => {
  const hasCenter = !!center;
  const leftRef = useRef<HTMLDivElement | null>(null);
  const centerRef = useRef<HTMLDivElement | null>(null);
  const rightRef = useRef<HTMLDivElement | null>(null);
  const regions = useMemo(() => [leftRef, centerRef, rightRef], []);
  const { spatialProps } = useSpatialNavigation(regions, { orientation: 'horizontal' });

  return (
    <div
      id="split-view"
      aria-keyshortcuts="Alt+ArrowLeft Alt+ArrowRight"
      className={cn(
        'h-full flex flex-col justify-between lg:grid gap-6 min-h-0',
        hasCenter ? 'lg:grid-cols-[1fr_auto_1fr]' : 'lg:grid-cols-2',
        className
      )}
      {...spatialProps}
    >
      <div ref={leftRef} className="contents">
        {left}
      </div>
      {hasCenter && (
        <div ref={centerRef} className="contents">
          {center}
        </div>
      )}
      <div ref={rightRef} className="contents">
        {right}
      </div>
    </div>
  );
};
