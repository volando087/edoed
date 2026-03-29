import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'

import { getRecipeById } from '../../../entities/recipe/api/recipeApi.js'
import MacroBreakdown from '../../../entities/recipe/ui/MacroBreakdown.jsx'
import RecipeInfo from '../../../entities/recipe/ui/RecipeInfo.jsx'
import { useFavorites } from '../../../features/toggle-favorite/model/useFavorites.js'
import Loader from '../../../shared/ui/loader.jsx'

function RecipeDetailsPage() {
  const { id } = useParams()
  const { isFavorite, toggleFavorite } = useFavorites()
  const recipeQuery = useQuery({
    queryKey: ['recipe', id],
    queryFn: () => getRecipeById(id),
    enabled: Boolean(id),
  })

  if (recipeQuery.isLoading) {
    return (
      <div className="status-card">
        <Loader label="Loading recipe details" />
      </div>
    )
  }

  if (recipeQuery.isError) {
    return (
      <div className="status-card">
        <h1 className="empty-state__title">Recipe details are unavailable</h1>
        <p className="muted-text">{recipeQuery.error.message}</p>
        <div className="empty-state__actions">
          <Link className="button" to="/">
            Back to catalog
          </Link>
        </div>
      </div>
    )
  }

  const recipe = recipeQuery.data

  return (
    <section>
      <Link className="back-link" to="/">
        Back to all recipes
      </Link>

      <div className="details-layout">
        <div className="details-image-card details-image-card--nutrition">
          <div className="details-spotlight">
            <h2 className="details-spotlight__title">{recipe.title}</h2>
            <MacroBreakdown recipe={recipe} />
          </div>
        </div>

        <RecipeInfo
          recipe={recipe}
          isFavorite={isFavorite(recipe.id)}
          onToggleFavorite={toggleFavorite}
        />
      </div>
    </section>
  )
}

export default RecipeDetailsPage



