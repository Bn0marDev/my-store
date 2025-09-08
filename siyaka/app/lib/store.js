"use client";

const STORAGE_KEY = "siyaka_products_v1";
const STATS_KEY = "siyaka_product_stats_v1";

const defaultProducts = [
  { id: 1, name: "سوار عصري", description: "سوار معدني أنيق يناسب جميع الإطلالات", price: 100, image: "https://placehold.co/600x600/png", category: "اكسسوارات" },
  { id: 2, name: "نظارة شمسية", description: "حماية كاملة من الأشعة مع تصميم راقٍ", price: 150, image: "https://placehold.co/600x600/png", category: "اكسسوارات" },
  { id: 3, name: "ساعة يد كلاسيكية", description: "ساعة أنيقة بمعصم جلدي فخم", price: 200, image: "https://placehold.co/600x600/png", category: "اكسسوارات" },
  { id: 4, name: "قميص قطن", description: "نفس خفيف وقماش مريح للاستخدام اليومي", price: 250, image: "https://placehold.co/600x600/png", category: "ملابس" },
  { id: 5, name: "جاكيت خفيف", description: "مضاد للرياح بتصميم عصري", price: 300, image: "https://placehold.co/600x600/png", category: "ملابس" },
  { id: 6, name: "حذاء رياضي", description: "راحة وثبات لأوقاتك النشطة", price: 350, image: "https://placehold.co/600x600/png", category: "أحذية" },
];

function loadStatsMap() {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    return map && typeof map === 'object' ? map : {};
  } catch {
    return {};
  }
}

function saveStatsMap(map) {
  try { localStorage.setItem(STATS_KEY, JSON.stringify(map)); } catch {}
}

export function getProductStats(productId) {
  const map = loadStatsMap();
  const stats = map[String(productId)] || { likes: 0, added: 0, purchases: 0 };
  return stats;
}

export function recordProductEvent(productId, event, amount = 1) {
  const map = loadStatsMap();
  const key = String(productId);
  const current = map[key] || { likes: 0, added: 0, purchases: 0 };
  if (event === 'like') current.likes += amount;
  if (event === 'unlike') current.likes = Math.max(0, current.likes - amount);
  if (event === 'add') current.added += amount;
  if (event === 'purchase') current.purchases += amount;
  map[key] = current;
  saveStatsMap(map);
  try { window.dispatchEvent(new Event('product:stats')); } catch {}
  return current;
}

export function loadProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultProducts));
      return [...defaultProducts];
    }
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [...defaultProducts];
    return data;
  } catch {
    return [...defaultProducts];
  }
}

export function saveProducts(products) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(products)); } catch {}
}

export function upsertProduct(product) {
  const products = loadProducts();
  const idx = products.findIndex(p => p.id === product.id);
  if (idx >= 0) {
    products[idx] = product;
  } else {
    const nextId = products.reduce((m, p) => Math.max(m, p.id), 0) + 1;
    products.push({ ...product, id: nextId });
  }
  saveProducts(products);
  return products;
}

export function deleteProduct(id) {
  const products = loadProducts().filter(p => p.id !== id);
  saveProducts(products);
  return products;
}

export function formatLYD(value) {
  try {
    return new Intl.NumberFormat('ar-LY', { style: 'currency', currency: 'LYD', maximumFractionDigits: 0 }).format(value);
  } catch {
    return `${value} د.ل`;
  }
}


