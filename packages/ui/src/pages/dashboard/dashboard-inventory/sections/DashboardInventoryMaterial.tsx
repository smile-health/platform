import { forwardRef } from 'react'
import DashboardTable from '#pages/dashboard/components/DashboardTable'
import { numberFormatter } from '#utils/formatter'
import { useTranslation } from 'react-i18next'

import {
  getDashboardIOTDataTable,
  getDashboardIOTHeaders,
} from '../../dashboard.helper'
import {
  TDashboardIOTFilter,
  TDashboardIOTHandler,
  TDashboardIOTSubPath,
} from '../../dashboard.type'
import useDashboardIOTMaterial from '../../hooks/useDashboardIOTMaterial'
import usePagination from '../../hooks/usePagination'

type Props = {
  type: TDashboardIOTSubPath

  enabled?: boolean
  filter: TDashboardIOTFilter
}

const DashboardInventoryMaterial = forwardRef<TDashboardIOTHandler, Props>(
  ({ type, filter, enabled = false }, ref) => {
    const {
      t,
      i18n: { language },
    } = useTranslation('dashboardInventory')

    const isSingleColumn = type === 'abnormal-stock' || type === 'filling-stock'

    const {
      page,
      paginate,
      handleChangePage,
      handleChangePaginate,
      handleResetPagination,
    } = usePagination()

    const { dataSource, isLoading } = useDashboardIOTMaterial(ref, {
      path: type,
      filter,
      page,
      paginate,
      onResetPage: handleResetPagination,
      enabled,
    })

    const { periodLabels, types } = getDashboardIOTHeaders(
      dataSource?.data?.categories ?? [],
      dataSource?.data?.type ?? []
    )

    const headers = [
      [
        {
          label: t('columns.no'),
          class: periodLabels?.length
            ? 'ui:sticky ui:start-0 ui:min-w-14 ui:w-14'
            : '',
        },
        {
          label: t('columns.material'),
          class: periodLabels?.length
            ? 'ui:sticky ui:start-14 ui:min-w-60 ui:w-60 ui:border-e ui:border-gray-300'
            : '',
        },
        ...periodLabels,
      ],
      types?.length && !isSingleColumn
        ? [
            {
              label: '',
              colSpan: 2,
              class:
                'ui:sticky ui:start-0 ui:min-w-14 ui:w-14 ui:border-e ui:border-gray-300',
            },
            ...types,
          ]
        : [],
    ]

    const tableData = getDashboardIOTDataTable({
      page,
      paginate,
      periodLabels,
      data: dataSource?.data?.dataset,
      types: dataSource?.data?.type,
      formatter: (value) =>
        typeof value === 'number' ? numberFormatter(value, language) : value,
    })

    return (
      <DashboardTable
        isLoading={isLoading}
        headers={headers}
        rows={tableData ?? []}
        page={page}
        paginate={paginate}
        totalItem={dataSource?.total_item}
        totalPage={dataSource?.total_page}
        listPagination={dataSource?.list_pagination}
        handleChangePage={handleChangePage}
        handleChangePaginate={handleChangePaginate}
      />
    )
  }
)

DashboardInventoryMaterial.displayName = 'DashboardInventoryMaterial'

export default DashboardInventoryMaterial
