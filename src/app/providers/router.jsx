import { HashRouter } from 'react-router-dom'

function AppRouter({ children }) {
  return <HashRouter>{children}</HashRouter>
}

export default AppRouter

