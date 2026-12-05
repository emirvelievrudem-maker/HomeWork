export const ORDER_STATUSES = [
  'new',
  'confirmed',
  'assembling',
  'delivering',
  'completed',
  'cancelled',
];

export const STATUS_LABELS = {
  new: 'Новый',
  confirmed: 'Подтверждён',
  assembling: 'Собирается',
  delivering: 'В доставке',
  completed: 'Выполнен',
  cancelled: 'Отменён',
};

export const DELIVERY_LABELS = {
  courier: 'Доставка курьером',
  pickup: 'Самовывоз',
};

export const PAYMENT_LABELS = {
  card: 'Картой при получении',
  cash: 'Наличными при получении',
};

const priceFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const shortDateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatPrice(value) {
  return priceFormatter.format(Number(value) || 0).replace(/\u00A0/g, ' ');
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return dateFormatter.format(date);
}

export function formatShortDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return shortDateFormatter.format(date);
}

export function pluralize(count, one, few, many) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}

export function quantityLabel(count) {
  return `${count} ${pluralize(count, 'товар', 'товара', 'товаров')}`;
}
