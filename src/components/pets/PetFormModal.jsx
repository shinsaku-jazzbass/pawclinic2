import { useState, useEffect } from "react";
import { apiFetch, toAbsUrl } from "../../lib/api";
import { SPECIES_EMOJI, SPECIES_LABELS } from "../../lib/constants";
import ImageUploader from "../ui/ImageUploader";

const PET_EMOJIS = ["🐾","🐕","🐈","🐩","🐈‍⬛","🦮","🐕‍🦺","🐇","🦜","🐹","🐠","🦎","🐰","🐱","🐶"];

export default function PetFormModal({ pet, onClose, onSaved }) {
  const init = pet || {
    name:"", species:"dog", breed:"", birth_date:"",
    gender:"unknown", weight:"", color:"", notes:"", avatar_emoji:"🐾",
    photo_url:"", doctor_id:"",
  };
  const [form,    setForm]    = useState({ ...init, photo_url: init.photo_url || "", doctor_id: init.doctor_id || "" });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    apiFetch("/doctors.php").then((r) => r.json()).then((d) => {
      if (d.success) setDoctors(d.doctors);
    });
  }, []);

  const f = (k) => ({
    value: form[k] || "",
    onChange: (e) => setForm({ ...form, [k]: e.target.value }),
  });

  const submit = async () => {
    if (!form.name.trim()) { setError("名前は必須です"); return; }
    setLoading(true);
    const url    = pet ? `/pets.php?id=${pet.id}` : "/pets.php";
    const method = pet ? "PUT" : "POST";
    const r = await apiFetch(url, { method, body: JSON.stringify({
      ...form,
      doctor_id: form.doctor_id ? parseInt(form.doctor_id) : null,
    })});
    const d = await r.json();
    setLoading(false);
    if (d.success) { onSaved(d.pet); onClose(); }
    else setError(d.message);
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target===e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3 className="modal-title">{pet ? "ペット情報を編集" : "ペットを登録"}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error">⚠ {error}</div>}

          {/* 写真 */}
          <div className="form-group">
            <label className="form-label">📷 ペットの写真</label>
            <ImageUploader value={toAbsUrl(form.photo_url)} onChange={(url) => setForm({...form, photo_url: url||""})} type="pets" label="ペットの写真をアップロード" />
          </div>

          {/* アバター */}
          <div className="form-group">
            <label className="form-label">アバター絵文字</label>
            <div className="emoji-row">
              {PET_EMOJIS.map((e) => (
                <button key={e} className={`emoji-opt ${form.avatar_emoji===e?"sel":""}`}
                  onClick={() => setForm({...form, avatar_emoji:e})}>{e}</button>
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">名前 *</label>
              <input className="form-input" {...f("name")} placeholder="ハナ" />
            </div>
            <div className="form-group">
              <label className="form-label">種類</label>
              <select className="form-input form-select" {...f("species")}>
                {Object.entries(SPECIES_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{SPECIES_EMOJI[k]} {v}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">品種</label>
              <input className="form-input" {...f("breed")} placeholder="柴犬" />
            </div>
            <div className="form-group">
              <label className="form-label">性別</label>
              <select className="form-input form-select" {...f("gender")}>
                <option value="unknown">不明</option>
                <option value="male">オス</option>
                <option value="female">メス</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">生年月日</label>
              <input className="form-input" type="date" {...f("birth_date")} />
            </div>
            <div className="form-group">
              <label className="form-label">体重 (kg)</label>
              <input className="form-input" type="number" step="0.1" {...f("weight")} placeholder="5.0" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">毛色・外見</label>
            <input className="form-input" {...f("color")} placeholder="赤毛" />
          </div>
          <div className="form-group">
            <label className="form-label">メモ</label>
            <textarea className="form-input" {...f("notes")} rows={3} style={{ resize:"vertical" }} placeholder="アレルギー、持病など..." />
          </div>

          {/* 担当ドクター選択 */}
          <div className="form-group">
            <label className="form-label">🩺 担当ドクター</label>
            <select className="form-input form-select" {...f("doctor_id")}>
              <option value="">担当医を選択（任意）</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  Dr. {d.display_name || d.username}
                  {d.specialty    ? ` / ${d.specialty}`    : ""}
                  {d.clinic_name  ? ` ・ ${d.clinic_name}` : ""}
                </option>
              ))}
            </select>
            {doctors.length === 0 && (
              <div style={{ fontSize:12, color:"var(--text3)", marginTop:4 }}>
                登録済みの獣医師がいません
              </div>
            )}
          </div>

          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <button className="btn btn-secondary" onClick={onClose}>キャンセル</button>
            <button className="btn btn-primary" onClick={submit} disabled={loading}>
              {loading ? "保存中..." : "💾 保存"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
