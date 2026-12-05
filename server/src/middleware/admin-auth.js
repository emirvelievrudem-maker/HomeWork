const { verifyAdminToken } = require('../auth');
const { HttpError } = require('../lib/http-error');

function requireAdmin(req, _res, next) {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new HttpError(401, 'Требуется авторизация администратора'));
  }

  const payload = verifyAdminToken(token);
  if (!payload) {
    return next(new HttpError(401, 'Сессия истекла. Войдите снова'));
  }

  req.admin = payload;
  return next();
}

module.exports = { requireAdmin };
