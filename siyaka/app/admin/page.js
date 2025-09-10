"use client";
import React from "react";
import Image from "next/image";
import Button from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { loadProducts, upsertProduct, deleteProduct, formatLYD, getProductStats } from "../lib/store";
import { loadOrders, updateOrderStatus, orderStatuses, deleteOrder } from "../lib/orders";
import { motion, AnimatePresence } from "framer-motion";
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
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{background: 'rgba(0,0,0,0.4)'}}>
      <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-lg mx-auto rounded-lg p-6 bg-[var(--card-bg)] text-[var(--primary-color)]" onClick={e => e.stopPropagation()}>
  <h3 className="text-lg font-bold mb-4 text-main">تفاصيل الطلب #{order.id}</h3>
  <p className="mb-2 text-muted">تاريخ الطلب: {new Date(order.createdAt).toLocaleString('ar-LY')}</p>
  <p className="mb-2 text-main">كود التتبع: <code className="px-2 py-1 rounded font-mono bg-[var(--background)] text-main border" style={{borderColor: 'var(--border)'}}>{order.trackingCode}</code> <Button size="sm" onClick={copyTrackingCode}>نسخ</Button></p>
  <p className="mb-2 text-muted">العميل: {order.customer.name} - {order.customer.phone}</p>
  <p className="mb-2 text-muted">العنوان: {order.customer.address}</p>
  <p className="mb-2 text-muted">القيمة: {formatLYD(order.total)}</p>
  <p className="mb-2 text-main">الحالة: <span className="px-2 py-1 rounded" style={{background: 'var(--background)', color: 'var(--primary-color)', border: '1px solid var(--border)'}}>{order.status}</span></p>
  <p className="mb-2 text-muted">المنتجات:</p>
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
  const [topProducts, setTopProducts] = React.useState([]);

  React.useEffect(() => {
    setProducts(loadProducts());
    setOrders(loadOrders());
    setSettings(loadSettings());
    computeTopProducts(loadOrders());
    const onOrders = () => {
      const updatedOrders = loadOrders();
      setOrders(updatedOrders);
      computeTopProducts(updatedOrders);
    };
    const onStats = () => setTick(t=>t+1);
    const onSettings = () => setSettings(loadSettings());
    window.addEventListener('orders:update', onOrders);
    window.addEventListener('product:stats', onStats);
    window.addEventListener('settings:update', onSettings);
    return () => { window.removeEventListener('orders:update', onOrders); window.removeEventListener('product:stats', onStats); window.removeEventListener('settings:update', onSettings); };
  }, []);
  function computeTopProducts(orderList) {
    const counts = {};
    orderList.forEach((order) => {
      (order.items || []).forEach((it) => {
        const key = it.name;
        counts[key] = (counts[key] || 0) + (it.qty || 1);
      });
    });
    const arranged = Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    setTopProducts(arranged);
  }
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
      (o.customer.name && o.customer.name.toLowerCase().includes(term)) ||
      (o.trackingCode && o.trackingCode.includes(term));
  });

  return (
  <div className="container mx-auto py-10" style={{background: 'var(--background)'}}>
  <h1 className="text-3xl font-extrabold mb-6" style={{color: "var(--primary-color)"}}>لوحة الإدارة</h1>
  <div className="mb-6 flex gap-2">
  <button type="button" className={`px-3 py-2 rounded border transition ${tab==='products'?'bg-[var(--button-bg)] text-[var(--button-text)] border-[var(--border)]':'bg-[var(--card-bg)] text-[var(--primary-color)] border-[var(--border)]'}`} onClick={()=>setTab('products')}>المنتجات</button>
  <button type="button" className={`px-3 py-2 rounded border transition ${tab==='orders'?'bg-[var(--button-bg)] text-[var(--button-text)] border-[var(--border)]':'bg-[var(--card-bg)] text-[var(--primary-color)] border-[var(--border)]'}`} onClick={()=>setTab('orders')}>إدارة الطلبات</button>
  <button type="button" className={`px-3 py-2 rounded border transition ${tab==='settings'?'bg-[var(--button-bg)] text-[var(--button-text)] border-[var(--border)]':'bg-[var(--card-bg)] text-[var(--primary-color)] border-[var(--border)]'}`} onClick={()=>setTab('settings')}>الإعدادات</button>
      </div>

      {tab === 'products' && (
        <div>
  <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
  <input className="border border-[var(--border)] rounded-md px-3 py-2" style={{background: 'var(--card-bg)', color: 'var(--primary-color)'}} placeholder="اسم المنتج" value={form.name} onChange={(e)=>setForm(f=>({...f,name:e.target.value}))} />
  <input className="border border-[var(--border)] rounded-md px-3 py-2" style={{background: 'var(--card-bg)', color: 'var(--primary-color)'}} placeholder="السعر" type="number" min="0" value={form.price} onChange={(e)=>setForm(f=>({...f,price:e.target.value}))} />
  <input className="border border-[var(--border)] rounded-md px-3 py-2 md:col-span-2" style={{background: 'var(--card-bg)', color: 'var(--primary-color)'}} placeholder="رابط الصورة" value={form.image} onChange={(e)=>setForm(f=>({...f,image:e.target.value}))} />
  <input type="file" accept="image/*" className="border border-[var(--border)] rounded-md px-3 py-2 md:col-span-2" style={{background: 'var(--card-bg)', color: 'var(--primary-color)'}} onChange={(e)=>{
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => setForm(f=>({...f,image: reader.result}));
          reader.readAsDataURL(file);
        }} />
  <textarea className="border border-[var(--border)] rounded-md px-3 py-2 md:col-span-2" style={{background: 'var(--card-bg)', color: 'var(--primary-color)'}} placeholder="الوصف" rows={3} value={form.description} onChange={(e)=>setForm(f=>({...f,description:e.target.value}))} />
  <select className="border border-[var(--border)] rounded-md px-3 py-2" style={{background: 'var(--card-bg)', color: 'var(--primary-color)'}} value={form.category} onChange={(e)=>setForm(f=>({...f,category:e.target.value}))}>
          {categories.map(c=> <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="flex gap-3 items-center">
          <Button type="submit">{form.id ? 'تحديث المنتج' : 'إضافة المنتج'}</Button>
          {form.id && <Button variant="outline" type="button" onClick={()=>setForm({ id: null, name: "", description: "", price: "", image: "", category: "اكسسوارات" })}>إلغاء التعديل</Button>}
        </div>
      </form>

  <h2 className="text-2xl font-bold mt-10 mb-4" style={{color: 'var(--primary-color)'}}>المنتجات</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {products.map(product => (
          <Card key={product.id} className="p-0 flex flex-col" style={{background: 'var(--card-bg)', color: 'var(--primary-color)', borderColor: 'var(--border)'}}>
            <Image src={product.image} alt={product.name} width={400} height={400} className="rounded-t-2xl object-cover w-full h-auto" />
            <CardContent className="pt-4" style={{background: 'var(--card-bg)', color: 'var(--primary-color)'}}>
              <h3 className="font-bold mb-1" style={{color: 'var(--primary-color)'}}>{product.name}</h3>
              <p className="text-sm mb-2" style={{color: 'var(--muted)'}}>{product.description}</p>
              <div className="flex justify-between items-center mb-3">
                <span className="font-extrabold" style={{color: 'var(--primary-color)'}}>{formatLYD(product.price)}</span>
                <span className="text-xs px-2 py-1 rounded-full border" style={{background: 'var(--background)', color: 'var(--muted)', borderColor: 'var(--border)'}}>{product.category}</span>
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
          <h2 className="text-2xl font-bold mt-4 mb-4 flex justify-between items-center" style={{color: 'var(--primary-color)'}}>
            إدارة الطلبات
            <input
              type="text"
              placeholder="بحث بالرقم، الاسم، أو كود التتبع"
              className="border rounded-md px-3 py-1 text-sm max-w-xs" style={{background: 'var(--card-bg)', color: 'var(--primary-color)', borderColor: 'var(--border)'}} 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </h2>
          <div className="mb-6">
            <h3 className="text-lg font-bold mb-2 text-indigo-700">المنتجات الأكثر طلباً</h3>
            <ul className="flex gap-3 flex-wrap">
              {topProducts.map((p, i) => (
                <motion.li key={p.name} initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} transition={{delay:i*0.1}} className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded shadow text-sm font-bold flex items-center gap-2">
                  <span className="bg-indigo-200 text-indigo-800 rounded-full px-2 py-1 text-xs">{i+1}</span>
                  {p.name} <span className="text-xs font-normal">({p.count} مرات)</span>
                </motion.li>
              ))}
              {topProducts.length === 0 && <li className="text-sm text-slate-500">لا توجد بيانات</li>}
            </ul>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredOrders.length === 0 && <p className="text-sm" style={{color: 'var(--muted)'}}>لا توجد طلبات مطابقة.</p>}
            <AnimatePresence>
            {filteredOrders.map(o => (
              <motion.div key={o.id} initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} exit={{opacity:0, scale:0.9}} transition={{duration:0.2}}>
                <Card className="cursor-pointer group relative" style={{background: 'var(--card-bg)', color: 'var(--primary-color)', borderColor: 'var(--border)'}}>
                  <CardContent className="pt-4 pb-4">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-bold" style={{color: 'var(--primary-color)'}}>طلب #{o.id}</h3>
                      <span className="text-sm" style={{color: 'var(--muted)'}}>{new Date(o.createdAt).toLocaleString('ar-LY')}</span>
                    </div>
                    <div className="text-sm mb-2">الكود: <code style={{background: 'var(--background)', color: 'var(--primary-color)'}}>{o.trackingCode}</code></div>
                    <div className="text-sm mb-2" style={{color: 'var(--muted)'}}>العميل: {o.customer.name} - {o.customer.phone}</div>
                    <div className="text-sm mb-2" style={{color: 'var(--muted)'}}>العنوان: {o.customer.address}</div>
                    <div className="text-sm mb-3" style={{color: 'var(--muted)'}}>القيمة: {formatLYD(o.total)}</div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm" style={{color: 'var(--muted)'}}>الحالة:</span>
                      <select className="border rounded-md px-2 py-1" style={{background: 'var(--card-bg)', color: 'var(--primary-color)', borderColor: 'var(--border)'}} value={o.status} onChange={(e)=> setOrders(updateOrderStatus(o.id, e.target.value))}>
                        {orderStatuses().map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="text-sm">المنتجات: {o.items.map(i=>`${i.name} x${i.qty}`).join('، ')}</div>
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" variant="destructive" onClick={e => {e.stopPropagation(); setOrders(deleteOrder(o.id));}}>حذف</Button>
                      <Button size="sm" onClick={() => setSelectedOrder(o)}>تفاصيل</Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            </AnimatePresence>
          </div>
          {selectedOrder && <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />}
        </div>
      )}

      {tab === 'settings' && (
        <div>
          <h2 className="text-2xl font-bold mt-4 mb-4" style={{color: "var(--primary-color)"}}>الإعدادات</h2>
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
      <label className="text-sm" style={{color: 'var(--muted)'}}>نص الترحيب</label>
      <input className="border rounded-md px-3 py-2" style={{background: 'var(--card-bg)', color: 'var(--primary-color)', borderColor: 'var(--border)'}} value={form.heroTitle} onChange={(e)=>setForm(f=>({...f, heroTitle:e.target.value}))} />
      <label className="text-sm" style={{color: 'var(--muted)'}}>النص الفرعي</label>
      <textarea className="border rounded-md px-3 py-2" style={{background: 'var(--card-bg)', color: 'var(--primary-color)', borderColor: 'var(--border)'}} rows={3} value={form.heroSubtitle} onChange={(e)=>setForm(f=>({...f, heroSubtitle:e.target.value}))} />
      <div className="flex gap-2">
        <Button type="submit">حفظ</Button>
      </div>
    </form>
  );
}




