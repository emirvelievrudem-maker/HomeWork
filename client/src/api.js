const API_URL = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body, token, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Не удалось связаться с сервером. Проверьте подключение', 0);
  }

  if (response.status === 204) return null;

  const raw = await response.text();
  let payload = null;
  if (raw) {
    try {
      payload = JSON.parse(raw);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.error || 'Не удалось выполнить запрос',
      response.status,
      payload?.details,
    );
  }

  return payload;
}

export const api = {
  getProducts(signal) {
    return request('/products', { signal });
  },

  createOrder(data) {
    return request('/orders', { method: 'POST', body: data });
  },

  login(password) {
    return request('/admin/login', { method: 'POST', body: { password } });
  },

  me(token) {
    return request('/admin/me', { token });
  },

  getOrders(token) {
    return request('/admin/orders', { token });
  },

  getOrder(token, id) {
    return request(`/admin/orders/${id}`, { token });
  },

  updateOrderStatus(token, id, status) {
    return request(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      token,
      body: { status },
    });
  },

  deleteOrder(token, id) {
    return request(`/admin/orders/${id}`, { method: 'DELETE', token });
  },

  getAdminProducts(token) {
    return request('/admin/products', { token });
  },

  createProduct(token, data) {
    return request('/admin/products', {
      method: 'POST',
      token,
      body: data,
    });
  },

  deleteProduct(token, id) {
    return request(`/admin/products/${id}`, { method: 'DELETE', token });
  },
};
