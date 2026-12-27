import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Phone, Clock, MapPin, Banknote } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { SHOP_INFO, formatINR } from '../lib/shopInfo';

export default function OrderSuccess() {
  const { lastOrder } = useCart();

  if (!lastOrder) {
    return (
      <div className="min-h-screen bg-[#fdfaf5] text-[#24140e] pt-32 pb-20 px-5 flex flex-col items-center justify-center text-center">
        <h1 className="text-3xl font-light tracking-tight mb-3">No recent order found</h1>
        <p className="text-sm text-[#6b5d50] mb-6">
          Browse our dry fruits and nuts to place a new Cash on Delivery order.
        </p>
        <Link to="/products" className="vaagai-btn vaagai-btn-brown">
          Order Now
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fdfaf5] text-[#24140e] pt-28 sm:pt-32 pb-20 px-4 sm:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-[1.5rem] border border-[#24140e]/10 p-6 sm:p-10 shadow-sm text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#4d7c3f]/15 text-[#3b6330] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#4d7c3f] mb-2">
              Order Received
            </p>
            <h1 className="text-3xl sm:text-4xl font-light tracking-tight">
              We will call you to confirm
            </h1>
            <p className="text-sm text-[#6b5d50] mt-2">
              Thank you, <strong className="text-[#24140e]">{lastOrder.customer?.name}</strong>! Your Cash on Delivery order has been sent to {SHOP_INFO.name}.
            </p>
          </div>

          {/* Order Number Pill */}
          <div className="inline-block rounded-2xl bg-[#24140e] text-[#fdfaf5] px-6 py-4">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#deb957] font-semibold">
              Order Number
            </p>
            <p className="text-2xl sm:text-3xl font-bold tracking-wide tabular-nums mt-0.5">
              {lastOrder.orderNumber}
            </p>
          </div>

          {/* Shop Phone Callout */}
          <div className="rounded-2xl bg-[#f6f1e7] border border-[#24140e]/8 p-5 space-y-2 text-sm">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#573322]">
              Shop Contact
            </p>
            <a
              href={SHOP_INFO.telHref}
              className="inline-flex items-center gap-2 text-xl font-bold text-[#24140e] hover:text-[#4d7c3f] transition-colors"
            >
              <Phone className="w-5 h-5 text-[#c89a2e]" />
              {SHOP_INFO.phoneFormatted}
            </a>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#6b5d50] pt-1">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {SHOP_INFO.address}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {SHOP_INFO.timing}
              </span>
            </div>
          </div>

          {/* Order Summary */}
          <div className="text-left rounded-2xl border border-[#24140e]/10 p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#573322]">
              Order Summary
            </h2>
            <div className="divide-y divide-[#24140e]/10">
              {(lastOrder.items || []).map((item, idx) => (
                <div key={`${item.productId}-${item.weight}-${idx}`} className="py-2.5 flex items-center justify-between text-sm gap-3">
                  <div>
                    <p className="font-bold">{item.name}</p>
                    <p className="text-xs text-[#6b5d50]">
                      {item.quality} • {item.weight} × {item.qty}
                    </p>
                  </div>
                  <span className="font-bold tabular-nums">
                    {formatINR(item.lineTotal ?? item.unitPrice * item.qty)}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[#24140e]/12 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2c4c23]">
                <Banknote className="w-4 h-4" /> Total (COD)
              </span>
              <span className="text-xl font-bold tabular-nums">{formatINR(lastOrder.total)}</span>
            </div>
            <div className="text-xs text-[#6b5d50] pt-2 border-t border-[#24140e]/8 space-y-1">
              <p><strong>Mobile:</strong> +91 {lastOrder.customer?.mobile}</p>
              <p><strong>Address:</strong> {lastOrder.customer?.address}</p>
              <p><strong>Available Time:</strong> {lastOrder.customer?.availableTime}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/" className="vaagai-btn vaagai-btn-outline">
              Back to Home
            </Link>
            <Link to="/products" className="vaagai-btn vaagai-btn-brown">
              Order More
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
