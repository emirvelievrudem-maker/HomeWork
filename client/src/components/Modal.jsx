import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';

export function Modal({
  open,
  onClose,
  title,
  eyebrow,
  children,
  size = 'medium',
  className = '',
  hideClose = false,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previouslyFocused = document.activeElement;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const focusTimer = window.setTimeout(() => {
      const target =
        dialogRef.current?.querySelector('[data-autofocus]') ||
        dialogRef.current?.querySelector('input, button, select, textarea');
      target?.focus();
    }, 50);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      window.clearTimeout(focusTimer);
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        className={`modal modal--${size} ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        ref={dialogRef}
      >
        {(title || !hideClose) && (
          <div className="modal__head">
            <div>
              {eyebrow && <span className="eyebrow eyebrow--small">{eyebrow}</span>}
              {title && <h2 className="modal__title">{title}</h2>}
            </div>
            {!hideClose && (
              <button
                type="button"
                className="icon-button"
                onClick={onClose}
                aria-label="Закрыть"
              >
                <Icon name="close" size={20} />
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Удалить',
  cancelLabel = 'Отмена',
  onConfirm,
  onClose,
  loading = false,
  danger = true,
}) {
  return (
    <Modal open={open} onClose={onClose} size="small" hideClose>
      <div className="confirm-dialog">
        <span className={`confirm-dialog__icon ${danger ? 'is-danger' : ''}`}>
          <Icon name={danger ? 'trash' : 'check'} size={24} />
        </span>
        <h2>{title}</h2>
        <p>{description}</p>
        <div className="confirm-dialog__actions">
          <button type="button" className="button button--ghost" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`button ${danger ? 'button--danger' : 'button--primary'}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? <span className="spinner spinner--small" /> : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
