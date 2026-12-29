import { useEffect } from 'react'

const IDLE_MS = 15 * 1000 // 15 s

export function useAutoHide() {
  useEffect(() => {
    if (window.location.hash === '#overlay') return // không áp dụng cho overlay

    let last = Date.now()
    const reset = () => { last = Date.now() }

    const events = ['mousemove', 'mousedown', 'keydown', 'wheel', 'focus']
    events.forEach(e => window.addEventListener(e, reset))

    // so theo giờ thực nên máy ngủ rồi mở lại vẫn tính đúng
    const timer = setInterval(() => {
      if (Date.now() - last >= IDLE_MS) {
        window.api.hide()
        reset()
      }
    }, 1000)

    return () => {
      clearInterval(timer)
      events.forEach(e => window.removeEventListener(e, reset))
    }
  }, [])
}