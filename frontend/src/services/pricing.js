export const VISIT_PACKAGE = {
  id: 'visit',
  name: 'Visit Harian',
  durationLabel: '1 Hari',
  price: 25000,
};

export const MEMBERSHIP_PACKAGES = [
  { id: 'membership-1', months: 1, name: '1 Bulan', price: 180000 },
  { id: 'membership-2', months: 2, name: '2 Bulan', price: 350000 },
  { id: 'membership-3', months: 3, name: '3 Bulan', price: 510000 },
  { id: 'membership-4', months: 4, name: '4 Bulan', price: 660000 },
  { id: 'membership-5', months: 5, name: '5 Bulan', price: 800000 },
  { id: 'membership-6', months: 6, name: '6 Bulan', price: 930000 },
];

export function rupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export function statusLabel(status) {
  const labels = {
    pending: 'Pending',
    success: 'Success',
    rejected: 'Rejected',
    active: 'Aktif',
    expired: 'Expired',
  };

  return labels[status] || status || '-';
}
