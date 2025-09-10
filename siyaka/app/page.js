"use client";
import Image from "next/image";
import { FaShoppingBag, FaHeart, FaCartPlus, FaCheckCircle } from "react-icons/fa";
import Link from "next/link";
import React from "react";
import Button from "./components/ui/button";
import { Card, CardContent } from "./components/ui/card";
import { loadProducts, formatLYD, getProductStats } from "./lib/store";
import { addToCart } from "./lib/cart";
import { loadFavorites, toggleFavorite, isFavorite } from "./lib/favorites";
import { loadSettings } from "./lib/settings";
import { getOrderByTracking } from "./lib/orders";

const categories = ["الكل", "اكسسوارات", "ملابس", "أحذية", "المفضلة"];

export default function Home() {
  const [selectedCategory, setSelectedCategory] = React.useState("الكل");
  const [products, setProducts] = React.useState([]);
  const [favoriteIds, setFavoriteIds] = React.useState([]);
  // اجعل النصوص ثابتة لتجنب مشاكل Hydration
  const [settings, setSettings] = React.useState({
    heroTitle: "أزياء عصرية بأسعار مناسبة وتغليف فاخر",
    heroSubtitle: "تسوق أحدث صيحات الموضة مع شياكة، تجربة تسوق سهلة وتوصيل سريع!"
  });

  React.useEffect(() => {
    setProducts(loadProducts());
    setFavoriteIds(loadFavorites());
    setSettings(loadSettings());
    const onFav = () => setFavoriteIds(loadFavorites());
    const onStats = () => setTick((t)=>t+1);
    const onSettings = () => setSettings(loadSettings());
    window.addEventListener('favorites:update', onFav);
    window.addEventListener('product:stats', onStats);
    window.addEventListener('settings:update', onSettings);
    return () => { window.removeEventListener('favorites:update', onFav); window.removeEventListener('product:stats', onStats); window.removeEventListener('settings:update', onSettings); };
  }, []);

  const [tick, setTick] = React.useState(0);

  const filteredProducts = products.filter((product) => {
    if (selectedCategory === "الكل") return true;
    if (selectedCategory === "المفضلة") return favoriteIds.includes(product.id);
    return product.category === selectedCategory;
  });

  const title = selectedCategory === 'الكل' ? 'كل المنتجات' : selectedCategory;
  const titleColor = {
    'الكل': 'text-neutral-900',
    'المفضلة': 'text-red-600',
    'اكسسوارات': 'text-emerald-700',
    'ملابس': 'text-indigo-700',
    'أحذية': 'text-amber-700',
  }[selectedCategory] || 'text-neutral-900';

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 bg-[var(--background)]">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4" style={{color: "var(--primary-color)"}}>{settings.heroTitle}</h1>
          <p className="text-base md:text-lg mb-8" style={{color: "var(--muted)"}}>{settings.heroSubtitle}</p>
          <a
            href="#products"
            className="btn-primary inline-block py-3 px-6 rounded-full text-lg font-semibold"
            style={{ direction: "rtl" }}
          >
            تسوق الآن
          </a>
        </div>
      </section>

      {/* Categories Section */}
      <section id="products" className="py-16">
        <div className="container mx-auto">
          <h2 key={selectedCategory} className={`text-3xl font-bold text-center mb-10 ${titleColor} animate-fadeinslow`}>{title}</h2>
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-5 py-2.5 rounded-full font-medium border transition ${
                  selectedCategory === category
                    ? "bg-neutral-900 text-white border-transparent"
                    : "bg-white text-neutral-800 border-neutral-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
          <div key={selectedCategory+':grid'} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 animate-fadeinslow">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} favoriteIds={favoriteIds} setFavoriteIds={setFavoriteIds} />
            ))}
          </div>
        </div>
      </section>

      {/* Order Tracking Section */}
      <section className="py-16 bg-neutral-50">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-10 text-neutral-900">تتبع طلبك</h2>
          <OrderTracking />
        </div>
      </section>
    </div>
  );
}

