git commit --amend --reset-authorgit commit --amend --reset-authorgit commit --amend --reset-authorgit commit --amend --reset-authorgit commit --amend --reset-authorgit commit --amend --reset-authorcd .."use client";

const USERS_KEY = "siyaka_users_v1";
const SESSION_KEY = "siyaka_session_v1";

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  try { localStorage.setItem(USERS_KEY, JSON.stringify(users)); } catch {}
}

export function currentUser() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function registerUser({ name, email, password }) {
  const users = loadUsers();
  const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) throw new Error('الحساب موجود مسبقاً');
  const user = { id: Date.now(), name, email, password };
  users.push(user);
  saveUsers(users);
  try { localStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id, name: user.name, email: user.email })); } catch {}
  try { window.dispatchEvent(new Event('auth:update')); } catch {}
  return { id: user.id, name: user.name, email: user.email };
}

export function loginUser({ email, password }) {
  const users = loadUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!user) throw new Error('بيانات الدخول غير صحيحة');
  try { localStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id, name: user.name, email: user.email })); } catch {}
  try { window.dispatchEvent(new Event('auth:update')); } catch {}
  return { id: user.id, name: user.name, email: user.email };
}

export function logoutUser() {
  try { localStorage.removeItem(SESSION_KEY); } catch {}
  try { window.dispatchEvent(new Event('auth:update')); } catch {}
}


