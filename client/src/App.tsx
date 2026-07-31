import { Routes, Route, NavLink } from 'react-router-dom'
import './App.css'

import Home from './pages/Home'
import BrowseSkills from './pages/BrowseSkills'
import SkillDetail from './pages/SkillDetail'
import CreateListing from './pages/CreateListing'
import Messages from './pages/Messages'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Signup from './pages/Signup'

function App() {
  const rawUser = localStorage.getItem('skillswap_user')
  const user = rawUser ? JSON.parse(rawUser) as { name?: string } : null

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand">SkillSwap</div>
        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : undefined)}>Learning</NavLink>
          <NavLink to="/browse" className={({ isActive }) => (isActive ? 'active' : undefined)}>Contribution</NavLink>
          <NavLink to="/messages" className={({ isActive }) => (isActive ? 'active' : undefined)}>1-on-1 Help</NavLink>
          <NavLink to="/create" className={({ isActive }) => (isActive ? 'active' : undefined)}>Moderation</NavLink>
          <NavLink to="/profile" className={({ isActive }) => (isActive ? 'active' : undefined)}>Profile</NavLink>
          <NavLink to="/login" className={({ isActive }) => (isActive ? 'active login-link' : 'login-link')}>
            {user?.name ? 'Switch User' : 'Login'}
          </NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<BrowseSkills />} />
          <Route path="/skills/:id" element={<SkillDetail />} />
          <Route path="/create" element={<CreateListing />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="*" element={<div style={{ padding: '1rem' }}><h2>Page not found</h2><p>The page you’re looking for doesn’t exist.</p></div>} />
        </Routes>
      </main>
      <footer className="app-footer">© {new Date().getFullYear()} SkillSwap</footer>
    </div>
  )
}

export default App
