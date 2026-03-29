const toArray = (value) => (Array.isArray(value) ? value.filter(Boolean) : [])

export function mapRecipeData(recipe) {
  const ingredients = toArray(recipe.ingredients)
  const instructions = toArray(recipe.instructions)
  const mealTypes = toArray(recipe.mealTypes)
  const tags = toArray(recipe.tags)
  const estimatedServingWeightGrams = recipe.estimatedServingWeightGrams || 0
  const proteinPerServing = recipe.proteinPerServing || 0
  const fatPerServing = recipe.fatPerServing || 0
  const carbsPerServing = recipe.carbsPerServing || 0
  const caloriesPerServing = recipe.caloriesPerServing || null

  const toPer100 = (value) => {
    if (!estimatedServingWeightGrams) {
      return 0
    }

    return Number(((value / estimatedServingWeightGrams) * 100).toFixed(1))
  }

  return {
    id: recipe.id,
    slug: recipe.slug,
    title: recipe.title,
    image: recipe.image,
    cuisine: recipe.cuisine || 'Global',
    difficulty: recipe.difficulty || 'Medium',
    prepTimeMinutes: recipe.prepTimeMinutes || recipe.totalTimeMinutes || 0,
    cookTimeMinutes: recipe.cookTimeMinutes || 0,
    totalTimeMinutes: recipe.totalTimeMinutes || 0,
    servings: recipe.servings || null,
    caloriesPerServing,
    proteinPdv: recipe.proteinPdv || 0,
    proteinPerServing,
    fatPdv: recipe.fatPdv || 0,
    fatPerServing,
    carbsPdv: recipe.carbsPdv || 0,
    carbsPerServing,
    estimatedServingWeightGrams,
    caloriesPer100Grams:
      recipe.caloriesPer100Grams || (caloriesPerServing ? toPer100(caloriesPerServing) : 0),
    proteinPer100Grams: recipe.proteinPer100Grams || toPer100(proteinPerServing),
    fatPer100Grams: recipe.fatPer100Grams || toPer100(fatPerServing),
    carbsPer100Grams: recipe.carbsPer100Grams || toPer100(carbsPerServing),
    macroCalorieShare: recipe.macroCalorieShare || { protein: 0, fat: 0, carbs: 0 },
    rating: recipe.rating || 0,
    reviewCount: recipe.reviewCount || 0,
    ingredients,
    instructions,
    tags,
    mealTypes,
    summary:
      recipe.summary ||
      `${recipe.cuisine || 'Global'} recipe with ${ingredients.length} ingredients and ${instructions.length} steps.`,
  }
}



