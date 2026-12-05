const { HttpError } = require('../lib/http-error');

function apiNotFound(_req, res) {
  res.status(404).json({ error: 'API-маршрут не найден' });
}

function errorHandler(error, _req, res, _next) {
  if (error instanceof HttpError) {
    return res.status(error.status).json({
      error: error.message,
      ...(error.details ? { details: error.details } : {}),
    });
  }

  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON в теле запроса' });
  }

  console.error(error);
  return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
}

module.exports = { apiNotFound, errorHandler };
