import { useState } from 'react';
import { api } from '../api';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { ProductImage } from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';

const initialForm = {
  name: '',
  category: '',
  description: '',
  price: '',
  imageUrl: '',
  badge: '',
};

export function ProductFormModal({ onClose, onCreated, categories }) {
  const { token, logout } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (error) setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const response = await api.createProduct(token, {
        ...form,
        price: Number(form.price),
        imageUrl: form.imageUrl.trim(),
        badge: form.badge.trim(),
      });
      onCreated(response.product);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        onClose();
        return;
      }
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Новый товар"
      eyebrow="Каталог"
      size="large"
      className="product-form-modal"
    >
      <form className="product-form" onSubmit={handleSubmit}>
        <div className="product-form__grid">
          <div className="product-form__fields">
            <div className="field-grid">
              <label className="field field--full">
                <span>Название *</span>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  placeholder="Например, Эфиопия Гуджи"
                  minLength={2}
                  maxLength={100}
                  required
                  data-autofocus
                />
              </label>
              <label className="field">
                <span>Категория *</span>
                <input
                  type="text"
                  name="category"
                  value={form.category}
                  onChange={updateField}
                  placeholder="Кофе в зёрнах"
                  list="product-categories"
                  minLength={2}
                  maxLength={60}
                  required
                />
                <datalist id="product-categories">
                  {categories.map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </label>
              <label className="field">
                <span>Цена, ₽ *</span>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={updateField}
                  placeholder="1290"
                  min={1}
                  max={1000000}
                  step={1}
                  required
                />
              </label>
              <label className="field field--full">
                <span>Описание *</span>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  placeholder="Что особенного во вкусе и аромате?"
                  minLength={5}
                  maxLength={600}
                  rows={4}
                  required
                />
              </label>
              <label className="field">
                <span>Бейдж</span>
                <input
                  type="text"
                  name="badge"
                  value={form.badge}
                  onChange={updateField}
                  placeholder="Хит, Новинка..."
                  maxLength={40}
                />
              </label>
              <label className="field">
                <span>Ссылка на фото</span>
                <input
                  type="text"
                  name="imageUrl"
                  value={form.imageUrl}
                  onChange={updateField}
                  placeholder="/products/coffee.svg"
                  maxLength={500}
                />
              </label>
            </div>
            <p className="field-hint">
              Можно указать путь к файлу в <code>client/public</code> (например,
              <code> /products/coffee.svg</code>) или полный http(s)-адрес.
            </p>
          </div>

          <aside className="product-form__preview">
            <span className="field-label">Предпросмотр</span>
            <div className="product-preview-card">
              <div className="product-preview-card__media">
                <ProductImage src={form.imageUrl} alt={form.name || 'Новый товар'} />
                {form.badge && <span>{form.badge}</span>}
              </div>
              <div>
                <small>{form.category || 'Категория'}</small>
                <strong>{form.name || 'Название товара'}</strong>
                <span>{form.price ? `${Number(form.price).toLocaleString('ru-RU')} ₽` : '0 ₽'}</span>
              </div>
            </div>
            <div className="product-form__notice">
              <Icon name="spark" size={17} />
              <p>После добавления товар сразу появится в каталоге на витрине.</p>
            </div>
          </aside>
        </div>

        {error && (
          <div className="form-error" role="alert">
            <Icon name="close" size={16} />
            {error}
          </div>
        )}

        <div className="product-form__actions">
          <button type="button" className="button button--ghost" onClick={onClose} disabled={submitting}>
            Отмена
          </button>
          <button type="submit" className="button button--primary" disabled={submitting}>
            {submitting ? <span className="spinner spinner--small" /> : <Icon name="plus" size={17} />}
            Добавить товар
          </button>
        </div>
      </form>
    </Modal>
  );
}
