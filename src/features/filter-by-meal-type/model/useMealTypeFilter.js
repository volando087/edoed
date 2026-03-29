import { DEFAULT_MEAL_TYPE, MEAL_TYPE_ORDER } from '../../../shared/lib/constants.js'

const sortMealTypes = (mealTypes) => {
  return mealTypes.sort((left, right) => {
    const leftIndex = MEAL_TYPE_ORDER.indexOf(left)
    const rightIndex = MEAL_TYPE_ORDER.indexOf(right)

    if (leftIndex === -1 && rightIndex === -1) {
      return left.localeCompare(right)
    }

    if (leftIndex === -1) {
      return 1
    }

    if (rightIndex === -1) {
      return -1
    }

    return leftIndex - rightIndex
  })
}

const getAvailableMealTypes = (recipes) => {
  const uniqueMealTypes = new Set()

  recipes.forEach((recipe) => {
    recipe.mealTypes.forEach((mealType) => {
      uniqueMealTypes.add(mealType)
    })
  })

  return [DEFAULT_MEAL_TYPE, ...sortMealTypes([...uniqueMealTypes])]
}

export function useMealTypeFilter(recipes, selectedMealType, availableSourceRecipes = recipes) {
  const availableMealTypes = getAvailableMealTypes(availableSourceRecipes)
  const activeMealType = availableMealTypes.includes(selectedMealType)
    ? selectedMealType
    : DEFAULT_MEAL_TYPE

  const filteredRecipes = recipes.filter((recipe) => {
    if (activeMealType === DEFAULT_MEAL_TYPE) {
      return true
    }

    return recipe.mealTypes.includes(activeMealType)
  })

  return {
    selectedMealType: activeMealType,
    availableMealTypes,
    filteredRecipes,
  }
}


