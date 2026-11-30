import { useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useRouter } from 'next/router'
import { useQuery } from '@tanstack/react-query'
import { Spinner } from '#components/spinner'
import { ProgramEnum } from '#constants/program'
import { useTheme } from '#hooks/useTheme'
import { getRoutineActivity } from '#services/activity'
import { getProfileV2 } from '#services/profile'
import { useAuth } from '#store/auth.store'
import { sortObjectsByKey } from '#utils/array'
import { resetTheme } from '#utils/color'
import {
  getAuthRedirectPathCookies,
  removeAuthRedirectPathCookies,
} from '#utils/storage/auth'
import {
  getRoutineActivityStorage,
  removeProgramStorage,
  setProgramStorage,
  setRoutineActivityStorage,
} from '#utils/storage/program'
import { getUserStorage, setUserStorage } from '#utils/storage/user'
import { useTranslation } from 'react-i18next'

function AuthProvider({ children }: { readonly children: React.ReactNode }) {
  const {
    i18n: { language },
  } = useTranslation('login')

  const params = useParams()
  const programPath = params?.program
  const router = useRouter()

  const { setTheme } = useTheme()

  async function fetchProfile() {
    const profile = await getProfileV2()
    const userData = {
      id: profile.id,
      email: profile.email,
      entity: profile.entity,
      programs: sortObjectsByKey(profile.programs, 'name'),
      role: profile.role,
      token: '',
      username: profile.username,
      manufacture: profile.manufacture,
      view_only: profile.view_only,
      firstname: profile.firstname,
      lastname: profile.lastname,
      external_roles: profile.external_roles,
      external_properties: profile.external_properties,
      integration_client_id: profile.integration_client_id,
      is_disabled_notification: profile?.is_disabled_notification,
    }

    setUserStorage(userData)
    handleChangeProgram()
    return userData
  }

  const { isAuthenticated, event } = useAuth()

  const query = useQuery({
    queryKey: ['profile'],
    queryFn: fetchProfile,
    enabled: isAuthenticated && router.isReady,
    staleTime: Infinity,
  })

  function handleChangeProgram() {
    const userData = getUserStorage()
    if (userData === null) {
      return
    }

    if (!programPath) {
      removeProgramStorage()
      resetTheme()
    }

    if (programPath) {
      const activeProgram = userData.programs.find((p) => p.key === programPath)

      //check is program available in user profile
      if (!activeProgram) {
        router.push(`/${language}/v5/404`)
        return
      }
      //check program status is active
      if (!activeProgram.status) {
        router.push(`/${language}/v5/program`)
        return
      }

      setProgramStorage(activeProgram)
      setTheme()
    }
  }

  useEffect(() => {
    handleChangeProgram()
  }, [programPath])

  // Default filter activity "Rutin" di dashboard dan list dipakai secara
  // sinkron oleh schema filter, jadi id-nya di-resolve dulu (per program)
  // sebelum halaman dirender. Gagal lookup tidak memblokir: filter default
  // cukup kosong.
  const routineActivityQuery = useQuery({
    queryKey: ['routine-activity', programPath],
    queryFn: async () => {
      const program = getUserStorage()?.programs?.find(
        (p) => p.key === programPath
      )
      if (program?.key !== ProgramEnum.Immunization) return null

      const cached = getRoutineActivityStorage(program.id)
      if (cached) return cached

      try {
        const activity = await getRoutineActivity(program.id)
        if (!activity) return null
        const value = {
          program_id: program.id,
          id: activity.id,
          name: activity.name,
        }
        setRoutineActivityStorage(value)
        return value
      } catch {
        return null
      }
    },
    enabled:
      isAuthenticated && router.isReady && query.isSuccess && !!programPath,
    staleTime: Infinity,
  })

  useEffect(() => {
    if (!isAuthenticated) {
      if (['/[lang]/v5/forgot-password'].includes(router.pathname)) {
        return
      }

      if (!['/[lang]/v5/login'].includes(router.pathname)) {
        router.replace(`/${language}/v5/login`)
        resetTheme()
      }
      return
    }

    if (isAuthenticated) {
      if (['/[lang]', '/'].includes(router.pathname)) {
        router.replace(`/${language}/v5/program`)
        return
      }

      if (router.pathname === '/[lang]/v5/login') {
        router.replace(`/${language}/v5/program`)
        return
      }
    }
  }, [isAuthenticated, router.pathname])

  useEffect(() => {
    if (event === 'login') {
      const redirect = getAuthRedirectPathCookies()
      removeAuthRedirectPathCookies()

      if (redirect) {
        router.push(redirect)
      } else {
        router.push(`/${language}/v5/program`)
      }
    }

    if (event === 'logout') {
      resetTheme()
      window.location.href = `/${language}/v5/login`
    }

    if (event === 'unauthorized') {
      router.push(`/${language}/v5/login`)
      resetTheme()
    }

    if (event === 'unauthenticated') {
      router.push(`/${language}/v5/login`)
      resetTheme()
    }
  }, [event])

  if (!router.isReady) {
    return null
  }

  if (query.isLoading || routineActivityQuery.isLoading) {
    return (
      <div className="ui:flex ui:h-screen ui:w-screen ui:items-center ui:justify-center">
        <Spinner className="ui:text-primary-600 ui:h-10 ui:w-10" />
      </div>
    )
  }

  if (query.isError) {
    return (
      <div className="ui:flex ui:h-screen ui:w-screen ui:items-center ui:justify-center">
        Error fetching profile
      </div>
    )
  }

  return <>{children}</>
}

export default AuthProvider
