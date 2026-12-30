import * as XLSX from "xlsx";

export async function docCongTiemChung(file: File): Promise<Record<string, string>[]> {
  const wb = XLSX.read(await file.arrayBuffer());
  const sheet = wb.Sheets[wb.SheetNames[0]];

  // Bỏ 2 dòng đầu, lấy giá trị dạng chuỗi (raw: false)
  return XLSX.utils.sheet_to_json<Record<string, string>>(sheet, {
    range: 2,
    defval: "",
    raw: false,
  });
}