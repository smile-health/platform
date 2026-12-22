'use client'

import {
  forwardRef,
  Fragment,
  ReactNode,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  ArrowDownIcon,
  ArrowsUpDownIcon,
  ArrowUpIcon,
} from '@heroicons/react/24/solid'
import {
  flexRender,
  useTable,
  type CellData,
  type Row as TanstackRow,
  type RowData,
  type TableFeatures,
} from '@tanstack/react-table'
import {
  appTableFeatures,
  type ColumnDef,
  type ExpandedState,
  type Row,
  type RowSelectionState,
  type SortingState,
} from '#utils/table'
import { EmptyState } from '#components/empty-state'
import cx from '#lib/cx'
import { useTranslation } from 'react-i18next'
import {
  getLocalizedCompositeName,
  getLocalizedStaticLabel,
} from '#utils/localized-name'

import DataTableLoader from './DataTableLoader'

// id kolom hasil accessorKey, mis. `activity.name` -> `activity_name`
const MASTER_NAME_COLUMN =
  /(^|_)(activity_name|activity_label|reason_name|transaction_type_name|budget_source_name|transaction_(reason|type)_title|instruction_type_label|reconciliation_category_label|waste(Type|Group|Characteristics|Full)Name)$/

declare module '@tanstack/react-table' {
  interface ColumnMeta<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
    TValue extends CellData = CellData,
  > {
    hidden?: boolean | null
    headerClassName?: string
    /** Lebar maksimum judul (px). Judul yang lebih panjang turun baris. */
    headerMaxWidth?: number
    footerClassName?: string
    cellClassName?: string | ((row: TanstackRow<TFeatures, TData>) => string)
    headerSubComponent?: React.ReactNode
    rowSpan?: number | ((row: TanstackRow<TFeatures, TData>) => number)
  }
}

export type DataTableProps<Value extends RowData = any> = {
  columns: ColumnDef<Value>[]
  data?: Value[]
  isLoading?: boolean
  isSticky?: boolean
  isStickyFooter?: boolean
  isStriped?: boolean
  isHighlightedOnHover?: boolean
  withBorder?: boolean
  withBorderRight?: boolean
  withColspan?: boolean
  className?: string
  bodyClassName?: string
  firstRowClassName?: string
  id?: string
  renderSubComponent?: (props: { row: Row<Value> }) => React.ReactNode
  handleExpand?: (row: Row<Value>) => boolean
  expandOptions?: { single: boolean; id: string }
  onClickRow?: (row: Row<Value>) => void
  withDropdownSelect?: boolean
  withCustomRow?: boolean
  customRow?: React.ReactNode
  emptyDescription?: string
  emptyTitle?: string
  emptyIcon?: ReactNode
  sorting?: SortingState
  setSorting?: (sorting: SortingState) => void
  withHeader?: boolean
  withFooter?: boolean
  rowSelection?: Record<string, boolean>
  setRowSelection?: React.Dispatch<
    React.SetStateAction<Record<string, boolean>>
  >
  onSelectionChange?: (selectedData: any[]) => void
  stickyColumns?: number[]
  customEmptyComponent?: React.ReactNode
  getRowId?: (row: any, index: number) => string
}

