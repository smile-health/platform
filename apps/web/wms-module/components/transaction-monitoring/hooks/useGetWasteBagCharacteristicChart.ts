import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { OptionType } from '@repo/ui/components/react-select';
import { Values } from 'nuqs';

import { dataMapping, handleFilter } from '../utils/helper';
import { getChartWasteCharacteristicsSummary } from '@/services/transaction-monitoring';
import i18n from '@/locales/i18n';
import { getLocalizedCompositeName } from '@repo/ui/utils/localized-name';

const localizedLabel = (item: any) =>
  getLocalizedCompositeName(item?.label, i18n.language) ?? '-';

export default function useGetWasteBagCharacteristicChart(
  filter: Values<Record<string, any>>,
  sort: OptionType | null
) {
  const params = handleFilter(filter);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['waste-bag-characteristic-chart', params, i18n.language],
    queryFn: () => getChartWasteCharacteristicsSummary(params),
  });

  const wasteBagCharacteristicChart = useMemo(() => {
    if (sort?.value === 'ASC') {
      const sorted = data?.data?.toSorted((a, b) =>
        a?.label?.localeCompare(b?.label)
      );
      return dataMapping(sorted || [], localizedLabel);
    }

    if (sort?.value === 'DESC') {
      const sorted = data?.data?.toSorted((a, b) =>
        b?.label?.localeCompare(a?.label)
      );
      return dataMapping(sorted || [], localizedLabel);
    }

    return dataMapping(data?.data || [], localizedLabel);
  }, [data, sort]);

  return {
    data: wasteBagCharacteristicChart,
    isLoading: isLoading || isFetching,
  };
}
