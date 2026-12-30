import * as XLSX from "xlsx";

export type VlookupRow = {
  STT: number;
  Key: string;
  Result: unknown;
  Status: "Success" | "Fail";
};

const normalizeKey = (value: unknown): string => {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return String(value);

  return String(value)
    .replace(/\u00A0/g, " ")
    .trim()
    .toUpperCase()
    .replace(/\.0+$/, "");
};

const readRows = async (file: File): Promise<unknown[][]> => {
  const wb = XLSX.read(await file.arrayBuffer());
  return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {
    header: 1,
    defval: "",
  }) as unknown[][];
};

/** file1: báo cáo sau cleanDung, file2: danh mục */
export async function vlookup(file1: File, file2: File): Promise<VlookupRow[]> {
  const d1 = await readRows(file1);
  const d2 = await readRows(file2);

  // Tra theo cột B của file2, lấy cột C, ưu tiên dòng khớp đầu tiên như VLOOKUP
  const dict = new Map<string, unknown>();
  d2.slice(1).forEach((row) => {
    const key = normalizeKey(row?.[1]);
    if (key && !dict.has(key)) dict.set(key, row?.[2]);
  });

  const result: VlookupRow[] = [];
  for (let j = 7; j < d1.length; j++) {
    const row = d1[j] || [];
    if (row.every((cell) => String(cell ?? "").trim() === "")) continue;

    const key = normalizeKey(row[4]); // cột E
    const found = dict.has(key);
    result.push({
      STT: j + 1,
      Key: key,
      Result: found ? dict.get(key) : "#N/A",
      Status: found ? "Success" : "Fail",
    });
  }
  return result;
}