import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, Store, X } from 'lucide-react';
import { SHOP_INFO } from '../data/sampleQueue';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-top">
        <div className="navbar-brand">
          <Store size={18} />
          <span>{SHOP_INFO.name}</span>
        </div>
        <button
          type="button"
          className="navbar-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <nav className={`navbar-links ${menuOpen ? 'is-open' : ''}`}>
        <NavLink to="/" end onClick={closeMenu}>
          Dashboard
        </NavLink>
        <NavLink to="/generate" onClick={closeMenu}>
          Generate Token
        </NavLink>
        <NavLink to="/my-token" onClick={closeMenu}>
          My Token
        </NavLink>
        <NavLink to="/queue" onClick={closeMenu}>
          Queue Status
        </NavLink>
        <NavLink to="/admin" onClick={closeMenu}>
          Admin
        </NavLink>
        <NavLink to="/about" onClick={closeMenu}>
          About
        </NavLink>
      </nav>
    </header>
  );
}
