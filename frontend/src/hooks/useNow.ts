import { useEffect, useState } from 'react'

const MINUTE = 60 * 1000

// The current time, refreshed every minute so past start times and "starts in" labels stay right.
export function useNow() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), MINUTE)
    return () => clearInterval(timer)
  }, [])
  return now
}
