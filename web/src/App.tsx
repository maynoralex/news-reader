import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchNews, type NewsResponse, type Article } from './lib/newsapi';
import HeadlinesList from './components/HeadlinesList';

type Category = 'tech' | 'general' | 'science' | 'sports' | 'business' | 'health' | 'entertainment' | 'politics' | 'food' | 'travel';

const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'tech', label: 'Technology' },
  { value: 'general', label: 'General' },
  { value: 'science', label: 'Science' },
  { value: 'sports', label: 'Sports' },
  { value: 'business', label: 'Business' },
  { value: 'health', label: 'Health' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'politics', label: 'Politics' },
  { value: 'food', label: 'Food' },
  { value: 'travel', label: 'Travel' }
];

interface Favorite {
  article: Article;
  savedAt: string;
}

function App() {
  const [selectedCategory, setSelectedCategory] = useState<Category>('tech');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalResults, setTotalResults] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  // Cache for pages
  const pageCache = useRef<Map<string, NewsResponse>>(new Map());

  // Prefetch state
  const prefetchedPages = useRef<Set<string>>(new Set());

  // Load favorites from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('news-reader-favorites');
    if (stored) {
      try {
        setFavorites(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to load favorites:', e);
      }
    }
  }, []);

  // Save favorites to localStorage
  useEffect(() => {
    localStorage.setItem('news-reader-favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Generate cache key
  const getCacheKey = (page: number, search: string, category: Category) => {
    return search.trim() ? `search:${search}:${page}` : `category:${category}:${page}`;
  };

  // Fetch news with caching
  const loadNews = useCallback(async (page: number, search: string, category: Category, isPrefetch = false) => {
    const cacheKey = getCacheKey(page, search, category);

    // Check cache first
    if (pageCache.current.has(cacheKey)) {
      console.log(`[Cache] Hit for ${cacheKey}`);
      const cached = pageCache.current.get(cacheKey)!;
      if (!isPrefetch) {
        setArticles(cached.data);
        setTotalResults(cached.meta.found);
        setLoading(false);
        setError(null);
      }
      return cached;
    }

    if (!isPrefetch) {
      setLoading(true);
      setError(null);
    }

    try {
      const params = search.trim()
        ? { page, search }
        : { page, categories: category };

      const data = await fetchNews(params);

      // Cache the result
      pageCache.current.set(cacheKey, data);
      console.log(`[Cache] Stored ${cacheKey}`);

      if (!isPrefetch) {
        setArticles(data.data);
        setTotalResults(data.meta.found);
        setLoading(false);
      }

      return data;
    } catch (err) {
      if (!isPrefetch) {
        setError(err instanceof Error ? err.message : 'Failed to fetch news');
        setLoading(false);
      }
      console.error('Failed to load news:', err);
      return null;
    }
  }, []);

  // Prefetch adjacent pages
  const prefetchAdjacentPages = useCallback((currentPage: number, currentIndex: number, search: string, category: Category) => {
    // Prefetch next page when on 2nd article (index 1)
    if (currentIndex === 1) {
      const nextPageKey = getCacheKey(currentPage + 1, search, category);
      if (!prefetchedPages.current.has(nextPageKey)) {
        console.log(`[Prefetch] Next page ${currentPage + 1}`);
        prefetchedPages.current.add(nextPageKey);
        loadNews(currentPage + 1, search, category, true);
      }
    }

    // Prefetch previous page when on 1st article and not on page 1
    if (currentIndex === 0 && currentPage > 1) {
      const prevPageKey = getCacheKey(currentPage - 1, search, category);
      if (!prefetchedPages.current.has(prevPageKey)) {
        console.log(`[Prefetch] Previous page ${currentPage - 1}`);
        prefetchedPages.current.add(prevPageKey);
        loadNews(currentPage - 1, search, category, true);
      }
    }
  }, [loadNews]);

  // Load news when filters change
  useEffect(() => {
    // Clear cache when category/search changes
    pageCache.current.clear();
    prefetchedPages.current.clear();
    setCurrentPage(1);
    setCurrentIndex(0);
    setArticles([]);
    loadNews(1, searchTerm, selectedCategory);
  }, [selectedCategory, searchTerm, loadNews]);

  // Prefetch when index changes
  useEffect(() => {
    if (articles.length > 0 && !loading) {
      prefetchAdjacentPages(currentPage, currentIndex, searchTerm, selectedCategory);
    }
  }, [currentIndex, currentPage, searchTerm, selectedCategory, articles.length, loading, prefetchAdjacentPages]);

  const handleCategoryChange = (category: Category) => {
    setSelectedCategory(category);
    setSearchTerm('');
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  const handlePageChange = async (newPage: number) => {
    if (newPage < 1) return;

    // Try to use cached page for instant swap
    const cacheKey = getCacheKey(newPage, searchTerm, selectedCategory);
    if (pageCache.current.has(cacheKey)) {
      const cached = pageCache.current.get(cacheKey)!;
      setArticles(cached.data);
      setTotalResults(cached.meta.found);
      setCurrentPage(newPage);
      setCurrentIndex(0);
    } else {
      setCurrentPage(newPage);
      setCurrentIndex(0);
      await loadNews(newPage, searchTerm, selectedCategory);
    }
  };

  const handleIndexChange = (newIndex: number) => {
    if (newIndex < 0) {
      // Go to previous page, last article
      if (currentPage > 1) {
        handlePageChange(currentPage - 1).then(() => {
          setCurrentIndex(2);
        });
      }
    } else if (newIndex >= articles.length) {
      // Go to next page, first article
      handlePageChange(currentPage + 1);
    } else {
      setCurrentIndex(newIndex);
    }
  };

  const toggleFavorite = (article: Article) => {
    setFavorites(prev => {
      const exists = prev.find(f => f.article.uuid === article.uuid);
      if (exists) {
        return prev.filter(f => f.article.uuid !== article.uuid);
      }
      return [...prev, { article, savedAt: new Date().toISOString() }];
    });
  };

  const isFavorite = (article: Article) => {
    return favorites.some(f => f.article.uuid === article.uuid);
  };

  const handleShowFavorites = () => {
    setShowFavorites(true);
  };

  const handleExitFavorites = () => {
    setShowFavorites(false);
  };

  // API max is 20,000 results (limit * page <= 20,000)
  // With limit=3, max page = 6666, but cap at 1000 for practical UX
  const maxPages = Math.min(1000, Math.floor(20000 / 3));
  const totalPages = Math.min(Math.ceil(totalResults / 3), maxPages);
  const absoluteArticleNumber = (currentPage - 1) * 3 + currentIndex + 1;

  return (
    <div className="app">
      <header className="header">
        <h1>📰 News Reader</h1>
      </header>

      <div className="layout">
        <aside className={`sidebar ${showFilters ? 'sidebar-visible' : ''}`}>
          <div className="filters">
            <div className="filter-section">
              <label htmlFor="search">Search</label>
              <input
                id="search"
                type="text"
                placeholder="Search news..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="search-input"
              />
            </div>

            <div className="filter-section">
              <label>Categories</label>
              <div className="category-list">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.value}
                    className={`category-btn ${selectedCategory === cat.value && !searchTerm ? 'active' : ''}`}
                    onClick={() => handleCategoryChange(cat.value)}
                    disabled={!!searchTerm.trim()}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            className="favorites-btn"
            onClick={handleShowFavorites}
          >
            ⭐ Favorites ({favorites.length})
          </button>
        </aside>

        <main className="main-content">
          <button
            className="filter-toggle"
            onClick={() => setShowFilters(!showFilters)}
          >
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>

          {showFavorites ? (
            <div className="favorites-view">
              <div className="favorites-header">
                <h2>⭐ Saved Favorites</h2>
                <button onClick={handleExitFavorites} className="exit-favorites-btn">
                  ← Back to News
                </button>
              </div>
              {favorites.length === 0 ? (
                <div className="empty-state">
                  <p>No favorites saved yet</p>
                  <p className="empty-hint">Click the "Save to Favorites" button on any article to save it here</p>
                </div>
              ) : (
                <div className="favorites-grid">
                  {favorites.map(({ article }) => (
                    <div key={article.uuid} className="favorite-card">
                      <img
                        src={article.image_url || '/placeholder.png'}
                        alt={article.title}
                        className="favorite-image"
                      />
                      <div className="favorite-content">
                        <h3>{article.title}</h3>
                        <p className="favorite-description">{article.description}</p>
                        <div className="favorite-actions">
                          <a
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="view-article-btn"
                          >
                            View Full Article →
                          </a>
                          <button
                            onClick={() => toggleFavorite(article)}
                            className="remove-favorite-btn"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <HeadlinesList
              articles={articles}
              loading={loading}
              error={error}
              currentIndex={currentIndex}
              currentPage={currentPage}
              totalPages={totalPages}
              absoluteArticleNumber={absoluteArticleNumber}
              onIndexChange={handleIndexChange}
              onPageChange={handlePageChange}
              onToggleFavorite={toggleFavorite}
              isFavorite={isFavorite}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
