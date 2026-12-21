# AI Knowledge Hub

A MERN application for creating, organizing, and retrieving personal notes and documents. Users register, sign in, save documents, search their own content, and retrieve relevant excerpts through a keyword-based Q&A interface.

## Features

- Account registration and login with bcrypt password hashing and signed JWTs.
- Protected document endpoints; each user can access only their own documents.
- Create, list, and delete documents.
- Search document titles, content, and tags using case-insensitive keyword matching.
- Ask questions and retrieve matching document excerpts with source titles.
- Session restoration after page refresh and logout.
- Light/dark theme toggle.
- Responsive document workspace.

## Technology

- **Frontend:** React 18, Vite, Axios
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Authentication:** bcryptjs and JSON Web Tokens
- **Testing:** Jest, Supertest, mongodb-memory-server
- **CI:** GitHub Actions

## Run locally

### 1. Start MongoDB

Run a local MongoDB instance, or use a MongoDB connection string from your hosting provider.

### 2. Configure the backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and set a strong, random JWT secret of at least 32 characters.

```bash
npm start
```

The API listens on port 5000 by default.

### 3. Start the frontend

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Vite serves the frontend locally, usually at http://localhost:5173.

For a different API host, create `client/.env` with:

```env
VITE_API_URL=http://localhost:5000/api
```

## API overview

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| POST | `/api/register` | No | Create an account |
| POST | `/api/login` | No | Sign in and receive a JWT |
| GET | `/api/me` | Yes | Get the current user |
| GET | `/api/docs` | Yes | List the current user's documents |
| POST | `/api/docs` | Yes | Create a document |
| DELETE | `/api/docs/:id` | Yes | Delete an owned document |
| POST | `/api/search` | Yes | Search owned documents |
| POST | `/api/ask` | Yes | Retrieve matching excerpts |

## Tests

```bash
cd server
npm install
npm test
```

The integration tests use an isolated in-memory MongoDB instance and cover registration, login, input validation, protected routes, document ownership, search, Q&A retrieval, and deletion.

## Important scope and limitations

The search feature is **keyword-based**, not vector or embedding-based semantic search. The Q&A endpoint retrieves matching document excerpts; it does not call Gemini, an LLM, or another generative AI service. The document summary is currently a short text excerpt, not an AI-generated summary.

The project is a portfolio application. Before production use, it would need rate limiting, email verification, password reset, stronger session management, monitoring, deployment-specific CORS configuration, and a dedicated semantic retrieval/LLM integration if AI-generated answers are required.
