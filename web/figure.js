// 首頁的積木值班醫師：幾塊方塊拼成的極簡人形，純 SVG、平塗色、沒有外部圖檔。
// 只是裝飾，螢幕閱讀器略過（aria-hidden）。會眨眼、輕微上下晃（prefers-reduced-motion 時不動）。
const SVG = `
<svg class="doc-fig" viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" shape-rendering="crispEdges">
  <rect x="26" y="142" width="68" height="4" fill="#000" opacity=".3"/>
  <g class="fig-body">
    <!-- 頭：凸點、刷手帽、臉 -->
    <rect x="52" y="6" width="16" height="6" fill="#1f9488"/>
    <rect x="40" y="12" width="40" height="10" fill="#2bb3a3"/>
    <rect x="40" y="22" width="40" height="24" fill="#f5c518"/>
    <g class="fig-eyes" fill="#1b2130">
      <rect x="50" y="29" width="5" height="5"/><rect x="65" y="29" width="5" height="5"/>
    </g>
    <!-- 身體：白袍＋十字 -->
    <rect x="32" y="50" width="56" height="44" fill="#eef2f7"/>
    <rect x="66" y="58" width="12" height="4" fill="#2bb3a3"/>
    <rect x="70" y="54" width="4" height="12" fill="#2bb3a3"/>
    <!-- 手 -->
    <rect x="18" y="50" width="12" height="34" fill="#dfe5ee"/>
    <rect x="90" y="50" width="12" height="34" fill="#dfe5ee"/>
    <rect x="18" y="86" width="12" height="8" fill="#f5c518"/>
    <rect x="90" y="86" width="12" height="8" fill="#f5c518"/>
    <!-- 腳 -->
    <rect x="32" y="98" width="26" height="42" fill="#1f9488"/>
    <rect x="62" y="98" width="26" height="42" fill="#1f9488"/>
  </g>
</svg>`;

/** 回傳一個裝著醫師圖的 <div>（每次呼叫都是新的元素） */
export function doctorFigure() {
  const wrap = document.createElement("div");
  wrap.className = "doc-fig-wrap";
  wrap.innerHTML = SVG;
  return wrap;
}
