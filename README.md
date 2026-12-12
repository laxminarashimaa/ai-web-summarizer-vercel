# Briefly — AI Web Summarizer

A small full-stack application that accepts a public webpage URL, extracts readable HTML text with BeautifulSoup, and creates a concise summary using Google's Gemini API.

## Tech stack

- **Frontend:** React + Vite
- **Backend:** Python + FastAPI
- **Scraping:** HTTPX + BeautifulSoup
- **AI:** Google Gemini API (`gemini-2.5-flash`)

## Prerequisites

- Python 3.10+
- Node.js 18+
- A free Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

## Run locally

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/ai-web-summarizer.git
cd ai-web-summarizer
```

### 2. Configure the backend

Open a terminal in the project root:

```bash
cd backend
python -m venv .venv
```

Activate the environment:

- Windows PowerShell: `.venv\\Scripts\\Activate.ps1`
- macOS/Linux: `source .venv/bin/activate`

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a file named **`.env` inside the `backend/` folder** (same folder level as `requirements.txt`). Copy the contents of `backend/.env.example` and replace the placeholder with your Gemini API key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
FRONTEND_ORIGIN=http://localhost:5173
```

Start the API from inside `backend/`:

```bash
uvicorn app.main:app --reload --port 8000
```

Backend runs at `http://localhost:8000`. API documentation is available at `http://localhost:8000/docs`.

### 3. Configure and run the frontend

Open a **second terminal** in the project root:

```bash
cd frontend
npm install
```

Create a file named **`.env` inside the `frontend/` folder** (same folder level as `package.json`):

```env
VITE_API_BASE_URL=http://localhost:8000
```

Start React/Vite:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## How it works

1. The React form validates the URL and sends it to `POST /api/summarize`.
2. FastAPI validates the URL, fetches the HTML, and follows a limited number of redirects.
3. BeautifulSoup removes navigation, scripts, styles, and other non-content elements, then extracts the main readable text.
4. The backend sends the extracted text to Gemini and returns the page title, final URL, and generated summary.
5. React displays the result and provides a copy button. A loading state is shown while the request is processing.

## API

### `GET /api/health`

Returns `{ "status": "ok" }`.

### `POST /api/summarize`

Request:

```json
{ "url": "https://example.com/article" }
```

Response:

```json
{
  "url": "https://example.com/article",
  "title": "Example article",
  "summary": "A short overview..."
}
```

## Deployment

### Backend — Render

1. Push this repository to GitHub.
2. In Render, create a **Web Service** and connect the repository.
3. Set **Root Directory** to `backend`.
4. Set **Build Command** to `pip install -r requirements.txt`.
5. Set **Start Command** to `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
6. Add environment variables `GEMINI_API_KEY` and `FRONTEND_ORIGIN` (the deployed frontend URL).
7. Deploy and copy the backend service URL.

### Frontend — Vercel

1. Import the same GitHub repository into Vercel.
2. Set **Root Directory** to `frontend` and framework preset to **Vite**.
3. Add environment variable `VITE_API_BASE_URL` with the deployed Render backend URL (no trailing slash).
4. Deploy and copy the Vercel URL.
5. Update the Render `FRONTEND_ORIGIN` value to the Vercel URL and redeploy the backend.

**Important:** Never commit either `.env` file or expose `GEMINI_API_KEY` in frontend code. The key must exist only in the backend environment. Free hosting plans may sleep when idle, so the first request can take longer.

## Notes and limitations

- This is intended for publicly accessible, mostly static HTML pages. JavaScript-rendered pages and sites that block automated requests may not work.
- The backend limits HTML downloads to 3 MB and summarizes up to 25,000 characters of extracted text.
- The scraper includes basic URL/IP checks to reduce requests to localhost and private network addresses. For production use, add stronger egress controls and DNS-rebinding protection at the infrastructure layer.
- Respect each website's terms of service, robots.txt guidance, copyright, and rate limits. Only summarize content you are allowed to access.
