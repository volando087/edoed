import { mapRecipeData } from '../lib/mapRecipeData.js'

let catalogPromise = null

async function loadCatalog() {
  if (!catalogPromise) {
    catalogPromise = fetch(`${import.meta.env.BASE_URL}data/recipes.catalog.json`).then(
      async (response) => {
        if (!response.ok) {
          throw new Error('Recipe catalog could not be loaded')
        }

        return response.json()
      }
    )
  }

  return catalogPromise
}

export async function getRecipes() {
  const recipesCatalog = await loadCatalog()
  return recipesCatalog.map(mapRecipeData)
}

export async function getRecipeById(id) {
  const recipesCatalog = await loadCatalog()
  const recipe = recipesCatalog.find((catalogRecipe) => catalogRecipe.id === Number(id))

  if (!recipe) {
    throw new Error('Recipe not found')
  }

  return mapRecipeData(recipe)
}



