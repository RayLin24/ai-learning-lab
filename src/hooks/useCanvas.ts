import { useEffect, useRef, useState, type RefObject } from 'react'

export function useCanvasSize(canvasRef: RefObject<HTMLCanvasElement | null>) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const [size, setSize] = useState({ width: 640, height: 360 })

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const update = () => {
      const width = Math.max(280, Math.floor(wrap.clientWidth))
      const height = Math.max(240, Math.floor(wrap.clientHeight))
      setSize({ width, height })
      const canvas = canvasRef.current
      if (!canvas) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      const ctx = canvas.getContext('2d')
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(wrap)
    return () => observer.disconnect()
  }, [canvasRef])

  return { wrapRef, size }
}
