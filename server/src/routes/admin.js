const express = require('express');
const { checkPassword, signAdminToken } = require('../auth');
const { getDb } = require('../db');
const { requireAdmin } = require('../middleware/admin-auth');
const { ORDER_STATUSES } = require('../lib/constants');
const { serializeProduct, serializeOrder } = require('../lib/serializers');
const { findOrderById } = require('../lib/orders');
const { HttpError } = require('../lib/http-error');
const {
  text,
  integer,
  oneOf,
  parseId,
  optionalImageUrl,
} = require('../lib/validation');

const router = express.Router();

router.post('/login', (req, res) => {
  const password = req.body?.password;

  if (typeof password !== 'string' || !checkPassword(password)) {
    throw new HttpError(401, 'Неверный пароль');
  }

  const session = signAdminToken();
  res.json({ ...session, admin: { role: 'admin' } });
});

router.use(requireAdmin);

router.get('/me', (_req, res) => {
  res.json({ admin: { role: 'admin' } });
});

router.get('/orders', (req, res) => {
  const db = getDb();
  const clauses = [];
  const params = [];

  if (req.query.status && req.query.status !== 'all') {
    const status = oneOf(req.query.status, 'Статус', ORDER_STATUSES);
    clauses.push('o.status = ?');
    params.push(status);
  }

  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const search = `%${req.query.search.trim()}%`;
    clauses.push(
      '(o.order_number LIKE ? OR o.customer_name LIKE ? OR o.customer_phone LIKE ?)',
    );
    params.push(search, search, search);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(`
      SELECT
        o.*,
        (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS items_count,
        (SELECT COALESCE(SUM(oi.quantity), 0) FROM order_items oi WHERE oi.order_id = o.id) AS units_count
      FROM orders o
      ${where}
      ORDER BY o.id DESC
    `)
    .all(...params);

  res.json({ orders: rows.map((row) => serializeOrder(row)) });
});

router.get('/orders/:id', (req, res) => {
  const id = parseId(req.params.id, 'идентификатор заказа');
  const order = findOrderById(id);

  if (!order) {
    throw new HttpError(404, 'Заказ не найден');
  }

  res.json({ order });
});

router.patch('/orders/:id/status', (req, res) => {
  const id = parseId(req.params.id, 'идентификатор заказа');
  const status = oneOf(req.body?.status, 'Статус', ORDER_STATUSES);
  const result = getDb()
    .prepare(`
      UPDATE orders
      SET status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
      WHERE id = ?
    `)
    .run(status, id);

  if (result.changes === 0) {
    throw new HttpError(404, 'Заказ не найден');
  }

  res.json({ order: findOrderById(id) });
});

router.delete('/orders/:id', (req, res) => {
  const id = parseId(req.params.id, 'идентификатор заказа');
  const result = getDb().prepare('DELETE FROM orders WHERE id = ?').run(id);

  if (result.changes === 0) {
    throw new HttpError(404, 'Заказ не найден');
  }

  res.status(204).end();
});

router.get('/products', (_req, res) => {
  const rows = getDb().prepare('SELECT * FROM products ORDER BY id DESC').all();
  res.json({ products: rows.map(serializeProduct) });
});

router.post('/products', (req, res) => {
  const body = req.body || {};
  const name = text(body.name, 'Название', { min: 2, max: 100 });
  const category = text(body.category, 'Категория', { min: 2, max: 60 });
  const description = text(body.description, 'Описание', { min: 5, max: 600 });
  const price = integer(body.price, 'Цена', { min: 1, max: 1_000_000 });
  const imageUrl = optionalImageUrl(body.imageUrl);
  const badge = text(body.badge, 'Бейдж', { required: false, max: 40 }) || null;

  const result = getDb()
    .prepare(`
      INSERT INTO products (name, category, description, price, image_url, badge)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .run(name, category, description, price, imageUrl, badge);

  const row = getDb()
    .prepare('SELECT * FROM products WHERE id = ?')
    .get(Number(result.lastInsertRowid));

  res.status(201).json({ product: serializeProduct(row) });
});

router.delete('/products/:id', (req, res) => {
  const id = parseId(req.params.id, 'идентификатор товара');
  const result = getDb().prepare('DELETE FROM products WHERE id = ?').run(id);

  if (result.changes === 0) {
    throw new HttpError(404, 'Товар не найден');
  }

  res.status(204).end();
});

module.exports = router;
