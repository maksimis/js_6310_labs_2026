import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import styles from './Button.module.css'

export type ButtonVariant = 'primary' | 'cell' | 'cellRevealed' | 'flagged' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps {
  readonly children: ReactNode
  readonly onClick?: () => void
  readonly variant?: ButtonVariant
  readonly size?: ButtonSize
  readonly disabled?: boolean
  readonly style?: CSSProperties
  readonly onContextMenu?: (e: MouseEvent<HTMLButtonElement>) => void
  readonly ariaLabel?: string
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  style,
  onContextMenu,
  ariaLabel
}: ButtonProps): JSX.Element {
  return (
    <button
      type="button"
      className={`${styles.button} ${styles[variant]} ${styles[size]}`}
      onClick={onClick}
      disabled={disabled}
      style={style}
      onContextMenu={onContextMenu}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  )
}