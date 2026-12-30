import * as XLSX from "xlsx";

const XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const HEADER_ROW_INDEX = 6;

const normalizeText = (value: unknown): string =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u00A0/g, " ")
    .trim()
    .toUpperCase();

export async function cleanDung(file: File): Promise<File> {
  const wb = XLSX.read(await file.arrayBuffer());
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" }) as unknown[][];

  if (rows.length <= HEADER_ROW_INDEX) throw new Error("File không đúng định dạng");

  const vaccineCol = (rows[HEADER_ROW_INDEX] || []).findIndex(
    (cell) => normalizeText(cell) === "TEN VACCINE"
  );
  if (vaccineCol === -1) throw new Error("Không tìm thấy cột TÊN VACCINE");

  // Giữ nguyên các dòng đầu để bước sau vẫn đúng vị trí dòng/cột
  const topRows = rows.slice(0, HEADER_ROW_INDEX + 1);
  const dataRows = rows
    .slice(HEADER_ROW_INDEX + 1)
    .filter((row) => !normalizeText(row?.[vaccineCol]).includes("DUNG"));

  const newWb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(newWb, XLSX.utils.aoa_to_sheet([...topRows, ...dataRows]), "data");

  // "array" chạy được trong trình duyệt ("buffer" là của Node)
  const data = XLSX.write(newWb, { type: "array", bookType: "xlsx" });
  return new File([data], "cleaned.xlsx", { type: XLSX_TYPE });
}