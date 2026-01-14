export interface Article {
  uuid: string;
  title: string;
  description: string;
  keywords: string;
  snippet: string;
  url: string;
  image_url: string | null;
  language: string;
  published_at: string;
  source: string;
  categories: string[];
  relevance_score: number | null;
}

export interface NewsResponse {
  data: Article[];
  meta: {
    found: number;
    returned: number;
    limit: number;
    page: number;
  };
}

export interface FetchNewsParams {
  page?: number;
  categories?: string;
  search?: string;
}

const API_BASE = '/api';

export async function fetchNews(params: FetchNewsParams): Promise<NewsResponse> {
  const queryParams = new URLSearchParams({
    limit: '3',
    page: String(params.page || 1)
  });

  // Add either search OR categories (never both)
  if (params.search && params.search.trim()) {
    queryParams.append('search', params.search.trim());
  } else if (params.categories) {
    queryParams.append('categories', params.categories);
  }

  const url = `${API_BASE}/news/all?${queryParams.toString()}`;

  // Log the proxied URL for debugging (no token visible)
  console.log(`[Client] Fetching: ${url}`);

  const response = await fetch(url);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
  }

  return response.json();
}
