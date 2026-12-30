import { useLayoutEffect, useRef, useState, type RefObject } from 'react'

export function useCanvasSize(canvasRef: RefObject<HTMLCanvasElement | null>) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const [size, setSize] = useState({ width: 640, height: 360 })

  useLayoutEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return

    const update = () => {
      const width = Math.max(1, Math.floor(wrap.clientWidth))
      const height = Math.max(1, Math.floor(wrap.clientHeight))
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
      const canvas = canvasRef.current
      if (!canvas) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const nextWidth = Math.max(1, Math.floor(width * dpr))
      const nextHeight = Math.max(1, Math.floor(height * dpr))
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth
        canvas.height = nextHeight
      }
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      const ctx = canvas.getContext('2d')
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(wrap)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [canvasRef])

  return { wrapRef, size }
}

export function canvasDpr(canvas: HTMLCanvasElement, cssWidth: number): number {
  if (cssWidth <= 0) return 1
  return canvas.width / cssWidth
}
