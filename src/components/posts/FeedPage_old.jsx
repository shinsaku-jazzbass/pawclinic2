import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../lib/api";
import PostCard       from "./PostCard";
import PostCreateCard from "./PostCreateCard";
import LoadingDots    from "../ui/LoadingDots";

export default function FeedPage({ pets }) {
  const { user } = useAuth();
  const [posts,   setPosts]   = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPosts = useCallback(() => {
    setLoading(true);
    apiFetch("/posts.php")
      .then((r) => r.json())
      .then((d) => { if (d.success) setPosts(d.posts); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadPosts(); }, [loadPosts]);

  const handleDelete = async (id) => {
    if (!confirm("削除しますか？")) return;
    await apiFetch(`/posts.php?id=${id}`, { method: "DELETE" });
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div>
      {user && (
        <PostCreateCard pets={pets} onCreated={(p) => setPosts((prev) => [p, ...prev])} />
      )}

      {loading ? (
        <LoadingDots />
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🐾</div>
          <div className="empty-title">まだ投稿がありません</div>
          <div className="empty-sub">最初の投稿をしてみましょう！</div>
        </div>
      ) : (
        posts.map((p) => (
          <PostCard key={p.id} post={p} currentUserId={user?.id} onDelete={handleDelete} />
        ))
      )}
    </div>
  );
}
