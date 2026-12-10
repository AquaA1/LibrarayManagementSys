import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, BookOpen } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import UserLayout from '../../layouts/UserLayout';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingSpinner,
  Modal,
  SearchInput,
  Select,
} from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

function BookCover({ src, title, modal = false }) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className={['book-cover', modal ? 'book-cover--modal' : ''].filter(Boolean).join(' ')}>
      {!hasError && src ? (
        <img
          src={src}
          alt={`Cover of ${title}`}
          className="book-cover__img"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="book-cover__fallback">
          <BookOpen size={24} aria-hidden="true" />
          <span>No Cover</span>
        </div>
      )}
    </div>
  );
}

const AVAILABILITY_OPTIONS = [
  { value: 'all', label: 'All Availability' },
  { value: 'available', label: 'Available' },
  { value: 'unavailable', label: 'Unavailable' },
];

export default function BookCatalogPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [selectedBook, setSelectedBook] = useState(null);
  const [isRequesting, setIsRequesting] = useState(false);
  const [requestFeedback, setRequestFeedback] = useState(null); // { type: 'success' | 'error', text: string }

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError('');

    const { data, error: fetchError } = await supabase
      .from('books')
      .select('id, title, author, isbn, category, description, cover_url, total_copies, available_copies')
      .order('title', { ascending: true });

    if (fetchError) {
      setError(fetchError.message || 'Failed to load books from the catalog.');
      setBooks([]);
    } else {
      setBooks(data || []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const categoryOptions = useMemo(() => {
    const unique = Array.from(new Set(books.map((book) => book.category).filter(Boolean)));
    return [
      { value: 'all', label: 'All Categories' },
      ...unique.map((cat) => ({ value: cat, label: cat })),
    ];
  }, [books]);

  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return books.filter((book) => {
      const matchesSearch =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === 'all' || book.category === categoryFilter;

      const isAvailable = book.available_copies > 0;
      const matchesAvailability =
        availabilityFilter === 'all' ||
        (availabilityFilter === 'available' && isAvailable) ||
        (availabilityFilter === 'unavailable' && !isAvailable);

      return matchesSearch && matchesCategory && matchesAvailability;
    });
  }, [books, searchQuery, categoryFilter, availabilityFilter]);

  const openBookModal = (book) => {
    setSelectedBook(book);
    setRequestFeedback(null);
  };

  const closeBookModal = () => {
    setSelectedBook(null);
    setRequestFeedback(null);
  };

  const handleRequestBook = async () => {
    if (!selectedBook) return;
    if (!user) {
      navigate('/auth', { state: { from: location } });
      return;
    }

    setIsRequesting(true);
    setRequestFeedback(null);

    try {
      const { data: existing, error: checkError } = await supabase
        .from('borrow_requests')
        .select('id')
        .eq('user_id', user.id)
        .eq('book_id', selectedBook.id)
        .eq('status', 'pending')
        .maybeSingle();

      if (checkError) {
        setRequestFeedback({ type: 'error', text: checkError.message });
        return;
      }

      if (existing) {
        setRequestFeedback({
          type: 'error',
          text: `You already have a pending request for "${selectedBook.title}".`,
        });
        return;
      }

      const { error: insertError } = await supabase.from('borrow_requests').insert({
        user_id: user.id,
        book_id: selectedBook.id,
        status: 'pending',
      });

      if (insertError) {
        if (insertError.code === '23505') {
          setRequestFeedback({
            type: 'error',
            text: `You already have a pending request for "${selectedBook.title}".`,
          });
        } else {
          setRequestFeedback({ type: 'error', text: insertError.message });
        }
        return;
      }

      setRequestFeedback({
        type: 'success',
        text: `Borrow request submitted for "${selectedBook.title}". Status: pending.`,
      });
    } finally {
      setIsRequesting(false);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setAvailabilityFilter('all');
  };

  const content = (
    <>
      <div className="catalog">
        <Card
          title="Browse Library Books"
          subtitle="Search by title or author and filter by category or availability."
        >
          <div className="catalog-filters">
            <SearchInput
              label="Search Books"
              placeholder="Search by title or author..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
            />
            <Select
              label="Category"
              options={categoryOptions}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            />
            <Select
              label="Availability"
              options={AVAILABILITY_OPTIONS}
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
            />
          </div>
        </Card>

        {loading && (
          <Card>
            <LoadingSpinner label="Loading books from Supabase..." centered />
          </Card>
        )}

        {!loading && error && (
          <EmptyState
            icon={AlertCircle}
            title="Unable to load catalog"
            description={error}
            action={
              <Button variant="secondary" size="sm" onClick={fetchBooks}>
                Retry
              </Button>
            }
          />
        )}

        {!loading && !error && books.length === 0 && (
          <EmptyState
            icon={BookOpen}
            title="No books in catalog"
            description="The library catalog is currently empty."
          />
        )}

        {!loading && !error && books.length > 0 && filteredBooks.length === 0 && (
          <EmptyState
            icon={BookOpen}
            title="No matching books found"
            description="Try adjusting your search keywords or clearing the active filters."
            action={
              <Button variant="secondary" size="sm" onClick={resetFilters}>
                Reset Filters
              </Button>
            }
          />
        )}

        {!loading && !error && filteredBooks.length > 0 && (
          <div className="catalog-grid">
            {filteredBooks.map((book) => {
              const isAvailable = book.available_copies > 0;
              return (
                <Card key={book.id}>
                  <div className="catalog-card">
                    <BookCover src={book.cover_url} title={book.title} />
                    <div className="catalog-card__body">
                      <h3 className="catalog-card__title">{book.title}</h3>
                      <p className="catalog-card__author">{book.author}</p>
                      <div className="catalog-card__badges">
                        <Badge variant="neutral">{book.category}</Badge>
                        <Badge variant={isAvailable ? 'success' : 'danger'}>
                          {isAvailable
                            ? `${book.available_copies} of ${book.total_copies} available`
                            : 'Unavailable'}
                        </Badge>
                      </div>
                    </div>
                    <div className="catalog-card__actions">
                      <Button
                        variant="primary"
                        size="sm"
                        fullWidth
                        onClick={() => openBookModal(book)}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedBook)}
        onClose={closeBookModal}
        title={selectedBook?.title || 'Book Details'}
        footer={
          selectedBook && (
            <>
              <Button variant="secondary" onClick={closeBookModal}>
                Close
              </Button>
              <Button
                variant="primary"
                disabled={selectedBook.available_copies === 0 || isRequesting}
                onClick={handleRequestBook}
              >
                {selectedBook.available_copies === 0
                  ? 'Currently Unavailable'
                  : isRequesting
                    ? 'Submitting...'
                    : user
                      ? 'Request Book'
                      : 'Sign In to Request'}
              </Button>
            </>
          )
        }
      >
        {selectedBook && (
          <>
            <div className="book-modal__top">
              <BookCover src={selectedBook.cover_url} title={selectedBook.title} modal />
              <div className="book-modal__details">
                <div className="book-modal__row">
                  <strong>Author:</strong> {selectedBook.author}
                </div>
                <div className="book-modal__row">
                  <strong>Category:</strong> {selectedBook.category}
                </div>
                <div className="book-modal__row">
                  <strong>ISBN:</strong> <span className="mono">{selectedBook.isbn}</span>
                </div>
                <div>
                  <Badge variant={selectedBook.available_copies > 0 ? 'success' : 'danger'}>
                    {selectedBook.available_copies > 0
                      ? `${selectedBook.available_copies} of ${selectedBook.total_copies} copies available`
                      : 'Unavailable (0 copies)'}
                  </Badge>
                </div>
              </div>
            </div>

            <p style={{ color: 'var(--color-muted)', fontSize: 'var(--text-body)' }}>
              {selectedBook.description}
            </p>

            {requestFeedback && (
              <div
                className={`alert-banner alert-banner--${requestFeedback.type}`}
                role="status"
                aria-live="polite"
              >
                <span>{requestFeedback.text}</span>
              </div>
            )}
          </>
        )}
      </Modal>
    </>
  );

  return user ? (
    <UserLayout pageTitle="Book Catalog">{content}</UserLayout>
  ) : (
    <PublicLayout>{content}</PublicLayout>
  );
}
