
import { useEffect, useState } from "react";
import {
  BookOpen,
  Clock,
  Flame,
  Target,
  Play,
  Pause,
  RotateCcw,
  Check,
  CalendarDays,
  Timer,
} from "lucide-react";
import { useLibrary } from "../contexts/LibraryContext";
import "./Reading.css";

type ReadingSession = {
  id: number;
  date: string;
  duration: number;
  pages: number;
  bookTitle: string;
};

const STORAGE_KEY = "bookmind-reading-sessions";
const GOAL_KEY = "bookmind-daily-goal";

const presets = [15, 25, 45, 60];

function Reading() {
  const { library, updateProgress, updateBookStatus } = useLibrary();

  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [remainingSeconds, setRemainingSeconds] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const [dailyGoal, setDailyGoal] = useState(() => {
    const saved = localStorage.getItem(GOAL_KEY);
    return saved ? Number(saved) : 30;
  });

  const [sessions, setSessions] = useState<ReadingSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ReadingSession[]) : [];
    } catch {
      return [];
    }
  });

  const [selectedBookId, setSelectedBookId] = useState<number | "">("");
  const [pagesRead, setPagesRead] = useState(0);
  const [manualMinutes, setManualMinutes] = useState(20);
  const [showManualEntry, setShowManualEntry] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(GOAL_KEY, String(dailyGoal));
  }, [dailyGoal]);

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setRemainingSeconds((current) => {
        if (current <= 1) {
          setIsRunning(false);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning]);

  const today = new Date().toLocaleDateString("en-CA");

  const todaySessions = sessions.filter((session) => session.date === today);

  const todayMinutes = todaySessions.reduce(
    (total, session) => total + session.duration,
    0,
  );

  const todayPages = todaySessions.reduce(
    (total, session) => total + session.pages,
    0,
  );

  const totalMinutes = sessions.reduce(
    (total, session) => total + session.duration,
    0,
  );

  const goalProgress = Math.min((todayMinutes / dailyGoal) * 100, 100);

  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    const dateKey = date.toLocaleDateString("en-CA");

    const minutes = sessions
      .filter((session) => session.date === dateKey)
      .reduce((total, session) => total + session.duration, 0);

    return {
      label: date.toLocaleDateString("tr-TR", { weekday: "short" }),
      minutes,
    };
  });

  const maxWeeklyMinutes = Math.max(
    dailyGoal,
    ...weeklyData.map((day) => day.minutes),
    30,
  );

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
  };

  function selectPreset(minutes: number) {
    setSelectedMinutes(minutes);
    setRemainingSeconds(minutes * 60);
    setIsRunning(false);
  }

  function resetTimer() {
    setIsRunning(false);
    setRemainingSeconds(selectedMinutes * 60);
  }

  function saveSession(duration: number, pages: number) {
    if (duration <= 0) return;

    const selectedBook = library.find(
      (item) => item.book.id === selectedBookId,
    );

    const session: ReadingSession = {
      id: Date.now(),
      date: new Date().toLocaleDateString("en-CA"),
      duration,
      pages,
      bookTitle: selectedBook?.book.title ?? "Kitap belirtilmedi",
    };

    setSessions((current) => [session, ...current]);

    if (selectedBook && pages > 0) {
      updateProgress(
        selectedBook.book.id,
        selectedBook.currentPage + pages,
      );

      if (selectedBook.currentPage + pages >= selectedBook.book.pages) {
        updateBookStatus(selectedBook.book.id, "completed");
      } else if (selectedBook.status === "want-to-read") {
        updateBookStatus(selectedBook.book.id, "reading");
      }
    }

    setPagesRead(0);
    setShowManualEntry(false);
  }

  function saveTimerSession() {
    const elapsedMinutes = Math.floor(
      (selectedMinutes * 60 - remainingSeconds) / 60,
    );

    if (elapsedMinutes <= 0) return;

    saveSession(elapsedMinutes, pagesRead);
    resetTimer();
  }

  const selectedBook = library.find(
    (item) => item.book.id === selectedBookId,
  );

  return (
    <div className="reading-page">
      <section className="reading-welcome">
        <div>
          <span className="reading-eyebrow">KENDİNE ZAMAN AYIR</span>
          <h2>Okuma Alanın</h2>
          <p>
            Her sayfa yeni bir yolculuk. Bugün kendin için biraz zaman ayır.
          </p>
        </div>

        <div className="reading-welcome-icon">
          <BookOpen size={32} />
        </div>
      </section>

      <section className="reading-stats">
        <article className="reading-stat-card">
          <span className="reading-stat-icon green">
            <Clock size={20} />
          </span>
          <div>
            <strong>{todayMinutes}</strong>
            <span>Bugün dakika</span>
          </div>
        </article>

        <article className="reading-stat-card">
          <span className="reading-stat-icon blue">
            <BookOpen size={20} />
          </span>
          <div>
            <strong>{todayPages}</strong>
            <span>Bugün sayfa</span>
          </div>
        </article>

        <article className="reading-stat-card">
          <span className="reading-stat-icon gold">
            <Flame size={20} />
          </span>
          <div>
            <strong>{totalMinutes}</strong>
            <span>Toplam dakika</span>
          </div>
        </article>
      </section>

      <div className="reading-main-grid">
        <section className="focus-card">
          <div className="reading-section-heading">
            <div>
              <span className="reading-eyebrow">ODAKLANMA ZAMANI</span>
              <h3>Okuma sayacı</h3>
            </div>
            <Timer size={22} />
          </div>

          <div className="timer-presets">
            {presets.map((minutes) => (
              <button
                key={minutes}
                className={selectedMinutes === minutes ? "active" : ""}
                onClick={() => selectPreset(minutes)}
                disabled={isRunning}
              >
                {minutes} dk
              </button>
            ))}
          </div>

          <div
            className="timer-circle"
            style={{
              "--timer-progress": `${(remainingSeconds / (selectedMinutes * 60)) * 100}%`,
            } as React.CSSProperties}
          >
            <div className="timer-circle-inner">
              <span>{formatTime(remainingSeconds)}</span>
              <small>{isRunning ? "Odaklanıyorsun" : "Okumaya hazır"}</small>
            </div>
          </div>

          <div className="timer-controls">
            <button
              className="timer-start-button"
              onClick={() => setIsRunning((current) => !current)}
              disabled={remainingSeconds === 0}
            >
              {isRunning ? <Pause size={18} /> : <Play size={18} />}
              {isRunning ? "Duraklat" : "Başlat"}
            </button>

            <button
              className="timer-reset-button"
              onClick={resetTimer}
              aria-label="Sayacı sıfırla"
            >
              <RotateCcw size={18} />
            </button>
          </div>

          <div className="timer-save-area">
            <label htmlFor="reading-book-select">Hangi kitabı okuyorsun?</label>
            <select
              id="reading-book-select"
              value={selectedBookId}
              onChange={(event) =>
                setSelectedBookId(
                  event.target.value === ""
                    ? ""
                    : Number(event.target.value),
                )
              }
            >
              <option value="">Kitap seç (isteğe bağlı)</option>
              {library.map((item) => (
                <option key={item.book.id} value={item.book.id}>
                  {item.book.title}
                </option>
              ))}
            </select>

            {selectedBook && (
              <p className="reading-selected-book">
                {selectedBook.currentPage} / {selectedBook.book.pages} sayfa
                okunmuş
              </p>
            )}

            <label htmlFor="timer-pages">Bu oturumda okunan sayfa</label>
            <input
              id="timer-pages"
              type="number"
              min={0}
              value={pagesRead}
              onChange={(event) =>
                setPagesRead(Math.max(0, Number(event.target.value)))
              }
            />

            <button
              className="timer-save-button"
              onClick={saveTimerSession}
              disabled={remainingSeconds === selectedMinutes * 60}
            >
              <Check size={16} />
              Oturumu kaydet
            </button>
          </div>
        </section>

        <div className="reading-side-column">
          <section className="goal-card">
            <div className="reading-section-heading">
              <div>
                <span className="reading-eyebrow">GÜNLÜK HEDEF</span>
                <h3>Bugünkü hedefin</h3>
              </div>
              <Target size={22} />
            </div>

            <div className="goal-progress-info">
              <strong>{todayMinutes} dk</strong>
              <span>/ {dailyGoal} dk</span>
            </div>

            <div className="goal-progress-track">
              <div
                className="goal-progress-fill"
                style={{ width: `${goalProgress}%` }}
              />
            </div>

            <p>
              {goalProgress >= 100
                ? "Harika! Bugünkü okuma hedefini tamamladın."
                : `Hedefine ulaşmak için ${Math.max(0, dailyGoal - todayMinutes)} dakika daha oku.`}
            </p>

            <label htmlFor="daily-goal">Günlük hedefini ayarla</label>
            <div className="goal-input-row">
              <input
                id="daily-goal"
                type="number"
                min={15}
                max={120}
                step={5}
                value={dailyGoal}
                onChange={(event) =>
                  setDailyGoal(
                    Math.max(15, Math.min(120, Number(event.target.value))),
                  )
                }
              />
              <span>dakika</span>
            </div>
          </section>

          <section className="weekly-card">
            <div className="reading-section-heading">
              <div>
                <span className="reading-eyebrow">OKUMA ALIŞKANLIĞIN</span>
                <h3>Son 7 gün</h3>
              </div>
              <CalendarDays size={22} />
            </div>

            <div className="weekly-chart">
              {weeklyData.map((day, index) => (
                <div className="weekly-chart-column" key={`${day.label}-${index}`}>
                  <span className="weekly-chart-value">
                    {day.minutes > 0 ? day.minutes : ""}
                  </span>
                  <div className="weekly-bar-track">
                    <div
                      className="weekly-bar"
                      style={{
                        height: `${day.minutes > 0 ? Math.max(8, (day.minutes / maxWeeklyMinutes) * 100) : 0}%`,
                      }}
                    />
                  </div>
                  <span className="weekly-chart-label">{day.label}</span>
                </div>
              ))}
            </div>
          </section>

          <button
            className="manual-session-button"
            onClick={() => setShowManualEntry((current) => !current)}
          >
            <Clock size={17} />
            Manuel okuma süresi ekle
          </button>

          {showManualEntry && (
            <section className="manual-session-card">
              <h3>Okuma oturumu ekle</h3>

              <label htmlFor="manual-minutes">Okuma süresi (dakika)</label>
              <input
                id="manual-minutes"
                type="number"
                min={1}
                value={manualMinutes}
                onChange={(event) =>
                  setManualMinutes(Math.max(1, Number(event.target.value)))
                }
              />

              <label htmlFor="manual-pages">Okunan sayfa</label>
              <input
                id="manual-pages"
                type="number"
                min={0}
                value={pagesRead}
                onChange={(event) =>
                  setPagesRead(Math.max(0, Number(event.target.value)))
                }
              />

              <button
                onClick={() => saveSession(manualMinutes, pagesRead)}
              >
                Oturumu kaydet
              </button>
            </section>
          )}
        </div>
      </div>

      <section className="reading-history">
        <div className="reading-section-heading">
          <div>
            <span className="reading-eyebrow">OKUMA GEÇMİŞİ</span>
            <h3>Son oturumların</h3>
          </div>
          <Clock size={22} />
        </div>

        {sessions.length === 0 ? (
          <div className="reading-history-empty">
            <BookOpen size={25} />
            <p>Henüz kayıtlı bir okuma oturumun yok.</p>
            <span>İlk oturumunu tamamladığında burada görebileceksin.</span>
          </div>
        ) : (
          <div className="reading-history-list">
            {sessions.slice(0, 8).map((session) => (
              <div className="reading-history-item" key={session.id}>
                <div className="history-icon">
                  <BookOpen size={18} />
                </div>

                <div className="history-book">
                  <strong>{session.bookTitle}</strong>
                  <span>
                    {new Date(`${session.date}T12:00:00`).toLocaleDateString(
                      "tr-TR",
                    )}
                  </span>
                </div>

                <div className="history-detail">
                  <strong>{session.duration} dk</strong>
                  <span>{session.pages} sayfa</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Reading;
