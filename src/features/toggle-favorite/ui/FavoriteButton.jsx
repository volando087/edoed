import { cn } from '../../../shared/lib/cn.js'
import Button from '../../../shared/ui/button.jsx'

function FavoriteButton({ isFavorite, onClick, className = '' }) {
  return (
    <Button
      className={cn('favorite-button', isFavorite && 'is-active', className)}
      variant={isFavorite ? 'subtle' : 'ghost'}
      onClick={onClick}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <span className="favorite-button__icon" aria-hidden="true">
        {isFavorite ? '♥' : '♡'}
      </span>
    </Button>
  )
}

export default FavoriteButton



