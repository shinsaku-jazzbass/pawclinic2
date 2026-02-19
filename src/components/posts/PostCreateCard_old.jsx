import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../lib/api";
import { parseYouTubeId, ytThumb } from "../../lib/utils";
import { SPECIES_EMOJI, POST_TYPES, POST_TYPE_ICONS } from "../../lib/constants";
import ImageUploader from "../ui/ImageUploader";

const EMOJIS = ["🌸","🐾","❤️","🎉","💊","🌟","😊","🏃","😴","🍖","🌿","🔬"];

export default function PostCreateCard({ pets, onCreated }) {
  const { user } = useAuth();
  const [content,    setContent]    = useState("");
  const [petId,      setPetId]      = useState("");
  const [postType,   setPostType]   = useState("general");
  const [tab,        setTab]        = useState("emoji"); // "emoji" | "photo" | "youtube"
  const [emoji,      setEmoji]      = useState("");
  const [imageUrl,   setImageUrl]   = useState(null);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [ytError,    setYtError]    = useState("");
  const [loading,    setLoading]    = useState(false);

  const youtubeId = parseYouTubeId(youtubeUrl);

  const handleYtChange = (v) => {
    setYoutubeUrl(v);
    setYtError(v && !parseYouTubeId(v) ? "有効なYouTube URLを入力してください" : "");
  };

  const submit = async () => {
    if (!content.trim()) return;
    if (tab === "youtube" && youtubeUrl && !youtubeId) {
      setYtError("有効なYouTube URLを入力してください");
      return;
    }
    setLoading(true);
    const r = await apiFetch("/posts.php", {
      method: "POST",
      body: JSON.stringify({
        content,
        pet_id:      petId || null,
        post_type:   postType,
        image_emoji: tab === "emoji"   ? emoji      || null : null,
        image_url:   tab === "photo"   ? imageUrl   || null : null,
        youtube_url: tab === "youtube" ? youtubeUrl || null : null,
      }),
    });
    const d = await r.json();
    setLoading(false);
    if (d.success) {
      setContent(""); setEmoji(""); setImageUrl(null); setYoutubeUrl(""); setYtError("");
      onCreated?.(d.post);
    }
  };

  return (
    <div className="post-create">
      {/* テキスト入力 */}
      <div className="create-header">
        <div className="avatar-sm" style={{ fontSize: 20 }}>{user?.avatar_emoji || "👤"}</div>
        <div style={{ flex: 1 }}>
          <textarea
            className="create-input"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="今日のペットの様子を投稿しよう..."
            rows={3}
            maxLength={2000}
          />
        </div>
      </div>

      <div style={{ paddingLeft: 48 }}>
        {/* 投稿タイプ */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
          {Object.entries(POST_TYPES).map(([k, v]) => (
            <button
              key={k}
              className={`option-chip ${postType === k ? "selected" : ""}`}
              onClick={() => setPostType(k)}
            >
              {POST_TYPE_ICONS[k]} {v}
            </button>
          ))}
        </div>

        {/* ペット選択 */}
        {pets.length > 0 && (
          <div style={{ marginBottom: 10 }}>
            <select
              className="form-input form-select"
              style={{ maxWidth: 220, padding: "8px 32px 8px 12px" }}
              value={petId}
              onChange={(e) => setPetId(e.target.value)}
            >
              <option value="">🐾 ペットを選択（任意）</option>
              {pets.map((p) => (
                <option key={p.id} value={p.id}>{SPECIES_EMOJI[p.species]} {p.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* メディアタブ切り替え */}
        <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
          {[["emoji","😊 絵文字"], ["photo","📷 写真"], ["youtube","▶ YouTube"]].map(([k, l]) => (
            <button key={k} className={`option-chip ${tab === k ? "selected" : ""}`} onClick={() => setTab(k)}>
              {l}
            </button>
          ))}
        </div>

        {/* 絵文字タブ */}
        {tab === "emoji" && (
          <div className="emoji-row" style={{ marginBottom: 10 }}>
            {EMOJIS.map((e) => (
              <button
                key={e}
                className={`emoji-opt ${emoji === e ? "sel" : ""}`}
                onClick={() => setEmoji(emoji === e ? "" : e)}
              >
                {e}
              </button>
            ))}
          </div>
        )}

        {/* 写真タブ */}
        {tab === "photo" && (
          <div style={{ marginBottom: 10 }}>
            <ImageUploader value={imageUrl} onChange={setImageUrl} type="posts" label="投稿に写真を追加" />
          </div>
        )}

        {/* YouTubeタブ */}
        {tab === "youtube" && (
          <div style={{ marginBottom: 10 }}>
            <div className="yt-input-wrap">
              <input
                className="form-input"
                value={youtubeUrl}
                onChange={(e) => handleYtChange(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                style={{ paddingRight: 40 }}
              />
              <span className="yt-indicator">
                {youtubeId ? "✅" : youtubeUrl ? "⚠️" : "▶"}
              </span>
            </div>
            {ytError && (
              <div style={{ fontSize: 12, color: "var(--rose)", marginTop: 4 }}>⚠ {ytError}</div>
            )}
            {youtubeId && (
              <div style={{ marginTop: 8, borderRadius: 10, overflow: "hidden", aspectRatio: "16/9", position: "relative" }}>
                <img
                  src={ytThumb(youtubeId)}
                  alt=""
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  onError={(e) => { e.target.src = `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`; }}
                />
                <div className="yt-play-btn"><div className="yt-play-icon" /></div>
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "8px 12px", background: "linear-gradient(transparent,rgba(0,0,0,0.7))", color: "white", fontSize: 12 }}>
                  プレビュー（クリックで再生）
                </div>
              </div>
            )}
          </div>
        )}

        {/* フッター */}
        <div className="create-footer">
          <span className="char-count">{content.length}/2000</span>
          <button
            className="btn btn-primary btn-sm"
            onClick={submit}
            disabled={!content.trim() || loading || (tab === "youtube" && youtubeUrl && !youtubeId)}
          >
            {loading ? "投稿中..." : "🐾 投稿する"}
          </button>
        </div>
      </div>
    </div>
  );
}
