import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Banknote, Info } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../context/CartContext';
import { CATEGORIES, SHOP_INFO, formatINR } from '../lib/shopInfo';
import ProductGroupCard from '../components/ProductGroupCard';
import Footer from '../components/Footer';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'All';
  const { products, loading } = useProducts();
  const { itemCount, subtotal, setDrawerOpen } = useCart();

  // Group products cleanly by core category (Badam, Pista, Cashew, Walnut)
  const groupedCategories = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      const cat = p.category || 'Other';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(p);
    });

    const preferredOrder = ['Badam', 'Pista', 'Cashew', 'Walnut'];
    const entries = [...map.entries()].sort((a, b) => {
      const ia = preferredOrder.indexOf(a[0]);
      const ib = preferredOrder.indexOf(b[0]);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    if (activeCategory === 'All') return entries;
    return entries.filter(([cat]) => cat.toLowerCase() === activeCategory.toLowerCase());
  }, [products, activeCategory]);

  const hasSampleItems = products.some((p) => p.isSample);

  const setCategory = (cat) => {
    if (cat === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: cat }, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfaf5] text-[#24140e] flex flex-col">
      <main className="flex-1 pt-28 sm:pt-32 pb-20 px-4 sm:px-8 lg:px-12 max-w-[1320px] w-full mx-auto">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#8c7e70] mb-2">
              {SHOP_INFO.name}
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-[-0.025em] leading-[1.02]">
              Products &amp; Qualities
            </h1>
            <p className="text-sm sm:text-base text-[#6b5d50] mt-3 max-w-xl">
              Select your preferred quality tier (Standard, Premium, Royal) and pack weight (250g, 500g, or 1kg) directly on each card.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#4d7c3f]/12 text-[#2c4c23] text-xs font-bold self-start lg:self-auto">
            <Banknote className="w-4 h-4 shrink-0" />
            <span>Cash on Delivery Only • Open {SHOP_INFO.timing}</span>
          </div>
        </div>

        {/* Sample catalog notice */}
        {hasSampleItems && (
          <div className="mb-7 rounded-2xl bg-[#deb957]/18 border border-[#c89a2e]/35 px-4 sm:px-5 py-3.5 flex items-start gap-3 text-sm text-[#3b2217]">
            <Info className="w-4 h-4 text-[#a67b1b] shrink-0 mt-0.5" />
            <p>
              Items labeled <strong className="uppercase text-xs tracking-wider">Sample</strong> show placeholder grades and prices until the shop owner updates them in the Admin panel.
            </p>
          </div>
        )}

        {/* Filter pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-8">
          {CATEGORIES.map((cat) => {
            const active = activeCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#24140e] text-[#fdfaf5] border-[#24140e]'
                    : 'bg-white text-[#3b2217] border-[#24140e]/12 hover:bg-[#f0ece4]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-[34rem] rounded-[1.5rem] bg-[#ede5d6] animate-pulse" />
            ))}
          </div>
        ) : groupedCategories.length === 0 ? (
          <div className="rounded-[1.5rem] bg-[#f0ece4] p-12 text-center">
            <p className="text-lg font-semibold mb-3">No products found in this category.</p>
            <button type="button" onClick={() => setCategory('All')} className="vaagai-btn vaagai-btn-brown">
              Show All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {groupedCategories.map(([cat, variants]) => (
              <ProductGroupCard key={cat} category={cat} variants={variants} />
            ))}
          </div>
        )}

        {/* Floating mobile bottom cart summary bar */}
        {itemCount > 0 && (
          <div className="fixed bottom-4 left-4 right-4 z-40 sm:left-auto sm:right-6 sm:w-auto">
            <div className="bg-[#24140e] text-[#fdfaf5] rounded-full shadow-2xl px-5 py-3 flex items-center justify-between gap-5 border border-[#deb957]/30">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex items-center gap-2.5 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#deb957]" />
                <span className="text-sm font-bold">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'} • {formatINR(subtotal)}
                </span>
              </button>
              <Link
                to="/order"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#deb957] text-[#1b0f0a] text-xs font-extrabold hover:bg-[#f0cf72] transition-colors whitespace-nowrap"
              >
                Checkout
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
