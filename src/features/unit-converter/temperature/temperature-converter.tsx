'use client';

import { BaseUnitConverter } from '../shared/base-unit-converter';

import { useTemperatureConverterStore } from './temperature-converter-store';
import { bulkConvertTemperature, TEMPERATURES, TemperatureType } from './utils';

interface Props {
  from: TemperatureType;
  to: TemperatureType;
}

export const TemperatureConverter = ({ from, to }: Props) => {
  return (
    <BaseUnitConverter
      from={from}
      to={to}
      units={TEMPERATURES}
      useStore={useTemperatureConverterStore}
      bulkConvert={bulkConvertTemperature}
      placeholderKey="temperatureConverter.fromPlaceholder"
    />
  );
};
