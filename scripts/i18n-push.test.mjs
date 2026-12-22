import { test } from 'node:test'
import assert from 'node:assert/strict'
import { plan } from './i18n-push.mjs'

test('plan only includes known keys whose text differs', () => {
  const id = (ns, k) => `${ns}\u0001${k}`
  const current = new Map([
    [id('ui', 'a'), { keyName: 'a', keyNamespace: 'ui', translations: { ru: { text: 'Да' } } }],
    [id('ui', 'b'), { keyName: 'b', keyNamespace: 'ui', translations: {} }],
  ])
  const r = plan(
    [[id('ui', 'a'), 'Да'], [id('ui', 'b'), 'Нет'], [id('ui', 'c'), 'х'], [id('ui', 'b'), '']],
    current,
    'ru'
  )
  assert.deepEqual(r.changes, [{ key: 'b', namespace: 'ui', text: 'Нет' }])
  assert.deepEqual(r.unknown, [id('ui', 'c')])
})
