# News Reader Server

Express proxy server for TheNewsApi that keeps API tokens secure.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env` file:
   ```bash
   cp .env.example .env
   ```

3. Add your TheNewsApi token to `.env`:
   ```
   THENEWSAPI_TOKEN=your_actual_token
   ```

4. Start the server:
   ```bash
   npm run dev
   ```

Server runs on http://localhost:5177

## Endpoints

- `GET /api/health` - Health check
- `GET /api/news/all` - Proxied news endpoint
  - Query params: `page`, `categories`, `search`, `limit`

## Security

- Never commit `.env` file
- API token is never exposed to the client
- Token is never logged in console output
