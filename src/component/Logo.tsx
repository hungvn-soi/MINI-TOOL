import { ScanSquare } from "lucide-react"

const Logo =() =>{
    return(
        <div className="h-full w-full min-h-0 min-w-0 flex items-center gap-2">
            <ScanSquare
                color="blue"
                className="h-full w-auto"
            />
            
            <h1 className="text-3xl font-semibold tracking-tight text-slate-800">
                MiniTool
            </h1>

        </div>
    )
}
export default Logo