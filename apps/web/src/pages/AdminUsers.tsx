
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  UserPlus,
  ShieldCheck,
  Eye,
  X,
  CalendarDays,
  Mail,
  Clock3,
  RefreshCw,
  Trash2,
} from "lucide-react";

import type { User, UserRole } from "../types/user";
import { useAuth } from "../contexts/AuthContext";
import {
  getRegisteredUsers,
  updateRegisteredUser,
  deleteRegisteredUser,
} from "../services/authService";

import "./AdminUsers.css";

type RoleFilter = "all" | UserRole;
type StatusFilter = "all" | "active" | "inactive";
type SortOption = "newest" | "oldest" | "name";

function formatDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Bilinmiyor";
  }

  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(parsedDate);
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase("tr-TR"))
    .join("");
}

function AdminUsers() {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortOption, setSortOption] = useState<SortOption>("newest");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [feedback, setFeedback] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadUsers = () => {
    setIsLoading(true);

    try {
      setUsers(getRegisteredUsers());
    } catch {
      setFeedback("Kullanıcı kayıtları yüklenemedi.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const activeUsers = users.filter((item) => item.isActive).length;
  const inactiveUsers = users.length - activeUsers;

  const lastSevenDays = Date.now() - 7 * 24 * 60 * 60 * 1000;

  const newUsers = users.filter((item) => {
    const createdAt = new Date(item.createdAt).getTime();

    return (
      !Number.isNaN(createdAt) &&
      createdAt >= lastSevenDays &&
      createdAt <= Date.now()
    );
  }).length;

  const filteredUsers = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("tr-TR");

    const result = users.filter((item) => {
      const matchesSearch =
        !normalizedSearch ||
        item.name.toLocaleLowerCase("tr-TR").includes(normalizedSearch) ||
        item.email.toLocaleLowerCase("tr-TR").includes(normalizedSearch);

      const matchesRole =
        roleFilter === "all" || item.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && item.isActive) ||
        (statusFilter === "inactive" && !item.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });

    return result.sort((a, b) => {
      if (sortOption === "name") {
        return a.name.localeCompare(b.name, "tr");
      }

      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();

      return sortOption === "newest"
        ? dateB - dateA
        : dateA - dateB;
    });
  }, [users, search, roleFilter, statusFilter, sortOption]);

  const handleRoleChange = (target: User, role: UserRole) => {
    if (!currentUser) return;

    try {
      const updatedUser = updateRegisteredUser(
        target.id,
        { role },
        currentUser.id,
      );

      setUsers((previous) =>
        previous.map((item) =>
          item.id === updatedUser.id ? updatedUser : item,
        ),
      );

      setSelectedUser(updatedUser);
      setFeedback(`${updatedUser.name} kullanıcısının rolü güncellendi.`);
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "Kullanıcı rolü güncellenemedi.",
      );
    }
  };

  const handleStatusChange = (target: User) => {
    if (!currentUser) return;

    try {
      const updatedUser = updateRegisteredUser(
        target.id,
        { isActive: !target.isActive },
        currentUser.id,
      );

      setUsers((previous) =>
        previous.map((item) =>
          item.id === updatedUser.id ? updatedUser : item,
        ),
      );

      setSelectedUser(updatedUser);

      setFeedback(
        updatedUser.isActive
          ? `${updatedUser.name} hesabı aktifleştirildi.`
          : `${updatedUser.name} hesabı pasifleştirildi.`,
      );
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "Kullanıcı durumu güncellenemedi.",
      );
    }
  };

  const handleDeleteUser = (target: User) => {
    if (!currentUser) return;

    if (target.id === currentUser.id) {
      setFeedback("Kendi hesabını silemezsin.");
      return;
    }

    const confirmed = window.confirm(
      `"${target.name}" adlı kullanıcıyı kalıcı olarak silmek istediğine emin misin? Bu işlem geri alınamaz.`,
    );

    if (!confirmed) return;

    try {
      deleteRegisteredUser(target.id, currentUser.id);

      setUsers((previous) =>
        previous.filter((item) => item.id !== target.id),
      );

      setSelectedUser((previous) =>
        previous?.id === target.id ? null : previous,
      );

      setFeedback(`${target.name} kullanıcısı başarıyla silindi.`);
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "Kullanıcı silinemedi.",
      );
    }
  };

  const handleRefresh = () => {
    setFeedback("");
    loadUsers();
  };

  return (
    <section className="admin-users-page">
      <header className="admin-users-header">
        <div>
          <span className="admin-users-eyebrow">
            BOOKMIND / KULLANICI YÖNETİMİ
          </span>
          <h2>Kullanıcılar</h2>
          <p>
            Platforma kayıtlı kullanıcıları görüntüle ve hesaplarını yönet.
          </p>
        </div>

        <button
          type="button"
          className="admin-users-refresh"
          onClick={handleRefresh}
          title="Listeyi yenile"
        >
          <RefreshCw size={16} />
          <span>Yenile</span>
        </button>
      </header>

      <div className="admin-users-stats">
        <article className="admin-users-stat">
          <div className="admin-users-stat-icon total">
            <Users size={20} />
          </div>
          <div>
            <span>Toplam kullanıcı</span>
            <strong>{users.length}</strong>
          </div>
        </article>

        <article className="admin-users-stat">
          <div className="admin-users-stat-icon active">
            <UserCheck size={20} />
          </div>
          <div>
            <span>Aktif kullanıcı</span>
            <strong>{activeUsers}</strong>
          </div>
        </article>

        <article className="admin-users-stat">
          <div className="admin-users-stat-icon inactive">
            <UserX size={20} />
          </div>
          <div>
            <span>Pasif kullanıcı</span>
            <strong>{inactiveUsers}</strong>
          </div>
        </article>

        <article className="admin-users-stat">
          <div className="admin-users-stat-icon new">
            <UserPlus size={20} />
          </div>
          <div>
            <span>Son 7 günde kayıt</span>
            <strong>{newUsers}</strong>
          </div>
        </article>
      </div>

      {feedback && (
        <div className="admin-users-feedback" role="status">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback("")}
            aria-label="Bildirimi kapat"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="admin-users-panel">
        <div className="admin-users-panel-heading">
          <div>
            <h3>Kayıtlı kullanıcılar</h3>
            <p>{filteredUsers.length} kullanıcı listeleniyor</p>
          </div>
        </div>

        <div className="admin-users-toolbar">
          <label className="admin-users-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="İsim veya e-posta ara..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <select
            aria-label="Rol filtresi"
            value={roleFilter}
            onChange={(event) =>
              setRoleFilter(event.target.value as RoleFilter)
            }
          >
            <option value="all">Tüm roller</option>
            <option value="user">Kullanıcı</option>
            <option value="admin">Yönetici</option>
          </select>

          <select
            aria-label="Durum filtresi"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
          >
            <option value="all">Tüm durumlar</option>
            <option value="active">Aktif</option>
            <option value="inactive">Pasif</option>
          </select>

          <select
            aria-label="Sıralama"
            value={sortOption}
            onChange={(event) =>
              setSortOption(event.target.value as SortOption)
            }
          >
            <option value="newest">En yeni kayıt</option>
            <option value="oldest">En eski kayıt</option>
            <option value="name">İsme göre</option>
          </select>
        </div>

        {isLoading ? (
          <div className="admin-users-empty">
            <RefreshCw size={25} />
            <strong>Kullanıcılar yükleniyor...</strong>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="admin-users-empty">
            <Users size={30} />
            <strong>Kullanıcı bulunamadı</strong>
            <span>Arama veya filtre kriterlerini değiştirebilirsin.</span>
          </div>
        ) : (
          <div className="admin-users-table-wrapper">
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>KULLANICI</th>
                  <th>ROL</th>
                  <th>KAYIT TARİHİ</th>
                  <th>HESAP DURUMU</th>
                  <th>İŞLEMLER</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((item) => {
                  const isCurrentUser = item.id === currentUser?.id;

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="admin-users-person">
                          {item.profileImage ? (
                            <img
                              src={item.profileImage}
                              alt={`${item.name} profil fotoğrafı`}
                            />
                          ) : (
                            <div className="admin-users-avatar">
                              {getInitials(item.name)}
                            </div>
                          )}

                          <div>
                            <strong>{item.name}</strong>
                            <span>{item.email}</span>
                            {isCurrentUser && (
                              <small>Senin hesabın</small>
                            )}
                          </div>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`admin-users-role ${
                            item.role === "admin" ? "admin" : "user"
                          }`}
                        >
                          {item.role === "admin" ? (
                            <ShieldCheck size={13} />
                          ) : (
                            <Users size={13} />
                          )}
                          {item.role === "admin" ? "Yönetici" : "Kullanıcı"}
                        </span>
                      </td>

                      <td>{formatDate(item.createdAt)}</td>

                      <td>
                        <span
                          className={`admin-users-status ${
                            item.isActive ? "active" : "inactive"
                          }`}
                        >
                          <span />
                          {item.isActive ? "Aktif" : "Pasif"}
                        </span>
                      </td>

                      <td>
                        <div className="admin-users-actions">
                          <button
                            type="button"
                            title="Kullanıcı detayları"
                            aria-label={`${item.name} detaylarını görüntüle`}
                            onClick={() => setSelectedUser(item)}
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            type="button"
                            title={
                              isCurrentUser
                                ? "Kendi hesabının durumunu değiştiremezsin"
                                : item.isActive
                                  ? "Hesabı pasifleştir"
                                  : "Hesabı aktifleştir"
                            }
                            aria-label={
                              item.isActive
                                ? "Hesabı pasifleştir"
                                : "Hesabı aktifleştir"
                            }
                            disabled={isCurrentUser}
                            onClick={() => handleStatusChange(item)}
                          >
                            {item.isActive ? (
                              <UserX size={16} />
                            ) : (
                              <UserCheck size={16} />
                            )}
                          </button>

                          <button
                            type="button"
                            className="admin-users-delete-button"
                            title={
                              isCurrentUser
                                ? "Kendi hesabını silemezsin"
                                : "Kullanıcıyı sil"
                            }
                            aria-label={`${item.name} kullanıcısını sil`}
                            disabled={isCurrentUser}
                            onClick={() => handleDeleteUser(item)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedUser && (
        <div
          className="admin-users-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedUser(null);
            }
          }}
        >
          <section
            className="admin-users-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-user-detail-title"
          >
            <header className="admin-users-modal-header">
              <div>
                <span>KULLANICI DETAYI</span>
                <h3 id="admin-user-detail-title">Hesap bilgileri</h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Pencereyi kapat"
              >
                <X size={19} />
              </button>
            </header>

            <div className="admin-users-profile">
              {selectedUser.profileImage ? (
                <img
                  src={selectedUser.profileImage}
                  alt={selectedUser.name}
                />
              ) : (
                <div className="admin-users-profile-avatar">
                  {getInitials(selectedUser.name)}
                </div>
              )}

              <div>
                <h4>{selectedUser.name}</h4>
                <span>{selectedUser.email}</span>
              </div>
            </div>

            <div className="admin-users-detail-list">
              <div>
                <Mail size={17} />
                <span>E-posta</span>
                <strong>{selectedUser.email}</strong>
              </div>

              <div>
                <ShieldCheck size={17} />
                <span>Rol</span>
                <strong>
                  {selectedUser.role === "admin" ? "Yönetici" : "Kullanıcı"}
                </strong>
              </div>

              <div>
                <CalendarDays size={17} />
                <span>Kayıt tarihi</span>
                <strong>{formatDate(selectedUser.createdAt)}</strong>
              </div>

              <div>
                <Clock3 size={17} />
                <span>Hesap durumu</span>
                <strong>
                  {selectedUser.isActive ? "Aktif" : "Pasif"}
                </strong>
              </div>
            </div>

            <div className="admin-users-edit-section">
              <label>
                Kullanıcı rolü
                <select
                  value={selectedUser.role}
                  disabled={selectedUser.id === currentUser?.id}
                  onChange={(event) =>
                    handleRoleChange(
                      selectedUser,
                      event.target.value as UserRole,
                    )
                  }
                >
                  <option value="user">Kullanıcı</option>
                  <option value="admin">Yönetici</option>
                </select>
              </label>

              <button
                type="button"
                className={
                  selectedUser.isActive
                    ? "admin-users-deactivate"
                    : "admin-users-activate"
                }
                disabled={selectedUser.id === currentUser?.id}
                onClick={() => handleStatusChange(selectedUser)}
              >
                {selectedUser.isActive
                  ? "Hesabı pasifleştir"
                  : "Hesabı aktifleştir"}
              </button>
            </div>

            <footer className="admin-users-modal-footer">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
              >
                Kapat
              </button>

              <button
                type="button"
                className="admin-users-modal-delete"
                disabled={selectedUser.id === currentUser?.id}
                onClick={() => handleDeleteUser(selectedUser)}
              >
                <Trash2 size={15} />
                Kullanıcıyı Sil
              </button>
            </footer>
          </section>
        </div>
      )}
    </section>
  );
}

export default AdminUsers;
