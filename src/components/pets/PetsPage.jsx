import { useState } from "react";
import { apiFetch, toAbsUrl } from "../../lib/api";
import { SPECIES_EMOJI, SPECIES_LABELS } from "../../lib/constants";
import { calcAge } from "../../lib/utils";
import PetFormModal from "./PetFormModal";
import Lightbox     from "../ui/Lightbox";

export default function PetsPage({ pets, setPets }) {
  const [modal,    setModal]    = useState(null); // null | "add" | pet obj
  const [lightbox, setLightbox] = useState(null);

  const handleDelete = async (id) => {
    if (!confirm("このペットを削除しますか？\n関連する投稿や予約も削除されます。")) return;
    const r = await apiFetch(`/pets.php?id=${id}`, { method: "DELETE" });
    const d = await r.json();
    if (d.success) setPets((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSaved = (pet) => {
    setPets((prev) =>
      prev.find((p) => p.id === pet.id)
        ? prev.map((p) => (p.id === pet.id ? pet : p))
        : [...prev, pet]
    );
  };

  return (
    <div>
      {/* ヘッダー */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ fontFamily: "var(--font-head)", fontSize: 16, fontWeight: 800, color: "var(--text2)" }}>
          登録中のペット {pets.length}匹
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setModal("add")}>
          + ペットを追加
        </button>
      </div>

      {/* 空状態 */}
      {pets.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🐾</div>
          <div className="empty-title">ペットが登録されていません</div>
          <div className="empty-sub">ペットを登録して、日々のケア記録を始めましょう！</div>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setModal("add")}>
            🐾 ペットを登録する
          </button>
        </div>
      ) : (
        <div className="pet-grid">
          {pets.map((p) => {
            const photoSrc = toAbsUrl(p.photo_url);
            return (
              <div key={p.id} className="pet-card-v2">
                {/* 写真 or 絵文字プレースホルダー */}
                {photoSrc ? (
                  <img
                    className="pet-photo"
                    src={photoSrc}
                    alt={p.name}
                    loading="lazy"
                    style={{ cursor: "pointer" }}
                    onClick={() => setLightbox(photoSrc)}
                  />
                ) : (
                  <div className="pet-photo-placeholder">
                    {p.avatar_emoji || SPECIES_EMOJI[p.species] || "🐾"}
                  </div>
                )}

                <div className="pet-card-v2-body">
                  <div className="pet-name">{p.avatar_emoji} {p.name}</div>
                  <div className="pet-breed">{p.breed || SPECIES_LABELS[p.species]}</div>
                  <div className="pet-stats">
                    {p.birth_date && <span className="pet-stat-chip">🎂 {calcAge(p.birth_date)}</span>}
                    {p.weight     && <span className="pet-stat-chip">⚖️ {p.weight}kg</span>}
                    {p.gender !== "unknown" && (
                      <span className="pet-stat-chip">{p.gender === "male" ? "♂ オス" : "♀ メス"}</span>
                    )}
                  </div>
                  {p.notes && (
                    <p style={{ fontSize: 12, color: "var(--text3)", marginTop: 8, textAlign: "left", lineHeight: 1.5 }}>
                      {p.notes}
                    </p>
                  )}
                  <div style={{ display: "flex", gap: 6, marginTop: 12, justifyContent: "center" }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => setModal(p)}>✏️ 編集</button>
                    <button className="btn btn-danger   btn-sm" onClick={() => handleDelete(p.id)}>🗑️</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* モーダル / ライトボックス */}
      {modal && (
        <PetFormModal
          pet={modal === "add" ? null : modal}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
      {lightbox && <Lightbox src={lightbox} onClose={() => setLightbox(null)} />}
    </div>
  );
}
