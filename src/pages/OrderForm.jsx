import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Banknote, ShoppingBag, User, Phone, MapPin, Clock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { AVAILABLE_TIME_SLOTS, sanitizeMobile, validateOrderForm } from '../lib/validation';
import { formatINR, SHOP_INFO } from '../lib/shopInfo';

export default function OrderForm() {
  const navigate = useNavigate();
  const { items, subtotal, customerDraft, setCustomerDraft } = useCart();
  const [form, setForm] = useState(customerDraft);
  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    const nextValue = field === 'mobile' ? sanitizeMobile(value) : value;
    setForm((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateOrderForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setCustomerDraft({
      name: form.name.trim(),
      mobile: sanitizeMobile(form.mobile),
      address: form.address.trim(),
      availableTime: form.availableTime,
    });
    navigate('/confirm');
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#fdfaf5] text-[#24140e] pt-32 pb-20 px-5 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-full bg-[#ede5d6] flex items-center justify-center mb-5">
          <ShoppingBag className="w-7 h-7 text-[#8c7e70]" />
        </div>
        <h1 className="text-3xl font-light tracking-tight mb-2">Your cart is empty</h1>
        <p className="text-sm text-[#6b5d50] max-w-sm mb-6">
          Please add at least one dry fruit pack before filling in your delivery details.
        </p>
        <Link to="/products" className="vaagai-btn vaagai-btn-brown">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fdfaf5] text-[#24140e] pt-28 sm:pt-32 pb-20 px-4 sm:px-8">
      <div className="max-w-4xl mx-auto">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6b5d50] hover:text-[#24140e] mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </Link>

        {/* Progress indicator */}
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] mb-4 text-[#8c7e70]">
          <span className="text-[#24140e]">1. Order Details</span>
          <span>/</span>
          <span>2. Confirm</span>
          <span>/</span>
          <span>3. Done</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form card */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 bg-white rounded-[1.5rem] border border-[#24140e]/10 p-6 sm:p-8 shadow-sm space-y-6"
          >
            <div>
              <h1 className="text-3xl sm:text-4xl font-light tracking-tight">Delivery Details</h1>
              <p className="text-sm text-[#6b5d50] mt-1.5">
                All fields are required. Open daily {SHOP_INFO.timing}.
              </p>
            </div>

            {/* Name */}
            <div>
              <label htmlFor="order-name" className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#573322] mb-2">
                <User className="w-3.5 h-3.5" />
                Full Name *
              </label>
              <input
                id="order-name"
                type="text"
                autoComplete="name"
                required
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Enter your name"
                className={`w-full px-4 py-3.5 rounded-xl bg-[#f6f1e7] border text-sm font-medium focus:outline-none focus:bg-white transition-colors ${
                  errors.name ? 'border-red-600' : 'border-[#24140e]/12 focus:border-[#c89a2e]'
                }`}
              />
              {errors.name && <p className="text-xs font-semibold text-red-700 mt-1.5">{errors.name}</p>}
            </div>

            {/* Mobile (10 digits) */}
            <div>
              <label htmlFor="order-mobile" className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#573322] mb-2">
                <Phone className="w-3.5 h-3.5" />
                Mobile Number (10 digits) *
              </label>
              <div className="flex items-center gap-2">
                <span className="px-3.5 py-3.5 rounded-xl bg-[#ede5d6] text-sm font-bold text-[#3b2217] shrink-0">
                  +91
                </span>
                <input
                  id="order-mobile"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  required
                  value={form.mobile}
                  onChange={(e) => handleChange('mobile', e.target.value)}
                  placeholder="9876543210"
                  className={`w-full px-4 py-3.5 rounded-xl bg-[#f6f1e7] border text-sm font-semibold tabular-nums focus:outline-none focus:bg-white transition-colors ${
                    errors.mobile ? 'border-red-600' : 'border-[#24140e]/12 focus:border-[#c89a2e]'
                  }`}
                />
              </div>
              {errors.mobile ? (
                <p className="text-xs font-semibold text-red-700 mt-1.5">{errors.mobile}</p>
              ) : (
                <p className="text-[11px] text-[#8c7e70] mt-1">
                  {form.mobile.length}/10 digits — we will call this number to confirm.
                </p>
              )}
            </div>

            {/* Address */}
            <div>
              <label htmlFor="order-address" className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#573322] mb-2">
                <MapPin className="w-3.5 h-3.5" />
                Full Delivery Address *
              </label>
              <textarea
                id="order-address"
                rows={3}
                autoComplete="street-address"
                required
                value={form.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="Door no, Street, Area, Landmark, Ariyalur"
                className={`w-full px-4 py-3.5 rounded-xl bg-[#f6f1e7] border text-sm font-medium focus:outline-none focus:bg-white transition-colors resize-none ${
                  errors.address ? 'border-red-600' : 'border-[#24140e]/12 focus:border-[#c89a2e]'
                }`}
              />
              {errors.address && <p className="text-xs font-semibold text-red-700 mt-1.5">{errors.address}</p>}
            </div>

            {/* Available Time (10 AM to 10 PM) */}
            <div>
              <label htmlFor="order-time" className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#573322] mb-2">
                <Clock className="w-3.5 h-3.5" />
                Available Time (10 AM to 10 PM) *
              </label>
              <select
                id="order-time"
                required
                value={form.availableTime}
                onChange={(e) => handleChange('availableTime', e.target.value)}
                className={`w-full px-4 py-3.5 rounded-xl bg-[#f6f1e7] border text-sm font-semibold focus:outline-none focus:bg-white transition-colors ${
                  errors.availableTime ? 'border-red-600' : 'border-[#24140e]/12 focus:border-[#c89a2e]'
                }`}
              >
                <option value="">Select preferred time slot</option>
                {AVAILABLE_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
              {errors.availableTime && (
                <p className="text-xs font-semibold text-red-700 mt-1.5">{errors.availableTime}</p>
              )}
            </div>

            <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#4d7c3f]/10 text-[#2c4c23] text-xs font-bold">
              <Banknote className="w-4 h-4 shrink-0" />
              <span>Cash on Delivery Only — no online payment collected.</span>
            </div>

            <button type="submit" className="vaagai-btn vaagai-btn-brown w-full py-3.5 text-base">
              Review Order
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Summary sidebar */}
          <aside className="lg:col-span-5 bg-[#f0ece4] rounded-[1.5rem] p-6 border border-[#24140e]/8 space-y-4">
            <h2 className="font-bold text-lg tracking-tight">Order Summary</h2>
            <div className="space-y-3 max-h-[24rem] overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.lineKey} className="flex items-center justify-between gap-3 text-sm bg-white rounded-xl p-3">
                  <div className="min-w-0">
                    <p className="font-bold truncate">{item.name}</p>
                    <p className="text-xs text-[#786b5e]">
                      {item.quality} • {item.weight} × {item.qty}
                    </p>
                  </div>
                  <span className="font-bold tabular-nums shrink-0">
                    {formatINR(item.unitPrice * item.qty)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-[#24140e]/12 pt-4 flex items-center justify-between">
              <span className="font-semibold text-[#573322]">Total (COD)</span>
              <span className="text-2xl font-bold tabular-nums">{formatINR(subtotal)}</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
