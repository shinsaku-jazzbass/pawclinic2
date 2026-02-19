import { useState } from "react";
import { apiFetch, toAbsUrl } from "../../lib/api";
import { timeAgo } from "../../lib/utils";
import { SPECIES_EMOJI, POST_TYPES, POST_TYPE_ICONS } from "../../lib/constants";
import Lightbox      from "../ui/Lightbox";
import YouTubeEmbed  from "../ui/YouTubeEmbed";
import CommentsSection from "./CommentsSection";

export default function PostCard({ post, currentUserId, onDelete }) {
  const [showComments, setShowComments] = useState(false);
  const [liked,        setLiked]        = useState(post.liked);
  const [likesCount,   setLikesCount]   = useState(post.likes_count);
  const [lightbox,     setLightbox]     = useState(null);

  const isOwner = currentUserId && parseInt(post.user_id) === parseInt(currentUserId);
  const imgSrc  = toAbsUrl(post.image_url);

  const handleLike = async () => {
    if (!currentUserId) return;
    const prev = liked; const prevCount = likesCount;
    setLiked(!liked);
    setLikesCount(liked ? likesCount - 1 : likesCount + 1);

    const r = await apiFetch("/likes.php", {
      method: "POST",
      body: JSON.stringify({ post_id: post.id }),
    });
    const d = await r.json();
    if (!d.success) { setLiked(prev); setLikesCount(prevCount); }
    else            { setLiked(d.liked); setLikesCount(d.likes_count); }
  };

  return (
    <div className="post-card">
      {/* ヘッダー */}
      <div className="post-header">
        <div className="avatar-sm" style={{ fontSize: 20 }}>{post.user_emoji || "👤"}</div>
        <div className="post-meta">
          <div className="post-author">{post.display_name || post.username}</div>
          <div className="post-time">{timeAgo(post.created_at)}</div>
          <div style={{ marginTop: 4, display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }}>
            {post.pet_name && (
              <span className="post-pet-tag">
                {post.pet_emoji || SPECIES_EMOJI[post.pet_species] || "🐾"} {post.pet_name}
              </span>
            )}
            <span className={`post-type-badge type-${post.post_type}`}>
              {POST_TYPE_ICONS[post.post_type]} {POST_TYPES[post.post_type]}
            </span>
          </div>
        </div>
        {isOwner && (
          <button className="btn-icon" style={{ fontSize: 14 }} onClick={() => onDelete?.(post.id)}>
            🗑️
          </button>
        )}
      </div>

      {/* 絵文字（画像・動画がないとき） */}
      {post.image_emoji && !imgSrc && !post.youtube_id && (
        <div className="post-image-emoji">{post.image_emoji}</div>
      )}

      {/* テキスト */}
      <p className="post-content">{post.content}</p>

      {/* アップロード画像 */}
      {imgSrc && (
        <img
          className="post-image"
          src={imgSrc}
          alt="投稿画像"
          loading="lazy"
          onClick={() => setLightbox(imgSrc)}
        />
      )}

      {/* YouTube */}
      {post.youtube_id && (
        <YouTubeEmbed youtubeId={post.youtube_id} title={post.content?.slice(0, 60)} />
      )}

      {/* アクション */}
      <div className="post-actions">
        <button className={`action-btn ${liked ? "liked" : ""}`} onClick={handleLike}>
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
