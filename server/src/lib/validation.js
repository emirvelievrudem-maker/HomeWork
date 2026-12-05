const { HttpError } = require('./http-error');

function text(value, field, { min = 1, max = 255, required = true } = {}) {
  if (value === undefined || value === null || value === '') {
    if (!required) return '';
    throw new HttpError(400, `Укажите поле «${field}»`);
  }

  if (typeof value !== 'string') {
    throw new HttpError(400, `Поле «${field}» должно быть строкой`);
  }

  const normalized = value.trim();
  if (normalized.length < min) {
    throw new HttpError(400, `Поле «${field}» слишком короткое`);
  }
  if (normalized.length > max) {
    throw new HttpError(400, `Поле «${field}» слишком длинное`);
  }

  return normalized;
}

function integer(value, field, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw new HttpError(400, `Поле «${field}» должно быть целым числом от ${min} до ${max}`);
  }
  return parsed;
}

function oneOf(value, field, allowed) {
  if (!allowed.includes(value)) {
    throw new HttpError(400, `Недопустимое значение поля «${field}»`);
  }
  return value;
}

function parseId(value, field = 'id') {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new HttpError(400, `Некорректный ${field}`);
  }
  return parsed;
}

function email(value) {
  const normalized = text(value, 'Email', { max: 160 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized)) {
    throw new HttpError(400, 'Укажите корректный email');
  }
  return normalized;
}

function phone(value) {
  const normalized = text(value, 'Телефон', { min: 7, max: 30 });
  if (!/^[+\d][\d\s()\-]{6,28}$/.test(normalized)) {
    throw new HttpError(400, 'Укажите корректный номер телефона');
  }
  return normalized;
}

function optionalImageUrl(value) {
  if (value === undefined || value === null || value === '') return '';
  const normalized = text(value, 'Ссылка на изображение', { max: 500 });
  const isRelative = normalized.startsWith('/') && !normalized.startsWith('//');
  const isHttp = /^https?:\/\//i.test(normalized);

  if (!isRelative && !isHttp) {
    throw new HttpError(
      400,
      'Ссылка на изображение должна начинаться с http(s):// или /',
    );
  }

  return normalized;
}

module.exports = { text, integer, oneOf, parseId, email, phone, optionalImageUrl };
