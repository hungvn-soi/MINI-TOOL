import { useEffect, useState } from 'react'

const empty = { x: 0, y: 0, w: 0, h: 0 }

export default function Overlay() {
  const [start, setStart] = useState<{ x: number; y: number } | null>(null)
  const [rect, setRect] = useState(empty)
  const [shot, setShot] = useState<Shot | null>(null)

  useEffect(() => {
    document.documentElement.style.background = 'transparent'
    document.body.style.background = 'transparent'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') window.api.cancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => window.api.onShot(setShot), [])

  return (
        <div
            className='fixed inset-0 overflow-hidden cursor-crosshair select-none'
            onMouseDown={e => {
            setStart({ x: e.clientX, y: e.clientY })
            setRect({ x: e.clientX, y: e.clientY, w: 0, h: 0 })
            }}
            onMouseMove={e => {
            if (!start) return
            setRect({
                x: Math.min(start.x, e.clientX),
                y: Math.min(start.y, e.clientY),
                w: Math.abs(e.clientX - start.x),
                h: Math.abs(e.clientY - start.y),
            })
            }}
            onMouseUp={() => {
            setStart(null)
            setRect(empty)
            if (rect.w > 5 && rect.h > 5) window.api.crop(rect)
            }}
        >
            {shot && (
                <img
                    src={shot.url}
                    draggable={false}
                    onLoad={() => window.api.ready()}
                    className='pointer-events-none absolute max-w-none'
                    style={{ left: shot.left, top: shot.top, width: shot.width, height: shot.height }}
                />
            )}

            {/* vùng chọn + nền tối */}
            <div
            className={`absolute ${rect.w > 0 ? 'outline-2 outline-blue-500' : ''}`}
            style={{
                left: rect.x, top: rect.y, width: rect.w, height: rect.h,
                boxShadow: '0 0 0 9999px rgba(0,0,0,0.4)',
            }}
            />

            {/* chữ hướng dẫn, ẩn khi đang kéo */}
            {!start && (
            <div className='pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-blue-600 px-5 py-2 text-base font-medium text-white shadow-lg'>
                Kéo chọn vùng cần xử lý · Esc để huỷ
            </div>
            )}

            {/* kích thước vùng đang chọn */}
            {start && rect.w > 0 && (
            <div
                className='pointer-events-none absolute rounded bg-blue-600 px-2 py-0.5 text-xs text-white'
                style={{ left: rect.x, top: Math.max(rect.y - 24, 4) }}
            >
                {rect.w} × {rect.h}
            </div>
            )}
        </div>
    )
}