function ProductCard({ product, favoriteIds, setFavoriteIds }) {
  const fav = favoriteIds.includes(product.id);
  const stats = getProductStats(product.id);
  return (
    <Card className="p-0 flex flex-col hover:shadow-md transition border border-[var(--border)] bg-[var(--card-bg)]">
      <Image
        src={product.image}
        alt={product.name}
        width={400}
        height={400}
        className="rounded-t-2xl object-cover w-full h-auto transition-transform duration-300 hover:scale-[1.02]"
      />
      <CardContent className="pt-4 bg-[var(--card-bg)]">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="text-lg font-bold mb-1" style={{color: "var(--primary-color)"}}>{product.name}</h3>
            <p className="text-sm mb-2" style={{color: "var(--muted)"}}>{product.description}</p>
          </div>
          <button aria-label="تبديل المفضلة" className={`p-2 rounded-full ${fav ? 'text-red-600' : 'text-[var(--muted)]'}`} onClick={() => { setFavoriteIds(toggleFavorite(product)); }}>
            <FaHeart className={`${fav ? 'fill-red-500' : ''}`} />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xl font-extrabold" style={{color: "var(--primary-color)"}}>{formatLYD(product.price)}</span>
          <AddToCartButton product={product} />
        </div>
        <div className="mt-3 flex items-center gap-4" style={{color: "var(--muted)"}}>
          <span className="inline-flex items-center gap-1 text-sm"><FaHeart /> {stats.likes}</span>
          <span className="inline-flex items-center gap-1 text-sm"><FaCartPlus /> {stats.added}</span>
          <span className="inline-flex items-center gap-1 text-sm"><FaCheckCircle /> {stats.purchases}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function AddToCartButton({ product }) {
  const [anim, setAnim] = React.useState(false);
  return (
    <Button
      size="md"
      aria-label="أضف للسلة"
      className={anim ? 'animate-bump' : ''}
      onClick={() => { addToCart(product); setAnim(true); setTimeout(()=>setAnim(false), 320); }}
    >
      <FaShoppingBag />
    </Button>
  );
}

function OrderTracking() {
  const [trackingCode, setTrackingCode] = React.useState("");
  const [order, setOrder] = React.useState(null);
  const [copied, setCopied] = React.useState(false);

  const handleSearch = () => {
    if (trackingCode.trim()) {
      const foundOrder = getOrderByTracking(trackingCode.trim());
      setOrder(foundOrder);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="أدخل كود التتبع (8 أرقام)"
          value={trackingCode}
          onChange={(e) => setTrackingCode(e.target.value)}
          className="flex-1 border border-[var(--border)] rounded-md px-3 py-2 bg-white"
          maxLength={8}
        />
        <Button onClick={handleSearch}>تتبع</Button>
      </div>
      
      {order && (
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold">طلب #{order.id}</h3>
              <button
                onClick={() => copyToClipboard(order.trackingCode)}
                className="text-sm px-2 py-1 bg-neutral-100 rounded hover:bg-neutral-200 transition"
              >
                {copied ? 'تم النسخ!' : 'نسخ الكود'}
              </button>
            </div>
            <div className="text-sm mb-2">الكود: <code className="bg-neutral-100 px-1 rounded">{order.trackingCode}</code></div>
            <div className="text-sm mb-2">العميل: {order.customer.name}</div>
            <div className="text-sm mb-2">الهاتف: {order.customer.phone}</div>
            <div className="text-sm mb-2">القيمة: {formatLYD(order.total)}</div>
            <div className="text-sm mb-2">التاريخ: {new Date(order.createdAt).toLocaleString('ar-LY')}</div>
            <div className="text-sm mb-3">
              <span className="font-medium">الحالة: </span>
              <span className={`px-2 py-1 rounded text-xs ${
                order.status === 'تم الاستلام' ? 'bg-blue-100 text-blue-800' :
                order.status === 'جاري التجهيز' ? 'bg-yellow-100 text-yellow-800' :
                order.status === 'تم الشحن' ? 'bg-purple-100 text-purple-800' :
                'bg-green-100 text-green-800'
              }`}>
                {order.status}
              </span>
            </div>
            <div className="text-sm">المنتجات: {order.items.map(i=>`${i.name} x${i.qty}`).join('، ')}</div>
          </CardContent>
        </Card>
      )}
      
      {trackingCode && !order && (
        <p className="text-sm text-red-600 text-center">لم يتم العثور على طلب بهذا الكود</p>
      )}
    </div>
  );
}
