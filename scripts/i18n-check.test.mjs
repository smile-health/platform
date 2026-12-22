import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compare, indonesianKeys, run } from './i18n-check.mjs'

test('compare reports missing, extra, empty and placeholder differences', () => {
  const r = compare(
    { a: 'Save', b: 'Hi {{ name }}', c: 'x <b>y</b>', d: 'Order', e: '', f: 'SMILE' },
    { b: 'Привет {{name}}', c: 'х у', d: '', e: '', f: 'SMILE', z: 'лишний' }
  )
  assert.deepEqual(r.missing, ['a'])
  assert.deepEqual(r.extra, ['z'])
  assert.deepEqual(r.empty, ['d'])
  assert.deepEqual(r.tokens, ['c'])
  assert.deepEqual(r.same, ['f'])
})

test('indonesianKeys ignores placeholders', () => {
  assert.deepEqual(
    indonesianKeys({ a: 'Pesanan', b: 'Order {{ nama }}', c: 'Select tipe' }),
    ['a', 'c']
  )
})

test('repository dictionaries are at parity', async () => {
  const lines = []
  const { errors } = await run({ log: (l) => lines.push(l) })
  assert.equal(errors, 0, lines.join('\n'))
})
