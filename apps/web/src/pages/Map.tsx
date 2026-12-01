
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  BookOpen,
  Library,
  Store,
  Navigation,
  Clock,
  Phone,
  ExternalLink,
  MapPinned,
  RefreshCw,
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";

import type { MapPlace, MapPlaceCategory } from "../types/mapPlace";
import { getActiveMapPlaces } from "../services/mapPlaceService";

import "leaflet/dist/leaflet.css";
import "./Map.css";

type CategoryId = "all" | MapPlaceCategory;

const categories = [
  { id: "all", label: "Tümü", icon: MapPin },
  { id: "bookstore", label: "Kitapçılar", icon: Store },
  { id: "library", label: "Kütüphaneler", icon: Library },
  { id: "secondhand", label: "Sahaflar", icon: BookOpen },
] as const;

const categoryLabels: Record<MapPlaceCategory, string> = {
  bookstore: "Kitapçı",
  library: "Kütüphane",
  secondhand: "Sahaf",
};

const categoryColors: Record<MapPlaceCategory, string> = {
  bookstore: "#2d6a4f",
  library: "#4a90b8",
  secondhand: "#c6923a",
};

const bandirmaCenter: [number, number] = [40.3522, 27.9767];

function MapController({
  selectedPlace,
}: {
  selectedPlace: MapPlace | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (
      selectedPlace?.latitude != null &&
      selectedPlace?.longitude != null
    ) {
      map.flyTo(
        [selectedPlace.latitude, selectedPlace.longitude],
        16,
        { duration: 0.8 },
      );
    }
  }, [selectedPlace, map]);

  return null;
}

