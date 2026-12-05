const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const config = require('./config');
const productsRouter = require('./routes/products');
const ordersRouter = require('./routes/orders');
const adminRouter = require('./routes/admin');
const { apiNotFound, errorHandler } = require('./middleware/error-handler');

const app = express();
app.disable('x-powered-by');

if (config.nodeEnv !== 'production') {
  app.use(
    cors({
      origin: config.clientOrigin,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );
}

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/admin', adminRouter);
app.use('/api', apiNotFound);

const indexFile = path.join(config.clientDistPath, 'index.html');
if (fs.existsSync(indexFile)) {
  app.use(express.static(config.clientDistPath, { maxAge: '1h' }));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api/')) {
      return res.sendFile(indexFile);
    }
    return next();
  });
}

app.use(errorHandler);

module.exports = app;
