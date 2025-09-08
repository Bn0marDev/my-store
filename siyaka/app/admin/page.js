"use client";
import React from "react";
import Image from "next/image";
import Button from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { loadProducts, upsertProduct, deleteProduct, formatLYD, getProductStats } from "../lib/store";
import { loadOrders, updateOrderStatus, orderStatuses } from "../lib/orders";
import { loadSettings, saveSettings } from "../lib/settings";

function OrderDetailsModal({ order, onClose }) {
  if (!order) return null;

  const copyTrackingCode = async () => {
    try {
      await navigator.clipboard.writeText(order.trackingCode);
      alert('تم نسخ كود التتبع!');
    } catch {
      alert('فشل في النسخ، يرجى النسخ يدوياً.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-lg mx-auto bg-white rounded-lg p-6" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-bold mb-4">تفاصيل الطلب #{order.id}</h3>
        <p className="mb-2">تاريخ الطلب: {new Date(order.createdAt).toLocaleString('ar-LY')}</p>
        <p className="mb-2">كود التتبع: <code className="bg-neutral-100 px-2 py-1 rounded font-mono">{order.trackingCode}</code> <Button size="sm" onClick={copyTrackingCode}>نسخ</Button></p>
        <p className="mb-2">العميل: {order.customer.name} - {order.customer.phone}</p>
        <p className="mb-2">العنوان: {order.customer.address}</p>
        <p className="mb-2">القيمة: {formatLYD(order.total)}</p>
        <p className="mb-2">الحالة: {order.status}</p>
        <p className="mb-2">المنتجات:</p>
        <ul className="list-disc list-inside mb-4">
          {order.items.map((item, idx) => (
            <li key={idx}>{item.name} x{item.qty}</li>
          ))}
        </ul>
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>إغلاق</Button>
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [products, setProducts] = React.useState([]);
  const [orders, setOrders] = React.useState([]);
  const [tab, setTab] = React.useState('products');
  const [settings, setSettings] = React.useState(loadSettings());
  const [form, setForm] = React.useState({ id: null, name: "", description: "", price: "", image: "", category: "اكسسوارات" });
  const categories = ["اكسسوارات", "ملابس", "أحذية"];
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedOrder, setSelectedOrder] = React.useState(null);

  React.useEffect(() => {
    setProducts(loadProducts());
    setOrders(loadOrders());
    setSettings(loadSettings());
    const onOrders = () => setOrders(loadOrders());
    const onStats = () => setTick(t=>t+1);
    const onSettings = () => setSettings(loadSettings());
    window.addEventListener('orders:update', onOrders);
    window.addEventListener('product:stats', onStats);
    window.addEventListener('settings:update', onSettings);
    return () => { window.removeEventListener('orders:update', onOrders); window.removeEventListener('product:stats', onStats); window.removeEventListener('settings:update', onSettings); };
  }, []);
  const [tick, setTick] = React.useState(0);

  const onSubmit = (e) => {
    e.preventDefault();
    const payload = {
      id: form.id ?? undefined,
      name: form.name.trim() || "منتج بدون اسم",
      description: form.description.trim() || "بدون وصف",
      price: Number(form.price) || 0,
      image: form.image.trim() || "https://placehold.co/600x600/png",
      category: form.category,
    };
    const updated = upsertProduct(payload);
    setProducts(updated);
    setForm({ id: null, name: "", description: "", price: "", image: "", category: "اكسسوارات" });
  };

  const onEdit = (product) => setForm({ ...product, price: String(product.price) });
  const onDelete = (id) => setProducts(deleteProduct(id));

  const filteredOrders = orders.filter(o => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    return o.id.toString().includes(term) ||
      o.customer.name.toLowerCase().includes(term) ||
      o.trackingCode.includes(term);
  });

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-extrabold mb-6">لوحة الإدارة</h1>
      <div className="mb-6 flex gap-2">
        <button type="button" className={`px-3 py-2 rounded border ${tab==='products'?'bg-neutral-900 text-white border-transparent':'bg-white border-neutral-200'}`} onClick={()=>setTab('products')}>المنتجات</button>
        <button type="button" className={`px-3 py-2 rounded border ${tab==='orders'?'bg-neutral-900 text-white border-transparent':'bg-white border-neutral-200'}`} onClick={()=>setTab('orders')}>إدارة الطلبات</button>
        <button type="button" className={`px-3 py-2 rounded border ${tab==='settings'?'bg-neutral-900 text-white border-transparent':'bg-white border-neutral-200'}`} onClick={()=>setTab('settings')}>الإعدادات</button>
      </div>

      {tab === 'products' && (
        <div>
      <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
        <input className="border border-[var(--border)] rounded-md px-3 py-2 bg-white dark:bg-neutral-900" placeholder="اسم المنتج" value={form.name} onChange={(e)=>setForm(f=>({...f,name:e.target.value}))} />
        <input className="border border-[var(--border)] rounded-md px-3 py-2 bg-white dark:bg-neutral-900" placeholder="السعر" type="number" min="0" value={form.price} onChange={(e)=>setForm(f=>({...f,price:e.target.value}))} />
        <input className="border border-[var(--border)] rounded-md px-3 py-2 bg-white dark:bg-neutral-900 md:col-span-2" placeholder="رابط الصورة" value={form.image} onChange={(e)=>setForm(f=>({...f,image:e.target.value}))} />
        <input type="file" accept="image/*" className="border border-[var(--border)] rounded-md px-3 py-2 bg-white dark:bg-neutral-900 md:col-span-2" onChange={(e)=>{
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => setForm(f=>({...f,image: reader.result}));
          reader.readAsDataURL(file);
        }} />
        <textarea className="border border-[var(--border)] rounded-md px-3 py-2 bg-white dark:bg-neutral-900 md:col-span-2" placeholder="الوصف" rows={3} value={form.description} onChange={(e)=>setForm(f=>({...f,description:e.target.value}))} />
        <select className="border border-[var(--border)] rounded-md px-3 py-2 bg-white dark:bg-neutral-900" value={form.category} onChange={(e)=>setForm(f=>({...f,category:e.target.value}))}>
          {categories.map(c=> <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="flex gap-3 items-center">
          <Button type="submit">{form.id ? 'تحديث المنتج' : 'إضافة المنتج'}</Button>
          {form.id && <Button variant="outline" type="button" onClick={()=>setForm({ id: null, name: "", description: "", price: "", image: "", category: "اكسسوارات" })}>إلغاء التعديل</Button>}
        </div>
      </form>

      <h2 className="text-2xl font-bold mt-10 mb-4">المنتجات</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {products.map(product => (
          <Card key={product.id} className="p-0 flex flex-col">
            <Image src={product.image} alt={product.name} width={400} height={400} className="rounded-t-2xl object-cover w-full h-auto" />
            <CardContent className="pt-4">
              <h3 className="font-bold mb-1">{product.name}</h3>
              <p className="text-sm text-[var(--muted)] mb-2">{product.description}</p>
              <div className="flex justify-between items-center mb-3">
                <span className="font-extrabold">{formatLYD(product.price)}</span>
                <span className="text-xs px-2 py-1 rounded-full border border-[var(--border)]">{product.category}</span>
              </div>
              <ProductStats productId={product.id} />
              <div className="flex gap-2">
                <Button size="sm" onClick={()=>onEdit(product)}>تعديل</Button>
                <Button size="sm" variant="outline" onClick={()=>onDelete(product.id)}>حذف</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
        </div>
      )}

      {tab === 'orders' && (
        <div>
          <h2 className="text-2xl font-bold mt-4 mb-4 flex justify-between items-center">
            إدارة الطلبات
            <input
              type="text"
              placeholder="بحث بالرقم، الاسم، أو كود التتبع"
              className="border border-[var(--border)] rounded-md px-3 py-1 text-sm max-w-xs"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredOrders.length === 0 && <p className="text-sm text-[var(--muted)]">لا توجد طلبات مطابقة.</p>}
            {filteredOrders.map(o => (
              <Card key={o.id} onClick={() => setSelectedOrder(o)} className="cursor-pointer">
                <CardContent className="pt-4 pb-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-bold">طلب #{o.id}</h3>
                    <span className="text-sm">{new Date(o.createdAt).toLocaleString('ar-LY')}</span>
                  </div>
                  <div className="text-sm mb-2">الكود: <code>{o.trackingCode}</code></div>
                  <div className="text-sm mb-2">العميل: {o.customer.name} - {o.customer.phone}</div>
                  <div className="text-sm mb-2">العنوان: {o.customer.address}</div>
                  <div className="text-sm mb-3">القيمة: {formatLYD(o.total)}</div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm">الحالة:</span>
                    <select className="border border-[var(--border)] rounded-md px-2 py-1" value={o.status} onChange={(e)=> setOrders(updateOrderStatus(o.id, e.target.value))}>
                      {orderStatuses().map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="text-sm">المنتجات: {o.items.map(i=>`${i.name} x${i.qty}`).join('، ')}</div>
                </CardContent>
              </Card>
            ))}
          </div>
          {selectedOrder && <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />}
        </div>
      )}

      {tab === 'settings' && (
        <div>
          <h2 className="text-2xl font-bold mt-4 mb-4">الإعدادات</h2>
          <SettingsForm settings={settings} onSave={(s)=>{ saveSettings(s); setSettings(s); }} />
        </div>
      )}
    </div>
  );
}

function ProductStats({ productId }) {
  const stats = getProductStats(productId);
  return (
    <div className="flex items-center gap-3 text-sm text-neutral-600 mb-3">
      <span>إعجابات: {stats.likes}</span>
      <span>مضافة للسلة: {stats.added}</span>
      <span>مشتريات: {stats.purchases}</span>
    </div>
  );
}

function SettingsForm({ settings, onSave }) {
  const [form, setForm] = React.useState(settings);
  React.useEffect(()=>{ setForm(settings); }, [settings]);
  return (
    <form onSubmit={(e)=>{ e.preventDefault(); onSave?.(form); }} className="grid grid-cols-1 gap-3 max-w-2xl">
      <label className="text-sm">نص الترحيب</label>
      <input className="border border-[var(--border)] rounded-md px-3 py-2 bg-white" value={form.heroTitle} onChange={(e)=>setForm(f=>({...f, heroTitle:e.target.value}))} />
      <label className="text-sm">النص الفرعي</label>
      <textarea className="border border-[var(--border)] rounded-md px-3 py-2 bg-white" rows={3} value={form.heroSubtitle} onChange={(e)=>setForm(f=>({...f, heroSubtitle:e.target.value}))} />
      <div className="flex gap-2">
        <Button type="submit">حفظ</Button>
      </div>
    </form>
  );
}




