// 讀資料：網頁用 fetch 讀 DATA_FILES、病例清單和 case.json（引擎本身不讀檔）。
// 路徑都相對於專案根目錄，所以要在專案根目錄開伺服器：python3 -m http.server
import { DATA_FILES, buildContext } from "../engine/session.js";

const ROOT = new URL("../", import.meta.url);

export async function fetchJSON(path) {
  const r = await fetch(new URL(path, ROOT));
  if (!r.ok) throw new Error(`讀不到 ${path}（HTTP ${r.status}）`);
  return r.json();
}

/** 所有病例共用的資料（字庫、設定）。回傳 { 每個 DATA_FILES 的 key: JSON } */
export async function loadShared() {
  const entries = await Promise.all(Object.entries(DATA_FILES).map(async ([k, p]) => [k, await fetchJSON(p)]));
  return Object.fromEntries(entries);
}

export const loadCatalog = () => fetchJSON("cases/catalog.json");
export const loadSelection = () => fetchJSON("config/selection.json");
export const loadQuickOrders = () => fetchJSON("config/quick_orders.json"); // 「檢驗、檢查」點選的項目（只有介面用）
export const loadCase = (caseId) => fetchJSON(`cases/${caseId}/case.json`);

/** 病例資料夾裡的檔案（圖片）的網址 */
export const caseAsset = (caseId, rel) => new URL(`cases/${caseId}/${rel}`, ROOT).href;

export async function contextFor(shared, caseId) {
  const caseData = await loadCase(caseId);
  return buildContext({ ...shared, caseData });
}
