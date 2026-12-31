// Chuẩn hóa chuỗi bằng mã Unicode an toàn để không bao giờ lỗi khi copy trên điện thoại
const normalize = value => String(value ?? "")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/đ/g, "d")
  .replace(/Đ/g, "D")
  .toLowerCase()
  .replace(/[\u2010-\u2015]/g, "-")
  .trim();

// Lọc danh sách bản ghi theo dòng máy, từ khóa và sắp xếp mã lỗi
export function searchRecords(records, query = "", model = "all") {
  const q = normalize(query);
  return records.filter(row => {
    if (model !== "all" && row.model !== model) return false;
    if (!q) return true;
    return [row.code, row.cause, row.remedy, row.description, row.model, row.chain]
      .some(v => normalize(v).includes(q));
  }).sort((a, b) => String(a.code).localeCompare(String(b.code), undefined, { numeric: true }));
}
