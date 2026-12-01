
import type { Book } from "../types/book";
import { initialBooks } from "../data/books";

const STORAGE_KEY = "bookmind-books";

export function getBooks(): Book[] {
  try {
    const storedBooks = localStorage.getItem(STORAGE_KEY);

    if (!storedBooks) {
      saveBooks(initialBooks);
      return initialBooks;
    }

    const parsedBooks: unknown = JSON.parse(storedBooks);

    if (!Array.isArray(parsedBooks)) {
      saveBooks(initialBooks);
      return initialBooks;
    }

    return parsedBooks as Book[];
  } catch {
    saveBooks(initialBooks);
    return initialBooks;
  }
}

export function saveBooks(books: Book[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

export function addBook(
  bookData: Omit<Book, "id" | "createdAt">,
): Book {
  const books = getBooks();

  const newBook: Book = {
    ...bookData,
    id: Math.max(0, ...books.map((book) => book.id)) + 1,
    createdAt: new Date().toISOString(),
  };

  saveBooks([...books, newBook]);

  return newBook;
}

export function updateBook(
  id: number,
  updates: Partial<Omit<Book, "id" | "createdAt">>,
): Book[] {
  const books = getBooks();

  const updatedBooks = books.map((book) =>
    book.id === id ? { ...book, ...updates } : book,
  );

  saveBooks(updatedBooks);

  return updatedBooks;
}

export function deleteBook(id: number): Book[] {
  const books = getBooks();
  const updatedBooks = books.filter((book) => book.id !== id);

  saveBooks(updatedBooks);

  return updatedBooks;
}

export function toggleBookStatus(id: number): Book[] {
  const books = getBooks();

  const updatedBooks = books.map((book) =>
    book.id === id
      ? { ...book, isActive: !book.isActive }
      : book,
  );

  saveBooks(updatedBooks);

  return updatedBooks;
}
