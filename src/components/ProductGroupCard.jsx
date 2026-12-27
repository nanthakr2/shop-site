import React, { useMemo, useState } from 'react';
import { Plus, Minus, ShoppingBag, Check, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { WEIGHT_OPTIONS, formatINR } from '../lib/shopInfo';

// Groups the 3 quality variants (e.g., Standard, Premium, Royal) of one core product
// into a single clean, tactile card inspired by the Verve bento aesthetic.
export default function ProductGroupCard({ category, variants }) {
  const { addItem } = useCart();

  const sortedVariants = useMemo(() => {
    const order = { Standard: 1, Premium: 2, Royal: 3 };
    return [...variants].sort(
      (a, b) => (a.qualityOrder || order[a.quality] || 99) - (b.qualityOrder || order[b.quality] || 99)
    );
  }, [variants]);

  const [selectedId, setSelectedId] = useState(sortedVariants[0]?.id);
  const [weight, setWeight] = useState('250g');
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const active =
    sortedVariants.find((v) => v.id === selectedId) || sortedVariants[0];

  if (!active) return null;

  const price = Number(active?.prices?.[weight] ?? 0);
  const inStock = Boolean(active?.inStock);

  const handleAdd = () => {
    if (!inStock || !price) return;
    addItem(active, weight, qty);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="bg-white rounded-[1.5rem] border border-[#24140e]/10 overflow-hidden shadow-[0_12px_36px_rgba(36,20,14,0.05)] flex flex-col">
      {/* Editorial studio photo area */}
      <div className="relative aspect-[4/3] bg-[#f0ece4] overflow-hidden">
        <img
          src={active.image}
          alt={`${active.name} — ${active.quality || ''}`}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-500 hover:scale-105 ${
            inStock ? '' : 'grayscale opacity-70'
          }`}
        />

        {/* Top pills */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {active.isSample && (
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#deb957] text-[#1b0f0a] shadow-xs">
                Sample
              </span>
            )}
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#24140e]/80 text-[#fdfaf5] backdrop-blur-xs">
              {sortedVariants.length} {sortedVariants.length === 1 ? 'Quality' : 'Qualities'}
            </span>
          </div>

          {!inStock ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-red-700 text-white shadow-xs">
              <AlertCircle className="w-3 h-3" />
              Out of Stock
            </span>
          ) : (
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#4d7c3f] text-white shadow-xs">
              In Stock
            </span>
          )}
        </div>

        {/* Floating category label pill bottom-left */}
        <div className="absolute bottom-3.5 left-3.5">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/88 backdrop-blur-xs text-[#24140e]">
            {category}
          </span>
        </div>
      </div>

      {/* Details & interactive controls */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col gap-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#24140e]">
              {active.name}
            </h3>
            <div className="text-right shrink-0">
              <span className="text-2xl font-bold tabular-nums text-[#24140e]">
                {formatINR(price)}
              </span>
              <p className="text-[11px] font-semibold text-[#8c7e70]">for {weight}</p>
            </div>
          </div>
          <p className="text-sm text-[#6b5d50] mt-1.5 leading-relaxed min-h-[2.6rem]">
            {active.description}
          </p>
        </div>

        {/* Quality selector (3 qualities) */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8c7e70] mb-2">
            Select Quality
          </p>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={`Quality for ${active.name}`}>
            {sortedVariants.map((variant) => {
              const selected = variant.id === active.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setSelectedId(variant.id)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer relative ${
                    selected
                      ? 'bg-[#24140e] text-[#fdfaf5] border-[#24140e] shadow-xs'
                      : 'bg-[#f6f1e7] text-[#3b2217] border-[#24140e]/10 hover:border-[#c89a2e]'
                  } ${!variant.inStock ? 'opacity-60' : ''}`}
                >
                  <span className="block truncate">{variant.quality || 'Standard'}</span>
                  <span
                    className={`block text-[10px] font-semibold mt-0.5 tabular-nums ${
                      selected ? 'text-[#deb957]' : 'text-[#7c6d5f]'
                    }`}
                  >
                    {variant.inStock ? formatINR(variant.prices?.[weight] || 0) : 'Sold out'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Weight selector (250g, 500g, 1kg) */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8c7e70] mb-2">
            Select Weight
          </p>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={`Weight for ${active.name}`}>
            {WEIGHT_OPTIONS.map((opt) => {
              const selected = weight === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setWeight(opt.key)}
                  className={`py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#c89a2e] text-[#1b0f0a] border-[#c89a2e]'
                      : 'bg-white text-[#24140e] border-[#24140e]/15 hover:bg-[#f6f1e7]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quantity + Add to Cart */}
        <div className="mt-auto pt-2 flex items-center gap-3">
          <div className="inline-flex items-center h-12 rounded-full bg-[#f6f1e7] border border-[#24140e]/12 px-1 shrink-0">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              disabled={!inStock}
              className="w-9 h-9 rounded-full hover:bg-white inline-flex items-center justify-center cursor-pointer disabled:opacity-40"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center text-sm font-bold tabular-nums">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(99, q + 1))}
              aria-label="Increase quantity"
              disabled={!inStock}
              className="w-9 h-9 rounded-full hover:bg-white inline-flex items-center justify-center cursor-pointer disabled:opacity-40"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!inStock || !price}
            className={`vaagai-btn flex-1 h-12 text-sm font-bold ${
              !inStock
                ? 'bg-[#ede5d6] text-[#8e8073]'
                : justAdded
                ? 'vaagai-btn-leaf'
                : 'vaagai-btn-brown'
            }`}
          >
            {!inStock ? (
              'Out of Stock'
            ) : justAdded ? (
              <>
                <Check className="w-4 h-4" />
                Added
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
