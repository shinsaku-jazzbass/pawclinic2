import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../lib/api";
import { timeAgo } from "../../lib/utils";

export default function CommentsSection({ postId, visible }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text,     setText]     = useState("");
  const [loaded,   setLoaded]   = useState(false);

  useEffect(() => {
    if (visible && !loaded) {
      apiFetch(`/comments.php?post_id=${postId}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.success) { setComments(d.comments); setLoaded(true); }
        });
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

  return (
    <div className="comments-section">
      {comments.map((c) => (
        <div key={c.id} className="comment-item">
          <div className="avatar-sm" style={{ fontSize: 16 }}>{c.avatar_emoji || "👤"}</div>
          <div className="comment-bubble">
            <div className="comment-author">{c.display_name || c.username}</div>
            <div className="comment-text">{c.content}</div>
            <div className="comment-time">{timeAgo(c.created_at)}</div>
          </div>
        </div>
      ))}

      {user && (
        <div className="comment-input-row">
          <div className="avatar-sm" style={{ fontSize: 16 }}>{user.avatar_emoji || "👤"}</div>
          <input
            className="comment-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && submit()}
            placeholder="コメントを書く..."
          />
          <button className="btn btn-sm btn-primary" onClick={submit}>送信</button>
        </div>
      )}
    </div>
  );
}
