import axios from "axios";

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

axios.defaults.withCredentials = true;

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
});

export const FALLBACK_PRODUCT_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#202530"/>
      <text x="50%" y="46%" dominant-baseline="middle" text-anchor="middle" fill="#00C2FF" font-family="monospace" font-size="18">KUSHOP TECH</text>
      <text x="50%" y="58%" dominant-baseline="middle" text-anchor="middle" fill="#9CA3AF" font-family="sans-serif" font-size="13">No Product Image</text>
    </svg>
  `);

export function getProductImageUrl(pd, cacheBust = "") {
  if (!pd) return FALLBACK_PRODUCT_IMG;
  const suffix = cacheBust ? `?t=${cacheBust}` : "";
  if (pd.pdImage) {
    if (/^https?:\/\//i.test(pd.pdImage)) return pd.pdImage;
    const cleanPath = pd.pdImage.startsWith("/")
      ? pd.pdImage
      : `/img_pd/${pd.pdImage}`;
    return `${API_BASE_URL}${cleanPath}${suffix}`;
  }
  if (pd.pdId) {
    return `${API_BASE_URL}/img_pd/${pd.pdId}.jpg${suffix}`;
  }
  return FALLBACK_PRODUCT_IMG;
}

export function handleProductImgError(event, pd) {
  const img = event.target;
  const fallbackById = pd?.pdId
    ? `${API_BASE_URL}/img_pd/${pd.pdId}.jpg`
    : null;
  if (fallbackById && img.src !== fallbackById && !img.dataset.triedId) {
    img.dataset.triedId = "true";
    img.src = fallbackById;
  } else {
    img.onerror = null;
    img.src = FALLBACK_PRODUCT_IMG;
  }
}

export function getMemberImageUrl(member, timestamp = "") {
  const suffix = timestamp ? `?timestamp=${timestamp}` : "";
  if (member?.memImage) {
    if (/^https?:\/\//i.test(member.memImage)) return member.memImage;
    const cleanPath = member.memImage.startsWith("/")
      ? member.memImage
      : `/img_mem/${member.memImage}`;
    return `${API_BASE_URL}${cleanPath}${suffix}`;
  }
  if (member?.memEmail) {
    return `${API_BASE_URL}/img_mem/${member.memEmail}.jpg${suffix}`;
  }
  return `${API_BASE_URL}/img_mem/default.jpg`;
}

export function formatCurrency(value) {
  const num = Number(value || 0);
  return num.toLocaleString("th-TH", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function formatDateTime(dateStr, includeTime = false) {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return String(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  if (!includeTime) return `${year}-${month}-${day}`;
  const hours = String(date.getHours()).padStart(2, "0");
  const mins = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${mins}`;
}

export default api;
