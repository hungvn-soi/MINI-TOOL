import { useState } from "react"
import { Calculator, CalendarDays } from "lucide-react"
import DataRow from "../../../component/DataRow"

interface DateRangeCalculatorProps {
    onCalculate: (startDate: string, endDate: string) => void
    totalDays: number,
    totalMonths: number,
    totalYears: number,
}

const DateRangeCalculator = ({ onCalculate,totalDays,totalMonths,totalYears }: DateRangeCalculatorProps) => {
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")

    const handleCalculate = () => {
        onCalculate(startDate, endDate)
    }

    return (
        // Giữ nguyên giao diện của bạn
        <div className="h-full w-full min-w-0 min-h-0 p-2 bg-white border border-gray-200 rounded-2xl shadow flex flex-col overflow-hidden">

            <div className="flex-1 min-h-0 min-w-0 grid grid-cols-[50fr_50fr] gap-3">

                {/* Input */}
                <div className="min-h-0 min-w-0 flex flex-col justify-between">
                    <div className="flex gap-2">
                        <CalendarDays />
                        <h1 className="text-lg font-bold capitalize">
                            Nhập ngày tháng năm
                        </h1>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-lg">Ngày bắt đầu:</label>
                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="dd/mm/yyyy"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full shrink-0 bg-transparent p-1 border-2 border-blue-200 rounded-lg text-slate-800 outline-none placeholder:text-slate-400"
                            />
                        </div>

                        <div>
                            <label className="text-lg">Ngày kết thúc:</label>
                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="dd/mm/yyyy"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full shrink-0 bg-transparent p-1 border-2 border-blue-200 rounded-lg text-slate-800 outline-none placeholder:text-slate-400"
                            />
                        </div>
                    </div>

                    <button
                        onClick={handleCalculate}
                        className="shrink-0 py-2 px-3 w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 rounded-lg border border-blue-600 text-white font-semibold cursor-pointer"
                    >
                        <Calculator />
                        Tra cứu kết quả
                    </button>
                </div>

                {/* Result */}
                <div className="min-h-0 min-w-0 bg-blue-100 rounded-2xl p-2 overflow-auto">
                    <div className="text-black text-[18px] font-extrabold flex gap-2">
                        Kết Quả
                    </div>
                    <DataRow isCoppy={true} label="Tổng Ngày" value={totalDays} />
                    <DataRow isCoppy={true} label="Tổng Tháng" value={totalMonths} />
                    <DataRow isCoppy={true} label="Tổng Năm" value={totalYears} />
                </div>

            </div>
        </div>
    )
}

export default DateRangeCalculator