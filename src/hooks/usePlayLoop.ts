import { useEffect, useRef } from 'react'

export function usePlayLoop(playing: boolean, onTick: () => void, ms: number) {
  const tickRef = useRef(onTick)

  useEffect(() => {
    tickRef.current = onTick
  }, [onTick])

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => tickRef.current(), ms)
    return () => window.clearInterval(id)
  }, [ms, playing])
}
