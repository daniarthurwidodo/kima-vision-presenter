import { useEffect, useState } from 'react'

const TICK_MS = 1000
const TIME_FORMAT: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit' }

const readTime = () => new Date().toLocaleTimeString([], TIME_FORMAT)

export function useClock() {
  const [time, setTime] = useState(readTime)

  useEffect(() => {
    const timer = window.setInterval(() => setTime(readTime()), TICK_MS)
    return () => window.clearInterval(timer)
  }, [])

  return time
}
