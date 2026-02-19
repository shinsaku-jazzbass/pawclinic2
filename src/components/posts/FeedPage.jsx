import { useState, useEffect, useCallback } from "react";
import { useAuth }    from "../../context/AuthContext";
import { apiFetch }   from "../../lib/api";
import { FEED_TABS }  from "../../lib/constants";
import PostCard        from "./PostCard";
import PostCreateCard  from "./PostCreateCard";
import LoadingDots     from "../ui/LoadingDots";

export default function FeedPage({ pets }) {
  const { user } = useAuth();
  const isDoctor = user?.role === "doctor";
  const [tab,     setTab]     = useState("public");
  const [posts,   setPosts]   = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPosts = useCallback(() => {
    setLoading(true);
    apiFetch(`/posts.php?tab=${tab}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setPosts(d.posts); })
      .finally(() => setLoading(false));
  }, [tab]);

  useEffect(() => { loadPosts(); }, [loadPosts]);

  const handleDelete = async (id) => {
    if (!confirm("削除しますか？")) return;
    await apiFetch(`/posts.php?id=${id}`, { method:"DELETE" });
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  // ドクターは public タブでは投稿作成しない（医療記録・担当医返信のみ）
  const showCreate = user && (tab !== "public" || !isDoctor);
  const defaultVis = tab === "doctor_only" ? "doctor_only" :
                     tab === "medical"     ? "medical"     : "public";

  const emptyMessages = {
    public:      { icon:"🐾", title:"まだ投稿がありません",       sub:"最初の投稿をしてみましょう！" },
    doctor_only: { icon:"🩺", title:"担当医へのメッセージはありません", sub:"ペットの気になることを先生に相談しましょう" },
    medical:     { icon:"📋", title:"診療記録はありません",        sub: isDoctor ? "担当患者の診療記録がここに表示されます" : "担当の先生が診療記録を追加するとここに表示されます" },
  };
  const empty = emptyMessages[tab];

  return (
    <div>
      {/* フィードタブ */}
      <div className="tabs" style={{ marginBottom:16 }}>
        {FEED_TABS.map((t) => (
          <button key={t.key} className={`tab ${tab===t.key?"active":""}`} onClick={() => setTab(t.key)}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* 投稿作成 */}
      {showCreate && (
        <PostCreateCard
          pets={pets}
          defaultVisibility={defaultVis}
          onCreated={(p) => setPosts((prev) => [p, ...prev])}
        />
      )}

      {/* ドクターへのヒント */}
      {isDoctor && tab === "public" && (
        <div className="alert alert-info" style={{ marginBottom:16 }}>
          <span>🩺</span>
          <div>獣医師アカウントです。「担当医へ」「診療記録」タブで患者とのやり取りができます。</div>
        </div>
      )}

      {loading ? <LoadingDots />
        : posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">{empty.icon}</div>
            <div className="empty-title">{empty.title}</div>
            <div className="empty-sub">{empty.sub}</div>
          </div>
        ) : posts.map((p) => (
          <PostCard key={p.id} post={p} currentUserId={user?.id} onDelete={handleDelete} />
        ))
      }
    </div>
  );
}
