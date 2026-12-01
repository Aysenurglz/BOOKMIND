
import { useState } from "react";

import Layout from "./components/layout/Layout";
import type { PageId } from "./components/layout/Sidebar";

import Discover from "./pages/Discover";
import Library from "./pages/Library";
import Reading from "./pages/Reading";
import Map from "./pages/Map";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";

import { useAuth } from "./contexts/AuthContext";
import {
  loginUser,
  registerUser,
} from "./services/authService";

import "./App.css";

const pageInformation: Record<
  PageId,
  { title: string; description: string }
> = {
  discover: {
    title: "Keşfet",
    description: "Yeni kitaplar ve sana özel öneriler.",
  },
  library: {
    title: "Kitaplığım",
    description: "Okuduğun, okuyacağın ve tamamladığın kitapları yönet.",
  },
  reading: {
    title: "Okuma Alanım",
    description: "Okuma sürelerini takip et ve hedeflerine ulaş.",
  },
  map: {
    title: "Kitap Haritası",
    description: "Kitapçıları ve kütüphaneleri keşfet.",
  },
  profile: {
    title: "Profilim",
    description: "Kişisel bilgilerini, tercihlerini ve hedeflerini yönet.",
  },
};

function App() {
  const {
    user,
    isAuthenticated,
    isLoading,
    completeLogin,
  } = useAuth();

  const [activePage, setActivePage] = useState<PageId>("discover");

  const handleLogin = async (email: string, password: string) => {
    const authenticatedUser = loginUser({ email, password });
    completeLogin(authenticatedUser);
  };

  const handleRegister = async (
    name: string,
    email: string,
    password: string,
  ) => {
    const newUser = registerUser({ name, email, password });
    completeLogin(newUser);
  };

  if (isLoading) {
    return (
      <div className="app-loading">
        <span>BookMind yükleniyor...</span>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Login
        onSubmit={handleLogin}
        onRegister={handleRegister}
      />
    );
  }

  if (user.role === "admin") {
    return <AdminDashboard />;
  }

  const currentPage = pageInformation[activePage];

  return (
    <Layout
      activePage={activePage}
      onNavigate={setActivePage}
      title={currentPage.title}
    >
      {activePage === "discover" ? (
        <Discover />
      ) : activePage === "library" ? (
        <Library />
      ) : activePage === "reading" ? (
        <Reading />
      ) : activePage === "map" ? (
        <Map />
      ) : activePage === "profile" ? (
        <Profile />
      ) : (
        <section className="content-placeholder">
          <div className="placeholder-icon">✦</div>
          <h2>{currentPage.title} alanı hazırlanıyor</h2>
          <p>{currentPage.description}</p>
        </section>
      )}
    </Layout>
  );
}

export default App;
