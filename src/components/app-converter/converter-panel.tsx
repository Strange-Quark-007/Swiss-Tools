'use client';

import { cn } from 'cn';
import { useEffect, useMemo, useRef } from 'react';
import { toast } from 'sonner';

import { FlexContainer } from '@/components/content-layout/flex-container';
import { useT } from '@/i18n/utils';
import { useSpatialNavigation } from '@/keyboard-navigation/use-spatial-navigation';
import { ConverterPanelProps } from '@/types/converter-panel';

import { BaseTextarea } from '../common/base-textarea';

import { PanelActions } from './panel-actions';

export const ConverterPanel = <SelectorProps extends object>({
  type,
  value,
  error,
  readOnly,
  className,
  textareaClassName,
  placeholder,
  SelectorComponent,
  selectorProps,
  onTextChange,
  onSample,
  onCopy,
  onClear,
  onUpload,
  onDownload,
}: ConverterPanelProps<SelectorProps>) => {
  const { t } = useT();
  const headerRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const regions = useMemo(() => [headerRef, bodyRef], []);
  const { spatialProps } = useSpatialNavigation(regions, { orientation: 'vertical' });

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const actionProps = readOnly
    ? { readOnly, value, onCopy, onDownload }
    : { value, onSample, onCopy, onClear, onUpload, onDownload };

  return (
    <FlexContainer
      id={`converter-panel-${type}`}
      direction="col"
      aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
      className={cn('h-full justify-between lg:justify-start min-w-0', className)}
      {...spatialProps}
    >
      <div ref={headerRef} className="flex gap-4 justify-between items-start">
        {SelectorComponent && <SelectorComponent type={type} {...(selectorProps ?? ({} as SelectorProps))} />}
        <PanelActions {...actionProps} />
      </div>
      <div ref={bodyRef} className="contents">
        <BaseTextarea
          className={cn('h-full max-h-[32vh] lg:max-h-[79.5vh]', textareaClassName)}
          error={!!error}
          value={value || error || ''}
          onChange={(e) => onTextChange?.(e.target.value)}
          readOnly={readOnly}
          placeholder={placeholder || t(`converter.resultPlaceholder`)}
        />
      </div>
    </FlexContainer>
  );
};