export const DataTable = forwardRef<HTMLDivElement, DataTableProps<any>>(
  (
    {
      columns = [],
      data = [],
      isLoading = false,
      isSticky = false,
      isStickyFooter = false,
      isStriped = false,
      isHighlightedOnHover = false,
      withBorder = true,
      withBorderRight = false,
      withColspan = false,
      className = '',
      firstRowClassName = '',
      bodyClassName = '',
      id = 'dataTable',
      renderSubComponent,
      handleExpand = () => true,
      onClickRow,
      expandOptions,
      withDropdownSelect = false,
      withCustomRow = false,
      customRow,
      sorting,
      setSorting,
      emptyDescription,
      emptyTitle,
      emptyIcon,
      withHeader = true,
      withFooter,
      rowSelection,
      setRowSelection,
      onSelectionChange,
      stickyColumns = [],
      customEmptyComponent,
      getRowId,
    }: DataTableProps<any>,
    ref
  ) => {
    const { t, i18n } = useTranslation('common')

    const [expanded, setExpanded] = useState<ExpandedState>({})

    const memoizedFlexRender = useMemo(() => flexRender, [])

    const table = useTable({
      features: appTableFeatures,
      data,
      columns,
      state: {
        sorting,
        expanded,
        // v9 menyimpan baris terpilih sebagai Record<string, true>; nilai
        // false dari pemanggil tetap dianggap tidak terpilih.
        rowSelection: rowSelection as RowSelectionState | undefined,
      },
      manualSorting: true,
      sortDescFirst: false,
      getRowCanExpand: handleExpand,
      onExpandedChange: expandOptions?.single ? undefined : setExpanded,
      onSortingChange: setSorting,
      defaultColumn: {
        size: 0,
        // Kolom tanpa `cell` sendiri: nama master data (aktivitas, alasan, ...)
        // dari DB ikut diterjemahkan ke bahasa aktif.
        cell: ({ column, getValue }) =>
          (MASTER_NAME_COLUMN.test(column.id)
            ? getLocalizedCompositeName(getValue(), i18n.language)
            : getValue()) ?? '-',
      },
      enableRowSelection: true,
      onRowSelectionChange: setRowSelection as
        | React.Dispatch<React.SetStateAction<RowSelectionState>>
        | undefined,
      getRowId: getRowId
        ? (row: unknown, index: number) => getRowId(row, index)
        : (row: unknown) => (row as any).id?.toString(),
    })

    useEffect(() => {
      const setExpandedState = () => {
        if (expandOptions?.single)
          setExpanded(expandOptions.id ? { [expandOptions.id]: true } : {})
      }
      setExpandedState()
    }, [expandOptions])

    useEffect(() => {
      if (onSelectionChange) {
        const selected = table.getSelectedRowModel().rows.map((r) => r.original)
        onSelectionChange(selected)
      }
    }, [rowSelection])

    const visibleColumns = table.getVisibleLeafColumns()

    const stickyMap = useMemo(() => {
      const totalCols = visibleColumns.length
      const lastIdx = totalCols - 1
      const indices = stickyColumns
        .filter((i) => i >= 0 && i < totalCols)
        .sort((a, b) => a - b)
      const widths = visibleColumns.map(
        (col) => (col.getSize?.() as number) || 0
      )
      let leftOffsets: Record<number, number> = {}
      let acc = 0
      indices.forEach((idx) => {
        if (idx === lastIdx) return
        leftOffsets[idx] = acc
        acc += widths[idx] || 0
      })
      return { lastIdx, leftOffsets }
    }, [stickyColumns, visibleColumns])

    const stickySet = useMemo(() => new Set(stickyColumns), [stickyColumns])

    const isEmpty = data.length === 0

    const EmptyComponent = () => {
      if (customEmptyComponent) return customEmptyComponent

      return (
        <EmptyState
          title={emptyTitle ?? t('message.empty.title')}
          description={emptyDescription ?? t('message.empty.description')}
          emptyIcon={emptyIcon}
          withIcon
        />
      )
    }

    return (
      <div
        className={cx('ui:overflow-hidden ui:relative ui:isolate', {
          'ui:border ui:border-neutral-300 ui:rounded': withBorder,
        })}
      >
        <div ref={ref} id={id} className={cx('ui:overflow-x-auto', className)}>
          <table className="ui:w-full" style={{ minWidth: 'max-content' }}>
            {withHeader && (
              <thead
                className={cx('ui:bg-slate-100', {
                  'ui:sticky ui:top-0 ui:z-10':
                    // ui:outline ui:outline-1 ui:outline-gray-300
                    isSticky,
                })}
              >
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr
                    key={headerGroup.id}
                    data-testid={`${id}-header-row-${headerGroup.id}`}
                  >
                    {headerGroup.headers.map((header, idx) => {
                      const minSize = header.column.columnDef.minSize
                      const size = header.column.columnDef.size
                      const maxSize = header.column.columnDef.maxSize
                      const headerSubComponent =
                        header.column.columnDef.meta?.headerSubComponent
                      const sortable = Boolean(
                        header.column.columnDef.enableSorting
                      )

                      if (header.column.columnDef.meta?.hidden) return null

                      return (
                        <th
                          key={header.id}
                          id={header.id}
                          colSpan={withColspan ? header.colSpan : 0}
                          data-testid={`${id}-header-${header.id}`}
                          className={cx(
                            'ui:px-2 ui:py-5 ui:text-start ui:text-sm ui:text-dark-blue ui:border-b ui:border-gray-300 ui:font-semibold ui:space-y-1',
                            {
                              'ui:hover:bg-gray-200 ui:cursor-pointer':
                                sortable,
                            },
                            {
                              'ui:border-e': withBorderRight,
                            },
                            Boolean(stickyColumns.length) &&
                            !stickyColumns.includes(idx) &&
                            !stickySet.has(idx + 1) &&
                            '',
                            stickyColumns.includes(idx)
                              ? idx === 0
                                ? 'ui:sticky ui:start-0 ui:z-20 ui:bg-slate-100'
                                : idx === stickyMap.lastIdx
                                  ? 'ui:sticky ui:end-0 ui:z-20 ui:bg-slate-100'
                                  : 'ui:sticky ui:start-0 ui:z-20 ui:bg-slate-100 '
                              : '',
                            header.column.columnDef.meta?.headerClassName
                          )}
                          onClick={
                            sortable
                              ? header.column.getToggleSortingHandler()
                              : undefined
                          }
                          style={{
                            ...(minSize && { minWidth: `${minSize}px` }),
                            width: minSize && size !== 0 ? `${size}px` : 'auto',
                            ...(maxSize && { maxWidth: `${maxSize}px` }),
                            ...(stickyColumns.includes(idx) &&
                              idx !== stickyMap.lastIdx &&
                              !stickySet.has(idx + 1)
                              ? {
                                left: `${stickyMap.leftOffsets[idx] ?? 0}px`,
                                boxShadow:
                                  'inset -1px 0 0 0 rgba(203,213,225,1)',
                              }
                              : {}),
                            ...(stickyColumns.includes(idx) &&
                              idx === stickyMap.lastIdx
                              ? {
                                right: 0,
                                boxShadow:
                                  'inset 1px 0 0 0 rgba(203,213,225,1)',
                              }
                              : {}),
                          }}
                        >
                          <div
                            className={cx({
                              'ui:grid ui:grid-cols-[1fr_16px] ui:gap-2':
                                sortable,
                            })}
                            style={{
                              maxWidth: header.column.columnDef.meta?.headerMaxWidth,
                            }}
                          >
                            {header.isPlaceholder
                              ? null
                              : typeof header.column.columnDef.header ===
                                  'string'
                                ? getLocalizedStaticLabel(
                                    header.column.columnDef.header,
                                    i18n.language
                                  )
                                : flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                  )}
                            {{
                              asc: <ArrowDownIcon />,
                              desc: <ArrowUpIcon />,
                            }[header.column.getIsSorted() as string] ??
                              (sortable && (
                                <ArrowsUpDownIcon className="ui:w-4" />
                              ))}
                          </div>
                          {headerSubComponent}
                        </th>
                      )
                    })}
                  </tr>
                ))}
              </thead>
            )}
            <tbody className={`ui:relative ${bodyClassName}`}>
              {isEmpty && !withDropdownSelect ? (
                <tr data-testid={`${id}-empty-row`}>
                  <td
                    colSpan={table.getAllColumns().length}
                    className={cx(
                      'ui:w-full ui:text-dark-blue',
                      bodyClassName,
                      {
                        'ui:h-96': !bodyClassName,
                      }
                    )}
                  >
                    {isLoading ? null : <EmptyComponent />}
                  </td>
                </tr>
              ) : null}

              {!isEmpty &&
                table.getRowModel().rows.map((row) => {
                  const isLastRow = row.index === data.length - 1
                  return (
                    <Fragment key={row.id}>
                      <tr
                        data-testid={`${id}-row-${row.id}`}
                        onClick={() => onClickRow?.(row)}
                        className={cx('even:bg-light group', {
                          'ui:odd:bg-gray-50': isStriped,
                          ' ui:hover:bg-gray-100':
                            onClickRow || isHighlightedOnHover,
                          'ui:cursor-pointer': onClickRow,
                          'ui:border-b ui:border-gray-300':
                            withDropdownSelect,
                          [firstRowClassName]:
                            row.index === 0 && firstRowClassName,
                        })}
                      >
                        {row.getVisibleCells().map((cell, idx) => {
                          const cellClassName =
                            cell.column.columnDef?.meta?.cellClassName
                          const rowSpan =
                            typeof cell.column.columnDef?.meta?.rowSpan ===
                              'function'
                              ? cell.column.columnDef.meta.rowSpan(cell.row)
                              : (cell.column.columnDef?.meta?.rowSpan ?? 1)

                          if (cell.column.columnDef.meta?.hidden) return null

                          return (
                            <td
                              key={cell.id}
                              data-testid={`${id}-cell-${cell.id}`}
                              rowSpan={rowSpan}
                              className={cx(
                                'ui:px-2 ui:py-3 ui:align-top',
                                'ui:text-start ui:leading-tight ui:text-dark-blue ui:text-sm',
                                'ui:first:group-data-[selected=true]:border-s-[3px] ui:first:group-data-[selected=true]:border-s-primary-500',
                                {
                                  'ui:border-b ui:border-gray-300': !isLastRow || (isLastRow && withFooter),
                                },
                                {
                                  'ui:border-e': withBorderRight,
                                },
                                Boolean(stickyColumns.length) &&
                                !stickyColumns.includes(idx) &&
                                !stickyColumns.includes(idx + 1) &&
                                '',
                                stickyColumns.includes(idx)
                                  ? idx === 0
                                    ? 'ui:sticky ui:start-0 ui:bg-white ui:z-20'
                                    : idx === row.getVisibleCells().length - 1
                                      ? 'ui:sticky ui:end-0 ui:bg-white ui:z-20'
                                      : 'ui:sticky ui:start-0 ui:bg-white ui:z-20'
                                  : '',
                                typeof cellClassName === 'function'
                                  ? cellClassName(row)
                                  : cellClassName
                              )}
                              style={{
                                ...(stickyColumns.includes(idx) &&
                                  idx !== stickyMap.lastIdx &&
                                  !stickyColumns.includes(idx + 1)
                                  ? {
                                    left: `${stickyMap.leftOffsets[idx] ?? 0}px`,
                                    boxShadow:
                                      'inset -1px 0 0 0 rgba(203,213,225,1)',
                                  }
                                  : {}),
                                ...(stickyColumns.includes(idx) &&
                                  idx === stickyMap.lastIdx
                                  ? {
                                    right: 0,
                                    boxShadow:
                                      'inset 1px 0 0 0 rgba(203,213,225,1)',
                                  }
                                  : {}),
                              }}
                            >
                              {memoizedFlexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </td>
                          )
                        })}
                      </tr>
                      {row.getIsExpanded() && renderSubComponent && (
                        <tr data-testid={`${id}-sub-row-${row.id}`}>
                          <td
                            data-testid={`${id}-sub-cell-${row.id}`}
                            colSpan={row.getVisibleCells().length}
                          >
                            {renderSubComponent({ row })}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
            </tbody>
            {withFooter && (
              <tfoot
                className={cx('ui:bg-slate-100', {
                  'ui:sticky ui:-bottom-px ui:z-10': isStickyFooter,
                })}
              >
                {table.getFooterGroups().map((footerGroup) => (
                  <tr key={footerGroup.id}>
                    {footerGroup.headers.map((header, idx) => (
                      <th
                        key={header.id}
                        className={cx(
                          'ui:px-2 ui:py-5 ui:text-start ui:text-sm ui:text-dark-blue ui:border-b ui:border-gray-300 ui:font-semibold ui:space-y-1',
                          {
                            'ui:border-e': withBorderRight,
                          },
                          Boolean(stickyColumns.length) &&
                          !stickyColumns.includes(idx) &&
                          !stickySet.has(idx + 1) &&
                          '',
                          stickyColumns.includes(idx)
                            ? idx === 0
                              ? 'ui:sticky ui:start-0 ui:z-20 ui:bg-slate-100'
                              : idx === stickyMap.lastIdx
                                ? 'ui:sticky ui:end-0 ui:z-20 ui:bg-slate-100'
                                : 'ui:sticky ui:start-0 ui:z-20 ui:bg-slate-100 '
                            : '',
                          header.column.columnDef.meta?.footerClassName
                        )}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                            header.column.columnDef.footer,
                            header.getContext(),
                          )}
                      </th>
                    ))}
                  </tr>
                ))}
              </tfoot>
            )}
            {withCustomRow && customRow}
          </table>
        </div>
        {isLoading && (
          <div>
            <DataTableLoader />
          </div>
        )}
      </div>
    )
  }
)

DataTable.displayName = 'DataTable'
