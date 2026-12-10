import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { Badge, Button, Card } from '../../components/ui';

const FEATURED_BOOKS = [
  {
    id: 'b1',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    category: 'Software Engineering',
    available: true,
    copies: '4 available',
  },
  {
    id: 'b2',
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    category: 'Computer Science',
    available: true,
    copies: '2 available',
  },
  {
    id: 'b3',
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    category: 'Systems',
    available: false,
    copies: 'Waitlist only',
  },
  {
    id: 'b4',
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt & David Thomas',
    category: 'Software Engineering',
    available: true,
    copies: '3 available',
  },
];

const ACCESS_TYPES = [
  {
    icon: GraduationCap,
    title: 'College Students',
    description:
      'Sign in with your SRN and college password to browse, request books, and track active loans.',
  },
  {
    icon: Users,
    title: 'Public Visitors',
    description:
      'Register for a public library account, receive a unique Public Library ID, and borrow from the shared catalog.',
  },
  {
    icon: ShieldCheck,
    title: 'Library Administrators',
    description:
      'Manage inventory, review borrow requests, issue or return books, and monitor overdue fines.',
  },
];

export default function LandingPage() {
  return (
    <PublicLayout>
      <div className="landing">
        <section className="landing-hero">
          <div>
            <Badge variant="primary">Online Library Management System</Badge>
            <h1 className="landing-hero__title">
              Discover, borrow, and manage library books in one place.
            </h1>
            <p className="landing-hero__desc">
              BookNest brings together college students, public visitors, and librarians on a
              clean, unified platform for catalog discovery and circulation tracking.
            </p>
            <div className="landing-hero__actions">
              <Link to="/catalog">
                <Button variant="primary">
                  <span>Explore Books</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/auth?mode=visitor-register">
                <Button variant="secondary">Get Started</Button>
              </Link>
            </div>
          </div>

          <div className="landing-hero__panel" aria-label="Library highlights">
            <div className="landing-hero__stat">
              <span>Unified Catalog</span>
              <strong>24/7</strong>
            </div>
            <div className="landing-hero__stat">
              <span>Student Loan Window</span>
              <strong>14 Days</strong>
            </div>
            <div className="landing-hero__stat">
              <span>Visitor Loan Window</span>
              <strong>7 Days</strong>
            </div>
            <div className="landing-hero__stat">
              <span>Request Tracking</span>
              <strong>Real-time</strong>
            </div>
          </div>
        </section>

        <section aria-labelledby="featured-heading">
          <div className="landing-section__header">
            <div>
              <h2 id="featured-heading">Featured Books</h2>
              <p className="landing-section__subtitle">
                Sample titles from the BookNest catalog.
              </p>
            </div>
            <Link to="/catalog">
              <Button variant="secondary" size="sm">
                <BookOpen size={15} aria-hidden="true" />
                <span>Browse All Books</span>
              </Button>
            </Link>
          </div>

          <div className="landing-grid">
            {FEATURED_BOOKS.map((book) => (
              <Card key={book.id} title={book.title}>
                <div className="book-card__meta">
                  <span className="book-card__author">{book.author}</span>
                  <div>
                    <Badge variant="neutral">{book.category}</Badge>
                  </div>
                  <div className="book-card__footer">
                    <Badge variant={book.available ? 'success' : 'warning'}>
                      {book.copies}
                    </Badge>
                    <Link to="/catalog">
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section id="about" aria-labelledby="about-heading">
          <div className="landing-section__header">
            <div>
              <h2 id="about-heading">About BookNest</h2>
              <p className="landing-section__subtitle">
                Built for both campus students and public library visitors on one shared interface.
              </p>
            </div>
          </div>

          <div className="landing-about-grid">
            {ACCESS_TYPES.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                    <div className="empty-state__icon" aria-hidden="true">
                      <Icon size={20} />
                    </div>
                    <h3>{item.title}</h3>
                    <p style={{ color: 'var(--color-muted)', fontSize: 'var(--text-label)' }}>
                      {item.description}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
