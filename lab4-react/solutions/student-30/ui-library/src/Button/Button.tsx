import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import styles from './Button.module.css'

export type ButtonVariant = 'primary' | 'cell' | 'cellRevealed' | 'flagged'

interface ButtonProps {
  readonly children: ReactNode
  readonly onClick: () => void
  readonly variant?: ButtonVariant
  readonly disabled?: boolean
  readonly style?: CSSProperties
  readonly onContextMenu?: (e: MouseEvent<HTMLButtonElement>) => void
  readonly ariaLabel?: string
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  style,
  onContextMenu,
  ariaLabel
}: ButtonProps): JSX.Element {
  return (
    <button
      type="button"
      className={`${styles.button} ${styles[variant]}`}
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