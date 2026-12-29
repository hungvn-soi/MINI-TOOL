
import {
    CircleCheck,
    FileText
} from "lucide-react"

import DataRow from "../../../component/DataRow"
interface IResultOrc {
    text: string
    totalDays: number,
    totalMonths: number,
    totalYears: number,

}

const ResultOrc = ({text, totalDays,totalMonths,totalYears }:IResultOrc) => {
    return (
        <div className="w-full h-full min-w-0 min-h-0 bg-white border border-gray-200 rounded-2xl shadow flex flex-col overflow-hidden">

            {/* Header */}
            {/* <div className="shrink-0 flex gap-2 font-bold text-lg items-end p-2">
                <ChartNoAxesColumn size={25} color="blue" />
                Kết Quả OCR
            </div> */}

            {/* Khu vực OCR */}
            <div className="mx-2 min-h-0 flex-1 rounded-2xl border-2 border-blue-300 bg-blue-100 flex flex-col overflow-hidden mt-2">

                {/* Toolbar */}
                <div className="shrink-0 flex justify-between items-center px-2">
                    <div className="text-black text-[18px] font-extrabold flex gap-2 py-2">
                        <FileText color="blue" />
                        Text nhận được:
                    </div>

                    {/* <button className="shrink-0 py-1 px-2 my-1 font-semibold text-blue-500 bg-white rounded-2xl flex gap-2">
                        <Copy />
                        Sao Chép
                    </button> */}
                </div>

                {/* Nội dung OCR */}
                <div className="min-h-0 flex-1 bg-blue-50 rounded-b-2xl p-2 overflow-auto">
                    <p>
                        {text}
                    </p>
                </div>

            </div>

            {/* Thống kê */}
            <div className="shrink-0 m-2 p-2 bg-green-100 rounded-2xl border border-green-400">

                <div className="text-black text-[15px] font-extrabold flex gap-2">
                    <CircleCheck color="green" />
                    Dữ liệu ngày tháng:
                </div>

                <DataRow isCoppy={true} label="Tổng Ngày" value={totalDays} />
                <DataRow isCoppy={true} label="Tổng Tháng" value={totalMonths} />
                <DataRow isCoppy={true} label="Tổng Năm" value={totalYears} />

            </div>

        </div>
    )
}

export default ResultOrc
