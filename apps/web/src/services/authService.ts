
import type {
    User,
    LoginCredentials,
    RegisterCredentials,
    UserRole,
  } from "../types/user";
  
  const USERS_STORAGE_KEY = "bookmind-users";
  
  type StoredAccount = User & {
    password: string;
  };
  
  const DEFAULT_ADMIN: StoredAccount = {
    id: "bookmind-default-admin",
    name: "BookMind Admin",
    email: "admin@bookmind.local",
    password: "BookMindAdmin123!",
    role: "admin",
    profileImage: null,
    createdAt: new Date().toISOString(),
    isActive: true,
  };
  
  function normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }
  
  function createUserId(): string {
    return crypto.randomUUID();
  }
  
  function saveUsers(users: StoredAccount[]): void {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  }
  
  function getUsers(): StoredAccount[] {
    try {
      const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);
      const parsed: unknown = storedUsers ? JSON.parse(storedUsers) : [];
  
      if (!Array.isArray(parsed)) {
        throw new Error("Geçersiz kullanıcı verisi.");
      }
  
      const users: StoredAccount[] = parsed.map((item) => {
        const account = item as StoredAccount;
  
        return {
          ...account,
          isActive: account.isActive ?? true,
        };
      });
  
      const adminExists = users.some(
        (user) =>
          normalizeEmail(user.email) ===
          normalizeEmail(DEFAULT_ADMIN.email),
      );
  
      if (!adminExists) {
        users.push({ ...DEFAULT_ADMIN });
      }
  
      saveUsers(users);
      return users;
    } catch {
      const users: StoredAccount[] = [{ ...DEFAULT_ADMIN }];
      saveUsers(users);
      return users;
    }
  }
  
  function toPublicUser(account: StoredAccount): User {
    const { password: _password, ...publicUser } = account;
    return publicUser;
  }
  
  export function registerUser(
    credentials: RegisterCredentials,
  ): User {
    const name = credentials.name.trim();
    const email = normalizeEmail(credentials.email);
    const password = credentials.password;
  
    if (!name || !email || !password) {
      throw new Error("Tüm alanları doldurmalısın.");
    }
  
    if (name.length < 2) {
      throw new Error("Ad en az 2 karakter olmalıdır.");
    }
  
    if (password.length < 8) {
      throw new Error("Şifre en az 8 karakter olmalıdır.");
    }
  
    const users = getUsers();
  
    const existingUser = users.find(
      (user) => normalizeEmail(user.email) === email,
    );
  
    if (existingUser) {
      throw new Error("Bu e-posta adresi zaten kayıtlı.");
    }
  
    const newUser: StoredAccount = {
      id: createUserId(),
      name,
      email,
      role: "user",
      profileImage: null,
      createdAt: new Date().toISOString(),
      isActive: true,
      password,
    };
  
    saveUsers([...users, newUser]);
  
    return toPublicUser(newUser);
  }
  
  export function loginUser(
    credentials: LoginCredentials,
  ): User {
    const email = normalizeEmail(credentials.email);
    const password = credentials.password;
  
    if (!email || !password) {
      throw new Error("E-posta ve şifre zorunludur.");
    }
  
    const users = getUsers();
  
    const account = users.find(
      (user) =>
        normalizeEmail(user.email) === email &&
        user.password === password,
    );
  
    if (!account) {
      throw new Error("E-posta veya şifre hatalı.");
    }
  
    if (!account.isActive) {
      throw new Error(
        "Hesabın pasif durumda. Giriş yapabilmek için yöneticiyle iletişime geçmelisin.",
      );
    }
  
    return toPublicUser(account);
  }
  
  export function getRegisteredUsers(): User[] {
    return getUsers().map(toPublicUser);
  }
  
  export function updateRegisteredUser(
    userId: string,
    updates: Partial<Pick<User, "role" | "isActive">>,
    actingAdminId: string,
  ): User {
    const users = getUsers();
  
    const actingAdmin = users.find(
      (user) => user.id === actingAdminId,
    );
  
    if (
      !actingAdmin ||
      actingAdmin.role !== "admin" ||
      !actingAdmin.isActive
    ) {
      throw new Error("Bu işlem için yönetici yetkisi gereklidir.");
    }
  
    if (userId === actingAdminId) {
      throw new Error(
        "Kendi yönetici hesabının rolünü veya durumunu buradan değiştiremezsin.",
      );
    }
  
    const targetUser = users.find((user) => user.id === userId);
  
    if (!targetUser) {
      throw new Error("Kullanıcı bulunamadı.");
    }
  
    if (targetUser.id === "bookmind-default-admin") {
      throw new Error("Varsayılan yönetici hesabı değiştirilemez.");
    }
  
    const nextRole: UserRole = updates.role ?? targetUser.role;
    const nextIsActive = updates.isActive ?? targetUser.isActive;
  
    const removesActiveAdmin =
      targetUser.role === "admin" &&
      targetUser.isActive &&
      (nextRole !== "admin" || !nextIsActive);
  
    if (removesActiveAdmin) {
      const activeAdminCount = users.filter(
        (user) => user.role === "admin" && user.isActive,
      ).length;
  
      if (activeAdminCount <= 1) {
        throw new Error(
          "Sistemde en az bir aktif yönetici bulunmalıdır.",
        );
      }
    }
  
    const updatedUsers = users.map((user) =>
      user.id === userId
        ? {
            ...user,
            role: nextRole,
            isActive: nextIsActive,
          }
        : user,
    );
  
    saveUsers(updatedUsers);
  
    const updatedUser = updatedUsers.find(
      (user) => user.id === userId,
    );
  
    if (!updatedUser) {
      throw new Error("Kullanıcı güncellenemedi.");
    }
  
    return toPublicUser(updatedUser);
  }
  
  export function deleteRegisteredUser(
    userId: string,
    actingAdminId: string,
  ): void {
    const users = getUsers();
  
    const actingAdmin = users.find(
      (user) => user.id === actingAdminId,
    );
  
    if (
      !actingAdmin ||
      actingAdmin.role !== "admin" ||
      !actingAdmin.isActive
    ) {
      throw new Error("Bu işlem için aktif yönetici yetkisi gereklidir.");
    }
  
    if (userId === actingAdminId) {
      throw new Error("Kendi hesabını silemezsin.");
    }
  
    const targetUser = users.find(
      (user) => user.id === userId,
    );
  
    if (!targetUser) {
      throw new Error("Silinecek kullanıcı bulunamadı.");
    }
  
    if (targetUser.id === "bookmind-default-admin") {
      throw new Error("Varsayılan yönetici hesabı silinemez.");
    }
  
    if (targetUser.role === "admin" && targetUser.isActive) {
      const activeAdminCount = users.filter(
        (user) => user.role === "admin" && user.isActive,
      ).length;
  
      if (activeAdminCount <= 1) {
        throw new Error(
          "Sistemde en az bir aktif yönetici bulunmalıdır.",
        );
      }
    }
  
    const updatedUsers = users.filter(
      (user) => user.id !== userId,
    );
  
    saveUsers(updatedUsers);
  }
  