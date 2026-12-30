import { useEffect, useState } from 'react'
import { CircleExclamationPoint } from 'lucide-react'
import Header, { type TabId } from './component/Header'
import Overlay from './component/Overlay'
import SettingsModal from './component/SettingsModal'
import Capture from './page/capture/Capture'
import EncodingDetector from './page/encodingDetector/EncodingDetector'
import { useAutoHide } from './utils/useAutoHide'
import CompareFile from './page/ compareFiles/ comparefiles'

function App() {
    // Cửa sổ overlay không chạy logic của cửa sổ chính
    if (window.location.hash === '#overlay') return <Overlay />
    return <MainWindow />
}

function MainWindow() {
    const [tab, setTab] = useState<TabId>('capture')
    const [openSetting, setOpenSetting] = useState(false)
    // Chưa nơi nào đọc shortcut. Khi cần hiển thị: const [shortcut, setShortcut]
    const [, setShortcut] = useState('')

    useEffect(() => {
        window.capture.getShortcut().then(setShortcut) // lấy phím đã lưu
    }, [])

    // useAutoHide()

    return (
        <div className="w-full h-screen overflow-hidden bg-[#F3F6FF] grid grid-rows-[65px_minmax(0,1fr)_28px]">
            {/* Header */}
            <div className="px-2">
                <Header
                    activeId={tab}
                    onChange={setTab}
                    onMinimize={() => window.api.hide()}
                    onClose={() => window.api.close()}
                    onSettings={() => setOpenSetting(true)}
                />
            </div>

            {/* Content: ẩn bằng CSS để không mất dữ liệu khi chuyển tab */}
            <div className={tab === 'capture' ? 'grid min-h-0' : 'hidden'}>
                <Capture />
            </div>
            <div className={tab === 'encodingText' ? 'grid min-h-0' : 'hidden'}>
                <EncodingDetector />
            </div>
            <div className={tab === 'compareFile' ? 'grid min-h-0' : 'hidden'}>
                <CompareFile 
                    // onSubmit={() => {}}
                />
            </div>

            {/* SettingsModal cần dùng position: fixed để không chiếm ô grid */}
            {openSetting && (
                <SettingsModal
                    onClose={() => setOpenSetting(false)}
                    onChange={setShortcut}
                />
            )}

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 pr-4 text-[14px]">
                <CircleExclamationPoint size={16} />
                MiniTool V1.0.0
            </div>
        </div>
    )
}

export default App