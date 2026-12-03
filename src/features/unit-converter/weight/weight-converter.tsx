'use client';

import { BaseUnitConverter } from '../shared/base-unit-converter';

import { bulkConvertWeight, WEIGHTS, WeightType } from './utils';
import { useWeightConverterStore } from './weight-converter-store';

interface Props {
  from: WeightType;
  to: WeightType;
}

export const WeightConverter = ({ from, to }: Props) => {
  return (
    <BaseUnitConverter
      from={from}
      to={to}
      units={WEIGHTS}
      useStore={useWeightConverterStore}
      bulkConvert={bulkConvertWeight}
      placeholderKey="weightConverter.fromPlaceholder"
    />
  );
};
