import { useEffect, useState } from 'react'

const DEFAULT_SHORTCUT = 'Control+Alt+Z'

type Props = { onChange?: (key: string) => void }

const ShortcutSettings = ({ onChange }: Props) => {
  const [shortcut, setShortcut] = useState(DEFAULT_SHORTCUT)
  const [isCapturing, setIsCapturing] = useState(false)
  const [message, setMessage] = useState('')

  // Lấy phím tắt đã lưu
  useEffect(() => {
    window.capture.getShortcut().then(value => {
      if (value) setShortcut(value)
    })
  }, [])

  const save = async (next: string, okMessage: string) => {
    try {
      if (await window.capture.setShortcut(next)) {
        setShortcut(next)
        onChange?.(next)
        setMessage(okMessage)
        setIsCapturing(false)
      } else {
        setMessage('Không thể đăng ký phím tắt này')
      }
    } catch {
      setMessage('Có lỗi khi đăng ký phím tắt')
    }
  }

  // Nghe bàn phím khi đang đổi phím tắt
  useEffect(() => {
    if (!isCapturing) return

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault()
      e.stopPropagation()

      if (['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) return

      if (!e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey) {
        setMessage('Vui lòng dùng tổ hợp có Ctrl, Alt hoặc Shift')
        return
      }

      const key = /^(Key|Digit)/.test(e.code)
        ? e.code.replace(/^(Key|Digit)/, '')
        : e.code === 'Space' ? 'Space'
        : e.key.replace('Arrow', '')

      const parts = [
        e.ctrlKey && 'Control',
        e.altKey && 'Alt',
        e.shiftKey && 'Shift',
        e.metaKey && 'Super',
        key,
      ].filter(Boolean)

      save(parts.join('+'), 'Đã lưu phím tắt')
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isCapturing])

  const keys = shortcut.replace('Control', 'Ctrl').replace('Super', 'Meta').split('+')

  return (
    <div className='p-4 rounded-xl border border-gray-200 bg-white space-y-4'>
      <div>
        <h2 className='font-semibold text-lg'>Cài đặt phím tắt</h2>
        <p className='text-sm text-gray-500'>Tổ hợp phím kích hoạt MiniTool</p>
      </div>

      <div className='flex gap-2'>
        {keys.map(key => (
          <kbd key={key} className='px-3 py-2 bg-gray-100 border rounded-lg font-semibold'>
            {key}
          </kbd>
        ))}
      </div>

      <div className='flex gap-2'>
        <button
          type='button'
          onClick={() => { setMessage(''); setIsCapturing(true) }}
          className='px-4 py-2 rounded-lg bg-blue-600 text-white cursor-pointer'
        >
          Thay đổi phím tắt
        </button>
        <button
          type='button'
          onClick={() => save(DEFAULT_SHORTCUT, 'Đã khôi phục mặc định')}
          className='px-4 py-2 rounded-lg border cursor-pointer'
        >
          Reset mặc định
        </button>
      </div>

      {isCapturing && (
        <div className='p-3 rounded-lg bg-blue-50 text-blue-700'>
          Hãy nhấn tổ hợp phím bạn muốn dùng...
          <button type='button' className='ml-2 underline' onClick={() => setIsCapturing(false)}>
            Hủy
          </button>
        </div>
      )}

      {message && <p className='text-sm text-gray-600'>{message}</p>}
    </div>
  )
}

export default ShortcutSettings