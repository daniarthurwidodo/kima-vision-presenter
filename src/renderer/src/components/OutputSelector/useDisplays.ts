import { useEffect, useState } from 'react'
import type { DisplayInfo, OutputRole } from '../../../../shared/api'
import { attempt } from '../../shared/attempt'

export function useDisplays() {
  const [displays, setDisplays] = useState<DisplayInfo[]>([])
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const unsubscribe = window.appApi.displays.onChange(setDisplays)
    void attempt(setErrorMessage, async () => setDisplays(await window.appApi.displays.list()))
    return unsubscribe
  }, [])

  const setOutput = (role: OutputRole, displayId: number, isEnabled: boolean) =>
    attempt(setErrorMessage, () => window.appApi.displays.setOutput(role, displayId, isEnabled))

  return { displays, errorMessage, setOutput }
}
