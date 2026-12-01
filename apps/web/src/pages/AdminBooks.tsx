
import { useEffect, useMemo, useState } from "react";
import type React from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Power,
  BookOpen,
  X,
  Star,
} from "lucide-react";

import type { Book } from "../types/book";
import {
  getBooks,
  addBook,
  updateBook,
  deleteBook,
  toggleBookStatus,
} from "../services/bookService";

import "./AdminBooks.css";

const emptyForm = {
  title: "",
  author: "",
  genre: "Edebiyat",
  pages: 1,
  rating: 0,
  description: "",
  color: "#E9D8C4",
  accent: "#865B43",
  badge: "",
  isActive: true,
};

type BookForm = typeof emptyForm;

const genres = [
  "Edebiyat",
  "Polisiye",
  "Psikoloji",
  "Felsefe",
  "Bilim ve Sanat",
  "Tarih",
  "Öykü",
  "Bilim Kurgu",
  "Fantastik",
  "Romantik",
  "Kişisel Gelişim",
];

function AdminBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");
  const [genreFilter, setGenreFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<BookForm>({ ...emptyForm });
  const [message, setMessage] = useState("");

  const loadBooks = () => {
    setBooks(getBooks());
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const filteredBooks = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("tr-TR");

    return books.filter((book) => {
      const matchesSearch =
        book.title.toLocaleLowerCase("tr-TR").includes(query) ||
        book.author.toLocaleLowerCase("tr-TR").includes(query);

      const matchesGenre =
        genreFilter === "all" || book.genre === genreFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && book.isActive) ||
        (statusFilter === "inactive" && !book.isActive);

      return matchesSearch && matchesGenre && matchesStatus;
    });
  }, [books, search, genreFilter, statusFilter]);

  const activeCount = books.filter((book) => book.isActive).length;
  const inactiveCount = books.length - activeCount;

  const updateField = <K extends keyof BookForm>(
    field: K,
    value: BookForm[K],
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const openNewForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setMessage("");
    setIsFormOpen(true);
  };

  const openEditForm = (book: Book) => {
    setEditingId(book.id);
    setForm({
      title: book.title,
      author: book.author,
      genre: book.genre,
      pages: book.pages,
      rating: book.rating,
      description: book.description,
      color: book.color,
      accent: book.accent,
      badge: book.badge ?? "",
      isActive: book.isActive,
    });
    setMessage("");
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !form.title.trim() ||
      !form.author.trim() ||
      !form.description.trim()
    ) {
      setMessage("Kitap adı, yazar ve açıklama zorunludur.");
      return;
    }

    if (!Number.isInteger(form.pages) || form.pages < 1) {
      setMessage("Sayfa sayısı en az 1 olmalıdır.");
      return;
    }

    if (form.rating < 0 || form.rating > 5) {
      setMessage("Puan 0 ile 5 arasında olmalıdır.");
      return;
    }

    const normalizedForm = {
      ...form,
      title: form.title.trim(),
      author: form.author.trim(),
      description: form.description.trim(),
      badge: form.badge.trim() || undefined,
    };

    if (editingId !== null) {
      updateBook(editingId, normalizedForm);
      setMessage("Kitap bilgileri güncellendi.");
    } else {
      addBook(normalizedForm);
      setMessage("Yeni kitap kataloğa eklendi.");
    }

    loadBooks();
    closeForm();
  };

  const handleStatusChange = (book: Book) => {
    toggleBookStatus(book.id);
    loadBooks();
  };

  const handleDelete = (book: Book) => {
    const confirmed = window.confirm(
      `"${book.title}" kitabını kalıcı olarak silmek istiyor musun?`,
    );

    if (!confirmed) return;

    deleteBook(book.id);
    loadBooks();
    setMessage("Kitap kaydı silindi.");
  };

  return (
    <div className="admin-books-page">
      <section className="admin-books-header">
        <div>
          <span className="admin-books-eyebrow">YÖNETİM PANELİ</span>
          <h2>Kitap Yönetimi</h2>
          <p>BookMind kitap kataloğunu buradan yönetebilirsin.</p>
        </div>

        <button
          type="button"
          className="admin-book-add-button"
          onClick={openNewForm}
        >
          <Plus size={17} />
          Yeni Kitap Ekle
        </button>
      </section>

      <section className="admin-books-stats">
        <div className="admin-book-stat">
          <span>Toplam Kitap</span>
          <strong>{books.length}</strong>
        </div>
        <div className="admin-book-stat">
          <span>Aktif Kitap</span>
          <strong>{activeCount}</strong>
        </div>
        <div className="admin-book-stat">
          <span>Pasif Kitap</span>
          <strong>{inactiveCount}</strong>
        </div>
      </section>

      {message && (
        <div className="admin-book-feedback">
          {message}
          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Mesajı kapat"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <section className="admin-books-toolbar">
        <div className="admin-book-search">
          <Search size={18} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Kitap veya yazar ara..."
          />
        </div>

        <select
          value={genreFilter}
          onChange={(event) => setGenreFilter(event.target.value)}
          aria-label="Tür filtresi"
        >
          <option value="all">Tüm Türler</option>
          {genres.map((genre) => (
            <option key={genre} value={genre}>
              {genre}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Durum filtresi"
        >
          <option value="all">Tüm Durumlar</option>
          <option value="active">Aktif</option>
          <option value="inactive">Pasif</option>
        </select>
      </section>

      <section className="admin-books-list">
        <div className="admin-books-list-heading">
          <div>
            <h3>Kitap Kataloğu</h3>
            <p>{filteredBooks.length} kitap listeleniyor</p>
          </div>
        </div>

        {filteredBooks.length > 0 ? (
          <div className="admin-book-table-wrapper">
            <table className="admin-book-table">
              <thead>
                <tr>
                  <th>Kitap</th>
                  <th>Tür</th>
                  <th>Sayfa</th>
                  <th>Puan</th>
                  <th>Durum</th>
                  <th>İşlemler</th>
                </tr>
              </thead>

              <tbody>
                {filteredBooks.map((book) => (
                  <tr key={book.id}>
                    <td>
                      <div className="admin-book-info">
                        <div
                          className="admin-book-cover"
                          style={{
                            background: `linear-gradient(145deg, ${book.color}, ${book.accent})`,
                          }}
                        >
                          <BookOpen size={19} />
                        </div>
                        <div>
                          <strong>{book.title}</strong>
                          <span>{book.author}</span>
                        </div>
                      </div>
                    </td>

                    <td>{book.genre}</td>
                    <td>{book.pages}</td>

                    <td>
                      <span className="admin-book-rating">
                        <Star size={14} fill="currentColor" />
                        {book.rating.toFixed(1)}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-book-status ${
                          book.isActive ? "active" : "inactive"
                        }`}
                      >
                        {book.isActive ? "Aktif" : "Pasif"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-book-actions">
                        <button
                          type="button"
                          onClick={() => openEditForm(book)}
                          title="Düzenle"
                          aria-label={`${book.title} kitabını düzenle`}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusChange(book)}
                          title={book.isActive ? "Pasif yap" : "Aktif yap"}
                          aria-label={`${book.title} durumunu değiştir`}
                        >
                          <Power size={16} />
                        </button>

                        <button
                          type="button"
                          className="delete"
                          onClick={() => handleDelete(book)}
                          title="Sil"
                          aria-label={`${book.title} kitabını sil`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-books-empty">
            <BookOpen size={30} />
            <h3>Kitap bulunamadı.</h3>
            <p>Arama veya filtre kriterlerini değiştirebilirsin.</p>
          </div>
        )}
      </section>

      {isFormOpen && (
        <div
          className="admin-book-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section className="admin-book-modal">
            <div className="admin-book-modal-heading">
              <div>
                <span>BOOKMIND KATALOG</span>
                <h3>
                  {editingId !== null ? "Kitabı Düzenle" : "Yeni Kitap Ekle"}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Formu kapat"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Kitap Adı *
                <input
                  value={form.title}
                  onChange={(event) =>
                    updateField("title", event.target.value)
                  }
                  placeholder="Kitap adını gir"
                  required
                />
              </label>

              <label>
                Yazar *
                <input
                  value={form.author}
                  onChange={(event) =>
                    updateField("author", event.target.value)
                  }
                  placeholder="Yazar adını gir"
                  required
                />
              </label>

              <div className="admin-book-form-grid">
                <label>
                  Tür
                  <select
                    value={form.genre}
                    onChange={(event) =>
                      updateField("genre", event.target.value)
                    }
                  >
                    {genres.map((genre) => (
                      <option key={genre} value={genre}>
                        {genre}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Sayfa Sayısı
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.pages}
                    onChange={(event) =>
                      updateField("pages", Number(event.target.value))
                    }
                    required
                  />
                </label>
              </div>

              <div className="admin-book-form-grid">
                <label>
                  Puan (0-5)
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={form.rating}
                    onChange={(event) =>
                      updateField("rating", Number(event.target.value))
                    }
                  />
                </label>

                <label>
                  Etiket
                  <input
                    value={form.badge}
                    onChange={(event) =>
                      updateField("badge", event.target.value)
                    }
                    placeholder="Editörün seçimi"
                  />
                </label>
              </div>

              <label>
                Kitap Açıklaması *
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  rows={4}
                  placeholder="Kitap hakkında kısa açıklama..."
                  required
                />
              </label>

              <div className="admin-book-form-grid">
                <label>
                  Kapak Ana Rengi
                  <input
                    type="color"
                    value={form.color}
                    onChange={(event) =>
                      updateField("color", event.target.value)
                    }
                  />
                </label>

                <label>
                  Kapak İkinci Rengi
                  <input
                    type="color"
                    value={form.accent}
                    onChange={(event) =>
                      updateField("accent", event.target.value)
                    }
                  />
                </label>
              </div>

              <label className="admin-book-active-checkbox">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    updateField("isActive", event.target.checked)
                  }
                />
                Kitabı kullanıcı kataloğunda yayınla
              </label>

              <div className="admin-book-modal-actions">
                <button
                  type="button"
                  className="admin-book-cancel"
                  onClick={closeForm}
                >
                  Vazgeç
                </button>

                <button type="submit" className="admin-book-save">
                  {editingId !== null
                    ? "Değişiklikleri Kaydet"
                    : "Kitabı Ekle"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminBooks;
