'use client';

import { BaseUnitConverter } from '../shared/base-unit-converter';

import { useAreaConverterStore } from './area-converter-store';
import { AREAS, AreaType, bulkConvertArea } from './utils';

interface Props {
  from: AreaType;
  to: AreaType;
}

export const AreaConverter = ({ from, to }: Props) => {
  return (
    <BaseUnitConverter
      from={from}
      to={to}
      units={AREAS}
      useStore={useAreaConverterStore}
      bulkConvert={bulkConvertArea}
      placeholderKey="areaConverter.fromPlaceholder"
    />
  );
};
