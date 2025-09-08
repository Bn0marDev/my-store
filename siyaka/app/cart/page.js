"use client";
import React from "react";
import Image from "next/image";
import Button from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { loadCart, setQuantity, removeFromCart } from "../lib/cart";
import { formatLYD, recordProductEvent } from "../lib/store";
import { createOrder } from "../lib/orders";

export default function CartPage() {
  const [items, setItems] = React.useState([]);
  const [showModal, setShowModal] = React.useState(false);

  React.useEffect(() => { setItems(loadCart()); }, []);

  const onQty = (id, q) => setItems(setQuantity(id, q));
  const onRemove = (id) => setItems(removeFromCart(id));

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-extrabold mb-6">سلة المشتريات</h1>
      {items.length === 0 ? (
        <p>السلة فارغة حالياً.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 grid grid-cols-1 gap-4">
            {items.map((i) => (
              <Card key={i.id} className="p-0 flex items-start">
                <Image src={i.image} alt={i.name} width={120} height={120} className="rounded-l-2xl object-cover" />
                <CardContent className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold">{i.name}</h3>
                    <Button variant="outline" size="sm" onClick={() => onRemove(i.id)}>حذف</Button>
                  </div>
                  <p className="text-sm text-[var(--muted)] mb-3">السعر: {formatLYD(i.price)}</p>
                  <div className="flex items-center gap-3">
                    <label className="text-sm">الكمية</label>
                    <div className="inline-flex items-center border border-[var(--border)] rounded-md">
                      <button className="px-3 py-1" onClick={()=>onQty(i.id, i.qty-1)}>-</button>
                      <input type="number" min={1} value={i.qty} onChange={(e)=>onQty(i.id, Number(e.target.value))} className="w-16 text-center bg-transparent" />
                      <button className="px-3 py-1" onClick={()=>onQty(i.id, i.qty+1)}>+</button>
                    </div>
                    <span className="ml-auto font-extrabold">{formatLYD(i.price * i.qty)}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="pt-5 pb-5">
                <h2 className="text-xl font-bold mb-2">ملخص الطلب</h2>
                <div className="flex justify-between mb-1"><span>الإجمالي</span><span>{formatLYD(total)}</span></div>
                <div className="text-sm text-[var(--muted)] mb-4">لا توجد رسوم شحن في هذا المثال</div>
                <Button className="w-full" onClick={()=> setShowModal(true)}>إتمام الدفع</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={()=>setShowModal(false)} />
          <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-md mx-auto">
            <Card>
              <CardContent className="pt-6 pb-6">
                <h3 className="text-lg font-bold mb-2">بيانات التوصيل</h3>
                <p className="text-sm text-[var(--muted)] mb-4">قيمة الطلب: {formatLYD(total)}</p>
                <CheckoutForm total={total} items={items} onClose={()=>setShowModal(false)} onSuccess={()=>{ setShowModal(false); setItems([]); }} />
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

function CheckoutForm({ total, items, onClose, onSuccess }) {
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [orderCreated, setOrderCreated] = React.useState(null);
  const valid = name.trim() && phone.trim() && address.trim();
  const submit = async (e) => {
    e.preventDefault();
    if (!valid || submitting) return;
    setSubmitting(true);
    try {
      items.forEach(i=>{ try{ recordProductEvent(i.id,'purchase', i.qty); }catch{} });
      const order = createOrder({ customer: { name, phone, address }, items, total });
      setOrderCreated(order);
      try{ localStorage.removeItem('siyaka_cart_v1'); }catch{}
      try{ window.dispatchEvent(new Event('cart:update')); }catch{}
      // Modal will close only when user clicks the close button
    } catch {}
    setSubmitting(false);
  };
  if (orderCreated) {
    const copyToClipboard = async () => {
      try {
        await navigator.clipboard.writeText(orderCreated.trackingCode);
        alert('تم نسخ كود التتبع!');
      } catch (err) {
        alert('فشل في النسخ، يرجى نسخ يدوياً.');
      }
    };
    return (
      <div className="text-center space-y-3">
        <div className="text-green-600 text-lg font-bold">تم إنشاء الطلب بنجاح!</div>
        <div className="text-sm flex items-center justify-center gap-2">
          كود التتبع: <code className="bg-neutral-100 px-2 py-1 rounded font-mono text-lg">{orderCreated.trackingCode}</code>
          <Button size="sm" onClick={copyToClipboard}>نسخ</Button>
        </div>
        <div className="text-xs text-neutral-600">احفظ هذا الكود لتتبع طلبك</div>
        <Button onClick={onClose} className="w-full">إغلاق</Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <input className="w-full border border-[var(--border)] rounded-md px-3 py-2 bg-white" placeholder="الاسم الكامل" value={name} onChange={(e)=>setName(e.target.value)} />
      <input className="w-full border border-[var(--border)] rounded-md px-3 py-2 bg-white" placeholder="رقم الهاتف" value={phone} onChange={(e)=>setPhone(e.target.value)} />
      <textarea className="w-full border border-[var(--border)] rounded-md px-3 py-2 bg-white" placeholder="العنوان التفصيلي" rows={3} value={address} onChange={(e)=>setAddress(e.target.value)} />
      <div className="flex justify-end gap-2 pt-1">
        <Button variant="outline" type="button" onClick={onClose} disabled={submitting}>إلغاء</Button>
        <Button type="submit" disabled={!valid || submitting}>{submitting ? 'جاري المعالجة...' : 'تأكيد الدفع'}</Button>
      </div>
    </form>
  );
}
