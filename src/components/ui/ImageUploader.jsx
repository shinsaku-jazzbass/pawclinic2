import { useState, useRef } from "react";
import { uploadImage } from "../../lib/api";

export default function ImageUploader({
  value,
  onChange,
  type      = "posts",
  label     = "写真をアップロード",
  maxSizeMB = 8,
}) {
  const [preview,   setPreview]   = useState(value || null);
  const [progress,  setProgress]  = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error,     setError]     = useState("");
  const [drag,      setDrag]      = useState(false);
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("画像ファイルを選択してください");
      return;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`${maxSizeMB}MB以下のファイルを選択してください`);
      return;
    }

    setError("");
    setUploading(true);
    setProgress(0);

    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);

    try {
      const res = await uploadImage(file, type, setProgress);
      if (res.success) {
        onChange(res.url);
      } else {
        setError(res.message || "アップロードに失敗しました");
        setPreview(value || null);
        onChange(value || null);
      }
    } catch {
      setError("アップロードに失敗しました");
      setPreview(value || null);
    }

    setUploading(false);
    setProgress(0);
  };

  const remove = () => {
    setPreview(null);
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      {error && (
        <div className="alert alert-error" style={{ marginBottom: 8, padding: "8px 12px" }}>
          ⚠ {error}
        </div>
      )}

      {preview ? (
        <div className="upload-preview">
          <img src={preview} alt="preview" />
          {uploading && (
            <div className="upload-progress">
              <div className="upload-progress-bar" style={{ width: `${progress}%` }} />
            </div>
          )}
          {!uploading && (
            <button className="upload-preview-remove" onClick={remove}>✕</button>
          )}
        </div>
      ) : (
        <div
          className={`upload-zone ${drag ? "drag" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
          onClick={() => inputRef.current?.click()}
        >
          <div className="upload-zone-icon">📷</div>
          <div className="upload-zone-text">{label}</div>
          <div className="upload-zone-sub">クリックまたはドラッグ＆ドロップ</div>
          <div className="upload-zone-sub">JPEG / PNG / GIF / WebP · 最大{maxSizeMB}MB</div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={(e) => handleFile(e.target.files[0])}
      />
    </div>
  );
}
