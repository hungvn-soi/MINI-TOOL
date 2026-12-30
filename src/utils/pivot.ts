export function pivot<T extends Record<string, unknown>>(data: T[], countField: keyof T & string) {
  const counts: Record<string, number> = {};

  data.forEach((item) => {
    const val = String(item[countField] || "#N/A");
    counts[val] = (counts[val] || 0) + 1;
  });

  return Object.keys(counts)
    .map((key) => ({
      "Row Labels": key,
      [`Count of ${countField}`]: counts[key],
    }))
    // đưa dòng #N/A lên đầu
    .sort((a, b) => Number(b["Row Labels"] === "#N/A") - Number(a["Row Labels"] === "#N/A"));
}   