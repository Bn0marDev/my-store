"use client";

const CART_KEY = "siyaka_cart_v1";
import { recordProductEvent } from "./store";

export function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveCart(items) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    try { window.dispatchEvent(new Event('cart:update')); } catch {}
  } catch {}
}

export function addToCart(product, qty = 1) {
  const items = loadCart();
  const idx = items.findIndex(i => i.id === product.id);
  if (idx >= 0) {
    items[idx].qty += qty;
  } else {
    items.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty });
  }
  saveCart(items);
  try { recordProductEvent(product.id, 'add', qty); } catch {}
  return items;
}

export function setQuantity(id, qty) {
  const items = loadCart();
  const idx = items.findIndex(i => i.id === id);
  if (idx >= 0) {
    items[idx].qty = Math.max(1, qty);
  }
  saveCart(items);
  return items;
}

export function removeFromCart(id) {
  const items = loadCart().filter(i => i.id !== id);
  saveCart(items);
  return items;
}

export function cartCount() {
  return loadCart().reduce((sum, i) => sum + i.qty, 0);
}


