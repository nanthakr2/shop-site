import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ClipboardList, LogOut, ExternalLink, Leaf } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SHOP_INFO } from '../../lib/shopInfo';
import OrdersPanel from './OrdersPanel';
import ProductsPanel from './ProductsPanel';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('orders');

  return (
    <div className="min-h-screen bg-[#f6f1e7] text-[#24140e]">
      {/* Owner top bar */}
      <header className="sticky top-0 z-30 bg-[#24140e] text-[#f6f1e7] border-b border-[#f6f1e7]/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[#c89a2e] text-[#1b0f0a] inline-flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4" strokeWidth={2.5} />
            </span>
            <div className="min-w-0">
              <h1 className="font-bold text-sm sm:text-base truncate">
                {SHOP_INFO.shortName} Owner Panel
              </h1>
              <p className="text-[11px] text-[#deb957] truncate hidden sm:block">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Shop</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#deb957] text-[#1b0f0a] hover:bg-[#edd07c] cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1360px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {/* Tabs */}
        <div className="inline-flex p-1 rounded-full bg-white border border-[#24140e]/10 shadow-xs">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold cursor-pointer transition-colors ${
              tab === 'orders' ? 'bg-[#24140e] text-[#fdfaf5]' : 'text-[#573322] hover:bg-[#f6f1e7]'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            Live Orders
          </button>
          <button
            type="button"
            onClick={() => setTab('products')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold cursor-pointer transition-colors ${
              tab === 'products' ? 'bg-[#24140e] text-[#fdfaf5]' : 'text-[#573322] hover:bg-[#f6f1e7]'
            }`}
          >
            <Package className="w-4 h-4" />
            Products &amp; Stock
          </button>
        </div>

        {tab === 'orders' ? <OrdersPanel /> : <ProductsPanel />}
      </main>
    </div>
  );
}
