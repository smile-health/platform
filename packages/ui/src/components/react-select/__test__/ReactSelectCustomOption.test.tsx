// Checkbox.tsx memakai forwardRef<...> yang tidak bisa diproses Babel di Jest.
jest.mock('#components/checkbox', () => ({
  Checkbox: ({ label }: { label: string }) => <span>{label}</span>,
}))

import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import i18next from 'i18next'
import Select from 'react-select'

import {
  ReactSelectCustomOption,
  ReactSelectCustomOptionCheckbox,
} from '../ReactSelectCustomOption'

const options = [
  { value: 3, label: 'Broken' },
  { value: 5, label: 'Clinical/Medical' },
  { value: 99, label: 'Unknown reason' },
]

describe('ReactSelect menu options', () => {
  beforeAll(async () => {
    await i18next.init({ lng: 'ru', resources: {} })
  })

  it.each([
    ['plain', ReactSelectCustomOption],
    ['checkbox', ReactSelectCustomOptionCheckbox],
  ])('shows %s options in the active language', (_name, Option) => {
    render(<Select options={options} menuIsOpen components={{ Option }} />)

    expect(screen.getByText('Разбито')).toBeTruthy()
    expect(screen.getByText('Клинические/медицинские')).toBeTruthy()
    expect(screen.getByText('Unknown reason')).toBeTruthy()
  })

  it('still passes the original option to onChange', () => {
    const onChange = jest.fn()
    render(
      <Select
        options={options}
        menuIsOpen
        onChange={onChange}
        components={{ Option: ReactSelectCustomOption }}
      />
    )

    fireEvent.click(screen.getByText('Разбито'))

    expect(onChange.mock.calls[0][0]).toBe(options[0])
  })
})
