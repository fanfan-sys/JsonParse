import { HashRouter, Routes, Route, NavLink } from 'react-router-dom'
import JsonParse from './pages/JsonParse'
import SqlFormat from './pages/SqlFormat'

export default function App() {
  return (
    <HashRouter>
      <nav className="nav">
        <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>JSON 解析</NavLink>
        <NavLink to="/sql" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>SQL 格式化</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<JsonParse />} />
        <Route path="/sql" element={<SqlFormat />} />
      </Routes>
    </HashRouter>
  )
}
