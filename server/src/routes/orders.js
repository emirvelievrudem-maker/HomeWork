const crypto = require('node:crypto');
const express = require('express');
const { getDb } = require('../db');
const { findOrderById } = require('../lib/orders');
const { DELIVERY_METHODS, PAYMENT_METHODS } = require('../lib/constants');
const { HttpError } = require('../lib/http-error');
const {
  text,
  oneOf,
  email,
  phone,
  integer,
} = require('../lib/validation');

const router = express.Router();

function normalizeItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new HttpError(400, 'Корзина пуста');
  }
  if (rawItems.length > 50) {
    throw new HttpError(400, 'В заказе слишком много разных товаров');
  }

  const quantities = new Map();

  for (const rawItem of rawItems) {
    if (!rawItem || typeof rawItem !== 'object') {
      throw new HttpError(400, 'Некорректный товар в корзине');
    }

    const productId = integer(rawItem.productId, 'Товар', {
      min: 1,
      max: Number.MAX_SAFE_INTEGER,
    });
    const quantity = integer(rawItem.quantity, 'Количество', { min: 1, max: 99 });
    const nextQuantity = (quantities.get(productId) || 0) + quantity;

    if (nextQuantity > 99) {
      throw new HttpError(400, 'Максимум 99 единиц одного товара в заказе');
    }

    quantities.set(productId, nextQuantity);
  }

  return [...quantities.entries()].map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

router.post('/', (req, res) => {
  const body = req.body || {};
  const customerName = text(body.customerName, 'Имя', { min: 2, max: 100 });
  const customerPhone = phone(body.customerPhone);
  const customerEmail = email(body.customerEmail);
  const deliveryMethod = oneOf(body.deliveryMethod, 'Способ получения', DELIVERY_METHODS);
  const paymentMethod = oneOf(body.paymentMethod, 'Способ оплаты', PAYMENT_METHODS);
  const comment = text(body.comment, 'Комментарий', {
    required: false,
    max: 500,
  });

  let address = '';
  if (deliveryMethod === 'courier') {
    address = text(body.address, 'Адрес доставки', { min: 5, max: 250 });
  }

  const items = normalizeItems(body.items);
  const db = getDb();
  const productIds = items.map((item) => item.productId);
  const placeholders = productIds.map(() => '?').join(', ');
  const productRows = db
    .prepare(`SELECT * FROM products WHERE id IN (${placeholders})`)
    .all(...productIds);

  if (productRows.length !== productIds.length) {
    throw new HttpError(400, 'Некоторые товары больше недоступны. Обновите корзину');
  }

  const productsById = new Map(productRows.map((row) => [row.id, row]));
  const orderItems = items.map((item) => {
    const product = productsById.get(item.productId);
    return {
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.image_url || '',
      quantity: item.quantity,
    };
  });

  const total = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const now = new Date();
  const temporaryNumber = `TMP-${crypto.randomUUID()}`;
  let orderId;

  db.exec('BEGIN IMMEDIATE');
  try {
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        order_number, status, customer_name, customer_phone, customer_email,
        delivery_method, address, payment_method, comment, total
      ) VALUES (?, 'new', ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insertOrder.run(
      temporaryNumber,
      customerName,
      customerPhone,
      customerEmail,
      deliveryMethod,
      address,
      paymentMethod,
      comment,
      total,
    );

    orderId = Number(result.lastInsertRowid);
    const orderNumber = `ZR-${now.getFullYear()}-${String(orderId).padStart(4, '0')}`;

    db.prepare('UPDATE orders SET order_number = ? WHERE id = ?').run(
      orderNumber,
      orderId,
    );

    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id, product_id, product_name, product_price, quantity, image_url
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const item of orderItems) {
      insertItem.run(
        orderId,
        item.productId,
        item.name,
        item.price,
        item.quantity,
        item.imageUrl,
      );
    }

    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }

  res.status(201).json({ order: findOrderById(orderId) });
});

module.exports = router;
