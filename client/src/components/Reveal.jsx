import React from 'react';
import { usePrefersReducedMotion, useScrollReveal } from '../hooks/useMotion.js';

export default function Reveal({
  children,
  className = '',
  delay = 0,
  variant = 'up',
  as: Tag = 'div',
  ...rest
}) {
  const reduced = usePrefersReducedMotion();
  const [ref, visible] = useScrollReveal(0.12);
  const shown = reduced || visible;

  return (
    <Tag
      ref={ref}
      className={`reveal reveal-${variant} ${shown ? 'is-revealed' : ''} ${className}`.trim()}
      style={!reduced && delay ? { transitionDelay: `${delay}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
