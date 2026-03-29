import Badge from '../../../shared/ui/badge.jsx'
import FavoriteButton from '../../../features/toggle-favorite/ui/FavoriteButton.jsx'
import MacroBreakdown from './MacroBreakdown.jsx'

function RecipeInfo({ recipe, isFavorite, onToggleFavorite }) {
  return (
    <section className="details-panel">
      <div className="details-heading">
        <div>
          <p className="eyebrow">{recipe.cuisine} kitchen</p>
          <h1 className="details-title">{recipe.title}</h1>
          <p className="lead">{recipe.summary}</p>
        </div>
        <FavoriteButton isFavorite={isFavorite} onClick={() => onToggleFavorite(recipe.id)} />
      </div>

      <div className="recipe-card__meta">
        {recipe.mealTypes.map((mealType) => (
          <Badge key={mealType}>{mealType}</Badge>
        ))}
        {recipe.tags.slice(0, 4).map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p className="stat-card__label">Difficulty</p>
          <p className="stat-card__value">{recipe.difficulty}</p>
        </div>
        <div className="stat-card">
          <p className="stat-card__label">Total time</p>
          <p className="stat-card__value">{recipe.totalTimeMinutes} min</p>
        </div>
        <div className="stat-card">
          <p className="stat-card__label">Servings</p>
          <p className="stat-card__value">{recipe.servings ?? 'n/a'}</p>
        </div>
        <div className="stat-card">
          <p className="stat-card__label">Est. weight</p>
          <p className="stat-card__value">
            {recipe.estimatedServingWeightGrams
              ? `${Math.round(recipe.estimatedServingWeightGrams)} g`
              : 'n/a'}
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-card__label">Calories / 100g</p>
          <p className="stat-card__value">{recipe.caloriesPer100Grams.toFixed(0)} kcal</p>
        </div>
        <div className="stat-card">
          <p className="stat-card__label">Protein / 100g</p>
          <p className="stat-card__value">{recipe.proteinPer100Grams.toFixed(1)} g</p>
        </div>
        <div className="stat-card">
          <p className="stat-card__label">Fat / 100g</p>
          <p className="stat-card__value">{recipe.fatPer100Grams.toFixed(1)} g</p>
        </div>
        <div className="stat-card">
          <p className="stat-card__label">Carbs / 100g</p>
          <p className="stat-card__value">{recipe.carbsPer100Grams.toFixed(1)} g</p>
        </div>
        <div className="stat-card">
          <p className="stat-card__label">Rating</p>
          <p className="stat-card__value">{recipe.rating.toFixed(1)} / 5</p>
        </div>
      </div>

      <div className="content-grid">
        <section>
          <h2 className="section-title">Nutrition note</h2>
          <p className="muted-text">
            The source dataset exposes calories and nutrient daily values, but not an exact
            finished-dish weight. Because of that, dish weight and all values per 100 g are
            estimated from calorie density heuristics and should be treated as orientation, not
            lab-grade numbers.
          </p>
        </section>

        <MacroBreakdown recipe={recipe} />

        <section>
          <h2 className="section-title">Ingredients</h2>
          <ul className="detail-list">
            {recipe.ingredients.map((ingredient) => (
              <li key={ingredient}>{ingredient}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="section-title">How to cook</h2>
          <ol className="detail-list">
            {recipe.instructions.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      </div>
    </section>
  )
}

export default RecipeInfo



