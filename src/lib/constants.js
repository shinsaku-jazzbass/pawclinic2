export const SPECIES_EMOJI = {
  dog: "🐕", cat: "🐈", rabbit: "🐇", bird: "🦜",
  hamster: "🐹", reptile: "🦎", fish: "🐠", other: "🐾",
};

export const SPECIES_LABELS = {
  dog: "犬", cat: "猫", rabbit: "うさぎ", bird: "鳥",
  hamster: "ハムスター", reptile: "爬虫類", fish: "魚", other: "その他",
};

export const APPT_TYPES = {
  checkup: "健診", vaccination: "ワクチン", surgery: "手術",
  dental: "歯科", grooming: "グルーミング", emergency: "緊急",
  followup: "再診", other: "その他",
};

export const APPT_TYPE_ICONS = {
  checkup: "🩺", vaccination: "💉", surgery: "🏥", dental: "🦷",
  grooming: "✂️", emergency: "🚨", followup: "📋", other: "📝",
};

export const POST_TYPES = {
  general: "一般", health: "健康", diary: "日記", question: "質問", milestone: "記念",
};

export const POST_TYPE_ICONS = {
  general: "📝", health: "💊", diary: "📖", question: "❓", milestone: "🎉",
};

export const NAV_ITEMS = [
  { key: "feed",     icon: "🏠", label: "タイムライン" },
  { key: "pets",     icon: "🐾", label: "ペット" },
  { key: "schedule", icon: "📅", label: "スケジュール" },
  { key: "profile",  icon: "👤", label: "マイページ" },
];

export const PAGE_TITLES = {
  feed: "タイムライン", pets: "ペット管理",
  schedule: "来院スケジュール", profile: "マイページ",
};

// 投稿公開範囲
export const VISIBILITY = {
  public:      { label: '全体公開',     icon: '🌐', color: 'var(--mint2)' },
  doctor_only: { label: '担当医へ',     icon: '🩺', color: 'var(--sky)' },
  medical:     { label: '診療記録',     icon: '📋', color: 'var(--lavender)' },
};

// フィードタブ
export const FEED_TABS = [
  { key: 'public',      label: 'タイムライン', icon: '🏠' },
  { key: 'doctor_only', label: '担当医へ',     icon: '🩺' },
  { key: 'medical',     label: '診療記録',     icon: '📋' },
];
