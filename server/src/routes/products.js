const express = require('express');
const { getDb } = require('../db');
const { serializeProduct } = require('../lib/serializers');
const { parseId } = require('../lib/validation');
const { HttpError } = require('../lib/http-error');

const router = express.Router();

router.get('/', (req, res) => {
  const db = getDb();
  const category =
    typeof req.query.category === 'string' ? req.query.category.trim() : '';

  const rows = category
    ? db
        .prepare('SELECT * FROM products WHERE category = ? ORDER BY id ASC')
        .all(category)
    : db.prepare('SELECT * FROM products ORDER BY id ASC').all();

  res.json({ products: rows.map(serializeProduct) });
});

router.get('/:id', (req, res) => {
  const id = parseId(req.params.id, 'идентификатор товара');
  const row = getDb().prepare('SELECT * FROM products WHERE id = ?').get(id);

  if (!row) {
    throw new HttpError(404, 'Товар не найден');
  }

  res.json({ product: serializeProduct(row) });
});

module.exports = router;
