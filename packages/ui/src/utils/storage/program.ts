import { TProgramPoc } from '#constants/program'
import axios from '#lib/axios'
import { TProgram } from '#types/program'

const STORAGE_NAME = {
  PROGRAM: `${process.env.STORAGE_PREFIX}PROGRAM`,
  ROUTINE_ACTIVITY: `${process.env.STORAGE_PREFIX}ROUTINE_ACTIVITY`,
}

export type TRoutineActivityStorage = {
  program_id: number
  id: number
  name: string
}

export const setProgramStorage = (data: TProgram | TProgramPoc) => {
  axios.defaults.headers.common['x-program-id'] = data.id
  sessionStorage.setItem(STORAGE_NAME.PROGRAM, JSON.stringify(data))
}

export const getProgramStorage = (): TProgram => {
  const response = sessionStorage.getItem(STORAGE_NAME.PROGRAM) ?? '{}'
  return JSON.parse(response)
}

export const removeProgramStorage = () => {
  delete axios.defaults.headers.common['x-program-id']
  sessionStorage.removeItem(STORAGE_NAME.PROGRAM)
}

/**
 * Activity "Rutin" milik program aktif. Id-nya berbeda per environment
 * (mis. 26 di data seed, 9026 di SMILE Health dev), jadi dicari lewat API
 * (`code=rutin`) saat program dipilih, bukan di-hardcode.
 */
export const setRoutineActivityStorage = (data: TRoutineActivityStorage) => {
  sessionStorage.setItem(STORAGE_NAME.ROUTINE_ACTIVITY, JSON.stringify(data))
}

export const getRoutineActivityStorage = (
  programId?: number
): TRoutineActivityStorage | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_NAME.ROUTINE_ACTIVITY)
    if (!raw) return null
    const data = JSON.parse(raw) as TRoutineActivityStorage
    if (programId !== undefined && data?.program_id !== programId) return null
    return data?.id ? data : null
  } catch {
    return null
  }
}
