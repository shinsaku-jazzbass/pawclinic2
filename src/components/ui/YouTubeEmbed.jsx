import { useState } from "react";
import { ytThumb, ytEmbed } from "../../lib/utils";

export default function YouTubeEmbed({ youtubeId, title }) {
  const [playing, setPlaying] = useState(false);

  if (!youtubeId) return null;

  if (playing) {
    return (
      <div className="yt-embed-wrap">
        <iframe
          src={ytEmbed(youtubeId)}
          title={title || "YouTube"}
          allowFullScreen
          allow="autoplay; encrypted-media"
        />
      </div>
    );
  }

  return (
    <div className="yt-thumbnail-wrap" onClick={() => setPlaying(true)}>
      <img
        src={ytThumb(youtubeId)}
        alt={title || "YouTube動画"}
        onError={(e) => {
          e.target.src = `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
        }}
      />
      <div className="yt-play-btn">
        <div className="yt-play-icon" />
      </div>
      {title && <div className="yt-title-bar">{title}</div>}
    </div>
  );
}
