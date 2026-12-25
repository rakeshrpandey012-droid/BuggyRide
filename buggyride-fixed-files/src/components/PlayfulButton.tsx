import React from 'react';
import clsx from 'clsx';

type PlayfulButtonVariant = 'primary' | 'ink' | 'ghost' | 'warm';
type PlayfulButtonSize = 'sm' | 'md' | 'lg';

export interface PlayfulButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PlayfulButtonVariant;
  size?: PlayfulButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
}

/**
 * Tactile button with a real 3D edge. It lifts on hover and presses down on tap.
 * All motion stops when the user prefers reduced motion (see index.css).
 */
export const PlayfulButton: React.FC<PlayfulButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}) => (
  <button
    {...rest}
    type={type}
    disabled={disabled || loading}
    data-loading={loading || undefined}
    className={clsx(
      'btn-3d',
      `btn-3d--${variant}`,
      `btn-3d--${size}`,
      fullWidth && 'btn-3d--block',
      className
    )}
  >
    {loading && <span className="btn-3d__spinner" aria-hidden="true" />}
    <span className="btn-3d__label">{children}</span>
  </button>
);

export default PlayfulButton;
