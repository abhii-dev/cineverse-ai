# 🎬 CineVerse AI

An AI-powered entertainment discovery platform that uses **Retrieval-Augmented Generation (RAG)** with **Mistral AI** and **Qdrant** to recommend Movies, TV Series, and Anime through natural-language, semantic search.

This is not a document/PDF chatbot — the knowledge base is a curated catalog of movies, series, and anime. Ask things like:

- "Recommend dark psychological anime"
- "Movies similar to Interstellar"
- "I want emotional romance movies"
- "Best thriller series with female leads"
- "Anime with genius villains"
- "Series like Dark"

CineVerse AI embeds your query with Mistral Embeddings, performs a filtered semantic search in Qdrant, and feeds the retrieved context into Mistral Chat to generate a grounded, explained recommendation — streamed token-by-token into a ChatGPT-style interface.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Architecture / RAG Pipeline](#architecture--rag-pipeline)
3. [Folder Structure](#folder-structure)
4. [Prerequisites](#prerequisites)
5. [Environment Variables](#environment-variables)
6. [Running Locally (without Docker)](#running-locally-without-docker)
7. [Running with Docker](#running-with-docker)
8. [Creating the Qdrant Collection & Seeding Embeddings](#creating-the-qdrant-collection--seeding-embeddings)
9. [API Documentation](#api-documentation)
10. [Metadata Filters](#metadata-filters)
11. [Deployment Notes](#deployment-notes)
12. [Future Improvements](#future-improvements)

---

## Tech Stack

**Frontend**
- React 18 + Vite
- TailwindCSS
- Axios
- React Router v6
- React Hook Form
- Framer Motion
- react-markdown (for rendering AI responses)

**Backend**
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication (jsonwebtoken)
- bcryptjs
- express-validator
- dotenv, cors, morgan

**AI**
- Mistral AI — `mistral-embed` for embeddings, `mistral-large-latest` for chat generation (both configurable via env vars)
- Streaming chat completions (Server-Sent Events)

**Vector Database**
- Qdrant — stores movie/series/anime embeddings with payload indexes for metadata filtering

---

## Architecture / RAG Pipeline

```
User Query
   │
   ▼
Generate embedding (Mistral Embeddings API)
   │
   ▼
Semantic search in Qdrant (with optional metadata filters:
   genre, year, rating, type, runtime, language)
   │
   ▼
Retrieve Top K candidates (payload: title, overview, genres,
   cast, director, studio, year, runtime, rating, keywords)
   │
   ▼
Construct grounded prompt (system + retrieved context + chat history)
   │
   ▼
Send to Mistral Chat (streamed via SSE)
   │
   ▼
Return generated, explained recommendation + source list
   │
   ▼
Persist conversation in MongoDB (Chat model)
```

Key RAG design choices:

- **Cross-domain recommendations** — the system prompt explicitly allows recommending an anime because the user liked a movie, or a series because they liked an anime, as long as the item is present in the retrieved context.
- **"Why it matches" explanations** — the model is instructed to justify every recommendation using only retrieved facts (never hallucinated plot details).
- **Spoiler-free mode** — a per-chat toggle that instructs the model to avoid revealing twists, deaths, or endings.
- **Grounding** — the system prompt forbids inventing titles or facts not present in the retrieved context, and tells the model to say so honestly if nothing matches.

---

## Folder Structure

```
cineverse-ai/
├── docker-compose.yml
├── .env.example                  # for docker-compose
├── backend/
│   ├── server.js                 # Express app entrypoint
│   ├── package.json
│   ├── .env.example
│   ├── Dockerfile
│   ├── config/
│   │   ├── env.js                # centralized env access + validation
│   │   ├── db.js                 # MongoDB connection
│   │   └── qdrant.js             # Qdrant axios client
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── chatController.js     # RAG chat endpoints (incl. SSE streaming)
│   │   ├── favoriteController.js
│   │   ├── historyController.js
│   │   └── searchController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── chatRoutes.js
│   │   ├── favoriteRoutes.js
│   │   ├── historyRoutes.js
│   │   └── searchRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT "protect" middleware
│   │   ├── errorMiddleware.js    # centralized error handler
│   │   └── validateRequest.js    # express-validator result handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Chat.js
│   │   ├── Favorite.js
│   │   └── WatchHistory.js
│   ├── services/
│   │   ├── mistralService.js     # embeddings + chat + streaming chat
│   │   └── ragService.js         # retrieval + prompt construction + generation
│   ├── vector/
│   │   ├── qdrantCollection.js   # collection creation + payload indexes
│   │   └── qdrantVectorStore.js  # upsert + filtered semantic search
│   ├── embeddings/
│   │   └── buildEmbeddingText.js # text representation used for embedding
│   ├── seed/
│   │   └── seedDatabase.js       # seed script: JSON -> embeddings -> Qdrant
│   ├── data/
│   │   └── media.json            # sample movies/series/anime dataset
│   └── utils/
│       ├── ApiError.js
│       ├── asyncHandler.js
│       └── generateToken.js
└── frontend/
    ├── package.json
    ├── .env.example
    ├── Dockerfile
    ├── nginx.conf
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx                # router
        ├── index.css
        ├── context/
        │   └── AuthContext.jsx
        ├── services/
        │   ├── api.js             # axios instance + interceptors
        │   ├── authService.js
        │   ├── chatService.js     # incl. fetch-based SSE streaming client
        │   └── mediaService.js
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Sidebar.jsx
        │   ├── FilterPanel.jsx
        │   ├── SourceCard.jsx
        │   ├── TypingIndicator.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── Landing.jsx
            ├── Login.jsx
            ├── Register.jsx
            ├── Home.jsx
            ├── Chat.jsx            # main ChatGPT-like RAG interface
            ├── Favorites.jsx
            ├── History.jsx
            └── Profile.jsx
```

---

## Prerequisites

- Node.js 18+ (20 recommended)
- MongoDB 6+ (local install or Docker)
- Qdrant (local install or Docker) — see [qdrant.tech](https://qdrant.tech)
- A **Mistral AI API key** — get one at [console.mistral.ai](https://console.mistral.ai)
- Docker & Docker Compose (optional, for containerized setup)

---

## Environment Variables

### Backend (`backend/.env`, copy from `backend/.env.example`)

| Variable | Description | Default |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | `development` \| `production` | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/cineverse_ai` |
| `JWT_SECRET` | Secret used to sign JWTs — **change in production** | — |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `MISTRAL_API_KEY` | Your Mistral AI API key | — |
| `MISTRAL_EMBED_MODEL` | Embedding model name | `mistral-embed` |
| `MISTRAL_CHAT_MODEL` | Chat model name | `mistral-large-latest` |
| `MISTRAL_BASE_URL` | Mistral API base URL | `https://api.mistral.ai/v1` |
| `QDRANT_URL` | Qdrant REST URL | `http://localhost:6333` |
| `QDRANT_API_KEY` | Qdrant API key (if using Qdrant Cloud) | (empty) |
| `QDRANT_COLLECTION` | Collection name | `cineverse_media` |
| `CLIENT_URL` | Frontend origin, for CORS | `http://localhost:5173` |
| `RAG_TOP_K` | Number of items retrieved per query | `8` |

### Frontend (`frontend/.env`, copy from `frontend/.env.example`)

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |

---

## Running Locally (without Docker)

### 1. Clone and install dependencies

```bash
git clone <your-repo-url> cineverse-ai
cd cineverse-ai

# Backend
cd backend
cp .env.example .env    # then edit .env with your real values
npm install

# Frontend
cd ../frontend
cp .env.example .env
npm install
```

### 2. Start MongoDB and Qdrant

If you have them installed locally:

```bash
mongod --dbpath /path/to/your/db

# In another terminal
qdrant   # or run the Qdrant binary/service you installed
```

Or run them individually with Docker, without the rest of the stack:

```bash
docker run -d -p 27017:27017 --name cineverse-mongo mongo:7
docker run -d -p 6333:6333 -p 6334:6334 --name cineverse-qdrant qdrant/qdrant:latest
```

### 3. Seed the vector database

From the `backend/` folder (with `.env` configured and Mongo/Qdrant running):

```bash
npm run seed
```

This script:
1. Reads `backend/data/media.json`
2. Builds an embedding-optimized text blob per item (title, genres, keywords, overview, etc.)
3. Calls the Mistral Embeddings API in batches
4. Recreates the Qdrant collection with proper payload indexes
5. Upserts all vectors + metadata into Qdrant

You should see output like:

```
[seed] Loaded 21 media items from media.json
[seed] Recreating Qdrant collection...
[seed] Generating embeddings for batch (16 items)...
[seed] Upserted 16/21 items into Qdrant
[seed] Generating embeddings for batch (5 items)...
[seed] Upserted 21/21 items into Qdrant
[seed] Done. Qdrant collection now contains 21 points.
```

### 4. Run the backend

```bash
cd backend
npm run dev      # nodemon, auto-restarts on change
# or
npm start
```

The API will be available at `http://localhost:5000/api`, with a health check at `http://localhost:5000/api/health`.

### 5. Run the frontend

```bash
cd frontend
npm run dev
```

The app will be available at `http://localhost:5173`.

### 6. Use the app

1. Open `http://localhost:5173`
2. Register a new account
3. Go to **Home**, try one of the example prompts or type your own
4. Watch the response stream in with Markdown formatting and source cards
5. Save favorites, track watch history, and adjust filters (genre/year/rating/runtime/language) or spoiler-free mode from the Chat page

---

## Running with Docker

The root `docker-compose.yml` spins up MongoDB, Qdrant, the backend, and the frontend (served via nginx) together.

### 1. Configure environment

```bash
cp .env.example .env
# edit .env and set MISTRAL_API_KEY at minimum
```

### 2. Build and start everything

```bash
docker compose up --build
```

This starts:

| Service | Container | Port |
|---|---|---|
| MongoDB | `cineverse-mongo` | `27017` |
| Qdrant | `cineverse-qdrant` | `6333` (REST), `6334` (gRPC) |
| Backend API | `cineverse-backend` | `5000` |
| Frontend | `cineverse-frontend` | `5173` (nginx serving the built SPA on port 80 internally) |

### 3. Seed the database inside the container

```bash
docker compose exec backend npm run seed
```

### 4. Open the app

Visit `http://localhost:5173`.

To stop everything:

```bash
docker compose down          # keep volumes (data persists)
docker compose down -v       # also remove volumes (fresh start)
```

---

## Creating the Qdrant Collection & Seeding Embeddings

You don't need to manually create the Qdrant collection — `backend/server.js` calls `ensureCollection()` on startup, which creates it (with a 1024-dim cosine-distance vector config matching `mistral-embed`, plus payload indexes on `type`, `genres`, `year`, `rating`, `runtime`, and `language`) if it doesn't already exist.

To (re)populate it with data, run the seed script described above (`npm run seed` from `backend/`, or `docker compose exec backend npm run seed`). Re-running the seed script is safe — it recreates the collection and re-upserts all items using deterministic UUIDs derived from each item's external id, so nothing is duplicated.

To add your own dataset (e.g. a larger export from TMDB or a custom JSON of anime/series), replace or extend `backend/data/media.json`, keeping the same shape:

```json
{
  "id": "movie-your-slug",
  "title": "Title",
  "type": "movie",
  "year": 2020,
  "genres": ["genre1", "genre2"],
  "overview": "Plot summary...",
  "cast": ["Actor 1", "Actor 2"],
  "director": "Director Name",
  "studio": "Studio Name",
  "runtime": 120,
  "rating": 7.8,
  "language": "English",
  "keywords": ["keyword1", "keyword2"]
}
```

Then re-run `npm run seed`.

---

## API Documentation

Base URL: `http://localhost:5000/api`

All protected routes require an `Authorization: Bearer <token>` header, obtained from `/auth/login` or `/auth/register`.

### Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a new user. Body: `{ name, email, password }` |
| POST | `/auth/login` | Public | Log in. Body: `{ email, password }` |
| GET | `/auth/me` | Private | Get current user profile |
| PUT | `/auth/me` | Private | Update profile. Body: `{ name?, bio?, avatar?, preferences? }` |

### Chats (RAG conversations)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/chats` | Private | List all chats for the logged-in user |
| POST | `/chats` | Private | Create a new chat. Body: `{ title?, filters?, spoilerFreeMode? }` |
| GET | `/chats/:id` | Private | Get a chat with full message history |
| DELETE | `/chats/:id` | Private | Delete a chat |
| POST | `/chats/:id/messages` | Private | Send a message, get a full (non-streamed) RAG answer. Body: `{ content, filters? }` |
| POST | `/chats/:id/messages/stream` | Private | Same as above, but streamed via Server-Sent Events (`event: token`, `event: done`, `event: error`) |

### Search

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/search` | Private | Direct semantic search without persisting a chat. Query params: `q` (required), `genre`, `type`, `yearMin`, `yearMax`, `ratingMin`, `runtimeMax`, `language`, `topK` |

### Favorites

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/favorites` | Private | List the user's favorites |
| POST | `/favorites` | Private | Add a favorite. Body: `{ mediaId, title, type, year?, genres?, poster?, note? }` |
| DELETE | `/favorites/:id` | Private | Remove a favorite |

### Watch History

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/history` | Private | List the user's watch history |
| POST | `/history` | Private | Add/update an entry (upsert by `mediaId`). Body: `{ mediaId, title, type, year?, status?, rating? }` |
| DELETE | `/history/:id` | Private | Remove an entry |

### Health

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Basic health check |

---

## Metadata Filters

All RAG endpoints (`/chats/:id/messages`, `/chats/:id/messages/stream`, `/search`) accept an optional `filters` object / query params, translated into a Qdrant payload filter:

```json
{
  "type": "anime",
  "genre": "psychological",
  "yearMin": 2010,
  "yearMax": 2020,
  "ratingMin": 8,
  "runtimeMax": 30,
  "language": "Japanese"
}
```

These are combined with `must` (AND) semantics in Qdrant, narrowing the semantic search results before they're sent to the LLM.

---

## Deployment Notes

- **Backend**: deploy the `backend/` Docker image to any container platform (Render, Railway, Fly.io, AWS ECS, etc.). Ensure `MONGO_URI` points to a managed MongoDB (e.g. Atlas) and `QDRANT_URL` points to a managed or self-hosted Qdrant instance (Qdrant Cloud is a good option).
- **Frontend**: the `frontend/` Docker image builds a static SPA served by nginx — deployable to any static host or container platform. Set `VITE_API_URL` (build arg) to your deployed backend's public URL.
- **CORS**: set `CLIENT_URL` on the backend to your deployed frontend's origin.
- **Secrets**: never commit real `.env` files. Use your platform's secret manager for `JWT_SECRET`, `MISTRAL_API_KEY`, and `QDRANT_API_KEY`.
- **Scaling embeddings**: for large datasets, increase `BATCH_SIZE` in `seed/seedDatabase.js` cautiously (respecting Mistral API rate limits) or add retry/backoff logic.

---

## Future Improvements

- Pagination and infinite scroll for chat history and favorites
- Real TMDB/Kitsu/AniList API integration for a live, larger catalog instead of the static sample dataset
- Hybrid search (combine keyword/BM25 with vector search) for better recall on exact title matches
- User taste profiles that bias retrieval based on favorites/watch history
- Rate limiting and request throttling middleware
- Unit and integration tests (Jest + Supertest for backend, Vitest + React Testing Library for frontend)
- Multi-language UI (i18n)
- Poster images via a media metadata provider (currently text-only)

---

## License

This project is provided as a reference implementation / starter kit. Adapt and license it as needed for your use case.
