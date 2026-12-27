import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Banknote } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../lib/shopInfo';

export default function CartDrawer() {
  const { items, subtotal, drawerOpen, setDrawerOpen, updateQty, removeItem } = useCart();

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    if (drawerOpen) {
      window.addEventListener('keydown', onKey);
    }
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close cart"
        onClick={() => setDrawerOpen(false)}
        className="absolute inset-0 bg-[#1b0f0a]/55 backdrop-blur-xs cursor-pointer"
      />

      {/* Drawer */}
      <aside className="relative w-full max-w-md h-full bg-[#fdfaf5] text-[#24140e] shadow-2xl flex flex-col">
        <div className="px-6 py-5 border-b border-[#24140e]/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#c89a2e]" />
            <h2 className="text-lg font-bold tracking-tight">Your Cart</h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#ede5d6] text-[#573322]">
              {items.reduce((s, i) => s + i.qty, 0)} items
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close cart drawer"
            className="w-9 h-9 rounded-full hover:bg-[#ede5d6] inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center px-4">
              <div className="w-16 h-16 rounded-full bg-[#ede5d6] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#9d9284]" />
              </div>
              <p className="font-semibold text-lg mb-1">Your cart is empty</p>
              <p className="text-sm text-[#786b5e] mb-6">
                Pick your preferred quality and weight (250g, 500g, or 1kg) from our Badam, Pista, Cashew, and Walnut selection.
              </p>
              <Link
                to="/products"
                onClick={() => setDrawerOpen(false)}
                className="vaagai-btn vaagai-btn-brown"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.lineKey}
                className="flex gap-3.5 p-3.5 rounded-2xl bg-[#f6f1e7] border border-[#24140e]/8"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#ede5d6]"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-sm leading-tight truncate">{item.name}</h3>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        {item.quality && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#deb957]/30 text-[#3b2217]">
                            {item.quality}
                          </span>
                        )}
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white text-[#573322]">
                          {item.weight}
                        </span>
                        {item.isSample && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#4d7c3f]/15 text-[#2c4c23]">
                            Sample
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.lineKey)}
                      aria-label={`Remove ${item.name}`}
                      className="text-[#8e8073] hover:text-red-700 p-1 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center rounded-full bg-white border border-[#24140e]/12">
                      <button
                        type="button"
                        onClick={() => updateQty(item.lineKey, item.qty - 1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 inline-flex items-center justify-center rounded-full hover:bg-[#ede5d6] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-bold tabular-nums">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.lineKey, item.qty + 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 inline-flex items-center justify-center rounded-full hover:bg-[#ede5d6] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-bold text-sm tabular-nums text-[#24140e]">
                      {formatINR(item.unitPrice * item.qty)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-[#24140e]/10 bg-white space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#2c4c23] bg-[#4d7c3f]/10 px-3 py-2 rounded-xl">
              <Banknote className="w-4 h-4 shrink-0" />
              <span>Cash on Delivery only — pay when we deliver to you</span>
            </div>
            <div className="flex items-center justify-between text-base">
              <span className="text-[#6b5d50] font-medium">Total</span>
              <span className="text-2xl font-bold tabular-nums tracking-tight">
                {formatINR(subtotal)}
              </span>
            </div>
            <Link
              to="/order"
              onClick={() => setDrawerOpen(false)}
              className="vaagai-btn vaagai-btn-brown w-full justify-center py-3.5 text-base"
            >
              Proceed to Order
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
