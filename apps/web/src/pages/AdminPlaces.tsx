
import { useEffect, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  MapPin,
  Store,
  Library,
  BookOpen,
  X,
  Power,
} from "lucide-react";

import type {
  MapPlace,
  MapPlaceCategory,
  CreateMapPlace,
} from "../types/mapPlace";

import {
  getMapPlaces,
  createMapPlace,
  updateMapPlace,
  setMapPlaceStatus,
  deleteMapPlace,
} from "../services/mapPlaceService";

import "./AdminPlaces.css";

const emptyForm: CreateMapPlace = {
  name: "",
  category: "bookstore",
  description: "",
  address: "",
  phone: null,
  website: null,
  openingHours: null,
  latitude: null,
  longitude: null,
  isActive: true,
};

const categoryOptions: {
  id: MapPlaceCategory;
  label: string;
}[] = [
  { id: "bookstore", label: "Kitapçı" },
  { id: "secondhand", label: "Sahaf" },
  { id: "library", label: "Kütüphane" },
];

function AdminPlaces() {
  const [places, setPlaces] = useState<MapPlace[]>([]);
  const [form, setForm] = useState<CreateMapPlace>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [message, setMessage] = useState("");

  const loadPlaces = () => {
    setPlaces(getMapPlaces());
  };

  useEffect(() => {
    loadPlaces();
  }, []);

  const filteredPlaces = places.filter((place) => {
    const normalizedSearch = search.trim().toLocaleLowerCase("tr");

    const matchesSearch =
      place.name.toLocaleLowerCase("tr").includes(normalizedSearch) ||
      place.address.toLocaleLowerCase("tr").includes(normalizedSearch);

    const matchesCategory =
      categoryFilter === "all" || place.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const activeCount = places.filter((place) => place.isActive).length;
  const inactiveCount = places.length - activeCount;

  const updateField = <K extends keyof CreateMapPlace>(
    field: K,
    value: CreateMapPlace[K],
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const openNewForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setIsFormOpen(true);
    setMessage("");
  };

  const openEditForm = (place: MapPlace) => {
    setEditingId(place.id);

    setForm({
      name: place.name,
      category: place.category,
      description: place.description,
      address: place.address,
      phone: place.phone,
      website: place.website,
      openingHours: place.openingHours,
      latitude: place.latitude,
      longitude: place.longitude,
      isActive: place.isActive,
    });

    setIsFormOpen(true);
    setMessage("");
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim() || !form.address.trim()) {
      setMessage("Mekân adı ve adres alanları zorunludur.");
      return;
    }

    if ((form.latitude === null) !== (form.longitude === null)) {
      setMessage("Enlem ve boylam birlikte girilmelidir.");
      return;
    }

    if (
      form.latitude !== null &&
      (form.latitude < -90 || form.latitude > 90)
    ) {
      setMessage("Geçerli bir enlem değeri gir.");
      return;
    }

    if (
      form.longitude !== null &&
      (form.longitude < -180 || form.longitude > 180)
    ) {
      setMessage("Geçerli bir boylam değeri gir.");
      return;
    }

    const normalizedForm: CreateMapPlace = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      address: form.address.trim(),
      phone: form.phone?.trim() || null,
      website: form.website?.trim() || null,
      openingHours: form.openingHours?.trim() || null,
    };

    if (editingId) {
      updateMapPlace(editingId, normalizedForm);
      setMessage("Mekân bilgileri güncellendi.");
    } else {
      createMapPlace(normalizedForm);
      setMessage("Yeni mekân başarıyla eklendi.");
    }

    loadPlaces();
    closeForm();
  };

  const handleStatusChange = (place: MapPlace) => {
    setMapPlaceStatus(place.id, !place.isActive);
    loadPlaces();
  };

  const handleDelete = (place: MapPlace) => {
    const confirmed = window.confirm(
      `"${place.name}" kaydını kalıcı olarak silmek istiyor musun?`,
    );

    if (!confirmed) return;

    deleteMapPlace(place.id);
    loadPlaces();
    setMessage("Mekân kaydı silindi.");
  };

  const getCategoryIcon = (category: MapPlaceCategory) => {
    if (category === "bookstore") return <Store size={18} />;
    if (category === "library") return <Library size={18} />;
    return <BookOpen size={18} />;
  };

  const getCategoryLabel = (category: MapPlaceCategory) => {
    return categoryOptions.find((option) => option.id === category)?.label;
  };

  return (
    <div className="admin-places-page">
      <section className="admin-places-header">
        <div>
          <span className="admin-places-eyebrow">YÖNETİM PANELİ</span>
          <h2>Mekân Yönetimi</h2>
          <p>
            Kitap Haritası'nda gösterilecek mekânları buradan yönet.
          </p>
        </div>

        <button
          type="button"
          className="admin-add-button"
          onClick={openNewForm}
        >
          <Plus size={17} />
          Yeni Mekân Ekle
        </button>
      </section>

      <section className="admin-places-stats">
        <div className="admin-stat-card">
          <h3>Toplam Mekân</h3>
          <strong>{places.length}</strong>
        </div>

        <div className="admin-stat-card">
          <h3>Aktif Mekân</h3>
          <strong>{activeCount}</strong>
        </div>

        <div className="admin-stat-card">
          <h3>Pasif Mekân</h3>
          <strong>{inactiveCount}</strong>
        </div>
      </section>

      {message && (
        <div className="admin-feedback">
          <span>{message}</span>
          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Bildirimi kapat"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <section className="admin-places-panel">
        <div className="admin-places-toolbar">
          <h2>Kayıtlı Mekânlar</h2>
          <span>{filteredPlaces.length} kayıt listeleniyor</span>
        </div>

        <div className="admin-places-filters">
          <div className="admin-places-search">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Mekân ara..."
              aria-label="Mekân ara"
            />
            <Search size={16} />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Kategori filtrele"
          >
            <option value="all">Tüm kategoriler</option>
            <option value="bookstore">Kitapçılar</option>
            <option value="secondhand">Sahaflar</option>
            <option value="library">Kütüphaneler</option>
          </select>
        </div>

        <div className="admin-places-list">
          {filteredPlaces.length === 0 ? (
            <div className="admin-places-empty">
              <MapPin size={28} />
              <strong>Mekân bulunamadı</strong>
              <span>Arama veya kategori filtresini değiştirebilirsin.</span>
            </div>
          ) : (
            filteredPlaces.map((place) => (
              <article className="admin-place-row" key={place.id}>
                <div className="admin-place-icon">
                  {getCategoryIcon(place.category)}
                </div>

                <div className="admin-place-details">
                  <div className="admin-place-title">
                    <h3>{place.name}</h3>
                    <span
                      className={`admin-place-status ${
                        place.isActive ? "active" : "inactive"
                      }`}
                    >
                      {place.isActive ? "Aktif" : "Pasif"}
                    </span>
                  </div>

                  <span className="admin-place-category">
                    {getCategoryLabel(place.category)}
                  </span>

                  <p className="admin-place-address">{place.address}</p>

                  <p className="admin-place-coordinates">
                    {place.latitude !== null && place.longitude !== null
                      ? `${place.latitude}, ${place.longitude}`
                      : "Koordinat girilmemiş"}
                  </p>
                </div>

                <div className="admin-place-actions">
                  <button
                    type="button"
                    onClick={() => openEditForm(place)}
                    title="Düzenle"
                    aria-label={`${place.name} kaydını düzenle`}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStatusChange(place)}
                    title={place.isActive ? "Pasife al" : "Aktifleştir"}
                    aria-label={`${place.name} durumunu değiştir`}
                  >
                    <Power size={16} />
                  </button>

                  <button
                    type="button"
                    className="delete"
                    onClick={() => handleDelete(place)}
                    title="Sil"
                    aria-label={`${place.name} kaydını sil`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      {isFormOpen && (
        <div
          className="admin-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeForm();
            }
          }}
        >
          <section
            className="admin-place-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-place-modal-title"
          >
            <div className="admin-place-modal-header">
              <h2 id="admin-place-modal-title">
                {editingId ? "Mekânı Düzenle" : "Yeni Mekân Ekle"}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Formu kapat"
              >
                <X size={19} />
              </button>
            </div>

            <form className="admin-place-form" onSubmit={handleSubmit}>
              <label>
                Mekân Adı *
                <input
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="Örn. Bandırma Kitabevi"
                  required
                />
              </label>

              <label>
                Kategori *
                <select
                  value={form.category}
                  onChange={(event) =>
                    updateField(
                      "category",
                      event.target.value as MapPlaceCategory,
                    )
                  }
                >
                  {categoryOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Açıklama
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  placeholder="Mekân hakkında kısa bilgi..."
                  rows={3}
                />
              </label>

              <label>
                Açık Adres *
                <textarea
                  value={form.address}
                  onChange={(event) =>
                    updateField("address", event.target.value)
                  }
                  placeholder="Mahalle, cadde, sokak, numara..."
                  rows={2}
                  required
                />
              </label>

              <div className="admin-form-grid">
                <label>
                  Telefon
                  <input
                    value={form.phone ?? ""}
                    onChange={(event) =>
                      updateField("phone", event.target.value || null)
                    }
                    placeholder="05XX XXX XX XX"
                  />
                </label>

                <label>
                  Web sitesi
                  <input
                    type="url"
                    value={form.website ?? ""}
                    onChange={(event) =>
                      updateField("website", event.target.value || null)
                    }
                    placeholder="https://..."
                  />
                </label>
              </div>

              <label>
                Çalışma Saatleri
                <input
                  value={form.openingHours ?? ""}
                  onChange={(event) =>
                    updateField("openingHours", event.target.value || null)
                  }
                  placeholder="09:00 - 18:00"
                />
              </label>

              <div className="admin-form-grid">
                <label>
                  Enlem (Latitude)
                  <input
                    type="number"
                    step="any"
                    value={form.latitude ?? ""}
                    onChange={(event) =>
                      updateField(
                        "latitude",
                        event.target.value === ""
                          ? null
                          : Number(event.target.value),
                      )
                    }
                    placeholder="40.3522"
                  />
                </label>

                <label>
                  Boylam (Longitude)
                  <input
                    type="number"
                    step="any"
                    value={form.longitude ?? ""}
                    onChange={(event) =>
                      updateField(
                        "longitude",
                        event.target.value === ""
                          ? null
                          : Number(event.target.value),
                      )
                    }
                    placeholder="27.9767"
                  />
                </label>
              </div>

              <label className="admin-active-checkbox">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    updateField("isActive", event.target.checked)
                  }
                />
                Mekânı aktif olarak yayınla
              </label>

              <div className="admin-form-actions">
                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={closeForm}
                >
                  Vazgeç
                </button>

                <button type="submit" className="admin-save-button">
                  {editingId ? "Değişiklikleri Kaydet" : "Mekânı Ekle"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminPlaces;
