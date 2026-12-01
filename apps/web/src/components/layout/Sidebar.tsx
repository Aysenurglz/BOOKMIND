
import {
    Compass,
    Library,
    BookOpen,
    MapPin,
    UserRound,
    BookMarked,
  } from "lucide-react";
  
  export type PageId =
    | "discover"
    | "library"
    | "reading"
    | "map"
    | "profile";
  
  interface SidebarProps {
    activePage: PageId;
    onNavigate: (page: PageId) => void;
  }
  
  const navigationItems = [
    { id: "discover", label: "Keşfet", icon: Compass },
    { id: "library", label: "Kitaplığım", icon: Library },
    { id: "reading", label: "Okuma Alanım", icon: BookOpen },
    { id: "map", label: "Harita", icon: MapPin },
    { id: "profile", label: "Profilim", icon: UserRound },
  ] as const;
  
  export default function Sidebar({
    activePage,
    onNavigate,
  }: SidebarProps) {
    return (
      <>
        <aside className="sidebar">
          <div className="sidebar-brand">
            <div className="brand-icon">
              <BookMarked size={25} />
            </div>
  
            <div>
              <h1>BookMind</h1>
              <span>Discover your next story</span>
            </div>
          </div>
  
          <div className="sidebar-section-label">MENÜ</div>
  
          <nav className="sidebar-navigation">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
  
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  className={`nav-item ${isActive ? "active" : ""}`}
                  onClick={() => onNavigate(item.id)}
                >
                  <Icon size={20} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
  
          <div className="sidebar-bottom">
            <div className="active-book-card">
              <span className="mini-card-label">ŞİMDİ OKUYORSUN</span>
  
              <div className="active-book-content">
                <div className="mini-book-cover">
                  <BookOpen size={21} />
                </div>
  
                <div className="active-book-info">
                  <strong>Henüz kitap yok</strong>
                  <span>Kitaplığından bir kitap seç</span>
                </div>
              </div>
  
              <div className="progress-track">
                <div className="progress-fill" style={{ width: "0%" }} />
              </div>
  
              <span className="progress-caption">
                Okuma yolculuğun burada başlayacak
              </span>
            </div>
  
            <span className="sidebar-version">BOOKMIND · 0.1</span>
          </div>
        </aside>
  
        <nav className="mobile-navigation" aria-label="Mobil navigasyon">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
  
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                className={`mobile-nav-item ${isActive ? "active" : ""}`}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={21} strokeWidth={1.8} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </>
    );
  }
  