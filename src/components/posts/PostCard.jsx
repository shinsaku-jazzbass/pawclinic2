import { useState } from "react";
import { apiFetch, toAbsUrl } from "../../lib/api";
import { timeAgo } from "../../lib/utils";
import { SPECIES_EMOJI, POST_TYPES, POST_TYPE_ICONS, VISIBILITY } from "../../lib/constants";
import Lightbox        from "../ui/Lightbox";
import YouTubeEmbed    from "../ui/YouTubeEmbed";
import CommentsSection from "./CommentsSection";

export default function PostCard({ post, currentUserId, onDelete }) {
  const [showComments, setShowComments] = useState(false);
  const [liked,        setLiked]        = useState(post.liked);
  const [likesCount,   setLikesCount]   = useState(post.likes_count);
  const [lightbox,     setLightbox]     = useState(null);

  const isOwner = currentUserId && parseInt(post.user_id) === parseInt(currentUserId);
  const imgSrc  = toAbsUrl(post.image_url);
  const vis     = VISIBILITY[post.visibility] || VISIBILITY.public;

  const handleLike = async () => {
    if (!currentUserId) return;
    const prev = liked; const prevCount = likesCount;
    setLiked(!liked); setLikesCount(liked ? likesCount - 1 : likesCount + 1);
    const r = await apiFetch("/likes.php", { method:"POST", body:JSON.stringify({ post_id:post.id }) });
    const d = await r.json();
    if (!d.success) { setLiked(prev); setLikesCount(prevCount); }
    else            { setLiked(d.liked); setLikesCount(d.likes_count); }
  };

  // 公開範囲バッジのスタイル
  const visBadgeStyle = {
    display:"inline-flex", alignItems:"center", gap:3,
    fontSize:11, fontWeight:700, padding:"2px 8px", borderRadius:20,
    background: post.visibility === "doctor_only" ? "var(--sky-light)"      :
                post.visibility === "medical"     ? "var(--lavender-light)" : "var(--cream2)",
    color:      post.visibility === "doctor_only" ? "var(--sky)"            :
                post.visibility === "medical"     ? "var(--lavender)"       : "var(--text3)",
  };

  return (
    <div className="post-card" style={{
      borderLeft: post.visibility === "doctor_only" ? "3px solid var(--sky)"      :
                  post.visibility === "medical"     ? "3px solid var(--lavender)" : undefined
    }}>
      {/* ヘッダー */}
      <div className="post-header">
        <div style={{ position:"relative", display:"inline-block" }}>
          <div className="avatar-sm" style={{ fontSize:20 }}>{post.user_emoji || "👤"}</div>
          {post.user_role === "doctor" && (
            <span style={{ position:"absolute", bottom:-2, right:-4, fontSize:12 }}>🩺</span>
          )}
        </div>
        <div className="post-meta">
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            <div className="post-author">{post.display_name || post.username}</div>
            {post.user_role === "doctor" && (
              <span style={{ fontSize:11, color:"var(--sky)", fontWeight:700 }}>Dr.</span>
            )}
          </div>
          <div className="post-time">{timeAgo(post.created_at)}</div>
          <div style={{ marginTop:4, display:"flex", gap:4, flexWrap:"wrap", alignItems:"center" }}>
            {post.pet_name && (
              <span className="post-pet-tag">
                {post.pet_emoji || SPECIES_EMOJI[post.pet_species] || "🐾"} {post.pet_name}
              </span>
            )}
            <span className={`post-type-badge type-${post.post_type}`}>
              {POST_TYPE_ICONS[post.post_type]} {POST_TYPES[post.post_type]}
            </span>
            {post.visibility !== "public" && (
              <span style={visBadgeStyle}>{vis.icon} {vis.label}</span>
            )}
          </div>
        </div>
        {isOwner && (
          <button className="btn-icon" style={{ fontSize:14 }} onClick={() => onDelete?.(post.id)}>🗑️</button>
        )}
      </div>

      {post.image_emoji && !imgSrc && !post.youtube_id && (
        <div className="post-image-emoji">{post.image_emoji}</div>
      )}
      <p className="post-content">{post.content}</p>
      {imgSrc && (
        <img className="post-image" src={imgSrc} alt="投稿画像" loading="lazy"
          onClick={() => setLightbox(imgSrc)} />
      )}
      {post.youtube_id && (
        <YouTubeEmbed youtubeId={post.youtube_id} title={post.content?.slice(0, 60)} />
      )}

      <div className="post-actions">
        <button className={`action-btn ${liked?"liked":""}`} onClick={handleLike}>
          <span className="icon">{liked ? "❤️" : "🤍"}</span>{likesCount}
        </button>
        <button className="action-btn" onClick={() => setShowComments(!showComments)}>
          <span className="icon">💬</span>{post.comment_count || 0}
        </button>
        {imgSrc && (
          <button className="action-btn" onClick={() => setLightbox(imgSrc)}>
            <span className="icon">🔍</span>拡大
          </button>
        )}
      </div>

      <CommentsSection postId={post.id} visible={showComments} />
      {lightbox && <Lightbox src={lightbox} onClose={() => setLightbox(null)} />}
    </div>
  );
}
