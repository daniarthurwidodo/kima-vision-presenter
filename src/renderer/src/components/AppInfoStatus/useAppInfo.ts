import { useEffect } from 'react'
import { useAppInfoStore } from './appInfoStore'

export function useAppInfo() {
  const appInfo = useAppInfoStore((state) => state.appInfo)
  const errorMessage = useAppInfoStore((state) => state.errorMessage)
  const loadAppInfo = useAppInfoStore((state) => state.loadAppInfo)

  useEffect(() => {
    void loadAppInfo()
  }, [loadAppInfo])

  return { appInfo, errorMessage }
}
