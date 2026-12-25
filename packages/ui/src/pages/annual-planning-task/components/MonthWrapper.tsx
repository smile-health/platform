import cx from '#lib/cx'
import { useTranslation } from 'react-i18next'

const MONTHS_EN = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
]

const MONTHS_IN = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MEI',
  'JUN',
  'JUL',
  'AGS',
  'SEP',
  'OKT',
  'NOV',
  'DES',
]

const MONTHS_RU = [
  'ЯНВ',
  'ФЕВ',
  'МАР',
  'АПР',
  'МАЙ',
  'ИЮН',
  'ИЮЛ',
  'АВГ',
  'СЕН',
  'ОКТ',
  'НОЯ',
  'ДЕК',
]

const MONTHS_FR = [
  'JANV',
  'FÉVR',
  'MARS',
  'AVR',
  'MAI',
  'JUIN',
  'JUIL',
  'AOÛT',
  'SEPT',
  'OCT',
  'NOV',
  'DÉC',
]

const MONTHS_SW = [
  'JAN',
  'FEB',
  'MAC',
  'APR',
  'MEI',
  'JUN',
  'JUL',
  'AGO',
  'SEP',
  'OKT',
  'NOV',
  'DES',
]

const MONTHS_ES = [
  'ENE',
  'FEB',
  'MAR',
  'ABR',
  'MAY',
  'JUN',
  'JUL',
  'AGO',
  'SEP',
  'OCT',
  'NOV',
  'DIC',
]

const MONTHS_HI = [
  'जन',
  'फ़र',
  'मार्च',
  'अप्रै',
  'मई',
  'जून',
  'जुला',
  'अग',
  'सितं',
  'अक्टू',
  'नवं',
  'दिसं',
]

// Cina dan Jepang sama-sama menulis nomor bulan.
const MONTHS_NUMBERED = Array.from({ length: 12 }, (_, index) => `${index + 1}月`)

const MONTHS: Record<string, string[]> = {
  id: MONTHS_IN,
  ru: MONTHS_RU,
  zh: MONTHS_NUMBERED,
  ja: MONTHS_NUMBERED,
  fr: MONTHS_FR,
  sw: MONTHS_SW,
  es: MONTHS_ES,
  hi: MONTHS_HI,
}

type MonthlyWrapperProps = {
  values: number[]
  onClick: (monthIndex: number) => void
}

export const MonthWrapper = ({ values, onClick }: MonthlyWrapperProps) => {
  const { i18n } = useTranslation()

  const months = MONTHS[i18n.language] ?? MONTHS_EN

  return (
    <div className="ui:grid ui:grid-cols-3 ui:gap-1">
      {months.map((month, index) => (
        <button
          key={month}
          type="button"
          className={cx(
            'ui:border ui:rounded ui:text-sm ui:font-bold ui:text-center ui:px-4 ui:py-[10px] ui:transition',
            {
              'ui:border-gray-300 ui:hover:bg-[#effaff]': !values.includes(
                index + 1
              ),
              'ui:border-[#004990] ui:bg-[#E2F3FC]': values.includes(index + 1),
            }
          )}
          onClick={() => onClick(index + 1)}
        >
          {month}
        </button>
      ))}
    </div>
  )
}
