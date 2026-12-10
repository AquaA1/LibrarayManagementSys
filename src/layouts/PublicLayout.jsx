import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BookOpen, Menu, X } from 'lucide-react';
import { Button } from '../components/ui';

export default function PublicLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="public-shell">
      <header className="public-shell__header">
        <div className="public-shell__header-inner">
          <Link to="/" className="brand" onClick={closeMenu}>
            <span className="brand__mark" aria-hidden="true">
              <BookOpen size={18} />
            </span>
            <span>BookNest</span>
          </Link>

          <nav className="public-nav" aria-label="Public navigation">
            <div className="public-nav__links">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  ['public-nav__link', isActive ? 'public-nav__link--active' : '']
                    .filter(Boolean)
                    .join(' ')
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/catalog"
                className={({ isActive }) =>
                  ['public-nav__link', isActive ? 'public-nav__link--active' : '']
                    .filter(Boolean)
                    .join(' ')
                }
              >
                Browse Books
              </NavLink>
              <a href="/#about" className="public-nav__link">
                About
              </a>
            </div>

            <div className="public-nav__actions">
              <Link to="/auth">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link to="/auth?mode=visitor-register">
                <Button variant="primary" size="sm">
                  Get Started
                </Button>
              </Link>
            </div>

            <button
              type="button"
              className="public-nav__toggle"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </nav>
        </div>
      </header>

      <div className={['public-mobile-menu', menuOpen ? 'public-mobile-menu--open' : ''].filter(Boolean).join(' ')}>
        <Link to="/" className="public-nav__link" onClick={closeMenu}>
          Home
        </Link>
        <Link to="/catalog" className="public-nav__link" onClick={closeMenu}>
          Browse Books
        </Link>
        <a href="/#about" className="public-nav__link" onClick={closeMenu}>
          About
        </a>
        <Link to="/auth" onClick={closeMenu}>
          <Button variant="secondary" fullWidth size="sm">
            Login
          </Button>
        </Link>
        <Link to="/auth?mode=visitor-register" onClick={closeMenu}>
          <Button variant="primary" fullWidth size="sm">
            Get Started
          </Button>
        </Link>
      </div>

      <main className="public-shell__main">{children}</main>

      <footer className="public-footer">
        <div className="public-footer__inner">
          <div>
            <strong>BookNest</strong>
            <span style={{ color: 'var(--color-muted)', marginLeft: '8px', fontSize: 'var(--text-label)' }}>
              Online Library Management System
            </span>
          </div>
          <div className="public-footer__links">
            <Link to="/">Home</Link>
            <Link to="/catalog">Browse Books</Link>
            <a href="/#about">About</a>
            <Link to="/auth">Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
