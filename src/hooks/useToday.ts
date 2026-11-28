import { useEffect, useState } from 'react'
import { toISODate } from '../lib/dateUtils'

/** Today's date, kept fresh so sections move on their own after midnight. */
export function useToday(): string {
  const [today, setToday] = useState(() => toISODate())
  useEffect(() => {
    const check = () => setToday(toISODate())
    const timer = setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  return today
}
