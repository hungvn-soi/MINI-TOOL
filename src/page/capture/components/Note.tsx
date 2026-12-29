import { Notebook } from "lucide-react"

const Note = () => {
    return(
        <div className="flex h-full min-h-0 w-full flex-col gap-2 rounded-2xl bg-white border border-gray-200 p-2 shadow">
            <div className="flex shrink-0 gap-2 font-semibold text-lg">
                <Notebook />
                Ghi chú nhanh
            </div>
            <textarea
                className="min-h-0 w-full flex-1 resize-none rounded-2xl border border-blue-300 outline-2 outline-none p-2"
                placeholder="Ghi chú nhanh khi cần"
            />
        </div>
    )
}
export default Note