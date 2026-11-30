jest.mock(
  '#lib/axios',
  () => ({
    __esModule: true,
    default: { defaults: { headers: { common: {} } } },
  }),
  { virtual: true }
)
// Babel jest config di package ini belum bisa men-transform `enum`.
jest.mock('#constants/program', () => ({}), { virtual: true })

import {
  getRoutineActivityStorage,
  removeProgramStorage,
  setRoutineActivityStorage,
} from '../storage/program'

describe('routine activity storage', () => {
  beforeEach(() => {
    window.sessionStorage.clear()
  })

  it('returns null before the routine activity is resolved', () => {
    expect(getRoutineActivityStorage(10)).toBeNull()
  })

  it('returns the resolved id of the requested program', () => {
    setRoutineActivityStorage({ program_id: 10, id: 9026, name: 'Rutin' })

    expect(getRoutineActivityStorage(10)).toEqual({
      program_id: 10,
      id: 9026,
      name: 'Rutin',
    })
  })

  it('ignores a cached activity that belongs to another program', () => {
    setRoutineActivityStorage({ program_id: 2, id: 26, name: 'Rutin' })

    expect(getRoutineActivityStorage(10)).toBeNull()
    expect(getRoutineActivityStorage(2)?.id).toBe(26)
  })

  it('keeps the cache when only the program header is cleared', () => {
    setRoutineActivityStorage({ program_id: 10, id: 9026, name: 'Rutin' })
    removeProgramStorage()

    expect(getRoutineActivityStorage(10)?.id).toBe(9026)
  })

  it('survives corrupt storage', () => {
    window.sessionStorage.setItem(
      `${process.env.STORAGE_PREFIX}ROUTINE_ACTIVITY`,
      '{not json'
    )
    expect(getRoutineActivityStorage(10)).toBeNull()
  })
})
