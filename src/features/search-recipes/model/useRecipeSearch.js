const normalize = (value) => value.trim().toLowerCase()

const matchesQuery = (recipe, query) => {
  if (!query) {
    return true
  }

  const searchableText = [
    recipe.title,
    recipe.cuisine,
    recipe.difficulty,
    ...recipe.tags,
    ...recipe.mealTypes,
  ]
    .join(' ')
    .toLowerCase()

  return searchableText.includes(query)
}

export function useRecipeSearch(recipes, searchValue) {
  const normalizedQuery = normalize(searchValue)
  const filteredRecipes = recipes.filter((recipe) => matchesQuery(recipe, normalizedQuery))

  return {
    searchValue,
    normalizedQuery,
    filteredRecipes,
  }
}



