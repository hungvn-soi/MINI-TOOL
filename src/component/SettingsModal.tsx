import { useEffect, useState, type ReactNode } from 'react'
import { Info, Keyboard, Settings, X, type LucideIcon } from 'lucide-react'
// sửa đường dẫn cho khớp chỗ bạn để file
import ShortcutSettings from './ShortcutSettings'

type Props = {
  onClose: () => void
  onChange?: (key: string) => void
}

type Section = {
  id: string
  label: string
  description: string
  icon: LucideIcon
  render: (props: Props) => ReactNode
}

// THÊM CÀI ĐẶT MỚI Ở ĐÂY
const SECTIONS: Section[] = [
  {
    id: 'shortcut',
    label: 'Phím tắt',
    description: 'Tổ hợp phím kích hoạt chụp màn hình',
    icon: Keyboard,
    render: ({ onChange }) => <ShortcutSettings onChange={onChange} />,
  },
  {
    id: 'about',
    label: 'Giới thiệu',
    description: 'Thông tin ứng dụng',
    icon: Info,
    render: () => <p className='text-sm text-slate-600'>MiniTool V1.0.0</p>,
  },
]

export default function SettingsModal(props: Props) {
  const { onClose } = props
  const [activeId, setActiveId] = useState(SECTIONS[0].id)
  const active = SECTIONS.find(s => s.id === activeId) ?? SECTIONS[0]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm [-webkit-app-region:no-drag]'
      onClick={onClose}
    >
      <div
        role='dialog'
        aria-modal='true'
        className='flex h-105 w-160 overflow-hidden rounded-2xl bg-white text-slate-900 shadow-2xl'
        onClick={e => e.stopPropagation()}
      >
        <aside className='w-44 shrink-0 border-r border-slate-200 bg-[#F3F6FF] p-3'>
          <div className='mb-3 flex items-center gap-2 px-2 font-bold'>
            <Settings className='h-4 w-4' /> Cài đặt
          </div>
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type='button'
              onClick={() => setActiveId(id)}
              className={`mb-1 flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                id === active.id ? 'bg-white font-semibold text-[#1677FF] shadow-sm' : 'hover:bg-white/70'
              }`}
            >
              <Icon className='h-4 w-4' /> {label}
            </button>
          ))}
        </aside>

        <section className='flex min-w-0 flex-1 flex-col'>
          <header className='flex items-start justify-between border-b border-slate-200 px-5 py-3'>
            <div>
              <h2 className='font-semibold'>{active.label}</h2>
              <p className='text-xs text-slate-500'>{active.description}</p>
            </div>
            <button type='button' aria-label='Đóng' onClick={onClose} className='cursor-pointer rounded-lg p-1 hover:bg-slate-100'>
              <X className='h-4 w-4' />
            </button>
          </header>
          <div className='flex-1 overflow-y-auto p-5'>{active.render(props)}</div>
        </section>
      </div>
    </div>
  )
}