import React, { useEffect, useMemo, useRef, useState } from 'react';
import { collection, doc, onSnapshot, orderBy, query, updateDoc } from 'firebase/firestore';
import {
  Bell,
  BellOff,
  Phone,
  MessageCircle,
  Volume2,
  MapPin,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import {
  ORDER_STATUSES,
  buildCustomerTelLink,
  buildCustomerWhatsAppLink,
  formatINR,
} from '../../lib/shopInfo';
import { playNewOrderChime, unlockOrderAudio } from '../../lib/sound';

const STATUS_BADGE = {
  New: 'bg-[#deb957]/30 text-[#573322] border-[#c89a2e]/50',
  Confirmed: 'bg-blue-100 text-blue-900 border-blue-200',
  Delivered: 'bg-[#4d7c3f]/18 text-[#2c4c23] border-[#4d7c3f]/35',
  Cancelled: 'bg-red-100 text-red-800 border-red-200',
};

function formatOrderDate(ts) {
  if (!ts) return 'Just now';
  try {
    const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '—';
  }
}

export default function OrdersPanel() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [newAlertBanner, setNewAlertBanner] = useState(null);

  const knownOrderIdsRef = useRef(new Set());
  const initialLoadDoneRef = useRef(false);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    if (!db) return undefined;

    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));

        if (initialLoadDoneRef.current) {
          const fresh = list.filter((o) => !knownOrderIdsRef.current.has(o.id));
          if (fresh.length > 0) {
            setNewAlertBanner(fresh[0]);
            if (soundEnabledRef.current) {
              playNewOrderChime();
            }
          }
        }

        knownOrderIdsRef.current = new Set(list.map((o) => o.id));
        initialLoadDoneRef.current = true;
        setOrders(list);
        setLoading(false);
        setError('');
      },
      (err) => {
        console.error('Orders listener error:', err);
        setError(err?.message || 'Could not load live orders.');
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const counts = useMemo(() => {
    const map = { All: orders.length, New: 0, Confirmed: 0, Delivered: 0, Cancelled: 0 };
    orders.forEach((o) => {
      if (map[o.status] !== undefined) map[o.status] += 1;
    });
    return map;
  }, [orders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: nextStatus });
    } catch (err) {
      alert(`Failed to update status: ${err?.message || 'Unknown error'}`);
    } finally {
      setUpdatingId('');
    }
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      unlockOrderAudio();
      playNewOrderChime();
    }
  };

  return (
    <div className="space-y-6">
      {/* Live controls row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {['All', ...ORDER_STATUSES].map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#24140e] text-[#fdfaf5] border-[#24140e]'
                    : 'bg-white text-[#3b2217] border-[#24140e]/12 hover:bg-[#f0ece4]'
                }`}
              >
                {st} ({counts[st] ?? 0})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              unlockOrderAudio();
              playNewOrderChime();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold bg-[#f0ece4] text-[#3b2217] hover:bg-[#ede5d6] cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            Test Sound
          </button>
          <button
            type="button"
            onClick={toggleSound}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer border transition-colors ${
              soundEnabled
                ? 'bg-[#4d7c3f] text-white border-[#4d7c3f]'
                : 'bg-white text-[#6b5d50] border-[#24140e]/15'
            }`}
          >
            {soundEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
            {soundEnabled ? 'Sound Alert On' : 'Sound Muted'}
          </button>
        </div>
      </div>

      {/* Incoming order flash banner */}
      {newAlertBanner && (
        <div className="rounded-2xl bg-[#deb957] text-[#1b0f0a] px-5 py-3.5 flex items-center justify-between gap-4 shadow-md">
          <div className="flex items-center gap-3 text-sm font-bold">
            <Bell className="w-5 h-5 shrink-0 animate-bounce" />
            <span>
              New order arrived! {newAlertBanner.orderNumber} — {newAlertBanner.customer?.name} (
              {formatINR(newAlertBanner.total)})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setNewAlertBanner(null)}
            className="text-xs font-extrabold underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-[#786b5e] flex flex-col items-center gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-[#c89a2e]" />
          <p className="text-sm font-semibold">Listening for live orders…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[1.5rem] bg-white border border-[#24140e]/10 p-12 text-center">
          <p className="text-lg font-semibold text-[#24140e]">No orders here yet</p>
          <p className="text-sm text-[#786b5e] mt-1">
            New customer orders will appear here automatically and play a sound.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <article
              key={order.id}
              className="bg-white rounded-[1.5rem] border border-[#24140e]/10 p-5 sm:p-6 shadow-xs space-y-4"
            >
              {/* Header row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#24140e]/8">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-extrabold text-base tracking-tight tabular-nums text-[#24140e]">
                    {order.orderNumber}
                  </span>
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                      STATUS_BADGE[order.status] || STATUS_BADGE.New
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-xs font-semibold text-[#8c7e70]">
                    {formatOrderDate(order.createdAt)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor={`status-${order.id}`} className="text-xs font-semibold text-[#6b5d50]">
                    Status:
                  </label>
                  <select
                    id={`status-${order.id}`}
                    value={order.status}
                    disabled={updatingId === order.id}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    className="px-3 py-1.5 rounded-full bg-[#f6f1e7] border border-[#24140e]/15 text-xs font-bold focus:outline-none focus:border-[#c89a2e] cursor-pointer"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Body grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Customer details */}
                <div className="lg:col-span-5 space-y-2 text-sm">
                  <p className="text-lg font-bold text-[#24140e]">{order.customer?.name}</p>
                  <p className="font-bold tabular-nums text-[#3b2217]">+91 {order.customer?.mobile}</p>
                  <p className="text-[#5d5044] flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#c89a2e]" />
                    <span>{order.customer?.address}</span>
                  </p>
                  <p className="text-xs font-semibold text-[#573322] inline-flex items-center gap-1.5 bg-[#f6f1e7] px-2.5 py-1 rounded-full">
                    <Clock className="w-3.5 h-3.5 text-[#4d7c3f]" />
                    Available: {order.customer?.availableTime}
                  </p>

                  {/* Call & WhatsApp buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <a
                      href={buildCustomerTelLink(order.customer?.mobile)}
                      className="vaagai-btn vaagai-btn-brown py-2 px-4 text-xs"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call
                    </a>
                    <a
                      href={buildCustomerWhatsAppLink(order)}
                      target="_blank"
                      rel="noreferrer"
                      className="vaagai-btn vaagai-btn-leaf py-2 px-4 text-xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                  </div>
                </div>

                {/* Ordered items */}
                <div className="lg:col-span-7 bg-[#f6f1e7] rounded-2xl p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    {(order.items || []).map((item, idx) => (
                      <div key={`${item.productId}-${idx}`} className="flex items-center justify-between gap-3 text-sm">
                        <div>
                          <span className="font-bold">{item.name}</span>{' '}
                          <span className="text-xs font-semibold text-[#6b5d50]">
                            ({item.quality || 'Standard'} • {item.weight}) × {item.qty}
                          </span>
                        </div>
                        <span className="font-bold tabular-nums">
                          {formatINR(item.lineTotal ?? item.unitPrice * item.qty)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2.5 border-t border-[#24140e]/12 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#2c4c23]">
                      Total (Cash on Delivery)
                    </span>
                    <span className="text-xl font-extrabold tabular-nums text-[#24140e]">
                      {formatINR(order.total)}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
