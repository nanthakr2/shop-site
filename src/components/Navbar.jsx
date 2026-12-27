import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Menu, X, Leaf } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { SHOP_INFO } from '../lib/shopInfo';

export default function Navbar() {
  const { itemCount, setDrawerOpen } = useCart();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Products' },
    { to: '/#about', label: 'About' },
    { to: '/#contact', label: 'Contact' },
  ];

  const pillClass = isHome && !scrolled ? 'glass-pill text-[#fdfaf5]' : 'glass-pill-light text-[#24140e] shadow-sm';
  const linkMuted = isHome && !scrolled ? 'text-[#fdfaf5]/80 hover:text-[#fdfaf5]' : 'text-[#24140e]/75 hover:text-[#24140e]';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-4 sm:pt-6 pointer-events-none">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
        {/* Left group: Brand pill + Center-left links pill (Verve 3-pill header) */}
        <div className="flex items-center gap-2.5 pointer-events-auto">
          <Link
            to="/"
            className={`${pillClass} h-11 px-4 sm:px-5 rounded-full inline-flex items-center gap-2 font-semibold text-sm tracking-tight transition-colors`}
          >
            <span className="w-6 h-6 rounded-full bg-[#c89a2e] text-[#1b0f0a] inline-flex items-center justify-center shrink-0">
              <Leaf className="w-3.5 h-3.5" strokeWidth={2.4} />
            </span>
            <span>{SHOP_INFO.shortName}</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className={`${pillClass} hidden md:inline-flex h-11 px-2 rounded-full items-center gap-1 transition-colors`}
          >
            {navLinks.map((link) => {
              const active =
                link.to === '/'
                  ? location.pathname === '/' && !location.hash
                  : link.to === '/products'
                  ? location.pathname === '/products'
                  : false;
              return (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    active
                      ? isHome && !scrolled
                        ? 'bg-white/15 text-white'
                        : 'bg-[#24140e]/10 text-[#24140e]'
                      : linkMuted
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right group: Cart pill + Order Now CTA + Mobile menu toggle */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Open cart (${itemCount} items)`}
            className={`${pillClass} h-11 px-3.5 sm:px-4 rounded-full inline-flex items-center gap-2 text-sm font-semibold cursor-pointer transition-transform active:scale-95`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            <span
              className={`min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold inline-flex items-center justify-center ${
                itemCount > 0 ? 'bg-[#4d7c3f] text-white' : 'bg-[#c89a2e]/25 text-current'
              }`}
            >
              {itemCount}
            </span>
          </button>

          <Link
            to="/products"
            className="hidden sm:inline-flex h-11 px-5 rounded-full bg-[#fdfaf5] text-[#24140e] border border-[#24140e]/10 hover:bg-[#deb957] hover:text-[#1b0f0a] items-center text-sm font-bold shadow-sm transition-colors"
          >
            Order Now
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className={`${pillClass} md:hidden h-11 w-11 rounded-full inline-flex items-center justify-center cursor-pointer`}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile floating menu */}
      {menuOpen && (
        <div className="md:hidden mt-3 max-w-sm ml-auto pointer-events-auto rounded-[1.5rem] bg-[#fdfaf5] border border-[#24140e]/12 shadow-2xl p-4 text-[#24140e]">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className="px-4 py-3 rounded-xl font-semibold text-base hover:bg-[#ede5d6] transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="my-2 h-px bg-[#24140e]/10" />
            <Link
              to="/products"
              onClick={() => setMenuOpen(false)}
              className="vaagai-btn vaagai-btn-brown w-full justify-center"
            >
              Order Now
            </Link>
            <p className="text-xs text-[#6c5f52] text-center pt-2">
              {SHOP_INFO.address} • {SHOP_INFO.timing}
            </p>
          </nav>
        </div>
      )}
    </header>
  );
}
