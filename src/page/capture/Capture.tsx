import { useEffect, useState } from "react"
import { analyzeDates, findDates, type DateAnalysis } from "../../utils/findDate"
import ScreenShot from "./components/ScreenShot"
import ResultOrc from "./components/ResultOrc"
import DateRangeCalculator from "./components/DateRangeCalculator"
import Note from "./components/Note"

const Capture = () => {

    const [text, setText] = useState<string>("")
    const [date, setDate] = useState<DateAnalysis | null>()
    const [calculate,setCalculate] = useState<DateAnalysis | null>()
    const [shortcut, setShortcut] = useState('')

    useEffect(() => {
    window.capture.getShortcut().then(setShortcut) // lấy phím đang dùng
    }, [])

    useEffect(() => {
        console.log('Đang nghe phím tắt')
        return window.api.onShortcut(() => {
            // console.log('React nhận được phím tắt')
            handleOnClickORC()
        })
    }, [])

    const handleOnClickORC = async () =>{
        const result = await window.api.capture()
        if (!result) return // bấm Esc hoặc không có chữ
        setText(result)
        const info = analyzeDates(findDates(result))
        setDate(info)
    }

    const handleCalculate = (startDate: string, endDate: string) => {
        const info = analyzeDates([...findDates(startDate), ...findDates(endDate)])
        setCalculate(info)
    }
 
    return(
        <div className="p-2 gap-2 grid grid-rows-[330px_minmax(0,1fr)] min-h-0 border-gray-200 border-y">
            <div className="grid grid-cols-[50fr_50fr] gap-3 min-h-0 min-w-0">
                <ScreenShot 
                    onclick={handleOnClickORC}
                    phimtat={shortcut}
                />
                <ResultOrc
                    text={text || "Không phát hiện text vui lòng thử lại"}
                    totalDays={date?.totalDays || 0}
                    totalMonths={date?.totalMonths || 0}
                    totalYears={date?.totalYears || 0}
                />
                </div>

               <div className="grid grid-cols-[60fr_40fr] gap-3">
                    <DateRangeCalculator
                    onCalculate={handleCalculate}
                    totalDays={calculate?.totalDays || 0}
                    totalMonths={calculate?.totalMonths || 0}
                    totalYears={calculate?.totalYears || 0}
                    />
                <Note />
            </div>
        </div>

    )
}
export default Capture