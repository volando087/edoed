import Button from '../../../shared/ui/button.jsx'
import Input from '../../../shared/ui/input.jsx'

function SearchInput({ value, onChange, onClear, onReset, canResetAll }) {
  return (
    <div className="search-input">
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search by recipe, cuisine, tag or meal type"
        aria-label="Search recipes"
      />
      <Button variant="ghost" onClick={onClear} disabled={!value.trim()}>
        Clear
      </Button>
      <Button variant="subtle" onClick={onReset} disabled={!canResetAll}>
        Reset all
      </Button>
    </div>
  )
}

export default SearchInput



