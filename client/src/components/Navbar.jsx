import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import Logo from './Logo.jsx';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/report', label: 'Report Issue' },
  { to: '/issues', label: 'Live Map' },
  { to: '/alerts', label: 'Alerts' },
  { to: '/resources', label: 'Resources' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <Link to="/" className="brand" aria-label="CivicConnect home">
        <Logo />
        <span>
          <strong>Civic<em>Connect</em></strong>
          <small>Report • Respond • Rebuild</small>
        </span>
      </Link>
      <nav aria-label="Main">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="nav-auth">
        {user ? (
          <>
            <span className="hello">{user.name.split(' ')[0]}{user.role === 'admin' ? ' (responder)' : ''}</span>
            <button className="btn btn-ghost" onClick={() => { logout(); navigate('/'); }}>Log out</button>
          </>
        ) : (
          <Link className="btn btn-primary" to="/login">Login / Sign Up</Link>
        )}
      </div>
    </header>
  );
}
