import { Link, NavLink } from 'react-router-dom'

import { cn } from '../../../shared/lib/cn.js'
import { APP_ROUTES } from '../../../shared/lib/constants.js'

function Header({ favoritesCount }) {
  return (
    <header className="topbar">
      <div className="topbar__inner">
        <Link className="brand" to={APP_ROUTES.home}>
          <h1 className="brand__title">Edoed Recipes</h1>
          <p className="brand__subtitle">Small, focused recipe MVP built on your FSD scaffold.</p>
        </Link>

        <nav className="nav" aria-label="Main navigation">
          <NavLink
            to={APP_ROUTES.home}
            className={({ isActive }) => cn('nav__link', isActive && 'is-active')}
            end
          >
            Catalog
          </NavLink>
          <NavLink
            to={APP_ROUTES.favorites}
            className={({ isActive }) => cn('nav__link', isActive && 'is-active')}
          >
            Favorites ({favoritesCount})
          </NavLink>
        </nav>
      </div>
    </header>
  )
}

export default Header



