import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'

import { getRecipes } from '../../../entities/recipe/api/recipeApi.js'
import { useMealTypeFilter } from '../../../features/filter-by-meal-type/model/useMealTypeFilter.js'
import { useRecipeSearch } from '../../../features/search-recipes/model/useRecipeSearch.js'
import { sortRecipes } from '../../../features/sort-recipes/model/sortRecipes.js'
import { useFavorites } from '../../../features/toggle-favorite/model/useFavorites.js'
import MealTypeTabs from '../../../widgets/meal-type-tabs/index.js'
import RecipeList from '../../../widgets/recipe-list/index.js'
import SearchPanel from '../../../widgets/search-panel/index.js'
import Loader from '../../../shared/ui/loader.jsx'
import {
  CATALOG_QUERY_PARAMS,
  DEFAULT_MEAL_TYPE,
  DEFAULT_RECIPE_SORT,
  RECIPE_SORT_OPTIONS,
} from '../../../shared/lib/constants.js'

const getNormalizedSort = (sortValue) => {
  const isValidSort = RECIPE_SORT_OPTIONS.some((option) => option.value === sortValue)
  return isValidSort ? sortValue : DEFAULT_RECIPE_SORT
}

function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const recipesQuery = useQuery({
    queryKey: ['recipes'],
    queryFn: getRecipes,
  })

  const recipes = recipesQuery.data || []
  const { favoriteIds, toggleFavorite } = useFavorites()
  const searchValue = searchParams.get(CATALOG_QUERY_PARAMS.query) || ''
  const rawMealType = searchParams.get(CATALOG_QUERY_PARAMS.meal) || DEFAULT_MEAL_TYPE
  const rawSortValue = searchParams.get(CATALOG_QUERY_PARAMS.sort) || DEFAULT_RECIPE_SORT

  const { normalizedQuery, filteredRecipes: searchedRecipes } = useRecipeSearch(recipes, searchValue)
  const { selectedMealType, availableMealTypes, filteredRecipes } = useMealTypeFilter(
    searchedRecipes,
    rawMealType,
    recipes
  )
  const sortValue = getNormalizedSort(rawSortValue)
  const sortedRecipes = sortRecipes(filteredRecipes, sortValue)

  useEffect(() => {
    if (!recipesQuery.isSuccess) {
      return
    }

    const hasInvalidMeal = rawMealType !== DEFAULT_MEAL_TYPE && rawMealType !== selectedMealType
    const hasInvalidSort = rawSortValue !== sortValue

    if (!hasInvalidMeal && !hasInvalidSort) {
      return
    }

    const nextParams = new URLSearchParams(searchParams)

    if (hasInvalidMeal) {
      if (selectedMealType === DEFAULT_MEAL_TYPE) {
        nextParams.delete(CATALOG_QUERY_PARAMS.meal)
      } else {
        nextParams.set(CATALOG_QUERY_PARAMS.meal, selectedMealType)
      }
    }

    if (hasInvalidSort) {
      if (sortValue === DEFAULT_RECIPE_SORT) {
        nextParams.delete(CATALOG_QUERY_PARAMS.sort)
      } else {
        nextParams.set(CATALOG_QUERY_PARAMS.sort, sortValue)
      }
    }

    setSearchParams(nextParams, { replace: true })
  }, [
    rawMealType,
    rawSortValue,
    recipesQuery.isSuccess,
    searchParams,
    selectedMealType,
    setSearchParams,
    sortValue,
  ])

  const updateCatalogParams = (updates, options = {}) => {
    const nextParams = new URLSearchParams(searchParams)

    Object.entries(updates).forEach(([key, value]) => {
      const normalizedValue = value?.trim?.() ?? value

      if (
        normalizedValue === undefined ||
        normalizedValue === null ||
        normalizedValue === '' ||
        (key === CATALOG_QUERY_PARAMS.meal && normalizedValue === DEFAULT_MEAL_TYPE) ||
        (key === CATALOG_QUERY_PARAMS.sort && normalizedValue === DEFAULT_RECIPE_SORT)
      ) {
        nextParams.delete(key)
        return
      }

      nextParams.set(key, normalizedValue)
    })

    setSearchParams(nextParams, options)
  }

  const hasActiveCatalogState =
    Boolean(searchValue.trim()) ||
    selectedMealType !== DEFAULT_MEAL_TYPE ||
    sortValue !== DEFAULT_RECIPE_SORT

  const resultsLabel = recipesQuery.isLoading
    ? 'Loading recipes...'
    : `${sortedRecipes.length} recipe${sortedRecipes.length === 1 ? '' : 's'} found`

  return (
    <section>
      <div className="hero-card">
        <p className="eyebrow">Lean MVP</p>
        <h1 className="page-title">Recipe Finder</h1>
        <p className="lead">
          Browse a live recipe catalog, search by name or cuisine, filter by meal type, save
          favorites, and open a full cooking page for each dish.
        </p>
      </div>

      <SearchPanel
        value={searchValue}
        onChange={(nextValue) =>
          updateCatalogParams({ [CATALOG_QUERY_PARAMS.query]: nextValue }, { replace: true })
        }
        onClear={() => updateCatalogParams({ [CATALOG_QUERY_PARAMS.query]: '' }, { replace: true })}
        onReset={() => setSearchParams({}, { replace: true })}
        canResetAll={hasActiveCatalogState}
        resultsLabel={resultsLabel}
        hasActiveSearch={Boolean(normalizedQuery)}
        sortValue={sortValue}
        sortOptions={RECIPE_SORT_OPTIONS}
        onSortChange={(nextSortValue) =>
          updateCatalogParams({ [CATALOG_QUERY_PARAMS.sort]: nextSortValue })
        }
      />

      <MealTypeTabs
        mealTypes={availableMealTypes}
        selectedMealType={selectedMealType}
        onSelect={(nextMealType) =>
          updateCatalogParams({ [CATALOG_QUERY_PARAMS.meal]: nextMealType })
        }
      />

      {recipesQuery.isLoading ? (
        <div className="status-card">
          <Loader label="Fetching recipes from the catalog" />
        </div>
      ) : recipesQuery.isError ? (
        <div className="status-card">
          <h2 className="empty-state__title">Recipes could not be loaded</h2>
          <p className="muted-text">{recipesQuery.error.message}</p>
        </div>
      ) : (
        <RecipeList
          recipes={sortedRecipes}
          favoriteIds={favoriteIds}
          onToggleFavorite={toggleFavorite}
          emptyTitle="No recipes matched"
          emptyDescription="Try a broader search or switch to another meal type."
        />
      )}
    </section>
  )
}

export default HomePage



