import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../lib/api";
import { parseYouTubeId, ytThumb } from "../../lib/utils";
import { SPECIES_EMOJI, POST_TYPES, POST_TYPE_ICONS, VISIBILITY } from "../../lib/constants";
import ImageUploader from "../ui/ImageUploader";

const EMOJIS = ["🌸","🐾","❤️","🎉","💊","🌟","😊","🏃","😴","🍖","🌿","🔬"];

export default function PostCreateCard({ pets, onCreated, defaultVisibility = "public" }) {
  const { user } = useAuth();
  const isDoctor = user?.role === "doctor";

  const [content,    setContent]    = useState("");
  const [petId,      setPetId]      = useState("");
  const [postType,   setPostType]   = useState("general");
  const [tab,        setTab]        = useState("emoji");
  const [emoji,      setEmoji]      = useState("");
  const [imageUrl,   setImageUrl]   = useState(null);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [ytError,    setYtError]    = useState("");
  const [visibility, setVisibility] = useState(defaultVisibility);
  const [loading,    setLoading]    = useState(false);

  const youtubeId = parseYouTubeId(youtubeUrl);

  // doctor_only / medical はペット選択必須
  const needsPet = visibility === "doctor_only" || visibility === "medical";

  const handleYtChange = (v) => {
    setYoutubeUrl(v);
    setYtError(v && !parseYouTubeId(v) ? "有効なYouTube URLを入力してください" : "");
  };

  const submit = async () => {
    if (!content.trim()) return;
    if (needsPet && !petId) return;
    if (tab === "youtube" && youtubeUrl && !youtubeId) { setYtError("有効なYouTube URLを入力してください"); return; }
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
        visibility,
      }),
    });
    const d = await r.json();
    setLoading(false);
    if (d.success) {
      setContent(""); setEmoji(""); setImageUrl(null); setYoutubeUrl(""); setYtError("");
      onCreated?.(d.post);
    }
  };

  const visibilityOptions = [
    { key: "public",      show: true },
    { key: "doctor_only", show: true },
    { key: "medical",     show: isDoctor },
  ].filter(v => v.show);

  return (
    <div className="post-create">
      <div className="create-header">
        <div className="avatar-sm" style={{ fontSize:20 }}>
          {user?.avatar_emoji || "👤"}
          {isDoctor && <span style={{ fontSize:10, marginLeft:-8, marginTop:-8 }}>🩺</span>}
        </div>
        <div style={{ flex:1 }}>
          <textarea
            className="create-input"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              visibility === "doctor_only" ? "担当の先生へメッセージを送る..." :
              visibility === "medical"     ? "診療記録を入力..." :
              "今日のペットの様子を投稿しよう..."
            }
            rows={3} maxLength={2000}
          />
        </div>
      </div>

      <div style={{ paddingLeft:48 }}>
        {/* 公開範囲 */}
        <div style={{ display:"flex", gap:6, marginBottom:10, flexWrap:"wrap" }}>
          {visibilityOptions.map(({ key }) => {
            const v = VISIBILITY[key];
            return (
              <button
                key={key}
                className={`option-chip ${visibility === key ? "selected" : ""}`}
                onClick={() => setVisibility(key)}
                style={visibility === key ? { borderColor: v.color, color: v.color, background: "#f0faf5" } : {}}
              >
                {v.icon} {v.label}
              </button>
            );
          })}
        </div>

        {/* 担当医メッセージ・診療記録の注意 */}
        {visibility === "doctor_only" && (
          <div className="alert alert-info" style={{ padding:"6px 12px", marginBottom:8, fontSize:12 }}>
            🩺 担当の先生のみ閲覧できます。ペットを選択してください。
          </div>
        )}
        {visibility === "medical" && (
          <div className="alert" style={{ padding:"6px 12px", marginBottom:8, fontSize:12, background:"var(--lavender-light)", color:"var(--lavender)", border:"1px solid rgba(155,127,212,0.2)" }}>
            📋 診療記録は飼い主と担当医のみ閲覧できます。
          </div>
        )}

        {/* 投稿タイプ */}
        <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:10 }}>
          {Object.entries(POST_TYPES).map(([k, v]) => (
            <button key={k} className={`option-chip ${postType===k?"selected":""}`} onClick={() => setPostType(k)}>
              {POST_TYPE_ICONS[k]} {v}
            </button>
          ))}
        </div>

        {/* ペット選択 */}
        {pets.length > 0 && (
          <div style={{ marginBottom:10 }}>
            <select
              className="form-input form-select"
              style={{ maxWidth:220, padding:"8px 32px 8px 12px", borderColor: needsPet && !petId ? "var(--rose)" : undefined }}
              value={petId}
              onChange={(e) => setPetId(e.target.value)}
            >
              <option value="">{needsPet ? "⚠ ペットを選択（必須）" : "🐾 ペットを選択（任意）"}</option>
              {pets.map((p) => (
                <option key={p.id} value={p.id}>{SPECIES_EMOJI[p.species]} {p.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* メディアタブ */}
        <div style={{ display:"flex", gap:6, marginBottom:12 }}>
          {[["emoji","😊 絵文字"],["photo","📷 写真"],["youtube","▶ YouTube"]].map(([k, l]) => (
            <button key={k} className={`option-chip ${tab===k?"selected":""}`} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>

        {tab === "emoji" && (
          <div className="emoji-row" style={{ marginBottom:10 }}>
            {EMOJIS.map((e) => (
              <button key={e} className={`emoji-opt ${emoji===e?"sel":""}`} onClick={() => setEmoji(emoji===e?"":e)}>{e}</button>
            ))}
          </div>
        )}
        {tab === "photo" && (
          <div style={{ marginBottom:10 }}>
            <ImageUploader value={imageUrl} onChange={setImageUrl} type="posts" label="投稿に写真を追加" />
          </div>
        )}
        {tab === "youtube" && (
          <div style={{ marginBottom:10 }}>
            <div className="yt-input-wrap">
              <input className="form-input" value={youtubeUrl} onChange={(e) => handleYtChange(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..." style={{ paddingRight:40 }} />
              <span className="yt-indicator">{youtubeId ? "✅" : youtubeUrl ? "⚠️" : "▶"}</span>
            </div>
            {ytError && <div style={{ fontSize:12, color:"var(--rose)", marginTop:4 }}>⚠ {ytError}</div>}
            {youtubeId && (
              <div style={{ marginTop:8, borderRadius:10, overflow:"hidden", aspectRatio:"16/9", position:"relative" }}>
                <img src={ytThumb(youtubeId)} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }}
                  onError={(e) => { e.target.src = `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`; }} />
                <div className="yt-play-btn"><div className="yt-play-icon" /></div>
              </div>
            )}
          </div>
        )}

        <div className="create-footer">
          <span className="char-count">{content.length}/2000</span>
          <button
            className="btn btn-primary btn-sm" onClick={submit}
            disabled={!content.trim() || loading || (needsPet && !petId) || (tab==="youtube"&&youtubeUrl&&!youtubeId)}
          >
            {loading ? "投稿中..." : visibility === "doctor_only" ? "🩺 先生に送る" : visibility === "medical" ? "📋 診療記録を保存" : "🐾 投稿する"}
          </button>
        </div>
      </div>
    </div>
  );
}
