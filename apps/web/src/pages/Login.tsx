
import { useState, type FormEvent } from "react";
import {
  BookOpen,
  Mail,
  Lock,
  ArrowRight,
  UserRound,
} from "lucide-react";

import "./Login.css";

interface LoginProps {
  onSubmit: (email: string, password: string) => Promise<void>;
  onRegister: (
    name: string,
    email: string,
    password: string,
  ) => Promise<void>;
}

export default function Login({ onSubmit, onRegister }: LoginProps) {
  const [isRegistering, setIsRegistering] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const resetMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    resetMessages();
    setIsSubmitting(true);

    try {
      if (isRegistering) {
        await onRegister(name, email, password);
      } else {
        await onSubmit(email, password);
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Bir hata oluştu. Tekrar dene.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleMode = () => {
    setIsRegistering((current) => !current);
    setName("");
    setEmail("");
    setPassword("");
    resetMessages();
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand">
          <div className="login-brand-icon">
            <BookOpen size={28} />
          </div>
          <h1>BookMind</h1>
          <span>Discover your next story</span>
        </div>

        <div className="login-heading">
          <h2>
            {isRegistering ? "Aramıza hoş geldin" : "Tekrar hoş geldin"}
          </h2>
          <p>
            {isRegistering
              ? "Kendi kitap yolculuğunu oluşturmaya başla."
              : "Kitaplarla dolu yolculuğuna devam et."}
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {isRegistering && (
            <>
              <label htmlFor="register-name">Ad soyad</label>
              <div className="login-input-wrapper">
                <UserRound size={19} />
                <input
                  id="register-name"
                  type="text"
                  placeholder="Adın ve soyadın"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  minLength={2}
                  required
                />
              </div>
            </>
          )}

          <label htmlFor="login-email">E-posta adresi</label>
          <div className="login-input-wrapper">
            <Mail size={19} />
            <input
              id="login-email"
              type="email"
              placeholder="ornek@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <label htmlFor="login-password">Şifre</label>
          <div className="login-input-wrapper">
            <Lock size={19} />
            <input
              id="login-password"
              type="password"
              placeholder={
                isRegistering ? "En az 8 karakter" : "Şifreni gir"
              }
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={
                isRegistering ? "new-password" : "current-password"
              }
              minLength={isRegistering ? 8 : undefined}
              required
            />
          </div>

          {error && <p className="login-error">{error}</p>}
          {success && <p className="login-success">{success}</p>}

          <button
            className="login-submit"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Lütfen bekle..."
              : isRegistering
                ? "Hesap Oluştur"
                : "Giriş Yap"}

            {!isSubmitting && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="login-mode-switch">
          <span>
            {isRegistering
              ? "Zaten hesabın var mı?"
              : "Henüz hesabın yok mu?"}
          </span>

          <button type="button" onClick={toggleMode}>
            {isRegistering ? "Giriş Yap" : "Kayıt Ol"}
          </button>
        </div>

        <p className="login-footer">
          Her kitap yeni bir yolculuğun başlangıcıdır.
        </p>
      </section>
    </main>
  );
}
