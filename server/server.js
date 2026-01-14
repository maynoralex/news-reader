const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
require('dotenv').config();

const app = express();
const PORT = 5177;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// News proxy endpoint
app.get('/api/news/all', async (req, res) => {
  try {
    const token = process.env.THENEWSAPI_TOKEN;

    if (!token) {
      console.error('THENEWSAPI_TOKEN not configured');
      return res.status(500).json({
        error: 'Server configuration error',
        message: 'API token not configured'
      });
    }

    // Build query parameters
    const params = new URLSearchParams({
      api_token: token,
      language: 'en',
      limit: req.query.limit || '3',
      page: req.query.page || '1'
    });

    // Add either search OR categories (never both)
    if (req.query.search && req.query.search.trim()) {
      params.append('search', req.query.search.trim());

      // For searches, get recent articles from last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const publishedAfter = thirtyDaysAgo.toISOString().split('T')[0]; // Format: YYYY-MM-DD
      params.append('published_after', publishedAfter);

      console.log(`[Proxy] Fetching news: search="${req.query.search}", published_after="${publishedAfter}", page=${req.query.page || 1}`);
    } else if (req.query.categories) {
      params.append('categories', req.query.categories);
      console.log(`[Proxy] Fetching news: categories="${req.query.categories}", page=${req.query.page || 1}`);
    } else {
      // Default to tech category
      params.append('categories', 'tech');
      console.log(`[Proxy] Fetching news: categories="tech" (default), page=${req.query.page || 1}`);
    }

    const url = `https://api.thenewsapi.com/v1/news/all?${params.toString()}`;

    // Log URL without token for debugging
    const debugUrl = url.replace(/api_token=[^&]+/, 'api_token=***');
    console.log(`[Proxy] Request URL: ${debugUrl}`);

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      console.error(`[Proxy] API error: ${response.status} ${response.statusText}`);

      // Handle specific error codes
      if (response.status === 429) {
        return res.status(429).json({
          error: 'Rate limit exceeded',
          message: 'Daily request limit reached. Please try again tomorrow.'
        });
      }

      if (response.status === 401 || response.status === 403) {
        return res.status(response.status).json({
          error: 'Authentication failed',
          message: 'TheNewsApi authentication failed. Please check your API token.'
        });
      }

      return res.status(response.status).json({
        error: 'API error',
        message: data.message || 'An error occurred while fetching news'
      });
    }

    // Filter to only include HTTPS articles (no download links, secure only)
    if (data.data && Array.isArray(data.data)) {
      const httpsArticles = data.data.filter(article => {
        return article.url && article.url.startsWith('https://');
      });

      const filteredCount = data.data.length - httpsArticles.length;
      if (filteredCount > 0) {
        console.log(`[Proxy] Filtered out ${filteredCount} non-HTTPS articles`);
      }

      data.data = httpsArticles;
      data.meta.returned = httpsArticles.length;
    }

    console.log(`[Proxy] Success: ${data.data?.length || 0} HTTPS articles returned`);
    res.json(data);

  } catch (error) {
    console.error('[Proxy] Server error:', error.message);
    res.status(500).json({
      error: 'Server error',
      message: 'An unexpected error occurred'
    });
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 News Reader Proxy Server running on http://localhost:${PORT}`);
  console.log(`📡 Proxying requests to TheNewsApi\n`);

  if (!process.env.THENEWSAPI_TOKEN) {
    console.warn('⚠️  WARNING: THENEWSAPI_TOKEN not set in .env file\n');
  }
});
