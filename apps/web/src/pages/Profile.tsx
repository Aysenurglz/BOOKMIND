
import { useRef, useState, type FormEvent, type ChangeEvent } from "react";
import {
  UserRound,
  Mail,
  BookOpen,
  Clock3,
  Target,
  Save,
  Pencil,
  Check,
  LogOut,
  Camera,
  Trash2,
} from "lucide-react";

import { useAuth } from "../contexts/AuthContext";
import { useLibrary } from "../contexts/LibraryContext";
import "./Profile.css";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const { library } = useLibrary();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const goalStorageKey = `bookmind-reading-goal-${user?.id ?? "guest"}`;

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [readingGoal, setReadingGoal] = useState(() => {
    const savedGoal = localStorage.getItem(goalStorageKey);
    return savedGoal ? Number(savedGoal) : 30;
  });
  const [saved, setSaved] = useState(false);
  const [imageError, setImageError] = useState("");

  const completedBooks = library.filter(
    (item) => item.status === "completed",
  ).length;

  const readingBooks = library.filter(
    (item) => item.status === "reading",
  ).length;

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName || !user) return;

    updateUser({ name: trimmedName });
    setName(trimmedName);
    setIsEditing(false);
    setSaved(true);

    window.setTimeout(() => setSaved(false), 2500);
  };

  const handleGoalChange = (value: number) => {
    setReadingGoal(value);
    localStorage.setItem(goalStorageKey, String(value));
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    setImageError("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Lütfen geçerli bir görsel dosyası seç.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageError("Fotoğraf boyutu en fazla 2 MB olabilir.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateUser({ profileImage: reader.result });
      }
    };

    reader.onerror = () => {
      setImageError("Fotoğraf yüklenirken bir hata oluştu.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleRemoveImage = () => {
    updateUser({ profileImage: null });
    setImageError("");
  };

  const handleLogout = () => {
    const confirmed = window.confirm(
      "BookMind hesabından çıkış yapmak istediğine emin misin?",
    );

    if (confirmed) {
      logout();
    }
  };

  return (
    <div className="profile-page">
      <section className="profile-welcome">
        <div>
          <span className="profile-eyebrow">KİŞİSEL ALANIN</span>
          <h2>Merhaba, {user?.name.split(" ")[0]}!</h2>
          <p>
            Kitap yolculuğunu, hedeflerini ve gelişimini buradan takip et.
          </p>
        </div>

        <div className="profile-welcome-icon">
          <BookOpen size={34} />
        </div>
      </section>

      <section className="profile-stats">
        <article className="profile-stat-card">
          <div className="profile-stat-icon green">
            <BookOpen size={20} />
          </div>
          <span>Kitaplığım</span>
          <strong>{library.length}</strong>
          <small>Toplam kitap</small>
        </article>

        <article className="profile-stat-card">
          <div className="profile-stat-icon gold">
            <Check size={20} />
          </div>
          <span>Tamamlanan</span>
          <strong>{completedBooks}</strong>
          <small>Bitirdiğin kitap</small>
        </article>

        <article className="profile-stat-card">
          <div className="profile-stat-icon blue">
            <BookOpen size={20} />
          </div>
          <span>Okuyorum</span>
          <strong>{readingBooks}</strong>
          <small>Devam eden kitap</small>
        </article>

        <article className="profile-stat-card">
          <div className="profile-stat-icon purple">
            <Target size={20} />
          </div>
          <span>Günlük hedef</span>
          <strong>{readingGoal}</strong>
          <small>Dakika / gün</small>
        </article>
      </section>

      <div className="profile-content">
        <section className="profile-panel profile-account">
          <div className="profile-panel-heading">
            <div>
              <span className="profile-eyebrow">HESAP BİLGİLERİ</span>
              <h3>Profilim</h3>
            </div>

            <button
              className="profile-edit-button"
              type="button"
              onClick={() => {
                setIsEditing((current) => !current);
                setName(user?.name ?? "");
                setSaved(false);
              }}
            >
              <Pencil size={15} />
              {isEditing ? "Vazgeç" : "Düzenle"}
            </button>
          </div>

          <div className="profile-avatar-area">
            <div className="profile-avatar">
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt="Profil fotoğrafı"
                  className="profile-avatar-image"
                />
              ) : (
                <UserRound size={34} />
              )}
            </div>

            <div className="profile-avatar-info">
              <strong>{user?.name}</strong>
              <span>BookMind okuyucusu</span>

              <div className="profile-photo-actions">
                <button
                  type="button"
                  className="profile-photo-button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera size={14} />
                  {user?.profileImage ? "Fotoğrafı değiştir" : "Fotoğraf yükle"}
                </button>

                {user?.profileImage && (
                  <button
                    type="button"
                    className="profile-photo-remove"
                    onClick={handleRemoveImage}
                    aria-label="Profil fotoğrafını kaldır"
                  >
                    <Trash2 size={14} />
                    Kaldır
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleImageChange}
              />

              {imageError && (
                <p className="profile-error">{imageError}</p>
              )}
            </div>
          </div>

          <form className="profile-form" onSubmit={handleSave}>
            <label htmlFor="profile-name">Ad soyad</label>
            <div className="profile-input-wrapper">
              <UserRound size={18} />
              <input
                id="profile-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={!isEditing}
                required
                minLength={2}
              />
            </div>

            <label htmlFor="profile-email">E-posta adresi</label>
            <div className="profile-input-wrapper">
              <Mail size={18} />
              <input
                id="profile-email"
                value={user?.email ?? ""}
                disabled
                readOnly
              />
            </div>

            {isEditing && (
              <button className="profile-save-button" type="submit">
                <Save size={17} />
                Değişiklikleri Kaydet
              </button>
            )}

            {saved && (
              <p className="profile-success">
                Profil bilgilerin başarıyla güncellendi.
              </p>
            )}
          </form>
        </section>

        <section className="profile-panel profile-goals">
          <div className="profile-panel-heading">
            <div>
              <span className="profile-eyebrow">OKUMA ALIŞKANLIĞI</span>
              <h3>Okuma hedefim</h3>
            </div>
            <Target size={23} />
          </div>

          <div className="profile-goal-value">
            <strong>{readingGoal}</strong>
            <span>dakika / gün</span>
          </div>

          <p>
            Her gün kendine ayırdığın küçük bir okuma zamanı büyük bir
            alışkanlığa dönüşebilir.
          </p>

          <label htmlFor="reading-goal">
            Günlük okuma hedefini belirle
          </label>

          <select
            id="reading-goal"
            value={readingGoal}
            onChange={(event) =>
              handleGoalChange(Number(event.target.value))
            }
          >
            <option value={15}>15 dakika</option>
            <option value={30}>30 dakika</option>
            <option value={45}>45 dakika</option>
            <option value={60}>60 dakika</option>
            <option value={90}>90 dakika</option>
            <option value={120}>120 dakika</option>
          </select>
        </section>
      </div>

      <section className="profile-note">
        <div className="profile-note-icon">
          <Clock3 size={22} />
        </div>
        <div>
          <strong>Her gün biraz daha fazla oku.</strong>
          <p>
            Okuma hedeflerini takip et, kitaplığını büyüt ve kendi
            gelişimini keşfet.
          </p>
        </div>
      </section>

      <section className="profile-logout-section">
        <div>
          <strong>Oturum İşlemleri</strong>
          <p>
            BookMind hesabından güvenli şekilde çıkış yapabilirsin.
          </p>
        </div>

        <button
          type="button"
          className="profile-logout-button"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          Çıkış Yap
        </button>
      </section>
    </div>
  );
}
