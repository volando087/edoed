import { cn } from '../../../shared/lib/cn.js'

function SortSelect({ value, options, onChange, className = '' }) {
  return (
    <label className={cn('select-field', className)}>
      <span className="select-field__label">Sort by</span>
      <select
        className="input select-field__control"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label="Sort recipes"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export default SortSelect

