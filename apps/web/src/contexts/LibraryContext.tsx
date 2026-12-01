
import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
  } from "react";
  import type { Book } from "../data/books";
  
  export type LibraryBook = {
    book: Book;
    status: "want-to-read" | "reading" | "completed";
    currentPage: number;
    addedAt: string;
  };
  
  type LibraryContextType = {
    library: LibraryBook[];
    addBook: (book: Book) => void;
    removeBook: (bookId: number) => void;
    isInLibrary: (bookId: number) => boolean;
    updateBookStatus: (
      bookId: number,
      status: LibraryBook["status"],
    ) => void;
    updateProgress: (bookId: number, currentPage: number) => void;
  };
  
  const LibraryContext = createContext<LibraryContextType | undefined>(
    undefined,
  );
  
  const STORAGE_KEY = "bookmind-library";
  
  export function LibraryProvider({ children }: { children: ReactNode }) {
    const [library, setLibrary] = useState<LibraryBook[]>(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? (JSON.parse(saved) as LibraryBook[]) : [];
      } catch {
        return [];
      }
    });
  
    useEffect(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    }, [library]);
  
    function addBook(book: Book) {
      setLibrary((current) => {
        if (current.some((item) => item.book.id === book.id)) {
          return current;
        }
  
        return [
          ...current,
          {
            book,
            status: "want-to-read",
            currentPage: 0,
            addedAt: new Date().toISOString(),
          },
        ];
      });
    }
  
    function removeBook(bookId: number) {
      setLibrary((current) =>
        current.filter((item) => item.book.id !== bookId),
      );
    }
  
    function isInLibrary(bookId: number) {
      return library.some((item) => item.book.id === bookId);
    }
  
    function updateBookStatus(
      bookId: number,
      status: LibraryBook["status"],
    ) {
      setLibrary((current) =>
        current.map((item) =>
          item.book.id === bookId ? { ...item, status } : item,
        ),
      );
    }
  
    function updateProgress(bookId: number, currentPage: number) {
      setLibrary((current) =>
        current.map((item) =>
          item.book.id === bookId
            ? {
                ...item,
                currentPage: Math.max(
                  0,
                  Math.min(currentPage, item.book.pages),
                ),
              }
            : item,
        ),
      );
    }
  
    return (
      <LibraryContext.Provider
        value={{
          library,
          addBook,
          removeBook,
          isInLibrary,
          updateBookStatus,
          updateProgress,
        }}
      >
        {children}
      </LibraryContext.Provider>
    );
  }
  
  export function useLibrary() {
    const context = useContext(LibraryContext);
  
    if (!context) {
      throw new Error(
        "useLibrary, LibraryProvider içerisinde kullanılmalıdır.",
      );
    }
  
    return context;
  }
  