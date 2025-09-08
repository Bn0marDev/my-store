"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FaShoppingBag } from "react-icons/fa";
import Button from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { loadProducts, formatLYD } from "../../lib/store";
import { addToCart } from "../../lib/cart";

const defaultCategories = { accessories: "اكسسوارات", shoes: "أحذية", clothes: "ملابس" };

const mapSlugToCategory = (slug) => {
  switch (slug) {
    case "accessories":
      return "اكسسوارات";
    case "shoes":
      return "أحذية";
    case "clothes":
      return "ملابس";
    default:
      return null;
  }
};

export default function CategoryPage(props) {
  const { slug } = React.use(props.params);
  const categoryName = mapSlugToCategory(slug);
  const [products, setProducts] = React.useState([]);

  React.useEffect(() => {
    setProducts(loadProducts());
  }, []);

  if (!categoryName) {
    return (
      <div className="container mx-auto py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">القسم غير موجود</h1>
        <Link href="/" className="underline">العودة للرئيسية</Link>
      </div>
    );
  }

  const filtered = products.filter(p => p.category === categoryName);

  return (
    <div className="container mx-auto py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-extrabold">{categoryName}</h1>
        <Link href="/" className="text-sm underline">العودة</Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {filtered.map((product) => (
          <Card key={product.id} className="p-0 flex flex-col hover:shadow-md transition">
            <Image src={product.image} alt={product.name} width={400} height={400} className="rounded-t-2xl object-cover w-full h-auto" />
            <CardContent className="pt-4">
              <h3 className="text-lg font-bold mb-1">{product.name}</h3>
              <p className="text-sm mb-4 text-[var(--muted)]">{product.description}</p>
              <div className="flex justify-between items-center mt-auto">
                <span className="text-xl font-extrabold">{formatLYD(product.price)}</span>
                <AddButton product={product} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AddButton({ product }){
  const [anim, setAnim] = React.useState(false);
  return (
    <Button size="md" aria-label="أضف للسلة" className={anim ? 'animate-bump' : ''}
      onClick={() => { addToCart(product); setAnim(true); setTimeout(()=>setAnim(false), 320); }}>
      <FaShoppingBag />
    </Button>
  );
}


