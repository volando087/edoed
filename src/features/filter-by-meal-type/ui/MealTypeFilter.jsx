import { cn } from '../../../shared/lib/cn.js'

function MealTypeFilter({ mealTypes, selectedMealType, onSelect }) {
  return (
    <div className="tab-list" role="tablist" aria-label="Meal type filters">
      {mealTypes.map((mealType) => (
        <button
          key={mealType}
          type="button"
          className={cn('tab-button', selectedMealType === mealType && 'is-active')}
          onClick={() => onSelect(mealType)}
        >
          {mealType}
        </button>
      ))}
    </div>
  )
}

export default MealTypeFilter



