import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, MessageCircle, Leaf } from 'lucide-react';
import { SHOP_INFO } from '../lib/shopInfo';

export default function Footer() {
  return (
    <footer
      id="contact"
      className="relative z-20 bg-[#24140e] text-[#f6f1e7] overflow-hidden"
    >
      {/* Subtle warm radial glow inspired by Verve curtain footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[56rem] h-[28rem] rounded-full opacity-35 blur-3xl"
        style={{ background: 'radial-gradient(circle, #c89a2e 0%, #3b2217 55%, transparent 78%)' }}
      />

      <div className="relative max-w-[1320px] mx-auto px-5 sm:px-10 pt-20 sm:pt-28 pb-12">
        {/* Top callout */}
        <div className="text-center max-w-2xl mx-auto pb-16 sm:pb-24">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#deb957] mb-5 flex items-center justify-center gap-2">
            <Leaf className="w-3.5 h-3.5" />
            {SHOP_INFO.address}
          </p>
          <h2 className="text-4xl sm:text-6xl font-light tracking-[-0.025em] leading-[1.02] mb-6">
            Freshly packed, ready to order.
          </h2>
          <p className="text-[#d9cbb8] text-base sm:text-lg mb-8">
            Cash on Delivery across Ariyalur. Open every day from {SHOP_INFO.timing}.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/products" className="vaagai-btn vaagai-btn-gold">
              Order Now
            </Link>
            <a href={SHOP_INFO.telHref} className="vaagai-btn vaagai-btn-outline-light">
              <Phone className="w-4 h-4" />
              Call {SHOP_INFO.phone}
            </a>
            <a
              href={SHOP_INFO.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="vaagai-btn vaagai-btn-leaf"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          </div>
        </div>

        {/* Hairline 4-column footer bar */}
        <div className="border-t border-[#f6f1e7]/15 pt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div>
            <div className="flex items-center gap-2 font-bold text-base mb-3">
              <span className="w-6 h-6 rounded-full bg-[#c89a2e] text-[#1b0f0a] inline-flex items-center justify-center">
                <Leaf className="w-3.5 h-3.5" strokeWidth={2.4} />
              </span>
              <span>{SHOP_INFO.name}</span>
            </div>
            <p className="text-[#c9bba8] leading-relaxed">
              Dry fruits & nuts shop offering Badam, Pista, Cashew, and Walnut in 3 qualities and 3 pack weights.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#deb957] mb-3">
              Shop Links
            </h3>
            <ul className="space-y-2 text-[#dfd3c3]">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/products" className="hover:text-white transition-colors">Products</Link></li>
              <li><Link to="/order" className="hover:text-white transition-colors">Order Form</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors">Owner Login</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#deb957] mb-3">
              Visit & Timing
            </h3>
            <ul className="space-y-2.5 text-[#dfd3c3]">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 text-[#deb957] shrink-0" />
                <span>{SHOP_INFO.address}</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 mt-0.5 text-[#deb957] shrink-0" />
                <span>Daily: {SHOP_INFO.timing}</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#deb957] mb-3">
              Direct Contact
            </h3>
            <ul className="space-y-2.5 text-[#dfd3c3]">
              <li>
                <a href={SHOP_INFO.telHref} className="inline-flex items-center gap-2 hover:text-white transition-colors">
                  <Phone className="w-4 h-4 text-[#deb957]" />
                  <span>{SHOP_INFO.phoneFormatted}</span>
                </a>
              </li>
              <li>
                <span className="inline-flex items-center gap-2 text-xs px-2.5 py-1 rounded-full bg-[#4d7c3f]/30 text-[#d8f2cc] font-semibold">
                  Cash on Delivery Only
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#f6f1e7]/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#b5a693]">
          <span>© {new Date().getFullYear()} {SHOP_INFO.name}. All rights reserved.</span>
          <span className="tracking-[0.14em] uppercase font-semibold text-[#deb957]/80">Vaagai</span>
          <span>Ariyalur, Tamil Nadu • Products Only</span>
        </div>
      </div>
    </footer>
  );
}
