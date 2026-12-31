// Chuẩn hóa chuỗi: chuyển chữ thường, loại bỏ dấu tiếng Việt và đồng bộ ký tự gạch ngang
const normalize = value => String(value ?? "").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[‐‑‒–—]/g,"-").trim();

// Lọc danh sách bản ghi theo dòng máy, từ khóa và sắp xếp mã lỗi theo thứ tự tự nhiên
export function searchRecords(records, query="", model="all") {
  const q=normalize(query);
  return records.filter(row=>{
    if(model!=="all" && row.model!==model) return false;
    if(!q) return true;
    return [row.code,row.cause,row.remedy,row.description,row.model,row.chain].some(v=>normalize(v).includes(q));
  }).sort((a,b)=>String(a.code).localeCompare(String(b.code),undefined,{numeric:true}));
}
