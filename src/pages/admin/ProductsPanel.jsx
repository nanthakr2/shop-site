import React, { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Plus, Pencil, Trash2, Check, X, Sparkles, Loader2 } from 'lucide-react';
import { db } from '../../lib/firebase';
import { SAMPLE_PRODUCTS } from '../../lib/seedProducts';
import { formatINR } from '../../lib/shopInfo';

const DEFAULT_FORM = {
  id: null,
  name: '',
  category: 'Badam',
  quality: 'Standard',
  qualityOrder: 1,
  description: '',
  image: '/images/almonds.jpg',
  price250: 250,
  price500: 480,
  price1000: 930,
  inStock: true,
  isSample: false,
};

const IMAGE_PRESETS = [
  { label: 'Badam Photo', value: '/images/almonds.jpg' },
  { label: 'Pista Photo', value: '/images/pistachios.jpg' },
  { label: 'Cashew Photo', value: '/images/cashews.jpg' },
  { label: 'Walnut Photo', value: '/images/walnuts.jpg' },
  { label: 'Dates Photo', value: '/images/dates.jpg' },
  { label: 'Figs Photo', value: '/images/figs.jpg' },
];

export default function ProductsPanel() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);

  useEffect(() => {
    if (!db) return undefined;
    const q = query(collection(db, 'products'), orderBy('category', 'asc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => {
            if (a.category !== b.category) return String(a.category).localeCompare(String(b.category));
            return (a.qualityOrder || 9) - (b.qualityOrder || 9);
          });
        setProducts(list);
        setLoading(false);
      },
      (err) => {
        console.error('Admin products listener error:', err);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const handleSeedSamples = async () => {
    if (!window.confirm('Add all 12 sample listings (4 products × 3 qualities) into Firestore?')) {
      return;
    }
    setSeeding(true);
    try {
      await Promise.all(
        SAMPLE_PRODUCTS.map((item) => setDoc(doc(db, 'products', item.id), item))
      );
    } catch (err) {
      alert(`Failed to seed sample products: ${err?.message || 'Error'}`);
    } finally {
      setSeeding(false);
    }
  };

  const openNew = () => {
    setForm(DEFAULT_FORM);
    setEditorOpen(true);
  };

  const openEdit = (p) => {
    setForm({
      id: p.id,
      name: p.name || '',
      category: p.category || 'Badam',
      quality: p.quality || 'Standard',
      qualityOrder: p.qualityOrder || 1,
      description: p.description || '',
      image: p.image || '/images/almonds.jpg',
      price250: p.prices?.['250g'] ?? 0,
      price500: p.prices?.['500g'] ?? 0,
      price1000: p.prices?.['1kg'] ?? 0,
      inStock: Boolean(p.inStock),
      isSample: Boolean(p.isSample),
    });
    setEditorOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      quality: form.quality.trim() || 'Standard',
      qualityOrder:
        form.quality === 'Standard' ? 1 : form.quality === 'Premium' ? 2 : form.quality === 'Royal' ? 3 : Number(form.qualityOrder) || 1,
      description: form.description.trim(),
      image: form.image.trim() || '/images/almonds.jpg',
      prices: {
        '250g': Math.max(0, Number(form.price250) || 0),
        '500g': Math.max(0, Number(form.price500) || 0),
        '1kg': Math.max(0, Number(form.price1000) || 0),
      },
      inStock: Boolean(form.inStock),
      isSample: Boolean(form.isSample),
    };

    try {
      const targetId =
        form.id ||
        `${payload.category}-${payload.quality}-${Date.now()}`
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-');
      await setDoc(doc(db, 'products', targetId), payload, { merge: true });
      setEditorOpen(false);
    } catch (err) {
      alert(`Save failed: ${err?.message || 'Error'}`);
    } finally {
      setSaving(false);
    }
  };

  const toggleStock = async (product) => {
    try {
      await updateDoc(doc(db, 'products', product.id), { inStock: !product.inStock });
    } catch (err) {
      alert(`Update failed: ${err?.message || 'Error'}`);
    }
  };

  const removeProduct = async (product) => {
    if (!window.confirm(`Remove "${product.name} (${product.quality})"?`)) return;
    try {
      await deleteDoc(doc(db, 'products', product.id));
    } catch (err) {
      alert(`Delete failed: ${err?.message || 'Error'}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Catalog ({products.length})</h2>
          <p className="text-xs text-[#786b5e]">
            Manage Badam, Pista, Cashew &amp; Walnut qualities, prices, and stock status.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {products.length === 0 && (
            <button
              type="button"
              onClick={handleSeedSamples}
              disabled={seeding}
              className="vaagai-btn vaagai-btn-gold py-2.5 text-xs"
            >
              {seeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              Seed 12 Sample Products
            </button>
          )}
          <button type="button" onClick={openNew} className="vaagai-btn vaagai-btn-brown py-2.5 text-xs">
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* Add/Edit Modal Drawer */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1b0f0a]/60 backdrop-blur-xs">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-[#fdfaf5] text-[#24140e] rounded-[1.5rem] p-6 sm:p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">{form.id ? 'Edit Product' : 'Add Product'}</h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-[#ede5d6] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-bold uppercase text-[#573322] block mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Badam (Almonds)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#24140e]/15 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-[#573322] block mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#24140e]/15 text-sm font-semibold"
                >
                  <option value="Badam">Badam</option>
                  <option value="Pista">Pista</option>
                  <option value="Cashew">Cashew</option>
                  <option value="Walnut">Walnut</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-bold uppercase text-[#573322] block mb-1">Quality Tier</label>
                <input
                  type="text"
                  required
                  value={form.quality}
                  onChange={(e) => setForm({ ...form, quality: e.target.value })}
                  placeholder="Standard / Premium / Royal"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#24140e]/15 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-[#573322] block mb-1">Photo Preset / URL</label>
                <select
                  value={IMAGE_PRESETS.some((p) => p.value === form.image) ? form.image : ''}
                  onChange={(e) => e.target.value && setForm({ ...form, image: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#24140e]/15 text-sm"
                >
                  <option value="">Custom URL below</option>
                  {IMAGE_PRESETS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-[#573322] block mb-1">Image URL</label>
              <input
                type="text"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="/images/almonds.jpg or https://..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#24140e]/15 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-[#573322] block mb-1">Description</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#24140e]/15 text-sm resize-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold uppercase text-[#573322] block mb-1">250g (₹)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.price250}
                  onChange={(e) => setForm({ ...form, price250: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#24140e]/15 text-sm font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-[#573322] block mb-1">500g (₹)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.price500}
                  onChange={(e) => setForm({ ...form, price500: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#24140e]/15 text-sm font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-[#573322] block mb-1">1kg (₹)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.price1000}
                  onChange={(e) => setForm({ ...form, price1000: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#24140e]/15 text-sm font-bold tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-5 pt-1">
              <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.inStock}
                  onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
                  className="w-4 h-4 accent-[#4d7c3f]"
                />
                In Stock
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isSample}
                  onChange={(e) => setForm({ ...form, isSample: e.target.checked })}
                  className="w-4 h-4 accent-[#c89a2e]"
                />
                Mark as "Sample"
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setEditorOpen(false)} className="vaagai-btn vaagai-btn-outline flex-1">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="vaagai-btn vaagai-btn-leaf flex-1">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-sm text-[#786b5e]">Loading products…</div>
      ) : products.length === 0 ? (
        <div className="rounded-[1.5rem] bg-white border border-[#24140e]/10 p-10 text-center space-y-3">
          <p className="text-lg font-bold">Firestore catalog is empty</p>
          <p className="text-sm text-[#6b5d50] max-w-md mx-auto">
            Click <strong>Seed 12 Sample Products</strong> above to add all 4 nuts (Badam, Pista, Cashew, Walnut) with 3 qualities each — then edit prices and remove the Sample badge whenever ready.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {products.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-[#24140e]/10 p-4 flex flex-col gap-3"
            >
              <div className="flex gap-3">
                <img
                  src={p.image}
                  alt={p.name}
                  className={`w-16 h-16 rounded-xl object-cover shrink-0 bg-[#f0ece4] ${
                    p.inStock ? '' : 'grayscale opacity-60'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#24140e] text-[#deb957]">
                      {p.category}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ede5d6] text-[#3b2217]">
                      {p.quality || 'Standard'}
                    </span>
                    {p.isSample && (
                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#deb957]/40 text-[#3b2217]">
                        Sample
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-sm truncate mt-1">{p.name}</h3>
                  <p className="text-xs text-[#6b5d50] tabular-nums mt-0.5">
                    250g: <strong>{formatINR(p.prices?.['250g'])}</strong> · 500g:{' '}
                    <strong>{formatINR(p.prices?.['500g'])}</strong> · 1kg:{' '}
                    <strong>{formatINR(p.prices?.['1kg'])}</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#24140e]/8">
                <button
                  type="button"
                  onClick={() => toggleStock(p)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                    p.inStock
                      ? 'bg-[#4d7c3f]/15 text-[#2c4c23] hover:bg-red-100 hover:text-red-800'
                      : 'bg-red-100 text-red-800 hover:bg-[#4d7c3f]/15 hover:text-[#2c4c23]'
                  }`}
                >
                  {p.inStock ? 'In Stock (Mark Out)' : 'Out of Stock (Restock)'}
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    aria-label={`Edit ${p.name}`}
                    className="p-2 rounded-full hover:bg-[#ede5d6] text-[#3b2217] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeProduct(p)}
                    aria-label={`Delete ${p.name}`}
                    className="p-2 rounded-full hover:bg-red-50 text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
