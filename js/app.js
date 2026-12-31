import {parsePDF} from "./pdfParser.js";
import {getAllRecords,getSources,saveImport} from "./storage.js";
import {searchRecords} from "./searchEngine.js";

// Hàm rút gọn truy vấn phần tử DOM theo ID
const $=id=>document.getElementById(id);
const modelSelect=$("modelSelect"), searchInput=$("searchInput"), results=$("results");
let allRecords=[];
let debounce;

// Chống lỗi bảo mật XSS khi hiển thị dữ liệu văn bản từ PDF lên HTML
function escapeHTML(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

// Hiển thị danh sách kết quả mã lỗi ra màn hình (giới hạn tối đa 250 thẻ mỗi lần để mượt máy)
function render(){
  const rows=searchRecords(allRecords,searchInput.value,modelSelect.value);
  $("resultCount").textContent=`${rows.length.toLocaleString("vi-VN")} mục`;
  if(!rows.length){results.innerHTML='<div class="empty"><div class="empty-icon">⌕</div><strong>Không tìm thấy kết quả</strong><p>Thử mã lỗi khác hoặc chọn “Tất cả model”.</p></div>';return;}
  results.innerHTML=rows.slice(0,250).map(r=>`<article class="error-card">
    <div class="card-top"><span class="code">${escapeHTML(r.code)}</span><span class="model">${escapeHTML(r.model)}</span></div>
    <div class="field"><b>Mô tả / Nguyên nhân</b><p>${escapeHTML(r.cause && !r.cause.startsWith("Chưa tách")?r.cause:r.description)}</p></div>
    <div class="field"><b>Cách khắc phục</b><p>${escapeHTML(r.remedy)}</p></div>
    <div class="source">CHAIN ${escapeHTML(r.chain||"—")} · Trang PDF ${r.page}</div>
  </article>`).join("");
  if(rows.length>250) results.insertAdjacentHTML("beforeend",`<p class="status">Đang hiển thị 250/${rows.length} kết quả. Nhập thêm từ khóa để thu hẹp.</p>`);
}

// Tải lại toàn bộ dữ liệu từ IndexedDB và cập nhật danh sách Model
async function refresh(){
  allRecords=await getAllRecords();
  const sources=await getSources();
  const current=modelSelect.value;
  modelSelect.innerHTML='<option value="all">Tất cả model</option>'+[...new Set(allRecords.map(r=>r.model))].sort().map(m=>`<option value="${escapeHTML(m)}">${escapeHTML(m)}</option>`).join("");
  modelSelect.value=[...modelSelect.options].some(o=>o.value===current)?current:"all";
  $("statusText").textContent=sources.length?`${allRecords.length.toLocaleString("vi-VN")} mã lỗi từ ${sources.length} tài liệu đã lưu trên thiết bị.`:"Chưa có dữ liệu. Thêm file PDF để bắt đầu.";
  render();
}

// Xử lý sự kiện nhấn nút "Thêm PDF" và đọc từng tệp người dùng chọn
$("importBtn").addEventListener("click",()=>$("pdfInput").click());
$("pdfInput").addEventListener("change",async e=>{
  const files=[...e.target.files]; if(!files.length)return;
  $("importBtn").disabled=true;
  try{
    for(const file of files){
      $("statusText").textContent=`Đang đọc ${file.name}…`;
      const parsed=await parsePDF(file,(p,total)=>{$("statusText").textContent=`${file.name}: đang phân tích trang ${p}/${total}…`;});
      if(!parsed.records.length) throw new Error(`Không trích xuất được mã lỗi từ ${file.name}. PDF có thể là bản scan hoặc bố cục không được hỗ trợ.`);
      await saveImport(parsed.records,parsed.source);
    }
    await refresh();
    $("statusText").textContent="Đã nhập PDF thành công. Dữ liệu được lưu ngoại tuyến trên thiết bị.";
  }catch(err){$("statusText").textContent=`Lỗi: ${err.message}`;}
  finally{$("importBtn").disabled=false;e.target.value="";}
});

// Các sự kiện tìm kiếm, xóa từ khóa và lọc theo dòng máy
$("searchBtn").addEventListener("click",render);
$("clearBtn").addEventListener("click",()=>{searchInput.value="";render();searchInput.focus();});
searchInput.addEventListener("input",()=>{clearTimeout(debounce);debounce=setTimeout(render,120);});
modelSelect.addEventListener("change",render);

// Theo dõi và hiển thị trạng thái kết nối mạng Online / Offline
const updateNetwork = () => {
  $("networkState").textContent = navigator.onLine ? "● Online" : "● Offline";
};
window.addEventListener("online", updateNetwork);
window.addEventListener("offline", updateNetwork);
updateNetwork();

// Đăng ký Service Worker nếu chạy qua HTTP/HTTPS
if("serviceWorker" in navigator && location.protocol!=="file:") navigator.serviceWorker.register("./sw.js").catch(()=>{});

// Khởi chạy nạp dữ liệu ban đầu
refresh().catch(err=>$("statusText").textContent=`Không mở được cơ sở dữ liệu: ${err.message}`);
