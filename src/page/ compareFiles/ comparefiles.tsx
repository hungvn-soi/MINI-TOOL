import { useEffect, useState } from "react";
import { cleanDung } from "../../utils/cleanDung";
import { vlookup } from "../../utils/vlookup";
import { pivot } from "../../utils/pivot";
import { docCongTiemChung } from "../../utils/congtc";
// import * as XLSX from 'xlsx';

const FIELDS = [
  { key: "xuatVacxin", label: "1. Nhập file báo cáo xuất vacxin", border: "border-black" },
  { key: "tiepNhan", label: "2. Nhập danh sách KH tiếp nhận", border: "border-black" },
  { key: "congTiemChung", label: "3. Thống kê từ cổng tiêm chủng", border: "border-emerald-500" },
];

const CompareFile = () => {

    const [pDataVacxinTiepNhan, setPDataVacxinTiepNhan] = useState<any[]>([]);
    const [pDataCongTC, setPDataCongTC] = useState<any[]>([]);
    // const [combinedData, setCombinedData] = useState<any[]>([]);
    const [diffData, setDiffData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' | null }>({
        key: 'Chênh lệch',
        direction: 'desc',
    });
    const [files, setFiles] = useState<{ xuatVacxin: File | null; tiepNhan: File | null; congTiemChung: File | null }>({
    xuatVacxin: null, tiepNhan: null, congTiemChung: null
  });
  
  

  // onSubmit
    const handleOnsubmit = async () => {
        if (!files.xuatVacxin || !files.tiepNhan || !files.congTiemChung) return alert("Vui lòng chọn đủ 3 file!");

        setLoading(true); // Bắt đầu xử lý
        try {
            await processFilesVacxinTiepNhan();
            await processFileCongTiemChung();
        } catch (err) {
            alert("Có lỗi xảy ra trong quá trình xử lý!");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const processFilesVacxinTiepNhan = async () => {
        if (!files.xuatVacxin || !files.tiepNhan) return;

        const cleaned = await cleanDung(files.xuatVacxin);
        const vlookupData = await vlookup(cleaned, files.tiepNhan);
        const pivotData = pivot(vlookupData, "Result");

        setPDataVacxinTiepNhan(pivotData);
    };

    const processFileCongTiemChung = async () => {
        if (!files.congTiemChung) return;

        const previewData = await docCongTiemChung(files.congTiemChung);
        const pivotData = pivot(previewData, "Mã đối tượng");

        setPDataCongTC(pivotData.filter((i) => i["Row Labels"] !== ""));
    };


  useEffect(() => {
    handleVlookupCompare();
  }, [pDataVacxinTiepNhan, pDataCongTC]);

  const handleVlookupCompare = () => {
    if (pDataVacxinTiepNhan.length === 0 || pDataCongTC.length === 0) return;

    const combined = pDataVacxinTiepNhan.map(item1 => {
      const label1 = String(item1["Row Labels"]).trim();
      const match = pDataCongTC.find(item3 => String(item3["Row Labels"]).trim() === label1);
      const val12 = Number(item1[Object.keys(item1)[1]] || 0);
      const val3 = match ? Number(match[Object.keys(match)[1]] || 0) : 0;

      return {
        "Mã đối tượng": label1,
        "Số lượng (F1-F2)": val12,
        "Số lượng (F3)": val3,
        "Chênh lệch": val12 - val3
      };
    });

    // setCombinedData(combined);
    setDiffData(combined.filter(row => row["Chênh lệch"] !== 0));
    // setSortConfig({ key: 'Chênh lệch', direction: 'desc' });
  };



    // const filteredAndSortedData = useMemo(() => {
    // let data = [...combinedData];
    // if (searchTerm) {
    //   data = data.filter(item =>
    //     String(item["Mã đối tượng"]).toLowerCase().includes(searchTerm.toLowerCase())
    //   );
    // }

//     if (sortConfig.key && sortConfig.direction) {
//       data.sort((a, b) => {
//         if (sortConfig.key === "Chênh lệch") {
//           const aDiff = Number(a["Chênh lệch"] ?? 0);
//           const bDiff = Number(b["Chênh lệch"] ?? 0);
//           const aIsZero = aDiff === 0;
//           const bIsZero = bDiff === 0;

//           // Ưu tiên mọi dòng lệch (+/-) lên trước, dòng = 0 xuống cuối.
//           if (aIsZero !== bIsZero) return aIsZero ? 1 : -1;
//         }

//         const aVal = a[sortConfig.key as keyof typeof a];
//         const bVal = b[sortConfig.key as keyof typeof b];
//         if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
//         if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
//         return 0;
//       });
//     }
//     return data;
//   }, [combinedData, searchTerm, sortConfig]);

  const requestSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: string) => {
    if (sortConfig.key !== key) return " ↕️";
    return sortConfig.direction === 'asc' ? " 🔼" : " 🔽";
  };

//   const exportExcel = (data: any[], name: string) => {
//     const ws = XLSX.utils.json_to_sheet(data);
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Doi_Soat");
//     XLSX.writeFile(wb, `${name}.xlsx`);
//   };



  return (
        <div className="px-4 mt-4 flex flex-col">
            <div className="">
                <div className="grid grid-cols-3 justify-between gap-3">
                    {FIELDS.map(({ key, label, border }) => (
                        <label key={key} className="block min-w-0">
                            <span className="mb-2 block text-xs font-bold uppercase text-indigo-800">
                            {label}
                            </span>
                            <input
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                onChange={(e) => {
                                    const file = e.target.files?.[0] ?? null;
                                    setFiles((f) => ({
                                        ...f,
                                        [key]: file
                                    }));
                                }}
                                className={`block w-full cursor-pointer rounded-lg border bg-white p-2 text-sm text-gray-800 ${border}`}
                            />
                        </label>
                    ))}
                </div>

                <button
                    onClick={handleOnsubmit}
                    disabled={loading}
                    className={`mt-4 w-full py-4 rounded-2xl font-black text-xl border-b-8 uppercase transition-all flex items-center justify-center gap-3
                    ${loading
                        ? 'bg-slate-400 border-slate-600 text-slate-200 cursor-not-allowed translate-y-2 border-b-0'
                        : 'bg-blue-600 border-blue-900 text-white hover:bg-blue-700 active:border-b-0 active:translate-y-2'
                    }`}
                >
                    {loading ? (
                    <>
                        <div className="animate-spin h-6 w-6 border-4 border-white border-t-transparent rounded-full"></div>
                        Đang xử lý dữ liệu...
                    </>
                    ) : (
                    "⚡ Thực hiện đối soát"
                    )}
                </button>
            </div>

           
            

            {diffData.length > 0 && (
                <div className="flex-1 mt-2 border-2 border-slate-900 rounded-2xl overflow-hidden bg-white">
                    <div className="max-h-[60vh] overflow-auto">
                        <table className="w-full text-sm border-separate border-spacing-0">
                        <thead>
                            <tr>
                            {[
                                { key: "Mã đối tượng", label: "Mã đối tượng" },
                                { key: "Số lượng (F1-F2)", label: "Phần mềm Tiêm Chủng" },
                                { key: "Số lượng (F3)", label: "Cổng Tiêm Chủng" },
                                { key: "Chênh lệch", label: "Chênh lệch" },
                            ].map(({ key, label }, idx) => (
                                <th
                                key={key}
                                onClick={() => requestSort(key)}
                                className="sticky top-0 z-10 bg-slate-100 border-b-2 border-slate-900 px-4 py-3 uppercase text-xs font-black text-slate-700 cursor-pointer select-none hover:bg-yellow-50"
                                >
                                <div className={`flex items-center gap-1 ${idx ? "justify-end" : ""}`}>
                                    {label} {getSortIcon(key)}
                                </div>
                                </th>
                            ))}
                            </tr>
                        </thead>
                        <tbody className="tabular-nums">
                            {diffData.map((row, i) => {
                            const diff = row["Chênh lệch"];
                            const cell = "px-4 py-2.5 border-b border-slate-200";
                            return (
                                <tr key={i} className={diff !== 0 ? "bg-red-50/60 hover:bg-red-50" : "hover:bg-blue-50"}>
                                <td className={`${cell} font-mono font-bold text-slate-600`}>{row["Mã đối tượng"]}</td>
                                <td className={`${cell} text-right font-bold text-slate-700`}>{row["Số lượng (F1-F2)"]}</td>
                                <td className={`${cell} text-right font-bold text-blue-700`}>{row["Số lượng (F3)"]}</td>
                                <td className={`${cell} text-right`}>
                                    <span className={`inline-block min-w-12 text-center rounded-full border px-3 py-0.5 font-black ${diff !== 0 ? "bg-red-100 border-red-400 text-red-600" : "bg-emerald-100 border-emerald-400 text-emerald-600"}`}>
                                    {diff > 0 ? `+${diff}` : diff}
                                    </span>
                                </td>
                                </tr>
                            );
                            })}
                            {diffData.length === 0 && (
                            <tr>
                                <td colSpan={4} className="p-6 text-center text-slate-500">Không có dữ liệu</td>
                            </tr>
                            )}
                        </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
        

    )
}
export default CompareFile