import { type Article } from '../lib/newsapi';

interface HeadlinesListProps {
  articles: Article[];
  loading: boolean;
  error: string | null;
  currentIndex: number;
  currentPage: number;
  totalPages: number;
  absoluteArticleNumber: number;
  onIndexChange: (index: number) => void;
  onPageChange: (page: number) => void;
  onToggleFavorite: (article: Article) => void;
  isFavorite: (article: Article) => boolean;
}

export default function HeadlinesList({
  articles,
  loading,
  error,
  currentIndex,
  currentPage,
  totalPages,
  absoluteArticleNumber,
  onIndexChange,
  onPageChange,
  onToggleFavorite,
  isFavorite
}: HeadlinesListProps) {
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading news...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-icon">⚠️</div>
        <h2>Error Loading News</h2>
        <p className="error-message">{error}</p>
        {error.includes('Daily request limit') && (
          <p className="error-hint">You've reached the daily API limit. Please try again tomorrow.</p>
        )}
        {error.includes('authentication failed') && (
          <p className="error-hint">Please check your THENEWSAPI_TOKEN in the server/.env file.</p>
        )}
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="empty-state">
        <p>No articles found</p>
        <p className="empty-hint">Try a different search term or category</p>
      </div>
    );
  }

  const currentArticle = articles[currentIndex];

  if (!currentArticle) {
    return (
      <div className="empty-state">
        <p>Article not found</p>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="headlines-container">
      <article className="featured-card">
        <div
          className="featured-image"
          style={{
            backgroundImage: `url(${currentArticle.image_url || '/placeholder.png'})`
          }}
          role="img"
          aria-label={currentArticle.title}
        >
          <div className="image-overlay"></div>
        </div>

        <div className="featured-content">
          <div className="article-meta">
            <span className="article-source">{currentArticle.source}</span>
            <span className="article-date">{formatDate(currentArticle.published_at)}</span>
          </div>

          <h2 className="article-title">{currentArticle.title}</h2>

          <p className="article-description">
            {currentArticle.description || currentArticle.snippet}
          </p>

          {currentArticle.categories && currentArticle.categories.length > 0 && (
            <div className="article-tags">
              {currentArticle.categories.slice(0, 3).map(cat => (
                <span key={cat} className="tag">{cat}</span>
              ))}
            </div>
          )}

          <div className="article-actions">
            <a
              href={currentArticle.url}
              target="_blank"
              rel="noopener noreferrer"
              className="view-article-btn"
            >
              View Full Article →
            </a>

            <button
              onClick={() => onToggleFavorite(currentArticle)}
              className={`favorite-toggle-btn ${isFavorite(currentArticle) ? 'favorited' : ''}`}
              aria-label={isFavorite(currentArticle) ? 'Remove from favorites' : 'Save to favorites'}
            >
              {isFavorite(currentArticle) ? '⭐ Saved' : '☆ Save to Favorites'}
            </button>
          </div>
        </div>
      </article>

      <nav className="pagination" aria-label="Article navigation">
        <button
          className="pagination-btn"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          aria-label="First page"
          title="First page"
        >
          «
        </button>

        <button
          className="pagination-btn"
          onClick={() => onIndexChange(currentIndex - 1)}
          disabled={currentPage === 1 && currentIndex === 0}
          aria-label="Previous article"
          title="Previous article"
        >
          ‹
        </button>

        <div className="pagination-dots">
          {currentIndex > 0 && (
            <button
              className="dot"
              title={`Article ${currentIndex}`}
              onClick={() => onIndexChange(currentIndex - 1)}
            >
              {currentIndex}
            </button>
          )}
          <button
            className="dot active"
            title={`Article ${currentIndex + 1}`}
            onClick={() => onIndexChange(currentIndex)}
            disabled
          >
            {currentIndex + 1}
          </button>
          {currentIndex < articles.length - 1 && (
            <button
              className="dot"
              title={`Article ${currentIndex + 2}`}
              onClick={() => onIndexChange(currentIndex + 1)}
            >
              {currentIndex + 2}
            </button>
          )}
        </div>

        <button
          className="pagination-btn"
          onClick={() => onIndexChange(currentIndex + 1)}
          disabled={currentIndex === articles.length - 1 && currentPage >= totalPages}
          aria-label="Next article"
          title="Next article"
        >
          ›
        </button>

        <div className="page-info">
          Page {currentPage} of {totalPages || 1}
        </div>
      </nav>
    </div>
  );
}
