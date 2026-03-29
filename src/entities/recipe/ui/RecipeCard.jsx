import { Link } from 'react-router-dom'

import FavoriteButton from '../../../features/toggle-favorite/ui/FavoriteButton.jsx'
import Badge from '../../../shared/ui/badge.jsx'
import MacroBreakdown from './MacroBreakdown.jsx'

function RecipeCard({ recipe, isFavorite, onToggleFavorite }) {
  const primaryMealType = recipe.mealTypes[0] ?? 'Dinner'

  return (
    <article className="recipe-card">
      <div className="recipe-card__hero">
        <div className="recipe-card__top">
          <div className="recipe-card__heading">
            <p className="recipe-card__eyebrow">
              {recipe.cuisine} / {primaryMealType}
            </p>
            <h2 className="recipe-card__title">{recipe.title}</h2>
          </div>

          <FavoriteButton
            className="recipe-card__favorite recipe-card__favorite--static"
            isFavorite={isFavorite}
            onClick={() => onToggleFavorite(recipe.id)}
          />
        </div>

        <MacroBreakdown recipe={recipe} compact />
      </div>

      <div className="recipe-card__content">
        <div className="recipe-card__meta">
          {recipe.mealTypes.slice(0, 2).map((mealType) => (
            <Badge key={mealType}>{mealType}</Badge>
          ))}
          <Badge>{recipe.totalTimeMinutes} min</Badge>
          <Badge>{recipe.rating.toFixed(1)} / 5</Badge>
          <Badge>{recipe.difficulty}</Badge>
        </div>

        <div className="card-actions">
          <Link className="card-link" to={`/recipe/${recipe.id}`}>
            Open recipe
          </Link>
          <span className="muted-text">{recipe.reviewCount} reviews</span>
        </div>
      </div>
    </article>
  )
}

export default RecipeCard

