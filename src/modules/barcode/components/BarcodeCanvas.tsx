import { useEffect, useRef } from 'react'
import JsBarcode from 'jsbarcode'

interface BarcodeCanvasProps {
  value: string
  width?: number
  height?: number
  fontSize?: number
  className?: string
}

export function BarcodeCanvas({ value, width = 2, height = 50, fontSize = 14, className }: BarcodeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current || !value) return
    try {
      JsBarcode(canvasRef.current, value, {
        format: 'CODE128',
        width,
        height,
        fontSize,
        margin: 6,
        displayValue: true,
      })
    } catch {
      // Invalid characters for CODE128 (rare) — leave canvas blank rather than crash
    }
  }, [value, width, height, fontSize])

  return <canvas ref={canvasRef} className={className} />
}