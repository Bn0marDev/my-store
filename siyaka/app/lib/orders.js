"use client";

const ORDERS_KEY = "siyaka_orders_v1";
const ORDER_STATUSES = ['تم الاستلام', 'جاري التجهيز', 'تم الشحن', 'تم التسليم'];

function generateTrackingCode(existingCodes = new Set()) {
  let code;
  do {
    code = '';
    for (let i = 0; i < 8; i++) code += Math.floor(Math.random() * 10);
  } while (existingCodes.has(code));
  return code;
}

export function loadOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function saveOrders(orders) {
  try { localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); } catch {}
}

export function createOrder({ customer, items, total }) {
  const orders = loadOrders();
  const existingCodes = new Set(orders.map(o => o.trackingCode));
  const order = {
    id: Date.now(),
    createdAt: new Date().toISOString(),
    customer,
    items,
    total,
    status: ORDER_STATUSES[0],
    trackingCode: generateTrackingCode(existingCodes),
  };
  orders.unshift(order);
  saveOrders(orders);
  try { window.dispatchEvent(new Event('orders:update')); } catch {}
  return order;
}

export function updateOrderStatus(orderId, status) {
  const orders = loadOrders();
  const idx = orders.findIndex(o => o.id === orderId);
  if (idx >= 0) {
    orders[idx].status = status;
    saveOrders(orders);
    try { window.dispatchEvent(new Event('orders:update')); } catch {}
  }
  return orders;
}

export function getOrderByTracking(trackingCode) {
  const orders = loadOrders();
  return orders.find(o => o.trackingCode === trackingCode) || null;
}

export function orderStatuses() { return [...ORDER_STATUSES]; }

export function deleteOrder(orderId) {
  const orders = loadOrders();
  const filtered = orders.filter(o => o.id !== orderId);
  saveOrders(filtered);
  try { window.dispatchEvent(new Event('orders:update')); } catch {}
  return filtered;
}


