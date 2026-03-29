import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'

import { getRecipes } from '../../../entities/recipe/api/recipeApi.js'
import { useFavorites } from '../../../features/toggle-favorite/model/useFavorites.js'
import RecipeList from '../../../widgets/recipe-list/index.js'
import Loader from '../../../shared/ui/loader.jsx'
import Button from '../../../shared/ui/button.jsx'

function FavoritesPage() {
  const { favoriteIds, favoritesCount, toggleFavorite, clearFavorites } = useFavorites()
  const recipesQuery = useQuery({
    queryKey: ['recipes'],
    queryFn: getRecipes,
    enabled: favoriteIds.length > 0,
  })

  const favoriteRecipes = (recipesQuery.data || []).filter((recipe) => favoriteIds.includes(recipe.id))

  return (
    <section>
      <div className="hero-card">
        <div className="helper-row">
          <div>
            <p className="eyebrow">Your shortlist</p>
            <h1 className="page-title">Favorites</h1>
          </div>
          {favoritesCount > 0 ? (
            <Button variant="ghost" onClick={clearFavorites}>
              Clear saved recipes
            </Button>
          ) : null}
        </div>
        <p className="lead">
          Keep the recipes you want to cook later. Favorites stay in local storage, so they survive
          a page refresh.
        </p>
      </div>

      {favoritesCount === 0 ? (
        <div className="status-card empty-state">
          <h2 className="empty-state__title">No favorites yet</h2>
          <p className="muted-text">
            Start from the catalog and save a few recipes to build your personal shortlist.
          </p>
          <div className="empty-state__actions">
            <Link className="button" to="/">
              Browse recipes
            </Link>
          </div>
        </div>
      ) : recipesQuery.isLoading ? (
        <div className="status-card">
          <Loader label="Loading favorite recipes" />
        </div>
      ) : recipesQuery.isError ? (
        <div className="status-card">
          <h2 className="empty-state__title">Favorites could not be loaded</h2>
          <p className="muted-text">{recipesQuery.error.message}</p>
        </div>
      ) : (
        <RecipeList
          recipes={favoriteRecipes}
          favoriteIds={favoriteIds}
          onToggleFavorite={toggleFavorite}
          emptyTitle="Nothing matched your saved list"
          emptyDescription="Try saving another recipe from the catalog."
        />
      )}
    </section>
  )
}

export default FavoritesPage



