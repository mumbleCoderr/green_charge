import { useEffect, useState, type RefObject } from 'react'

// Becomes true the first time the element scrolls into view and stays true, so reveal animations run once.
export function useInView(ref: RefObject<Element | null>, threshold = 0.12) {
  const [isInView, setIsInView] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const element = ref.current
    if (!element || isInView) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsInView(true)
        observer.disconnect()
      }
    }, { threshold })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, threshold, isInView])

  return isInView
}
