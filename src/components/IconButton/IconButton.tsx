import type { ComponentProps } from 'react'
import styles from './IconButton.module.css'

type IconButtonProps = Omit<ComponentProps<'button'>, 'aria-label' | 'className'> & { label: string }

export function IconButton({ label, ...props }: IconButtonProps) {
  return <button type="button" {...props} aria-label={label} className={styles.button} />
}
