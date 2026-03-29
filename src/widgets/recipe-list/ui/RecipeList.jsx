import RecipeCard from '../../../entities/recipe/ui/RecipeCard.jsx'

function RecipeList({
  recipes,
  favoriteIds,
  onToggleFavorite,
  emptyTitle,
  emptyDescription,
}) {
  if (!recipes.length) {
    return (
      <div className="status-card empty-state">
        <h2 className="empty-state__title">{emptyTitle}</h2>
        <p className="muted-text">{emptyDescription}</p>
      </div>
    )
  }

  return (
    <div className="recipes-grid">
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          isFavorite={favoriteIds.includes(recipe.id)}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  )
}

export default RecipeList



