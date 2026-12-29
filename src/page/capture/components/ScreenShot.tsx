import { ScanText,Scan } from "lucide-react"

interface IScreenShot {
    onclick: () => void
    phimtat: string
}
const ScreenShot = ({phimtat, onclick}:IScreenShot) => {

    return (
        <div className="h-full min-h-0 min-w-0 bg-blue-50 border-2 border-dashed border-blue-300 rounded-2xl flex flex-col gap-4 justify-center items-center overflow-auto">
            <div className="flex flex-col items-center justify-between gap-2">
                <ScanText size={50} color="blue" />
                <h1 className="text-2xl font-bold">Nhấn nút bên dưới để chọn vùng</h1>
                <p>Hoặc sử dụng phím tắt {phimtat.replace(/CommandOrControl|Control/, 'Ctrl').split('+').join(' + ')}</p>
            </div>

            <button 
                onClick={onclick}
                className="text-white bg-blue-600 hover:bg-blue-700 px-5 py-4 text-2xl rounded-2xl font-bold flex gap-2 items-center cursor-pointer">
                <Scan />
                Bắt đầu chụp
            </button>
        </div>
    )
}
export default ScreenShot