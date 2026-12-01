
import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Check,
  Star,
  BookOpen,
  X,
  ArrowRight,
} from "lucide-react";

import { books, genres, type Book } from "../data/books";
import { useLibrary } from "../contexts/LibraryContext";

import "./Discover.css";

export default function Discover() {
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("Tümü");
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const {
    addBook,
    removeBook,
    isInLibrary,
  } = useLibrary();

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchesGenre =
        selectedGenre === "Tümü" || book.genre === selectedGenre;

      const query = search.toLocaleLowerCase("tr-TR");

      const matchesSearch =
        book.title.toLocaleLowerCase("tr-TR").includes(query) ||
        book.author.toLocaleLowerCase("tr-TR").includes(query) ||
        book.genre.toLocaleLowerCase("tr-TR").includes(query);

      return matchesGenre && matchesSearch;
    });
  }, [search, selectedGenre]);

  function toggleLibrary(book: Book) {
    if (isInLibrary(book.id)) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  }

  const featuredBook = books[0];

  return (
    <div className="discover-page">
      <section className="discover-intro">
        <div>
          <span className="discover-eyebrow">
            OKUMA YOLCULUĞUN BURADA BAŞLAR
          </span>
          <h1>Bir sonraki hikâyeni keşfet.</h1>
          <p>
            Merak ettiğin dünyalara açılan yeni kitaplar seni bekliyor.
          </p>
        </div>

        <div className="discover-intro-icon">
          <BookOpen size={34} strokeWidth={1.4} />
        </div>
      </section>

      <section className="discover-search">
        <Search size={20} />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Kitap, yazar veya konu ara..."
          aria-label="Kitap ara"
        />

        {search && (
          <button
            className="clear-search"
            onClick={() => setSearch("")}
            aria-label="Aramayı temizle"
          >
            <X size={17} />
          </button>
        )}
      </section>

      <section className="genre-section">
        <div className="section-heading">
          <div>
            <span className="discover-eyebrow">İLGİ ALANLARIN</span>
            <h2>Ruh hâline göre keşfet</h2>
          </div>
        </div>

        <div className="genre-list">
          {genres.map((genre) => (
            <button
              key={genre}
              className={`genre-chip ${
                selectedGenre === genre ? "active" : ""
              }`}
              onClick={() => setSelectedGenre(genre)}
            >
              {genre}
            </button>
          ))}
        </div>
      </section>

      {selectedGenre === "Tümü" && search.trim() === "" && (
        <section className="featured-section">
          <div className="section-heading">
            <div>
              <span className="discover-eyebrow">BOOKMIND SEÇKİSİ</span>
              <h2>Haftanın kitabı</h2>
            </div>
            <span className="featured-week">HAFTANIN SEÇİMİ</span>
          </div>

          <div className="featured-card">
            <div
              className="featured-cover"
              style={{
                background: `linear-gradient(145deg, ${featuredBook.color}, ${featuredBook.accent})`,
              }}
            >
              <span className="cover-small-label">
                BOOKMIND CLASSICS
              </span>
              <div className="cover-decoration">❧</div>
              <strong>{featuredBook.title}</strong>
              <span>{featuredBook.author}</span>
            </div>

            <div className="featured-content">
              <span className="featured-tag">EDİTÖRÜN ÖNERİSİ</span>
              <h3>{featuredBook.title}</h3>
              <p className="featured-author">{featuredBook.author}</p>
              <p className="featured-description">
                {featuredBook.description}
              </p>

              <div className="featured-meta">
                <span>{featuredBook.pages} sayfa</span>
                <span>
                  <Star size={15} fill="currentColor" />
                  {featuredBook.rating}
                </span>
                <span>{featuredBook.genre}</span>
              </div>

              <div className="featured-actions">
                <button
                  className="discover-primary-button"
                  onClick={() => setSelectedBook(featuredBook)}
                >
                  Kitabı keşfet <ArrowRight size={17} />
                </button>

                <button
                  className="discover-secondary-button"
                  onClick={() => toggleLibrary(featuredBook)}
                >
                  {isInLibrary(featuredBook.id) ? (
                    <>
                      <Check size={17} /> Kitaplığında
                    </>
                  ) : (
                    <>
                      <Plus size={17} /> Kitaplığıma ekle
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="recommendation-section">
        <div className="section-heading">
          <div>
            <span className="discover-eyebrow">
              OKURKEN YENİ DÜNYALAR
            </span>
            <h2>
              {search || selectedGenre !== "Tümü"
                ? "Arama sonuçları"
                : "Senin için seçtiklerimiz"}
            </h2>
          </div>

          <span className="book-count">
            {filteredBooks.length} kitap
          </span>
        </div>

        {filteredBooks.length > 0 ? (
          <div className="book-grid">
            {filteredBooks.map((book) => (
              <article className="discover-book-card" key={book.id}>
                <button
                  className="book-cover-button"
                  onClick={() => setSelectedBook(book)}
                  aria-label={`${book.title} detaylarını aç`}
                >
                  <div
                    className="discover-book-cover"
                    style={{
                      background: `linear-gradient(145deg, ${book.color}, ${book.accent})`,
                    }}
                  >
                    <span className="cover-small-label">
                      BOOKMIND EDITION
                    </span>
                    <div className="cover-decoration">✦</div>
                    <strong>{book.title}</strong>
                    <span>{book.author}</span>
                  </div>
                </button>

                <div className="book-card-information">
                  <div className="book-card-title-row">
                    <div>
                      <h3>{book.title}</h3>
                      <p>{book.author}</p>
                    </div>

                    <span className="book-rating">
                      <Star size={13} fill="currentColor" />
                      {book.rating}
                    </span>
                  </div>

                  <div className="book-card-bottom">
                    <span>
                      {book.genre} · {book.pages} sayfa
                    </span>

                    <button
                      className={`quick-add-button ${
                        isInLibrary(book.id) ? "added" : ""
                      }`}
                      onClick={() => toggleLibrary(book)}
                      aria-label="Kitaplığıma ekle veya çıkar"
                    >
                      {isInLibrary(book.id) ? (
                        <Check size={17} />
                      ) : (
                        <Plus size={17} />
                      )}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="discover-empty">
            <Search size={28} />
            <h3>Aradığın kitap bulunamadı.</h3>
            <p>
              Farklı bir kitap adı, yazar veya tür deneyebilirsin.
            </p>

            <button
              className="discover-secondary-button"
              onClick={() => {
                setSearch("");
                setSelectedGenre("Tümü");
              }}
            >
              Filtreleri temizle
            </button>
          </div>
        )}
      </section>

      {selectedBook && (
        <div
          className="book-detail-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedBook(null);
            }
          }}
        >
          <aside className="book-detail-panel">
            <button
              className="detail-close-button"
              onClick={() => setSelectedBook(null)}
              aria-label="Detayı kapat"
            >
              <X size={21} />
            </button>

            <div
              className="detail-cover"
              style={{
                background: `linear-gradient(145deg, ${selectedBook.color}, ${selectedBook.accent})`,
              }}
            >
              <span className="cover-small-label">
                BOOKMIND EDITION
              </span>
              <div className="cover-decoration">✦</div>
              <strong>{selectedBook.title}</strong>
              <span>{selectedBook.author}</span>
            </div>

            <span className="discover-eyebrow">KİTAP DETAYI</span>
            <h2>{selectedBook.title}</h2>
            <p className="detail-author">{selectedBook.author}</p>

            <div className="detail-meta">
              <span>{selectedBook.genre}</span>
              <span>{selectedBook.pages} sayfa</span>
              <span>
                <Star size={14} fill="currentColor" />
                {selectedBook.rating}
              </span>
            </div>

            <h3>Kitap hakkında</h3>
            <p className="detail-description">
              {selectedBook.description}
            </p>

            <button
              className="discover-primary-button detail-add-button"
              onClick={() => toggleLibrary(selectedBook)}
            >
              {isInLibrary(selectedBook.id) ? (
                <>
                  <Check size={17} /> Kitaplığında
                </>
              ) : (
                <>
                  <Plus size={17} /> Kitaplığıma ekle
                </>
              )}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
