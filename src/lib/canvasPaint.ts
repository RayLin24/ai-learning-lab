import { canvasDpr } from '../hooks/useCanvas.ts'

export function fillCanvasPixels(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  paint: (px: number, py: number, width: number, height: number) => [number, number, number, number],
): void {
  const pixelWidth = canvas.width
  const pixelHeight = canvas.height
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  const img = ctx.createImageData(pixelWidth, pixelHeight)
  let offset = 0
  for (let py = 0; py < pixelHeight; py += 1) {
    for (let px = 0; px < pixelWidth; px += 1) {
      const [r, g, b, a] = paint(px, py, pixelWidth, pixelHeight)
      img.data[offset] = r
      img.data[offset + 1] = g
      img.data[offset + 2] = b
      img.data[offset + 3] = a
      offset += 4
    }
  }
  ctx.putImageData(img, 0, 0)
}

export function restoreCssTransform(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, cssWidth: number): void {
  const dpr = canvasDpr(canvas, cssWidth)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}
