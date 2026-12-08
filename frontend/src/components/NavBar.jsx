import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import './NavBar.css'

function NavBar() {
  const { customer, role, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <header className="site-header">
      <NavLink className="brand" to="/book" aria-label="SwiftParcel home">
        <span className="brand-mark" aria-hidden="true">S</span>
        <span>swift<span className="brand-accent">parcel</span></span>
      </NavLink>

      <nav className="main-nav" aria-label="Main navigation">
        {role === 'agent' ? (
          <NavLink to="/agent" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Agent panel
          </NavLink>
        ) : (
          <>
            <NavLink to="/book" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Book a parcel
            </NavLink>
            <NavLink to="/my-parcels" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              My parcels
            </NavLink>
          </>
        )}
      </nav>

      <div className="header-account">
        <span className="welcome-name">Hello, {customer?.name}</span>
        <button className="logout-button" onClick={handleLogout} type="button">
          Log out
        </button>
      </div>
    </header>
  )
}

export default NavBar
