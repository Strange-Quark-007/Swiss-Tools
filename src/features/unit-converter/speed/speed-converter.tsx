'use client';

import { BaseUnitConverter } from '../shared/base-unit-converter';

import { useSpeedConverterStore } from './speed-converter-store';
import { bulkConvertSpeed, SPEEDS, SpeedType } from './utils';

interface Props {
  from: SpeedType;
  to: SpeedType;
}

export const SpeedConverter = ({ from, to }: Props) => {
  return (
    <BaseUnitConverter
      from={from}
      to={to}
      units={SPEEDS}
      useStore={useSpeedConverterStore}
      bulkConvert={bulkConvertSpeed}
      placeholderKey="speedConverter.fromPlaceholder"
    />
  );
};
