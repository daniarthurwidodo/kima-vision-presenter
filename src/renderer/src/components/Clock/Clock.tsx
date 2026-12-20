import { useClock } from './useClock'

export function Clock() {
  return <time role="timer">{useClock()}</time>
}
