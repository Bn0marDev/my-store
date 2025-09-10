"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FaMoon, FaSun } from "react-icons/fa";
import React from "react";
import { cartCount } from "../lib/cart";

export default function SiteShell({ children }) {
  const [showSplash, setShowSplash] = useState(true);
  const [count, setCount] = useState(0);
  const [theme, setTheme] = useState('light');

  // Load theme from localStorage
  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('theme') : null;
    if (saved === 'dark' || saved === 'light') setTheme(saved);
  }, []);

  // Apply theme to document root
  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('theme', theme);
    }
  }, [theme]);

  // Splash logic
  useEffect(() => {
    const splashTimer = setTimeout(() => setShowSplash(false), 2000);
    return () => { clearTimeout(splashTimer); };
  }, []);

  // Cart count logic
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

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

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
      <header className={`fixed top-0 inset-x-0 z-50 border-b p-4 ${theme === 'dark' ? 'bg-neutral-900 text-white border-neutral-700' : 'bg-white/80 text-neutral-900 border-neutral-200 backdrop-blur'}`}>
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Image src="/images/logo.svg" alt="Shiyaka" width={32} height={32} className="rounded" />
            <h1 className="text-2xl font-bold">شياكة</h1>
          </div>
          <nav>
            <Link href="/" className="px-3 py-2 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition">الرئيسية</Link>
            <Link href="/category/accessories" className="px-3 py-2 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition">اكسسوارات</Link>
            <Link href="/category/shoes" className="px-3 py-2 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition">أحذية</Link>
            <Link href="/category/clothes" className="px-3 py-2 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition">ملابس</Link>
            <Link href="/cart" className="px-3 py-2 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition relative">
              السلة
              <CartCountBadge count={count} />
            </Link>
          </nav>
          <button
            onClick={toggleTheme}
            className="ml-4 px-3 py-2 rounded border flex items-center gap-2 transition bg-neutral-100 dark:bg-neutral-800 dark:text-white text-neutral-900 border-neutral-300 dark:border-neutral-700"
            aria-label={theme === 'dark' ? 'تبديل إلى الوضع النهاري' : 'تبديل إلى الوضع الليلي'}
          >
            {theme === 'dark' ? <FaSun className="text-yellow-400" /> : <FaMoon className="text-blue-600" />}
            {theme === 'dark' ? 'وضع نهاري' : 'وضع ليلي'}
          </button>
        </div>
      </header>
      <main className="min-h-[60vh] pt-20">{children}</main>
  <footer className="p-4 text-center border-t" style={{background: 'var(--background)', color: 'var(--muted)', borderColor: 'var(--border)'}}></footer>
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
    <span className={`absolute -top-2 -left-2 text-xs rounded-full px-2 py-0.5 ${bump ? 'animate-bump' : ''}`}
      style={{background: 'var(--button-bg)', color: 'var(--button-text)'}}>{count}</span>
  );
}


