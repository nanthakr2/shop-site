export const SHOP_INFO = {
  name: 'Vaagai Dry Fruits and Nuts',
  shortName: 'Vaagai',
  address: 'Ariyalur, Tamil Nadu',
  phone: '8809519536',
  phoneFormatted: '+91 88095 19536',
  telHref: 'tel:+918809519536',
  whatsappHref: 'https://wa.me/918809519536',
  timing: '10 AM to 10 PM',
  openHour: 10,
  closeHour: 22,
  paymentNote: 'Cash on Delivery only',
  currency: '₹',
};

export const WEIGHT_OPTIONS = [
  { key: '250g', label: '250g' },
  { key: '500g', label: '500g' },
  { key: '1kg', label: '1kg' },
];

export const QUALITY_TIERS = ['Standard', 'Premium', 'Royal'];

export const ORDER_STATUSES = ['New', 'Confirmed', 'Delivered', 'Cancelled'];

export const CATEGORIES = ['All', 'Badam', 'Pista', 'Cashew', 'Walnut'];

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN')}`;
}

export function buildCustomerTelLink(mobile) {
  const digits = String(mobile || '').replace(/\D/g, '').slice(-10);
  return `tel:+91${digits}`;
}

export function buildCustomerWhatsAppLink(order) {
  const digits = String(order?.customer?.mobile || '').replace(/\D/g, '').slice(-10);
  const itemsText = (order?.items || [])
    .map(
      (item) =>
        `• ${item.name}${item.quality ? ` [${item.quality}]` : ''} (${item.weight}) × ${item.qty}`
    )
    .join('\n');
  const message =
    `Hello ${order?.customer?.name || ''},\n` +
    `Thank you for ordering from ${SHOP_INFO.name}!\n\n` +
    `Order No: ${order?.orderNumber || ''}\n` +
    `${itemsText}\n` +
    `Total (Cash on Delivery): ${formatINR(order?.total)}\n\n` +
    `We are calling/messaging to confirm your order and delivery time (${order?.customer?.availableTime || ''}).`;
  return `https://wa.me/91${digits}?text=${encodeURIComponent(message)}`;
}
