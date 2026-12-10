import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { BookOpen, Menu, X } from 'lucide-react';

export default function SidebarShell({
  navItems = [],
  pageTitle = 'BookNest',
  roleLabel,
  headerRight,
  footer,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const closeSidebar = () => setMobileOpen(false);

  const isItemActive = (item, routerIsActive) => {
    if (item.to.includes('?')) {
      return `${location.pathname}${location.search}` === item.to;
    }
    if (item.end && location.search) {
      return false;
    }
    return routerIsActive;
  };

  return (
    <div className="app-shell">
      <div
        className={['sidebar-backdrop', mobileOpen ? 'sidebar-backdrop--open' : '']
          .filter(Boolean)
          .join(' ')}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      <aside
        className={['sidebar', mobileOpen ? 'sidebar--open' : ''].filter(Boolean).join(' ')}
        aria-label="Primary navigation"
      >
        <div className="sidebar__top">
          <div className="brand">
            <span className="brand__mark" aria-hidden="true">
              <BookOpen size={18} />
            </span>
            <span>BookNest</span>
          </div>
          <button
            type="button"
            className="sidebar__close"
            onClick={closeSidebar}
            aria-label="Close navigation menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar__nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  ['sidebar__link', isItemActive(item, isActive) ? 'sidebar__link--active' : '']
                    .filter(Boolean)
                    .join(' ')
                }
              >
                {Icon && <Icon size={18} aria-hidden="true" />}
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {(roleLabel || footer) && (
          <div className="sidebar__footer">
            {roleLabel && <div className="sidebar__role-label">{roleLabel}</div>}
            {footer}
          </div>
        )}
      </aside>

      <div className="app-shell__main">
        <header className="topbar">
          <div className="topbar__left">
            <button
              type="button"
              className="topbar__menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
            >
              <Menu size={18} aria-hidden="true" />
            </button>
            <h1>{pageTitle}</h1>
          </div>
          {headerRight && <div className="topbar__right">{headerRight}</div>}
        </header>

        <main className="app-shell__content">{children}</main>
      </div>
    </div>
  );
}
