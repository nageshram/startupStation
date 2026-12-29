import React, { useState, useEffect } from 'react';
import {
  DEFAULT_AVATAR,
  DEFAULT_STARTUP_IMAGE,
  resolveImageUrl,
} from '../utils/imageUrl';

/**
 * Smooth-loading image wrapper:
 * - Resolves ImageKit URLs and legacy filenames automatically
 * - Shows a subtle shimmer skeleton while decoding (zero flicker/layout jump)
 * - Fades in cleanly once loaded
 * - Falls back gracefully on error without infinite retry loops
 */
const SmartImage = ({
  src,
  alt = '',
  folder = 'profile_pics',
  transform = '',
  className = '',
  wrapperClassName = '',
  fallback,
  loading = 'lazy',
  ...props
}) => {
  const defaultFallback =
    fallback || (folder === 'startup_pics' ? DEFAULT_STARTUP_IMAGE : DEFAULT_AVATAR);

  const resolvedSrc = resolveImageUrl(src, folder, transform);
  const [imgSrc, setImgSrc] = useState(resolvedSrc);
  const [loaded, setLoaded] = useState(
    typeof resolvedSrc === 'string' && resolvedSrc.startsWith('data:')
  );

  useEffect(() => {
    const next = resolveImageUrl(src, folder, transform);
    setImgSrc(next);
    if (typeof next === 'string' && next.startsWith('data:')) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src, folder, transform]);

  const handleError = () => {
    if (imgSrc !== defaultFallback) {
      setImgSrc(defaultFallback);
    }
    setLoaded(true);
  };

  return (
    <span className={`relative inline-block overflow-hidden ${wrapperClassName || className}`}>
      {!loaded && (
        <span
          aria-hidden="true"
          className="absolute inset-0 skeleton-shimmer rounded-[inherit]"
        />
      )}
      <img
        src={imgSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={handleError}
        className={`${className} transition-opacity duration-300 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
        {...props}
      />
    </span>
  );
};

export default SmartImage;
