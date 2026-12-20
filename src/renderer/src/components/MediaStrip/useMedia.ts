import { useCallback, useEffect, useState } from 'react'
import type { Media } from '../../../../shared/api'
import { attempt } from '../../shared/attempt'
import { useLiveStore } from '../../shared/liveStore'
import { useViewStore } from '../../shared/viewStore'

export function useMedia() {
  const [media, setMedia] = useState<Media[]>([])
  const [errorMessage, setErrorMessage] = useState('')
  const isOpen = useViewStore((state) => state.isMediaOpen)
  const liveMediaId = useLiveStore((state) => state.live.background?.mediaId)
  const showBackground = useLiveStore((state) => state.showBackground)

  const run = useCallback(
    (change: () => Promise<unknown>) =>
      attempt(setErrorMessage, async () => {
        await change()
        setMedia(await window.appApi.media.list())
      }),
    []
  )

  useEffect(() => {
    void run(async () => {})
  }, [run])

  return {
    isOpen,
    media,
    errorMessage,
    liveMediaId,
    showBackground: (id: number) => {
      setErrorMessage('')
      return showBackground(id)
    },
    add: () => run(() => window.appApi.media.add()),
    remove: (id: number) => run(() => window.appApi.media.remove(id))
  }
}
