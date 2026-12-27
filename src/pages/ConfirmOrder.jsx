import React, { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Pencil, CheckCircle2, Banknote, AlertTriangle, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { formatINR } from '../lib/shopInfo';
import { validateOrderForm } from '../lib/validation';

export default function ConfirmOrder() {
  const navigate = useNavigate();
  const { items, subtotal, customerDraft, checkoutSession, completeOrder } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  // Synchronous ref lock prevents double-click duplicate submissions even before re-render
  const inFlightRef = useRef(false);

  const formErrors = validateOrderForm(customerDraft);
  if (items.length === 0) {
    return <Navigate to="/products" replace />;
  }
  if (Object.keys(formErrors).length > 0) {
    return <Navigate to="/order" replace />;
  }

  const handleConfirm = async () => {
    if (inFlightRef.current || submitting) return;
    inFlightRef.current = true;
    setSubmitting(true);
    setError('');

    const orderPayload = {
      orderNumber: checkoutSession.orderNumber,
      idempotencyKey: checkoutSession.idempotencyKey,
      customer: {
        name: customerDraft.name.trim(),
        mobile: customerDraft.mobile.trim(),
        address: customerDraft.address.trim(),
        availableTime: customerDraft.availableTime,
      },
      items: items.map((i) => ({
        productId: i.productId,
        name: i.name,
        quality: i.quality || 'Standard',
        weight: i.weight,
        unitPrice: i.unitPrice,
        qty: i.qty,
        lineTotal: i.unitPrice * i.qty,
        isSample: Boolean(i.isSample),
      })),
      total: subtotal,
      status: 'New',
      paymentMethod: 'COD',
    };

    try {
      if (!isFirebaseConfigured || !db) {
        setError(
          'Firebase is not connected yet. Please finish the Firebase setup (.env configuration) before placing live orders.'
        );
        inFlightRef.current = false;
        setSubmitting(false);
        return;
      }

      // Uses idempotencyKey as the Firestore document ID.
      // Combined with our create-only Firestore rule, duplicate orders from double clicks
      // or network retries are strictly blocked server-side.
      const orderRef = doc(db, 'orders', checkoutSession.idempotencyKey);
      await setDoc(orderRef, {
        ...orderPayload,
        createdAt: serverTimestamp(),
      });

      completeOrder({
        ...orderPayload,
        createdAtIso: new Date().toISOString(),
      });
      navigate('/success', { replace: true });
    } catch (err) {
      console.error('Order submit failed:', err);
      // If Firestore blocked a second create on the exact same idempotencyKey, treat safely
      if (err?.code === 'permission-denied') {
        setError(
          'Could not submit order. Either this order was already submitted, or Firestore rules need to be deployed.'
        );
      } else {
        setError(err?.message || 'Unable to place your order right now. Please try again.');
      }
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfaf5] text-[#24140e] pt-28 sm:pt-32 pb-20 px-4 sm:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] mb-4 text-[#8c7e70]">
          <span>1. Order Details</span>
          <span>/</span>
          <span className="text-[#24140e]">2. Confirm</span>
          <span>/</span>
          <span>3. Done</span>
        </div>

        <div className="bg-white rounded-[1.5rem] border border-[#24140e]/10 p-6 sm:p-9 shadow-sm space-y-7">
          <div>
            <h1 className="text-3xl sm:text-4xl font-light tracking-tight">Confirm Your Order</h1>
            <p className="text-sm text-[#6b5d50] mt-1.5">
              Please double-check your items and delivery details before confirming.
            </p>
          </div>

          {/* Items table */}
          <div className="rounded-2xl bg-[#f6f1e7] p-4 sm:p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#573322]">
              Items ({items.reduce((s, i) => s + i.qty, 0)})
            </h2>
            <div className="divide-y divide-[#24140e]/10">
              {items.map((item) => (
                <div key={item.lineKey} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold truncate">{item.name}</p>
                      <p className="text-xs text-[#6b5d50]">
                        {item.quality} • {item.weight} × {item.qty} ({formatINR(item.unitPrice)} each)
                      </p>
                    </div>
                  </div>
                  <span className="font-bold tabular-nums shrink-0">
                    {formatINR(item.unitPrice * item.qty)}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[#24140e]/12 flex items-center justify-between">
              <span className="font-bold text-[#3b2217]">Total Payable (Cash on Delivery)</span>
              <span className="text-2xl font-bold tabular-nums text-[#24140e]">
                {formatINR(subtotal)}
              </span>
            </div>
          </div>

          {/* Customer details */}
          <div className="rounded-2xl border border-[#24140e]/10 p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#573322]">
              Customer Details
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs font-semibold text-[#8c7e70]">Name</dt>
                <dd className="font-bold mt-0.5">{customerDraft.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#8c7e70]">Mobile Number</dt>
                <dd className="font-bold tabular-nums mt-0.5">+91 {customerDraft.mobile}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold text-[#8c7e70]">Address</dt>
                <dd className="font-semibold mt-0.5 whitespace-pre-line">{customerDraft.address}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#8c7e70]">Available Time</dt>
                <dd className="font-bold mt-0.5">{customerDraft.availableTime}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#8c7e70]">Payment</dt>
                <dd className="font-bold text-[#2c4c23] inline-flex items-center gap-1.5 mt-0.5">
                  <Banknote className="w-4 h-4" />
                  Cash on Delivery Only
                </dd>
              </div>
            </dl>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-800">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
            <Link
              to="/order"
              className="vaagai-btn vaagai-btn-outline flex-1 py-3.5"
            >
              <Pencil className="w-4 h-4" />
              Edit
            </Link>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={submitting}
              className="vaagai-btn vaagai-btn-leaf flex-1 py-3.5 text-base"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Placing Order…
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Confirm Order
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
