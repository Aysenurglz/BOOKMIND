
import { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  Clock,
  BookMarked,
  Search,
  Trash2,
} from "lucide-react";
import { useLibrary } from "../contexts/LibraryContext";
import "./Library.css";

type FilterType = "all" | "want-to-read" | "reading" | "completed";

const filters: { id: FilterType; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "want-to-read", label: "Okunacak" },
  { id: "reading", label: "Okunuyor" },
  { id: "completed", label: "Tamamlandı" },
];

const statusOptions = [
  {
    id: "want-to-read",
    label: "Okunacak",
    icon: BookMarked,
  },
  {
    id: "reading",
    label: "Okunuyor",
    icon: Clock,
  },
  {
    id: "completed",
    label: "Tamamlandı",
    icon: Check,
  },
] as const;

function Library() {
  const {
    library,
    removeBook,
    updateBookStatus,
    updateProgress,
  } = useLibrary();

  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");

  const filteredBooks = useMemo(() => {
    return library.filter((item) => {
      const matchesFilter =
        activeFilter === "all" || item.status === activeFilter;

      const normalizedSearch = search.toLocaleLowerCase("tr");

      const matchesSearch =
        item.book.title.toLocaleLowerCase("tr").includes(normalizedSearch) ||
        item.book.author.toLocaleLowerCase("tr").includes(normalizedSearch);

      return matchesFilter && matchesSearch;
    });
  }, [library, activeFilter, search]);

  const counts = {
    all: library.length,
    "want-to-read": library.filter(
      (item) => item.status === "want-to-read",
    ).length,
    reading: library.filter((item) => item.status === "reading").length,
    completed: library.filter((item) => item.status === "completed").length,
  };

  const stats = [
    {
      label: "Toplam kitap",
      value: counts.all,
      description: "Kişisel koleksiyonun",
      icon: BookOpen,
      color: "total",
    },
    {
      label: "Okunacak",
      value: counts["want-to-read"],
      description: "Sıradaki hikâyelerin",
      icon: BookMarked,
      color: "waiting",
    },
    {
      label: "Okunuyor",
      value: counts.reading,
      description: "Devam eden yolculuklar",
      icon: Clock,
      color: "reading",
    },
    {
      label: "Tamamlandı",
      value: counts.completed,
      description: "Bitirdiğin kitaplar",
      icon: Check,
      color: "completed",
    },
  ];

  return (
    <div className="library-page">
      <section className="library-summary">
        <div className="library-summary-heading">
          <div>
            <span className="library-eyebrow">
              KİŞİSEL KOLEKSİYONUN
            </span>
            <h2>Kitaplığım</h2>
            <p>
              Kitaplarını düzenle, okuma yolculuğunu takip et.
            </p>
          </div>
        </div>

        <div className="library-stat-grid">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                className={`library-stat library-stat-${stat.color}`}
                key={stat.label}
              >
                <div className="library-stat-top">
                  <span className="library-stat-icon">
                    <Icon size={20} />
                  </span>
                  <span className="library-stat-label">
                    {stat.label}
                  </span>
                </div>

                <strong className="library-stat-value">
                  {stat.value}
                </strong>

                <span className="library-stat-description">
                  {stat.description}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="library-content">
        <div className="library-toolbar">
          <div>
            <h3>Koleksiyonum</h3>
            <p>Kitaplarını buradan yönetebilirsin.</p>
          </div>

          <div className="library-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Kitap veya yazar ara..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="library-filters">
          {filters.map((filter) => (
            <button
              key={filter.id}
              className={`library-filter ${
                activeFilter === filter.id ? "active" : ""
              }`}
              onClick={() => setActiveFilter(filter.id)}
            >
              {filter.label}
              <span>{counts[filter.id]}</span>
            </button>
          ))}
        </div>

        {filteredBooks.length === 0 ? (
          <div className="library-empty">
            <div className="library-empty-icon">
              <BookOpen size={30} />
            </div>
            <h3>
              {library.length === 0
                ? "Kitaplığın henüz boş"
                : "Bu kategoride kitap bulunamadı"}
            </h3>
            <p>
              {library.length === 0
                ? "Keşfet sayfasından beğendiğin kitapları koleksiyonuna ekleyebilirsin."
                : "Arama veya filtre seçimini değiştirmeyi deneyebilirsin."}
            </p>
          </div>
        ) : (
          <div className="library-book-grid">
            {filteredBooks.map((item) => {
              const progress = Math.round(
                (item.currentPage / item.book.pages) * 100,
              );

              return (
                <article
                  className="library-book-card"
                  key={item.book.id}
                >
                  <div
                    className="library-book-cover"
                    style={{
                      backgroundColor: item.book.color,
                      color: item.book.accent,
                    }}
                  >
                    <span className="library-cover-title">
                      {item.book.title}
                    </span>
                    <span className="library-cover-author">
                      {item.book.author}
                    </span>
                  </div>

                  <div className="library-book-info">
                    <span className="library-book-genre">
                      {item.book.genre}
                    </span>

                    <h3>{item.book.title}</h3>
                    <p>{item.book.author}</p>

                    <div className="library-status-control">
                      <label>OKUMA DURUMU</label>

                      <div
                        className="library-status-options"
                        role="group"
                        aria-label={`${item.book.title} okuma durumu`}
                      >
                        {statusOptions.map((option) => {
                          const Icon = option.icon;
                          const selected = item.status === option.id;

                          return (
                            <button
                              key={option.id}
                              type="button"
                              className={`library-status-option ${
                                selected ? "selected" : ""
                              }`}
                              aria-pressed={selected}
                              onClick={() =>
                                updateBookStatus(
                                  item.book.id,
                                  option.id,
                                )
                              }
                            >
                              <Icon size={14} />
                              <span>{option.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {item.status !== "want-to-read" && (
                      <div className="library-progress">
                        <div className="library-progress-heading">
                          <span>Okuma ilerlemesi</span>
                          <strong>%{progress}</strong>
                        </div>

                        <div className="library-progress-track">
                          <div
                            className="library-progress-fill"
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        <div className="library-page-control">
                          <span>
                            {item.currentPage} / {item.book.pages} sayfa
                          </span>

                          <input
                            type="number"
                            min={0}
                            max={item.book.pages}
                            value={item.currentPage}
                            aria-label={`${item.book.title} okunan sayfa`}
                            onChange={(event) => {
                              const value = Number(event.target.value);

                              if (event.target.value !== "") {
                                updateProgress(item.book.id, value);
                              }
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <button
                      className="library-remove-button"
                      onClick={() => removeBook(item.book.id)}
                    >
                      <Trash2 size={15} />
                      Kitaplığımdan kaldır
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Library;
