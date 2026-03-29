import { cn } from '../lib/cn.js'

function Button({ className = '', variant = 'primary', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={cn('button', variant !== 'primary' && `button--${variant}`, className)}
      {...props}
    />
  )
}

export default Button



