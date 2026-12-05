const { getDb } = require('../db');
const { serializeOrder } = require('./serializers');

function findOrderById(id) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!row) return null;

  const items = db
    .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
    .all(id);

  return serializeOrder(row, items);
}

module.exports = { findOrderById };
