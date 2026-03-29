export const APP_ROUTES = {
  home: '/',
  favorites: '/favorites',
}

export const DEFAULT_MEAL_TYPE = 'All'
export const DEFAULT_RECIPE_SORT = 'rating_desc'

export const MEAL_TYPE_ORDER = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert']

export const CATALOG_QUERY_PARAMS = {
  query: 'q',
  meal: 'meal',
  sort: 'sort',
}

export const RECIPE_SORT_OPTIONS = [
  { value: 'rating_desc', label: 'Top rated' },
  { value: 'protein_desc', label: 'Protein / 100g' },
  { value: 'title_asc', label: 'Title (A-Z)' },
  { value: 'calories_asc', label: 'Calories (low-high)' },
]

export const FAVORITES_STORAGE_KEY = 'edoed.favoriteRecipeIds'
export const FAVORITES_UPDATED_EVENT = 'edoed:favorites-updated'



