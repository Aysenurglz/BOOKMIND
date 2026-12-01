
import { useState } from "react";
import type React from "react";

import {
  LayoutDashboard,
  MapPin,
  BookOpen,
  Users,
  Sparkles,
  LogOut,
  Library,
  Store,
  ArrowUpRight,
  Menu,
  X,
} from "lucide-react";

import { useAuth } from "../contexts/AuthContext";
import AdminPlaces from "./AdminPlaces";
import AdminBooks from "./AdminBooks";
import AdminUsers from "./AdminUsers";

import "./AdminDashboard.css";

type AdminSection =
  | "overview"
  | "places"
  | "books"
  | "users"
  | "recommendations";

const navigationItems = [
  {
    id: "overview",
    label: "Genel Bakış",
    icon: LayoutDashboard,
  },
  {
    id: "places",
    label: "Mekân Yönetimi",
    icon: MapPin,
  },
  {
    id: "books",
    label: "Kitap Yönetimi",
    icon: BookOpen,
  },
  {
    id: "users",
    label: "Kullanıcı Yönetimi",
    icon: Users,
  },
  {
    id: "recommendations",
    label: "Öneri Yönetimi",
    icon: Sparkles,
  },
] as const;

function AdminDashboard() {
  const [activeSection, setActiveSection] =
    useState<AdminSection>("overview");

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { user, logout } = useAuth();

  const handleNavigation = (section: AdminSection) => {
    setActiveSection(section);
    setIsMobileMenuOpen(false);
  };

  const currentSection = navigationItems.find(
    (item) => item.id === activeSection,
  );

  const renderContent = () => {
    switch (activeSection) {
      case "overview":
        return <OverviewSection onNavigate={handleNavigation} />;

      case "places":
        return <AdminPlaces />;

      case "books":
        return <AdminBooks />;

      case "users":
        return <AdminUsers />;

      case "recommendations":
        return (
          <ComingSoonSection
            title="Öneri Yönetimi"
            description="Kitap önerileri, kategoriler ve öneri içerikleri burada yönetilecek."
            icon={<Sparkles size={30} />}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="admin-dashboard">
      {isMobileMenuOpen && (
        <button
          className="admin-mobile-backdrop"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-label="Menüyü kapat"
        />
      )}

      <aside
        className={`admin-sidebar ${
          isMobileMenuOpen ? "mobile-open" : ""
        }`}
      >
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <BookOpen size={24} />
          </div>

          <div>
            <h1>BookMind</h1>
            <span>YÖNETİM PANELİ</span>
          </div>

          <button
            className="admin-mobile-close"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Menüyü kapat"
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-sidebar-label">YÖNETİM</div>

        <nav className="admin-navigation">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-item ${
                  isActive ? "active" : ""
                }`}
                onClick={() => handleNavigation(item.id)}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-user-card">
            <div className="admin-user-avatar">
              {user?.name?.charAt(0).toLocaleUpperCase("tr") || "A"}
            </div>

            <div className="admin-user-info">
              <strong>{user?.name || "Yönetici"}</strong>
              <span>Yönetici</span>
            </div>
          </div>

          <button
            type="button"
            className="admin-logout-button"
            onClick={logout}
          >
            <LogOut size={18} />
            <span>Çıkış Yap</span>
          </button>

          <span className="admin-version">BOOKMIND · ADMIN</span>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-mobile-menu-button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Menüyü aç"
          >
            <Menu size={22} />
          </button>

          <div className="admin-topbar-heading">
            <span>BOOKMIND / YÖNETİM</span>
            <h2>{currentSection?.label || "Yönetim Paneli"}</h2>
          </div>

          <div className="admin-topbar-user">
            <span>{user?.name || "Yönetici"}</span>

            <div className="admin-topbar-avatar">
              {user?.name?.charAt(0).toLocaleUpperCase("tr") || "A"}
            </div>
          </div>
        </header>

        <div className="admin-content">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

interface OverviewSectionProps {
  onNavigate: (section: AdminSection) => void;
}

function OverviewSection({ onNavigate }: OverviewSectionProps) {
  const overviewCards = [
    {
      label: "Mekân Yönetimi",
      description: "Kitapçı ve kütüphaneleri yönet",
      icon: MapPin,
      section: "places" as const,
    },
    {
      label: "Kitap Yönetimi",
      description: "Kitap kataloğunu düzenle",
      icon: BookOpen,
      section: "books" as const,
    },
    {
      label: "Kullanıcı Yönetimi",
      description: "Kullanıcı kayıtlarını görüntüle",
      icon: Users,
      section: "users" as const,
    },
    {
      label: "Öneri Yönetimi",
      description: "Öneri içeriklerini düzenle",
      icon: Sparkles,
      section: "recommendations" as const,
    },
  ];

  return (
    <div className="admin-overview">
      <section className="admin-welcome">
        <div>
          <span>BOOKMIND YÖNETİM MERKEZİ</span>
          <h2>Yönetim paneline hoş geldin.</h2>

          <p>
            BookMind platformundaki içerikleri ve kullanıcı deneyimini
            buradan yönetebilirsin.
          </p>
        </div>

        <div className="admin-welcome-icon">
          <Library size={42} />
        </div>
      </section>

      <section className="admin-overview-heading">
        <div>
          <h3>Yönetim Alanları</h3>
          <p>Yönetmek istediğin bölümü seç.</p>
        </div>
      </section>

      <section className="admin-overview-grid">
        {overviewCards.map((card) => {
          const Icon = card.icon;

          return (
            <button
              type="button"
              className="admin-overview-card"
              key={card.section}
              onClick={() => onNavigate(card.section)}
            >
              <div className="admin-overview-card-icon">
                <Icon size={22} />
              </div>

              <div className="admin-overview-card-content">
                <h4>{card.label}</h4>
                <p>{card.description}</p>
              </div>

              <ArrowUpRight size={19} />
            </button>
          );
        })}
      </section>

      <section className="admin-overview-note">
        <div className="admin-note-icon">
          <Store size={20} />
        </div>

        <div>
          <strong>Kitap Haritası</strong>

          <p>
            Haritada gösterilecek kitapçı ve kütüphaneleri Mekân Yönetimi
            bölümünden ekleyebilir ve düzenleyebilirsin.
          </p>
        </div>
      </section>
    </div>
  );
}

interface ComingSoonSectionProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

function ComingSoonSection({
  title,
  description,
  icon,
}: ComingSoonSectionProps) {
  return (
    <section className="admin-coming-soon">
      <div className="admin-coming-soon-icon">{icon}</div>

      <span>YÖNETİM ALANI</span>

      <h2>{title}</h2>

      <p>{description}</p>

      <small>
        Bu bölüm sonraki geliştirme aşamasında hazırlanacak.
      </small>
    </section>
  );
}

export default AdminDashboard;
