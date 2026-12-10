import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { Button } from '../components/ui';

export default function PublicLayout({ children }) {
  return (
    <div className="public-shell">
      <header className="public-shell__header">
        <div className="public-shell__header-inner">
          <Link to="/" className="brand">
            <span className="brand__mark" aria-hidden="true">
              <BookOpen size={18} />
            </span>
            <span>BookNest</span>
          </Link>
          <nav aria-label="Public navigation" style={{ display: 'flex', gap: '8px' }}>
            <Link to="/catalog">
              <Button variant="ghost" size="sm">
                Catalog
              </Button>
            </Link>
            <Link to="/auth">
              <Button variant="primary" size="sm">
                Sign In
              </Button>
            </Link>
          </nav>
        </div>
      </header>
      <main className="public-shell__main">{children}</main>
    </div>
  );
}
