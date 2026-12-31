import * as pdfjsLib from "https://cloudflare.com";
pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cloudflare.com";

// Biểu thức nhận diện tất cả các mã lỗi (VD: 091-911, 010-xxx, OF-01) xuất hiện ở bất kỳ đâu trên dòng
const GLOBAL_CODE_RE = /\b(\d{3}-\d{3}|\d{3}-xxx|OF-\d{2,3})\b/gi;
const normalizeSpace = s => String(s || "").replace(/\s+/g, " ").trim();

// Tự động nhận diện tên dòng máy (Model)
function inferModel(filename, firstPageText = "") {
  const text = (filename + " " + firstPageText).toUpperCase();
  if (/5570|4570/.test(text)) return "AP 5570 / 4570";
  if (/4070|5070/.test(text)) return "AP/DC-V 4070 / 5070";
  if (/5070|DP5105/.test(text)) return "AP/DC-V 5070";
  if (/3065|3060|2060/.test(text)) return "AP/DC-V 3065 / 3060 / 2060";
  return filename.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim() || "Chưa phân loại";
}

// Gom chữ thành từng dòng dựa theo tọa độ Y và sắp xếp từ trái qua phải theo trục X
function groupByRows(items, tolerance = 3.2) {
  const sorted = [...items].sort((a, b) => Math.abs(a.y - b.y) > tolerance ? b.y - a.y : a.x - b.x);
  const rows = [];
  for (const item of sorted) {
    let row = rows.find(r => Math.abs(r.y - item.y) <= tolerance);
    if (!row) { row = { y: item.y, items: [] }; rows.push(row); }
    row.items.push(item);
  }
  return rows.map(r => r.items.sort((a, b) => a.x - b.x));
}

function rowText(row) {
  return normalizeSpace(row.map(x => x.str).join(" "));
}

// Quét và tách riêng từng mã lỗi dù nằm liền nhau hoặc cách nhau bởi dấu chấm (....)
function parseRows(rows, model, sourceId, pageNo) {
  const found = [];
  let currentChain = "";

  for (let i = 0; i < rows.length; i++) {
    const text = rowText(rows[i]);
    if (!text) continue;

    // Tìm tất cả vị trí xuất hiện của mã lỗi trên dòng hiện tại
    const matches = [...text.matchAll(GLOBAL_CODE_RE)];

    if (!matches.length) {
      // Nếu dòng không có mã lỗi nhưng có tiêu đề CHAIN thì lưu lại
      const chainOnly = text.match(/\bCHAIN\s*(\d{1,3})\b/i);
      if (chainOnly) currentChain = chainOnly[1].padStart(2, "0");
      continue;
    }

    for (let m = 0; m < matches.length; m++) {
      const code = matches[m][1].toUpperCase();
      const startPos = matches[m].index + matches[m][0].length;
      const endPos = m + 1 < matches.length ? matches[m + 1].index : text.length;

      // Kiểm tra xem ngay trước mã lỗi này có chữ CHAIN không
      const prefixText = text.slice(m === 0 ? 0 : matches[m - 1].index, matches[m].index);
      const chainMatch = prefixText.match(/\bCHAIN\s*(\d{1,3})\b/i);
      if (chainMatch) currentChain = chainMatch[1].padStart(2, "0");

      // Cắt phần mô tả của riêng mã lỗi này, xóa sạch dấu chấm nối dòng (....) và từ khóa CHAIN kế tiếp
      let desc = text.slice(startPos, endPos)
        .replace(/\bCHAIN\s*\d{1,3}\b.*$/i, "")
        .replace(/\.{2,}/g, " ")
        .replace(/^[\s\-:–—.]+|[\s\-:–—.]+$/g, "");
      desc = normalizeSpace(desc);

      if (!desc || desc.length < 3 || /^FIP$/i.test(desc)) continue;

      found.push({
        id: `${sourceId}:${pageNo}:${code}:${found.length}`,
        sourceId,
        model,
        code,
        description: desc,
        cause: "Chưa tách được từ PDF. Mở trang nguồn để xem nội dung chi tiết.",
        remedy: "Chưa tách được từ PDF. Tra cứu phần FIP chi tiết trong tài liệu gốc.",
        chain: currentChain,
        page: pageNo
      });
    }
  }
  return found;
}

// Hàm chính đọc toàn bộ các trang của tệp PDF
export async function parsePDF(file, onProgress = () => {}) {
  const data = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  const sourceId = `${file.name}:${file.size}:${file.lastModified}`;
  const records = [];
  let firstText = "";

  for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
    const page = await pdf.getPage(pageNo);
    const content = await page.getTextContent();
    const items = content.items
      .filter(x => typeof x.str === "string" && x.str.trim())
      .map(x => ({ str: x.str, x: x.transform[4], y: x.transform[5], width: x.width }));

    if (pageNo === 1) firstText = items.map(x => x.str).join(" ");
    const rows = groupByRows(items);
    records.push(...parseRows(rows, inferModel(file.name, firstText), sourceId, pageNo));
    onProgress(pageNo, pdf.numPages);
  }

  const model = inferModel(file.name, firstText);
  records.forEach(r => r.model = model);
  return {
    records,
    source: { id: sourceId, name: file.name, model, pages: pdf.numPages, importedAt: Date.now(), count: records.length }
  };
}
