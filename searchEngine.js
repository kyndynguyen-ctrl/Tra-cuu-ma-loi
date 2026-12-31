const normalize = value => String(value ?? "").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[‐‑‒–—]/g,"-").trim();
export function searchRecords(records, query="", model="all") {
  const q=normalize(query);
  return records.filter(row=>{
    if(model!=="all" && row.model!==model) return false;
    if(!q) return true;
    return [row.code,row.cause,row.remedy,row.description,row.model,row.chain].some(v=>normalize(v).includes(q));
  }).sort((a,b)=>String(a.code).localeCompare(String(b.code),undefined,{numeric:true}));
}
