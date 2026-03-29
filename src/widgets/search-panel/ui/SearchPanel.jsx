import SearchInput from '../../../features/search-recipes/ui/SearchInput.jsx'
import SortSelect from '../../../features/sort-recipes/ui/SortSelect.jsx'

function SearchPanel({
  value,
  onChange,
  onClear,
  onReset,
  canResetAll,
  resultsLabel,
  hasActiveSearch,
  sortValue,
  sortOptions,
  onSortChange,
}) {
  return (
    <section className="panel search-panel">
      <div className="split-header">
        <div>
          <h2 className="section-title">Find the next thing to cook</h2>
          <p className="muted-text">
            Type a dish name, cuisine, or tag, then narrow the list with meal-type filters.
          </p>
        </div>
        <p className="muted-text">
          {resultsLabel}
          {hasActiveSearch ? ' with search applied' : ''}
        </p>
      </div>

      <div className="search-panel__controls">
        <SearchInput
          value={value}
          onChange={onChange}
          onClear={onClear}
          onReset={onReset}
          canResetAll={canResetAll}
        />
        <SortSelect value={sortValue} options={sortOptions} onChange={onSortChange} />
      </div>
    </section>
  )
}

export default SearchPanel



