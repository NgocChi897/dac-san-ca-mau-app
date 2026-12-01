export const API = import.meta.env.VITE_API_URL || "/api";

export const CAT_ICONS = {
  "Hải sản": "🦀",
  "Đồ khô": "🐟",
  "Mắm": "🫙",
  "Bánh": "🍰",
  "Đặc sản khác": "🪷",
};

export function getUserToken() {
  return localStorage.getItem("cm_user_token");
}

export function getAdminToken() {
  return localStorage.getItem("cm_admin_token");
}

export function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("vi-VN");
}

export function parsePriceNum(priceStr) {
  const m = String(priceStr || "").replace(/\./g, "").match(/\d+/);
  return m ? Number(m[0]) : 0;
}

async function fetchJsonOk(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function fetchPublicData() {
  const [cRes, sRes, nRes] = await Promise.all([
    fetchJsonOk(`${API}/danh-muc`),
    fetchJsonOk(`${API}/dac-san`),
    fetchJsonOk(`${API}/tin-tuc`),
  ]);
  return {
    categories: Array.isArray(cRes) ? cRes : [],
    specialties: Array.isArray(sRes) ? sRes : [],
    news: Array.isArray(nRes) ? nRes : [],
  };
}

export async function fetchSpecialtyDetail(id) {
  const res = await fetch(`${API}/dac-san/${id}`);
  return res.ok ? res.json() : null;
}

export async function fetchFavoritesApi() {
  const token = getUserToken();
  if (!token) return { ok: true, data: [] };
  const res = await fetch(`${API}/yeu-thich`, { headers: { Authorization: `Bearer ${token}` } });
  return res.ok ? { ok: true, data: await res.json() } : { ok: false, data: [] };
}

export async function addFavoriteApi(id) {
  return fetch(`${API}/yeu-thich`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getUserToken()}` },
    body: JSON.stringify({ ma_dac_san: id }),
  });
}

export async function removeFavoriteApi(id) {
  return fetch(`${API}/yeu-thich/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getUserToken()}` },
  });
}

export async function userLoginApi(payload) {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function userRegisterApi(payload) {
  const res = await fetch(`${API}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function googleLoginApi(credential) {
  const res = await fetch(`${API}/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function forgotPasswordApi(email) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(`${API}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    return { ok: res.ok, data: await res.json() };
  } catch {
    clearTimeout(timer);
    return { ok: false, data: { error: "Không thể gửi email OTP lúc này (hết thời gian chờ kết nối)." } };
  }
}

export async function resetPasswordApi(payload) {
  try {
    const res = await fetch(`${API}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return { ok: res.ok, data: await res.json() };
  } catch {
    return { ok: false, data: { error: "Không thể kết nối máy chủ để đặt lại mật khẩu." } };
  }
}

export async function fetchProfileApi() {
  const res = await fetch(`${API}/auth/me`, {
    headers: { Authorization: `Bearer ${getUserToken()}` },
  });
  return { ok: res.ok, data: await res.json() };
}

export async function updateProfileApi(payload) {
  const res = await fetch(`${API}/auth/profile`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getUserToken()}` },
    body: JSON.stringify(payload),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function changePasswordApi(payload) {
  const res = await fetch(`${API}/auth/change-password`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getUserToken()}` },
    body: JSON.stringify(payload),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function fetchNewsDetailApi(id) {
  const res = await fetch(`${API}/tin-tuc/${id}`);
  return res.ok ? res.json() : null;
}

export async function submitReviewApi(payload) {
  return fetch(`${API}/danh-gia`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getUserToken()}` },
    body: JSON.stringify(payload),
  });
}

export async function adminLoginApi(payload) {
  const res = await fetch(`${API}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function fetchAdminOverviewApi() {
  const token = getAdminToken();
  if (!token) return { status: 401, data: null };
  const res = await fetch(`${API}/admin/overview`, { headers: { Authorization: `Bearer ${token}` } });
  return { status: res.status, ok: res.ok, data: res.ok ? await res.json() : null };
}

export async function adminRequestApi(method, path, body = null) {
  const opts = {
    method,
    headers: {
      Authorization: `Bearer ${getAdminToken()}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  };
  const res = await fetch(`${API}/admin/${path}`, opts);
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, data };
}
