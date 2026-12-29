import { useState } from "react";

type Result = { name: string; note: string };

const SCRIPTS: [string, RegExp][] = [
  ["Latin", /\p{Script=Latin}/u],
  ["Hán (Trung, Nhật)", /\p{Script=Han}/u],
  ["Hiragana, Katakana (Nhật)", /[\p{Script=Hiragana}\p{Script=Katakana}]/u],
  ["Hangul (Hàn)", /\p{Script=Hangul}/u],
  ["Cyrillic (Nga...)", /\p{Script=Cyrillic}/u],
  ["Hy Lạp", /\p{Script=Greek}/u],
  ["Ả Rập", /\p{Script=Arabic}/u],
  ["Do Thái", /\p{Script=Hebrew}/u],
  ["Thái", /\p{Script=Thai}/u],
  ["Lào", /\p{Script=Lao}/u],
  ["Khmer", /\p{Script=Khmer}/u],
  ["Myanmar", /\p{Script=Myanmar}/u],
  ["Devanagari (Hindi...)", /\p{Script=Devanagari}/u],
];

function describeScripts(text: string): string {
  const totals = new Map<string, number>();
  let all = 0;
  for (const ch of Array.from(text)) {
    if (!/\p{L}/u.test(ch)) continue;
    const name = SCRIPTS.find(([, re]) => re.test(ch))?.[0] ?? "Chữ khác";
    totals.set(name, (totals.get(name) ?? 0) + 1);
    all++;
  }
  if (!all) return "Không có chữ cái (chỉ có số, ký hiệu hoặc emoji).";
  const parts = Array.from(totals)
    .sort((a, b) => b[1] - a[1])
    .map(([name, n]) => `${name} ${Math.round((n / all) * 100)}%`);
  return `Hệ chữ: ${parts.join(", ")}.`;
}

// Tỉ lệ số từ có dấu hiệu của một bảng mã cũ
function ratio(words: string[], re: RegExp) {
  return words.filter((w) => re.test(w)).length / words.length;
}

function detectLegacy(text: string): Result | null {
  // Bảng mã cũ chỉ dùng ký tự Latin, nên bỏ qua nếu có chữ ngoài vùng này
  if (/[^\u0000-\u00FF]/.test(text)) return null;
  const words = text.split(/\s+/).filter(Boolean);
  const vniStrong = /[aeo][âáàåãä]|a[êéèúü]|[aeouyôö][ùøûõ]|[AEO][ÂÁÀÅÃÄ]|A[ÊÉÈÚÜ]|[AEOUYÔÖ][ÙØÛÕ]/;
  const candidates = [
    {
      name: "TCVN3 (ABC)",
      note: "Thường dùng font .VnTime, .VnArial.",
      score: ratio(words, /[A-Za-z][µ¸¶·¹¨©ª«¬¾»¼½ÕÖ×\u00AD]|®[A-Za-zµ¸¶·¹¬«\u00AD]/),
    },
    {
      name: "VNI Windows",
      note: "Thường dùng font VNI-Times.",
      score: ratio(words, vniStrong),
    },
    { name: "VIQR", note: "Gõ dấu bằng ký tự ASCII.", score: ratio(words, /[aeo]\^|[ou]\+|a\(/i) },
  ].sort((a, b) => b.score - a.score);
  return candidates[0].score >= 0.2 ? candidates[0] : null;
}

export function detectEncoding(text: string): Result {
  if (!text.trim()) return { name: "Chưa có nội dung", note: "Hãy dán đoạn text vào ô." };
  const scripts = describeScripts(text);
  const result = (name: string, note = "") => ({ name, note: `${note} ${scripts}`.trim() });

  if (text.includes("\uFFFD"))
    return result("Lỗi giải mã", "Có ký tự \uFFFD, dữ liệu gốc đã bị đọc sai.");
  if (/áº|á»|â€|Æ°|Ä‘|[ÃÐÑ][\u0080-\u00BF]/.test(text))
    return result("UTF-8 bị đọc sai mã", "Text đã bị mở bằng bảng mã khác.");

  const legacy = detectLegacy(text);
  if (legacy) return result(legacy.name, legacy.note);

  if (/^[\u0000-\u007F]*$/.test(text)) return result("ASCII", "Cũng hợp lệ trong UTF-8.");
  if (text !== text.normalize("NFC"))
    return result("Unicode tổ hợp (chưa chuẩn hóa NFC)", "Một số dấu được lưu riêng.");
  return result("Unicode dựng sẵn (NFC)");
}

export default function EncodingDetector() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Kiểm tra bảng mã văn bản</h1>
      <textarea
        aria-label="Đoạn text cần kiểm tra"
        className="h-40 w-full rounded-md border border-slate-400 bg-transparent p-3 focus:outline-none focus:ring-2 focus:ring-blue-600"
        placeholder="Dán đoạn text vào đây, ví dụ: TiÕng ViÖt"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setResult(null);
        }}
      />
      <button
        type="button"
        className="rounded-md bg-blue-700 px-5 py-2 text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        onClick={() => setResult(detectEncoding(text))}
      >
        Kiểm tra
      </button>
      {result && (
        <div role="status" className="border-l-4 border-blue-600 pl-4">
          <p className="text-xl font-bold">{result.name}</p>
          <p>{result.note}</p>
        </div>
      )}
    </main>
  );
}