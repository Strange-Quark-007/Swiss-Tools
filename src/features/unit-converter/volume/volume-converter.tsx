'use client';

import { BaseUnitConverter } from '../shared/base-unit-converter';

import { bulkConvertVolume, VOLUMES, VolumeType } from './utils';
import { useVolumeConverterStore } from './volume-converter-store';

interface Props {
  from: VolumeType;
  to: VolumeType;
}

export const VolumeConverter = ({ from, to }: Props) => {
  return (
    <BaseUnitConverter
      from={from}
      to={to}
      units={VOLUMES}
      useStore={useVolumeConverterStore}
      bulkConvert={bulkConvertVolume}
      placeholderKey="volumeConverter.fromPlaceholder"
    />
  );
};
