"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { } from "react-icons/fi";
import React from "react";
import { cartCount } from "../lib/cart";

export default function SiteShell({ children }) {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const splashTimer = setTimeout(() => setShowSplash(false), 5000);
    return () => { clearTimeout(splashTimer); };
  }, []);

  const [count, setCount] = useState(0);

  useEffect(() => {
    const update = () => setCount(cartCount());
    update();
    const onStorage = (e) => { if (e.key === 'siyaka_cart_v1') update(); };
    window.addEventListener('storage', onStorage);
    window.addEventListener('cart:update', update);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('cart:update', update);
    };
  }, []);

  return (
    <div>
      {showSplash && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--background)]">
          <div className="flex flex-col items-center gap-4 animate-fadein">
            <Image src="/images/logo.svg" alt="Shiyaka" width={140} height={140} className="rounded" />
            <span className="text-lg font-semibold">جاري التحميل...</span>
          </div>
        </div>
      )}
      <header className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur border-b border-neutral-200 text-neutral-900 p-4">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Image src="/images/logo.svg" alt="Shiyaka" width={32} height={32} className="rounded" />
            <h1 className="text-2xl font-bold">شياكة</h1>
          </div>
          <nav>
            <Link href="/" className="px-3 py-2 rounded hover:bg-neutral-100 transition">الرئيسية</Link>
            <Link href="/category/accessories" className="px-3 py-2 rounded hover:bg-neutral-100 transition">اكسسوارات</Link>
            <Link href="/category/shoes" className="px-3 py-2 rounded hover:bg-neutral-100 transition">أحذية</Link>
            <Link href="/category/clothes" className="px-3 py-2 rounded hover:bg-neutral-100 transition">ملابس</Link>
            <Link href="/cart" className="px-3 py-2 rounded hover:bg-neutral-100 transition relative">
              السلة
              <CartCountBadge count={count} />
            </Link>
          </nav>
        </div>
      </header>
      <main className="min-h-[60vh] pt-20">{children}</main>
      <footer className="bg-neutral-100 text-neutral-700 p-4 text-center border-t border-neutral-200">
        <p>&copy; 2025 شياكة. جميع الحقوق محفوظة.</p>
      </footer>
    </div>
  );
}

function CartCountBadge({ count }) {
  const [bump, setBump] = React.useState(false);
  const previous = React.useRef(count);
  React.useEffect(() => {
    if (count > previous.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 300);
      return () => clearTimeout(t);
    }
    previous.current = count;
  }, [count]);
  React.useEffect(() => { previous.current = count; }, [count]);
  return (
    <span className={`absolute -top-2 -left-2 text-xs bg-neutral-900 text-white rounded-full px-2 py-0.5 ${bump ? 'animate-bump' : ''}`}>{count}</span>
  );
}


