import { useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';
import UserLayout from '../../layouts/UserLayout';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  SearchInput,
  Select,
} from '../../components/ui';
import { MOCK_BOOKS } from '../../data/mockUserData';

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
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [selectedBook, setSelectedBook] = useState(null);
  const [requestNotice, setRequestNotice] = useState('');

  const categoryOptions = useMemo(() => {
    const unique = Array.from(new Set(MOCK_BOOKS.map((book) => book.category)));
    return [
      { value: 'all', label: 'All Categories' },
      ...unique.map((cat) => ({ value: cat, label: cat })),
    ];
  }, []);

  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return MOCK_BOOKS.filter((book) => {
      const matchesSearch =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === 'all' || book.category === categoryFilter;

      const isAvailable = book.availableCopies > 0;
      const matchesAvailability =
        availabilityFilter === 'all' ||
        (availabilityFilter === 'available' && isAvailable) ||
        (availabilityFilter === 'unavailable' && !isAvailable);

      return matchesSearch && matchesCategory && matchesAvailability;
    });
  }, [searchQuery, categoryFilter, availabilityFilter]);

  const openBookModal = (book) => {
    setSelectedBook(book);
    setRequestNotice('');
  };

  const closeBookModal = () => {
    setSelectedBook(null);
    setRequestNotice('');
  };

  const handleRequestBook = () => {
    if (!selectedBook) return;
    setRequestNotice(
      `Demo mode: Borrow request for "${selectedBook.title}" was not sent because no backend is connected yet.`
    );
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setAvailabilityFilter('all');
  };

  return (
    <UserLayout pageTitle="Book Catalog">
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

        {filteredBooks.length === 0 ? (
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
        ) : (
          <div className="catalog-grid">
            {filteredBooks.map((book) => {
              const isAvailable = book.availableCopies > 0;
              return (
                <Card key={book.id}>
                  <div className="catalog-card">
                    <BookCover src={book.coverUrl} title={book.title} />
                    <div className="catalog-card__body">
                      <h3 className="catalog-card__title">{book.title}</h3>
                      <p className="catalog-card__author">{book.author}</p>
                      <div className="catalog-card__badges">
                        <Badge variant="neutral">{book.category}</Badge>
                        <Badge variant={isAvailable ? 'success' : 'danger'}>
                          {isAvailable
                            ? `${book.availableCopies} of ${book.totalCopies} available`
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
                disabled={selectedBook.availableCopies === 0}
                onClick={handleRequestBook}
              >
                {selectedBook.availableCopies > 0 ? 'Request Book' : 'Currently Unavailable'}
              </Button>
            </>
          )
        }
      >
        {selectedBook && (
          <>
            <div className="book-modal__top">
              <BookCover src={selectedBook.coverUrl} title={selectedBook.title} modal />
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
                  <Badge variant={selectedBook.availableCopies > 0 ? 'success' : 'danger'}>
                    {selectedBook.availableCopies > 0
                      ? `${selectedBook.availableCopies} of ${selectedBook.totalCopies} copies available`
                      : 'Unavailable (0 copies)'}
                  </Badge>
                </div>
              </div>
            </div>

            <p style={{ color: 'var(--color-muted)', fontSize: 'var(--text-body)' }}>
              {selectedBook.description}
            </p>

            {requestNotice && (
              <div className="demo-alert" role="status" aria-live="polite">
                {requestNotice}
              </div>
            )}
          </>
        )}
      </Modal>
    </UserLayout>
  );
}
