import { NavLink } from 'react-router-dom';
import { Store } from 'lucide-react';
import { SHOP_INFO } from '../data/sampleQueue';
import { useEffect, useState } from 'react';

// Responsive shared navigation.
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('stationery-theme') === 'dark');
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; localStorage.setItem('stationery-theme', dark ? 'dark' : 'light'); }, [dark]);
  return (
    <header className="navbar">
      <div className="navbar-brand">
        <Store size={18} />
        <span>{SHOP_INFO.name}</span>
      </div>
      <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen((value) => !value)}>Menu</button>
      <button type="button" className="button-secondary theme-toggle" aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`} onClick={() => setDark((value) => !value)}>{dark ? 'Light theme' : 'Dark theme'}</button>
      <nav id="main-navigation" className={`navbar-links ${open ? 'is-open' : ''}`} aria-label="Main navigation">
        {[[ '/', 'Dashboard'], ['/generate', 'Generate Token'], ['/my-token', 'My Token'], ['/queue', 'Queue Status'], ['/display', 'TV Display'], ['/admin', 'Admin'], ['/about', 'About']].map(([to, label]) => <NavLink key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>)}
      </nav>
    </header>
  );
}
