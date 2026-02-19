/** 相対時刻を日本語で返す */
export function timeAgo(dateStr) {
  const now  = new Date();
  const d    = new Date(dateStr);
  const diff = Math.floor((now - d) / 1000);
  if (diff < 60)     return "たった今";
  if (diff < 3600)   return `${Math.floor(diff / 60)}分前`;
  if (diff < 86400)  return `${Math.floor(diff / 3600)}時間前`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}日前`;
  return d.toLocaleDateString("ja-JP", { month: "short", day: "numeric" });
}

/** YouTube URL から 11桁 ID を抽出 */
export function parseYouTubeId(url) {
  if (!url) return null;
  const m = url.match(
    /(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_\-]{11})/
  );
  return m ? m[1] : null;
}

/** YouTube サムネイル URL */
export function ytThumb(id) {
  return `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;
}

/** YouTube 埋め込み URL */
export function ytEmbed(id) {
  return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
}

/** 誕生日から年齢文字列を計算 */
export function calcAge(birth_date) {
  if (!birth_date) return null;
  const b = new Date(birth_date);
  const n = new Date();
  const y = n.getFullYear() - b.getFullYear();
  const m = n.getMonth()    - b.getMonth();
  if (y > 0) return `${y}歳`;
  if (m > 0) return `${m}ヶ月`;
  return "生後まもなく";
}