function Map() {
  const [places, setPlaces] = useState<MapPlace[]>([]);
  const [activeCategory, setActiveCategory] =
    useState<CategoryId>("all");
  const [search, setSearch] = useState("");
  const [selectedPlace, setSelectedPlace] =
    useState<MapPlace | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadPlaces = () => {
    setIsLoading(true);
    setLoadError("");

    try {
      const activePlaces = getActiveMapPlaces();
      setPlaces(activePlaces);
    } catch {
      setLoadError("Mekân bilgileri yüklenemedi.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPlaces();
  }, []);

  const filteredPlaces = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("tr-TR");

    return places.filter((place) => {
      const matchesCategory =
        activeCategory === "all" ||
        place.category === activeCategory;

      const searchableText = [
        place.name,
        place.address,
        place.description,
      ]
        .join(" ")
        .toLocaleLowerCase("tr-TR");

      const matchesSearch =
        !normalizedSearch ||
        searchableText.includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [places, activeCategory, search]);

  const placesWithCoordinates = filteredPlaces.filter(
    (place) =>
      place.latitude !== null &&
      place.longitude !== null,
  );

  const handleSelectPlace = (place: MapPlace) => {
    setSelectedPlace(place);

    if (place.latitude === null || place.longitude === null) {
      return;
    }
  };

  return (
    <div className="map-page">
      <header className="map-welcome">
        <div className="map-welcome-content">
          <span className="map-eyebrow">
            <MapPin size={14} />
            OKUMA DÜNYASINI KEŞFET
          </span>

          <h2>Kitap Haritası</h2>

          <p>
            Kitapçıları, sahafları ve kütüphaneleri keşfet.
            Okuma dünyana yeni duraklar ekle.
          </p>
        </div>

        <div className="map-welcome-icon">
          <MapPinned size={30} />
        </div>
      </header>

      <section className="map-toolbar">
        <div className="map-category-list">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <button
                key={category.id}
                type="button"
                className={`map-category ${
                  activeCategory === category.id ? "active" : ""
                }`}
                onClick={() => {
                  setActiveCategory(category.id);
                  setSelectedPlace(null);
                }}
              >
                <Icon size={16} />
                {category.label}
              </button>
            );
          })}
        </div>

        <label className="map-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Mekân veya adres ara..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setSelectedPlace(null);
            }}
          />
        </label>
      </section>

      <div className="map-results-summary">
        <span>
          <MapPin size={15} />
          {filteredPlaces.length} mekân bulundu
        </span>

        <span>
          {placesWithCoordinates.length} konum haritada gösteriliyor
        </span>

        <button
          type="button"
          onClick={loadPlaces}
          disabled={isLoading}
          className="map-refresh-button"
          title="Mekânları yenile"
        >
          <RefreshCw
            size={15}
            className={isLoading ? "map-spinning" : ""}
          />
          Yenile
        </button>
      </div>

      {loadError && (
        <div className="map-error">
          <span>{loadError}</span>
          <button type="button" onClick={loadPlaces}>
            Tekrar dene
          </button>
        </div>
      )}

      <div className="map-content">
        <section className="map-visual-section">
          <div className="map-panel-heading">
            <div>
              <span className="map-panel-eyebrow">
                BOOKMIND DISCOVERY
              </span>
              <h3>Bandırma keşif alanı</h3>
              <p>Haritada keşfetmek istediğin konumu seç.</p>
            </div>

            <span className="map-city-badge">
              <MapPin size={13} />
              BANDIRMA
            </span>
          </div>

          <div className="map-real-container">
            <MapContainer
              center={bandirmaCenter}
              zoom={14}
              scrollWheelZoom
              className="map-leaflet"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıda bulunanlar'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapController selectedPlace={selectedPlace} />

              {placesWithCoordinates.map((place) => (
                <CircleMarker
                  key={place.id}
                  center={[
                    place.latitude!,
                    place.longitude!,
                  ]}
                  radius={selectedPlace?.id === place.id ? 11 : 8}
                  pathOptions={{
                    color: "#ffffff",
                    fillColor: categoryColors[place.category],
                    fillOpacity: 1,
                    weight: selectedPlace?.id === place.id ? 4 : 2,
                  }}
                  eventHandlers={{
                    click: () => setSelectedPlace(place),
                  }}
                >
                  <Popup>
                    <div className="map-popup">
                      <strong>{place.name}</strong>
                      <span>{categoryLabels[place.category]}</span>
                      <p>{place.address}</p>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}

              {!placesWithCoordinates.length && (
                <CircleMarker
                  center={bandirmaCenter}
                  radius={8}
                  pathOptions={{
                    color: "#ffffff",
                    fillColor: "#2d6a4f",
                    fillOpacity: 1,
                    weight: 3,
                  }}
                >
                  <Popup>
                    <strong>Bandırma Merkez</strong>
                    <p>Kitap keşif alanın.</p>
                  </Popup>
                </CircleMarker>
              )}
            </MapContainer>

            <div className="map-zoom-hint">
              <Navigation size={13} />
              Haritayı sürükleyebilir ve yakınlaştırabilirsin.
            </div>
          </div>

          <div className="map-legend">
            <span>
              <i className="legend-bookstore" />
              Kitapçı
            </span>
            <span>
              <i className="legend-library" />
              Kütüphane
            </span>
            <span>
              <i className="legend-secondhand" />
              Sahaf
            </span>
          </div>
        </section>

        <aside className="map-place-section">
          <div className="map-place-heading">
            <div>
              <span className="map-panel-eyebrow">
                YAKINDAKİ NOKTALAR
              </span>
              <h3>Keşfedilecek yerler</h3>
              <p>Bandırma ve çevresi</p>
            </div>

            <span className="map-place-count">
              {filteredPlaces.length}
            </span>
          </div>

          {isLoading ? (
            <div className="map-empty">
              <RefreshCw size={25} className="map-spinning" />
              <strong>Mekânlar yükleniyor...</strong>
            </div>
          ) : filteredPlaces.length === 0 ? (
            <div className="map-empty">
              <div className="map-empty-icon">
                <Navigation size={25} />
              </div>

              <strong>
                {search.trim()
                  ? "Aradığın mekân bulunamadı"
                  : "Henüz mekân eklenmemiş"}
              </strong>

              <span>
                {search.trim()
                  ? "Arama kelimeni veya seçtiğin kategoriyi değiştirebilirsin."
                  : "Yönetici panelinden kitapçı, sahaf ve kütüphane eklediğinde burada görünecekler."}
              </span>
            </div>
          ) : (
            <div className="map-place-list">
              {filteredPlaces.map((place) => (
                <button
                  type="button"
                  key={place.id}
                  className={`map-place-card ${
                    selectedPlace?.id === place.id ? "selected" : ""
                  }`}
                  onClick={() => handleSelectPlace(place)}
                >
                  <div
                    className={`map-place-icon ${place.category}`}
                  >
                    {place.category === "bookstore" ? (
                      <Store size={19} />
                    ) : place.category === "library" ? (
                      <Library size={19} />
                    ) : (
                      <BookOpen size={19} />
                    )}
                  </div>

                  <div className="map-place-info">
                    <div className="map-place-title-row">
                      <strong>{place.name}</strong>
                      <span className={`map-place-type ${place.category}`}>
                        {categoryLabels[place.category]}
                      </span>
                    </div>

                    <span className="map-place-address">
                      <MapPin size={13} />
                      {place.address}
                    </span>

                    {place.openingHours && (
                      <span className="map-place-hours">
                        <Clock size={13} />
                        {place.openingHours}
                      </span>
                    )}

                    {place.phone && (
                      <span className="map-place-phone">
                        <Phone size={13} />
                        {place.phone}
                      </span>
                    )}

                    {place.latitude === null ||
                    place.longitude === null ? (
                      <small className="map-no-coordinate">
                        Harita konumu henüz eklenmemiş
                      </small>
                    ) : (
                      <small className="map-show-location">
                        Haritada görüntüle
                        <Navigation size={12} />
                      </small>
                    )}

                    {place.website && (
                      <span className="map-place-website">
                        <ExternalLink size={12} />
                        Web sitesi mevcut
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {selectedPlace && (
            <div className="map-selected-detail">
              <div className="map-selected-heading">
                <strong>Seçili mekân</strong>
                <button
                  type="button"
                  onClick={() => setSelectedPlace(null)}
                  aria-label="Seçimi temizle"
                >
                  ×
                </button>
              </div>

              <h4>{selectedPlace.name}</h4>
              <p>{selectedPlace.description}</p>

              {selectedPlace.website && (
                <a
                  href={selectedPlace.website}
                  target="_blank"
                  rel="noreferrer"
                >
                  Web sitesini ziyaret et
                  <ExternalLink size={13} />
                </a>
              )}
            </div>
          )}
        </aside>
      </div>

      <div className="map-bottom-note">
        <MapPin size={17} />
        <p>
          Mekân bilgileri BookMind yönetim panelinden yönetilir.
          Konum koordinatları eklenen aktif mekânlar haritada otomatik
          olarak gösterilir.
        </p>
      </div>
    </div>
  );
}

export default Map;
