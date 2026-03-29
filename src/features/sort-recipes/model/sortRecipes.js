import { DEFAULT_RECIPE_SORT } from '../../../shared/lib/constants.js'

const compareText = (left, right) => left.localeCompare(right, 'en', { sensitivity: 'base' })

export function sortRecipes(recipes, sortValue = DEFAULT_RECIPE_SORT) {
  const nextRecipes = [...recipes]

  switch (sortValue) {
    case 'protein_desc':
      nextRecipes.sort((left, right) => right.proteinPer100Grams - left.proteinPer100Grams)
      return nextRecipes
    case 'title_asc':
      nextRecipes.sort((left, right) => compareText(left.title, right.title))
      return nextRecipes
    case 'calories_asc':
      nextRecipes.sort((left, right) => left.caloriesPerServing - right.caloriesPerServing)
      return nextRecipes
    case 'rating_desc':
    default:
      nextRecipes.sort((left, right) => {
        if (right.rating !== left.rating) {
          return right.rating - left.rating
        }

        return right.reviewCount - left.reviewCount
      })
      return nextRecipes
  }
}

