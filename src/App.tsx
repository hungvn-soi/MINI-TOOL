import {CircleExclamationPoint } from 'lucide-react'
import Overlay from './component/Overlay'
import { useAutoHide } from './utils/useAutoHide'
import Capture from './page/capture/Capture'
import Header, { type TabId } from './component/Header'
import { useState } from 'react'
import EncodingDetector from './page/encodingDetector/EncodingDetector'

function App() {

  const [tab, setTab] = useState<TabId>("capture");


  useAutoHide()
  if (window.location.hash === '#overlay') return <Overlay />

  console.log("check tab: ", tab)
  return (
    <div className="w-full h-screen overflow-hidden bg-[#F3F6FF] grid grid-rows-[65px_minmax(0,1fr)_25px]">
        {/* Header */}
      <div className="px-2 shrink-0 border-amber-200">
            <Header 
                activeId={tab} onChange={setTab} 
                onMinimize={() => window.api.hide()}
                onClose={() => window.api.close}
            />
      </div>

      {/* Content */}
      {tab === "capture" && <Capture />}
      {tab === "EncodingText" && <EncodingDetector />}
      {/* {tab === "abc" && <div>ABC</div>} */}
      {/* {tab === "def" && <div>DEF</div>} */}

      {/* Footer */}
      <div className="shrink-0 flex items-center text-[14px] justify-end gap-2 pr-4 p-1">
          <CircleExclamationPoint
              size={20}
          />
          MiniTool V1.0.0
      </div>
    </div>
    )
}

export default App
