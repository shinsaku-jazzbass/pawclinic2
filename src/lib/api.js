export const API = "http://localhost:8888/pawclinic";

/** 通常のJSON fetch（Cookie付き） */
export function apiFetch(path, opts = {}) {
  return fetch(`${API}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
}

/** 画像アップロード（XHR / 進捗コールバック付き） */
export function uploadImage(file, type = "posts", onProgress) {
  const form = new FormData();
  form.append("file", file);
  form.append("type", type);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API}/upload.php`);
    xhr.withCredentials = true;
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress)
        onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try { resolve(JSON.parse(xhr.responseText)); }
      catch { reject(new Error("Parse error")); }
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send(form);
  });
}

/** サーバー相対パス → フル URL に補完 */
export function toAbsUrl(path) {
  if (!path) return null;
  return path.startsWith("http") ? path : `http://localhost:8888/${path}`;
}
