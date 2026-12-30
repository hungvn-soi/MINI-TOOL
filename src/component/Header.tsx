import { Camera, FileChartColumnIncreasing, Languages, Minus, Scan, Settings, X } from "lucide-react";

export const TABS = [
  { id: "capture", label: "Screenshot", icon: Camera },
  { id: "encodingText", label: "EncodingDetector", icon: Languages},
  { id: "compareFile", label: "Compare File", icon: FileChartColumnIncreasing },
  // { id: "def", label: "Chức Năng DEF", icon: Layers },
] as const;

export type TabId = (typeof TABS)[number]["id"];

type Props = {
  activeId: TabId;
  onChange: (id: TabId) => void;
  onSettings?: () => void;
  onMinimize?: () => void;
  onMaximize?: () => void;
  onClose?: () => void;
};

// Vùng drag để kéo cửa sổ Electron; nút bấm phải là no-drag
const noDrag = "[-webkit-app-region:no-drag]";

export default function Header({ activeId, onChange, onSettings, onMinimize, onClose }: Props) {
  const controls = [
    { label: "Thu nhỏ", icon: Minus, onClick: onMinimize },
    // { label: "Phóng to", icon: Square, onClick: onMaximize },
    { label: "Đóng", icon: X, onClick: onClose },
  ];

  return (
    <header className="[-webkit-app-region:drag] flex h-full shrink-0 select-none items-stretch gap-4 border-b border-slate-200 text-[#0F172A]">
      <div className="flex shrink-0 items-center gap-2">
        <div className="grid h-9 w-9 place-items-center rounded-lg bg-[#1677FF] text-white">
          <Scan className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="text-base font-bold">MiniTool</div>
          <div className="text-[11px]">Chụp - Tách - Tính Ngày</div>
        </div>
      </div>

      <nav role="tablist" className="flex min-w-0 flex-1 items-end gap-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const selected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onChange(tab.id)}
              className={`${noDrag} relative flex h-10 items-center gap-1.5 whitespace-nowrap rounded-t-[10px] border border-b-0 border-slate-200 px-3 text-[13px] ${
                selected ? "bg-white font-semibold text-[#1677FF]" : "bg-white/60 font-medium hover:bg-white cursor-pointer"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {tab.label}
              {/* {"badge" in tab && (
                <span className="rounded bg-amber-100 px-1.5 text-[11px] text-orange-500">{tab.badge}</span>
              )} */}
              {selected && <span className="absolute inset-x-1 bottom-0 h-0.75 rounded-full bg-[#1677FF]" />}
            </button>
          );
        })}
      </nav>

      <div className={`${noDrag} flex shrink-0 flex-col items-end justify-between py-1`}>
        <div className="flex gap-1">
          {controls.map(({ label, icon: Icon, onClick }) => (
            <button key={label} type="button" aria-label={label} onClick={onClick} className="rounded p-1 hover:bg-slate-200">
              <Icon className="h-3.5 w-3.5" />
            </button>
          ))}
        </div>
        <button type="button" aria-label="Cài đặt" onClick={onSettings} 
          className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5"
          >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}