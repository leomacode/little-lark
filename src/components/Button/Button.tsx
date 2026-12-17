import type { ComponentProps } from 'react'
import styles from './Button.module.css'

type ButtonProps = Omit<ComponentProps<'button'>, 'className'> & { variant: 'primary' | 'secondary' }

export function Button({ variant, type = 'button', ...props }: ButtonProps) {
  return <button {...props} type={type} className={`text-body-medium ${styles.button} ${styles[variant]}`} />
}
