const ORDER_STATUSES = [
  'new',
  'confirmed',
  'assembling',
  'delivering',
  'completed',
  'cancelled',
];

const DELIVERY_METHODS = ['courier', 'pickup'];
const PAYMENT_METHODS = ['card', 'cash'];

module.exports = { ORDER_STATUSES, DELIVERY_METHODS, PAYMENT_METHODS };
