import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../lib/api";
import { timeAgo } from "../../lib/utils";

export default function CommentsSection({ postId, visible }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text,     setText]     = useState("");
  const [loaded,   setLoaded]   = useState(false);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    if (visible && !loaded) {
      apiFetch(`/comments.php?post_id=${postId}`)
        .then((r) => r.json())
        .then((d) => { if (d.success) { setComments(d.comments); setLoaded(true); } });
    }
  }, [visible, loaded, postId]);

  if (!visible) return null;

  const submit = async () => {
    if (!text.trim()) return;
    const r = await apiFetch("/comments.php", {
      method: "POST",
      body: JSON.stringify({ post_id: postId, content: text }),
    });
    const d = await r.json();
    if (d.success) { setComments([...comments, d.comment]); setText(""); }
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    const r = await apiFetch(`/comments.php?id=${id}`, { method: "DELETE" });
    const d = await r.json();
    if (d.success) setComments(comments.filter((c) => c.id !== id));
    setDeleting(null);
  };

  const isDoctor = (c) => c.role === "doctor";

  return (
    <div className="comments-section">
      {comments.length === 0 && (
        <div style={{ fontSize: 12, color: "var(--text3)", padding: "4px 0 8px", textAlign: "center" }}>
          まだコメントがありません
        </div>
      )}

      {comments.map((c) => (
        <div key={c.id} className={`comment-item ${isDoctor(c) ? "comment-doctor" : ""}`}>
          {/* アバター */}
          <div style={{ position: "relative", flexShrink: 0 }}>
            <div className="avatar-sm" style={{ fontSize: 16 }}>{c.avatar_emoji || "👤"}</div>
            {isDoctor(c) && (
              <span style={{
                position: "absolute", bottom: -2, right: -4,
                fontSize: 10, lineHeight: 1,
              }}>🩺</span>
            )}
          </div>

          {/* バブル */}
          <div className="comment-bubble" style={{
            background: isDoctor(c) ? "var(--sky-light, #e8f4fd)" : undefined,
            borderLeft:  isDoctor(c) ? "3px solid var(--sky, #5baddc)" : undefined,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
              <span className="comment-author">{c.display_name || c.username}</span>
              {isDoctor(c) && (
                <span style={{
                  fontSize: 10, fontWeight: 800, color: "var(--sky, #5baddc)",
                  background: "white", padding: "1px 6px", borderRadius: 20,
                  border: "1px solid var(--sky, #5baddc)",
                }}>Dr.</span>
              )}
            </div>
            <div className="comment-text">{c.content}</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 2 }}>
              <div className="comment-time">{timeAgo(c.created_at)}</div>
              {user && parseInt(c.user_id) === parseInt(user.id) && (
                <button
                  onClick={() => handleDelete(c.id)}
                  disabled={deleting === c.id}
                  style={{
                    background: "none", border: "none", cursor: "pointer",
                    fontSize: 11, color: "var(--text3)", padding: "0 4px",
                    opacity: deleting === c.id ? 0.4 : 1,
                  }}
                >
                  {deleting === c.id ? "…" : "✕"}
                </button>
              )}
            </div>
          </div>
        </div>
      ))}

      {/* 入力欄 */}
      {user && (
        <div className="comment-input-row">
          <div style={{ position: "relative", flexShrink: 0 }}>
            <div className="avatar-sm" style={{ fontSize: 16 }}>{user.avatar_emoji || "👤"}</div>
            {user.role === "doctor" && (
              <span style={{ position: "absolute", bottom: -2, right: -4, fontSize: 10 }}>🩺</span>
            )}
          </div>
          <input
            className="comment-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && submit()}
            placeholder={user.role === "doctor" ? "診察コメントを入力..." : "コメントを書く..."}
            maxLength={1000}
          />
          <button className="btn btn-sm btn-primary" onClick={submit} disabled={!text.trim()}>
            {user.role === "doctor" ? "🩺 返信" : "送信"}
          </button>
        </div>
      )}
    </div>
  );
}
