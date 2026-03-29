import { cn } from '../lib/cn.js'

function Input({ className = '', ...props }) {
  return <input className={cn('input', className)} {...props} />
}

export default Input



