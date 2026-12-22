import i18next from 'i18next'
import { getLocalizedMasterName } from '#utils/localized-name'
import React from 'react'
import { Button } from '#components/button'
import { useTranslation } from 'react-i18next'

import { ReonciliationItems } from '../reconciliation-create.type'

export default function ReconciliationListReasonAndAction({
  item,
  setOpenModal,
}: {
  item: ReonciliationItems
  setOpenModal: (value: boolean) => void
}) {
  const { t } = useTranslation(['reconciliation', 'common'])
  return (
    <div className="ui:flex ui:flex-col ui:space-y-5">
      <div className="ui:flex ui:flex-col ui:space-y-3">
        {item?.reasons?.map((itemReason, indexReason) => (
          <div
            className="ui:flex ui:flex-col ui:space-y-1 ui:text-dark-blue"
            key={`${indexReason.toString()}`}
          >
            <div>
              {t('reconciliation:list.table.reason')}: {getLocalizedMasterName(itemReason?.title ?? '', i18next.language)}
            </div>
            <div>
              {t('reconciliation:list.table.action')}:{' '}
              {getLocalizedMasterName(item.actions?.[indexReason]?.title ?? '', i18next.language)}
            </div>
          </div>
        ))}
      </div>
      <div className="ui:text-start">
        <Button
          variant="subtle"
          color="primary"
          onClick={(e) => {
            e.preventDefault()
            setOpenModal(true)
          }}
        >
          {t('common:edit')}
        </Button>
      </div>
    </div>
  )
}
