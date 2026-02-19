import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { apiFetch, toAbsUrl } from "../../lib/api";
import { SPECIES_EMOJI, SPECIES_LABELS } from "../../lib/constants";
import PostCard    from "../posts/PostCard";
import LoadingDots from "../ui/LoadingDots";

const USER_EMOJIS = ["👤","🌟","🌸","🎯","🦊","🐧","🦋","🌙","☀️","🍀","🎪","🦁"];

export default function ProfilePage({ pets }) {
  const { user, logout, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form,    setForm]    = useState({});
  const [posts,   setPosts]   = useState([]);
  const [tab,     setTab]     = useState("posts");

  useEffect(() => {
    apiFetch("/profile.php")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setProfile(d.user);
          setForm({ display_name: d.user.display_name, bio: d.user.bio || "", avatar_emoji: d.user.avatar_emoji || "👤" });
        }
      });
    apiFetch(`/posts.php?user_id=${user.id}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setPosts(d.posts); });
  }, [user.id]);

  const saveProfile = async () => {
    const r = await apiFetch("/profile.php", { method: "PUT", body: JSON.stringify(form) });
    const d = await r.json();
    if (d.success) {
      setProfile({ ...profile, ...d.user });
      updateUser({ ...user, ...d.user });
      setEditing(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("削除しますか？")) return;
    await apiFetch(`/posts.php?id=${id}`, { method: "DELETE" });
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  if (!profile) return <LoadingDots />;

  return (
    <div>
      {/* プロフィールヒーロー */}
      <div className="profile-hero">
        <div className="profile-avatar-lg">{profile.avatar_emoji || "👤"}</div>

        {editing ? (
          <div style={{ maxWidth: 400, margin: "0 auto" }}>
            <div className="form-group">
              <label className="form-label">アバター</label>
              <div className="emoji-row" style={{ justifyContent: "center" }}>
                {USER_EMOJIS.map((e) => (
                  <button
                    key={e}
                    className={`emoji-opt ${form.avatar_emoji === e ? "sel" : ""}`}
                    onClick={() => setForm({ ...form, avatar_emoji: e })}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <input
                className="form-input"
                value={form.display_name}
                onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                placeholder="表示名"
                style={{ textAlign: "center" }}
              />
            </div>
            <div className="form-group">
              <textarea
                className="form-input"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="自己紹介..."
                rows={3}
                style={{ resize: "vertical" }}
              />
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              <button className="btn btn-secondary" onClick={() => setEditing(false)}>キャンセル</button>
              <button className="btn btn-primary"   onClick={saveProfile}>💾 保存</button>
            </div>
          </div>
        ) : (
          <>
            <div className="profile-name">{profile.display_name || profile.username}</div>
            <div className="profile-username">@{profile.username}</div>
            {profile.bio && <p className="profile-bio">{profile.bio}</p>}
            <div className="profile-stats">
              <div style={{ textAlign: "center" }}>
                <div className="profile-stat-val">{profile.post_count || 0}</div>
                <div className="profile-stat-lbl">投稿</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div className="profile-stat-val">{profile.pet_count || 0}</div>
                <div className="profile-stat-lbl">ペット</div>
              </div>
            </div>
            <div style={{ marginTop: 16, display: "flex", gap: 8, justifyContent: "center" }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>✏️ プロフィール編集</button>
              <button className="btn btn-secondary btn-sm" onClick={logout}>🚪 ログアウト</button>
            </div>
          </>
        )}
      </div>

      {/* タブ切り替え */}
      <div className="tabs">
        <button className={`tab ${tab === "posts" ? "active" : ""}`} onClick={() => setTab("posts")}>
          📝 投稿 ({posts.length})
        </button>
        <button className={`tab ${tab === "pets" ? "active" : ""}`} onClick={() => setTab("pets")}>
          🐾 ペット ({pets.length})
        </button>
      </div>

      {/* 投稿タブ */}
      {tab === "posts" && (
        posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <div className="empty-title">まだ投稿がありません</div>
          </div>
        ) : (
          posts.map((p) => (
            <PostCard key={p.id} post={p} currentUserId={user.id} onDelete={handleDelete} />
          ))
        )
      )}

      {/* ペットタブ */}
      {tab === "pets" && (
        <div className="pet-grid">
          {pets.map((p) => {
            const photoSrc = toAbsUrl(p.photo_url);
            return (
              <div key={p.id} className="pet-card-v2">
                {photoSrc ? (
                  <img className="pet-photo" src={photoSrc} alt={p.name} loading="lazy" />
                ) : (
                  <div className="pet-photo-placeholder">
                    {p.avatar_emoji || SPECIES_EMOJI[p.species] || "🐾"}
                  </div>
                )}
                <div className="pet-card-v2-body">
                  <div className="pet-name">{p.avatar_emoji} {p.name}</div>
                  <div className="pet-breed">{p.breed || SPECIES_LABELS[p.species]}</div>
                  {p.birth_date && (
                    <div className="pet-stat-chip" style={{ margin: "8px auto 0" }}>
                      🎂 生年月日: {p.birth_date}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
