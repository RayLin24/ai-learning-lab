import { fillCanvasPixels, restoreCssTransform } from './canvasPaint.ts'

export type LabPaintState = {
  timeMs?: number
  reducedMotion?: boolean
}

export type PixelPainter = (
  px: number,
  py: number,
  pixelWidth: number,
  pixelHeight: number,
) => [number, number, number, number]

export type CssPainter = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state?: LabPaintState,
) => void

export function paintLabFrame(
  canvas: HTMLCanvasElement,
  size: { width: number; height: number },
  paintPixels: PixelPainter,
  paintCss: CssPainter,
  state?: LabPaintState,
): boolean {
  const ctx = canvas.getContext('2d')
  if (!ctx) return false
  const { width, height } = size
  if (width < 2 || height < 2 || canvas.width < 2 || canvas.height < 2) return false
  fillCanvasPixels(ctx, canvas, paintPixels)
  restoreCssTransform(ctx, canvas, width)
  paintCss(ctx, width, height, state)
  return true
}
