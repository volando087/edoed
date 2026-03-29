import { Routes, Route } from 'react-router-dom'
import HomePage from '../pages/home/index.js'
import RecipeDetailsPage from '../pages/recipe-details/index.js'
import FavoritesPage from '../pages/favorites/index.js'
import Header from '../widgets/header/index.js'
import { useFavorites } from '../features/toggle-favorite/index.js'

const BACKGROUND_ROWS = Array.from({ length: 8 }, (_, index) => index)

function App() {
  const { favoritesCount } = useFavorites()

  return (
    <div className="app-shell">
      <div className="app-shell__pattern" aria-hidden="true">
        {BACKGROUND_ROWS.map((rowIndex) => (
          <div
            key={rowIndex}
            className={`app-shell__pattern-row ${
              rowIndex % 2 === 0
                ? 'app-shell__pattern-row--forward'
                : 'app-shell__pattern-row--backward'
            }`}
            style={{ '--row-index': rowIndex }}
          />
        ))}
      </div>

      <Header favoritesCount={favoritesCount} />
      <main className="page-shell">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/recipe/:id" element={<RecipeDetailsPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App

