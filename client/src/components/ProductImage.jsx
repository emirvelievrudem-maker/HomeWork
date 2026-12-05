import { useEffect, useState } from 'react';
import { Icon } from './Icon';

export function ProductImage({ src, alt, className = '', fallbackClassName = '' }) {
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  if (failed) {
    return (
      <div className={`image-fallback ${fallbackClassName}`} role="img" aria-label={alt}>
        <Icon name="bean" size={38} />
      </div>
    );
  }

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
