import { Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';

export default function Navbar({ menuOpen, setMenuOpen, onNavigate }) {
  return (
    <header className="header">
      <a className="brand" href="#top" aria-label="Project Sphere home">
        <img src={logo} alt="" />
        <span><small>PROJECT</small>SPHERE</span>
      </a>

      <button
        className="menu-button"
        onClick={() => setMenuOpen((value) => !value)}
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
      >
        {menuOpen ? <X size={25} /> : <Menu size={25} />}
      </button>

      <nav className={menuOpen ? 'nav nav-open' : 'nav'} aria-label="Main navigation">
        <button className="nav-link active" onClick={() => onNavigate('discover')}>Discover</button>
        <button className="nav-link" onClick={() => onNavigate('about')}>About</button>
        <Link className="login-button" to="/login" onClick={() => setMenuOpen(false)}>Log In</Link>
      </nav>
    </header>
  );
}
