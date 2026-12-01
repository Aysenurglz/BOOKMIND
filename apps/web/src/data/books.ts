
import type { Book } from "../types/book";

export type { Book } from "../types/book";

export const genres = [
  "Tümü",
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

export const initialBooks: Book[] = [
  {
    id: 1,
    title: "Suç ve Ceza",
    author: "Fyodor Dostoyevski",
    genre: "Edebiyat",
    pages: 687,
    rating: 4.9,
    description:
      "Raskolnikov'un vicdanı, ahlakı ve insan doğasıyla hesaplaşmasını anlatan unutulmaz bir klasik.",
    color: "#E9D8C4",
    accent: "#865B43",
    badge: "Editörün seçimi",
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: 2,
    title: "Sofie'nin Dünyası",
    author: "Jostein Gaarder",
    genre: "Felsefe",
    pages: 592,
    rating: 4.8,
    description:
      "Felsefe tarihine sürükleyici bir yolculuk. Büyük soruları merak uyandıran bir hikâyeyle keşfet.",
    color: "#D9E5D8",
    accent: "#426B56",
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: 3,
    title: "İnsan Ne İle Yaşar?",
    author: "Lev Tolstoy",
    genre: "Öykü",
    pages: 128,
    rating: 4.7,
    description:
      "İnsan sevgisi, merhamet ve yaşamın anlamı üzerine kısa ama etkileyici öyküler.",
    color: "#E8D9DF",
    accent: "#89566B",
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: 4,
    title: "Sapiens",
    author: "Yuval Noah Harari",
    genre: "Bilim ve Sanat",
    pages: 412,
    rating: 4.8,
    description:
      "İnsan türünün ortaya çıkışından modern dünyaya uzanan geniş bir tarih anlatısı.",
    color: "#D9E1ED",
    accent: "#526B91",
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: 5,
    title: "Kürk Mantolu Madonna",
    author: "Sabahattin Ali",
    genre: "Edebiyat",
    pages: 160,
    rating: 4.9,
    description:
      "Raif Efendi'nin geçmişinde saklı kalan aşkı ve insanın iç dünyasına dokunan bir roman.",
    color: "#E9DFC9",
    accent: "#9B7540",
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: 6,
    title: "İnsanın Anlam Arayışı",
    author: "Viktor E. Frankl",
    genre: "Psikoloji",
    pages: 184,
    rating: 4.8,
    description:
      "En zor koşullarda bile insanın anlam bulma gücünü ele alan güçlü bir eser.",
    color: "#D9E5E4",
    accent: "#4C7775",
    isActive: true,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
];

// Eski Discover ekranının kullandığı dışa aktarım korunuyor.
export const books: Book[] = initialBooks;
