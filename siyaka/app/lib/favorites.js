"use client";

import { recordProductEvent } from "./store";

const FAV_KEY = "siyaka_favorites_v1";

export function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const set = raw ? JSON.parse(raw) : [];
    return Array.isArray(set) ? set : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids) {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(ids));
    try { window.dispatchEvent(new Event('favorites:update')); } catch {}
  } catch {}
}

export function isFavorite(id) {
  const ids = loadFavorites();
  return ids.includes(id);
}

export function toggleFavorite(product) {
  const ids = loadFavorites();
  const exists = ids.includes(product.id);
  let next;
  if (exists) {
    next = ids.filter(x => x !== product.id);
    recordProductEvent(product.id, 'unlike', 1);
  } else {
    next = [...ids, product.id];
    recordProductEvent(product.id, 'like', 1);
  }
  saveFavorites(next);
  return next;
}


