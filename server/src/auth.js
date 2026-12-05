const crypto = require('node:crypto');
const config = require('./config');

function hash(value) {
  return crypto.createHash('sha256').update(String(value)).digest();
}

function safeEqual(left, right) {
  return crypto.timingSafeEqual(hash(left), hash(right));
}

function signAdminToken() {
  const now = Date.now();
  const payload = {
    sub: 'admin',
    iat: now,
    exp: now + config.tokenTtlMs,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', config.authSecret)
    .update(body)
    .digest('base64url');

  return {
    token: `${body}.${signature}`,
    expiresAt: new Date(payload.exp).toISOString(),
  };
}

function verifyAdminToken(token) {
  if (typeof token !== 'string') return null;

  const [body, signature] = token.split('.');
  if (!body || !signature) return null;

  const expected = crypto
    .createHmac('sha256', config.authSecret)
    .update(body)
    .digest('base64url');

  const receivedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    receivedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (payload.sub !== 'admin' || !payload.exp || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function checkPassword(password) {
  return safeEqual(password || '', config.adminPassword);
}

module.exports = { signAdminToken, verifyAdminToken, checkPassword };
