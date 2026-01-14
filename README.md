# 📰 News Reader

A modern, Flipboard-style news reader application with a React + Vite frontend and Express proxy backend. Browse and search news articles with a beautiful single-article card layout.

![News Reader Demo](https://img.shields.io/badge/React-18.2-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue) ![Vite](https://img.shields.io/badge/Vite-5.0-purple) ![Express](https://img.shields.io/badge/Express-4.18-green)

## Features

- **Single Article View**: Flipboard-style featured card layout displaying one article at a time
- **10 Category Filters**: Technology, Business, Sports, Entertainment, Health, Science, Politics, Food, Travel, General
- **Smart Search**: Search with automatic 30-day recency filter for relevant results
- **Intelligent Pagination**: Navigate through articles with smart caching and prefetching
- **Favorites**: Save articles to favorites with localStorage persistence
- **Responsive Design**: Mobile-friendly with collapsible sidebar
- **Secure API Proxy**: Express server keeps API tokens hidden from client
- **HTTPS Only**: Server-side filtering ensures only secure article links

## Architecture

The application uses a dual-server architecture:

1. **Express Proxy Server** (port 5177)
   - Proxies requests to TheNewsApi
   - Hides API credentials
   - Applies HTTPS-only filtering
   - Adds recency filters for searches

2. **Vite Dev Server** (port 5176)
   - Serves React application
   - Hot module replacement for development
   - Proxies `/api/*` requests to Express server

## Quick Start

### Prerequisites

- Node.js 16+ and npm
- TheNewsApi API token ([Get one here](https://www.thenewsapi.com/))

### Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd news-reader
   ```

2. Install server dependencies:
   ```bash
   npm run server:install
   ```

3. Install web dependencies:
   ```bash
   cd web
   npm install
   cd ..
   ```

4. Configure your API token:
   ```bash
   cd server
   cp .env.example .env
   ```

   Edit `server/.env` and add your TheNewsApi token:
   ```
   THENEWSAPI_TOKEN=your_actual_token_here
   ```

### Running the Application

Start both servers simultaneously:
```bash
npm run dev
```

This will start:
- Express proxy server on http://localhost:5177
- Vite dev server on http://localhost:5176

Open http://localhost:5176 in your browser to use the application.

### Running Servers Individually

If you prefer to run servers separately:

```bash
# Terminal 1 - Start the proxy server
npm run server:dev

# Terminal 2 - Start the web dev server
npm run web:dev
```

## Project Structure

```
news-reader/
├── server/              # Express proxy server
│   ├── server.js       # Main server file with API proxy logic
│   ├── package.json    # Server dependencies
│   ├── .env.example    # Environment variables template
│   └── README.md       # Server-specific documentation
├── web/                # React + Vite frontend
│   ├── src/
│   │   ├── components/ # React components
│   │   │   └── HeadlinesList.tsx
│   │   ├── lib/        # API client and utilities
│   │   │   └── newsapi.ts
│   │   ├── App.tsx     # Main app component
│   │   ├── main.tsx    # React entry point
│   │   └── styles.css  # Global styles
│   ├── package.json    # Web dependencies
│   └── vite.config.ts  # Vite configuration
├── package.json        # Root scripts for running both servers
├── CLAUDE.md          # Documentation for Claude Code
└── README.md          # This file
```

## Building for Production

Build the frontend for production:

```bash
cd web
npm run build
```

The production-ready files will be in `web/dist/`.

Preview the production build:

```bash
cd web
npm run preview
```

## Technology Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite 5** - Build tool and dev server
- **CSS Custom Properties** - Theming and styling

### Backend
- **Express 4** - Web server
- **node-fetch** - HTTP client for API requests
- **dotenv** - Environment variable management
- **cors** - Cross-origin resource sharing

## API Integration

This application uses [TheNewsApi](https://www.thenewsapi.com/) v1 "All News" endpoint with:

- **Language**: Fixed to English (`en`)
- **Limit**: 3 articles per page
- **Search**: Automatically filtered to last 30 days for recency
- **Security**: HTTPS-only articles (download links filtered out)

## Key Features in Detail

### Smart Caching
- In-memory page cache with Map-based storage
- Automatic prefetching of next/previous pages
- Cache cleared when filters or search terms change

### Pagination
- 3 articles per page (optimized for single-article view)
- Relative position dots (previous, current, next)
- Capped at 1000 pages for optimal UX
- Respects API's 20,000 result limit

### Security
- API tokens never exposed to browser
- All API calls proxied through Express server
- Tokens never logged in console output
- `.env` files in `.gitignore`

## Development Notes

- The Express server must be running for the frontend to work
- Changes to server code require server restart
- Frontend has hot module replacement (no restart needed)


## Common Tasks

### Add a New Category
1. Update the `Category` type in [web/src/App.tsx](web/src/App.tsx)
2. Add to the `CATEGORIES` array with `{ value, label }`

### Change Search Recency Filter
Edit the date calculation in [server/server.js](server/server.js) around line 44:
```javascript
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30); // Change -30 to desired days
```

### Modify Articles Per Page
Update `limit` in both:
- [web/src/lib/newsapi.ts](web/src/lib/newsapi.ts) - Client-side default
- [server/server.js](server/server.js) - Server-side default

## Troubleshooting

### "API token not configured" error
Make sure you've created `server/.env` and added your `THENEWSAPI_TOKEN`.

### Proxy errors
Ensure the Express server (port 5177) is running before starting the web dev server.

### Rate limit errors
TheNewsApi has daily request limits. The app will display a user-friendly error if the limit is reached.

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
