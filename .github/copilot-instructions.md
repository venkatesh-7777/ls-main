# Copilot / AI agent instructions — gg_b

This project is a small Node.js (ESM) Express service that accepts uploaded content, uses Google Generative AI to analyze it, and stores generated study materials in MongoDB.

Key files
- `index.js` — main Express app and HTTP handlers (/register, /login, /upload, /courses, /courses/:id).
- `db.js` — MongoDB connection via Mongoose (uses `process.env.URI`).
- `models/user.js` — User schema (bcrypt password hashing, `comparePassword` method).
- `models/course.js` — Course schema. Important: `json`, `qna`, and `flashCard` are stored as JSON *strings*.

Big picture / data flow
- Client registers/logs in → server issues JWT (signed with `process.env.JWT_SECRET`).
- Upload endpoint (`POST /upload`) expects `Authorization` header with the JWT and a multipart `file` field. Multer uses memory storage.
- `analyzeFile` sends the file (base64 inlineData) to Google Generative AI (`@google/generative-ai`) and expects a JSON response (often wrapped in ```json ``` blocks). The parsed result is saved to `Course.json` (stringified).
- After initial save the server spawns a background async task to call `qna()` and `generateFlashcards()` and then updates the course document with `qna` and `flashCard` (also stored as strings).

Important conventions and patterns for code edits
- ESM modules (import/export). Keep using `import` syntax.
- Async/await + try/catch for route handlers; return 500 on unexpected errors and log errors to console.
- Data fields that contain complex objects are stored as strings in MongoDB: `json`, `qna`, `flashCard`. When reading/writing, convert via `JSON.parse`/`JSON.stringify`.
- Auth middleware reads token from `Authorization` header (raw token string). When editing, preserve this behavior.
- Passwords are hashed in `userSchema.pre('save', ...)` — do not remove that middleware.

AI integration specifics (critical for prompt/response handling)
- The project uses `GoogleGenerativeAI` client and calls `model.startChat()` and `chat.sendMessage()`.
- Generated AI responses are often wrapped in markdown code fences. The helper `parseAIResponse` strips triple-backtick blocks and JSON-parses the content. Maintain or improve this parser if model responses change.
- Expected output shapes (examples from code):
  - `analyzeFile` → `{ courseTitle, courseSummary, chapters: [...] }` (saved as `course.json` string)
  - `qna()` → `{ questions: [...] }` (15 items expected)
  - `generateFlashcards()` → `{ flashcards: [...] }` (20–25 items expected)

Run / dev workflow
- Install: `npm install`
- Required env vars (create `.env`):
  - `URI` — MongoDB connection string
  - `JWT_SECRET` — secret for signing tokens
  - `API_TOKEN` — Google Generative AI API token
  - `PORT` — optional (server listens on `process.env.PORT`)
- Dev: `npm run dev` (uses `nodemon index.js`)

API examples (input/output shapes)
- Register: `POST /register` body { email, password } → { token }
- Login: `POST /login` body { email, password } → { token }
- Upload: `POST /upload` multipart `file` + header `Authorization: <token>` → immediate JSON with `courseId` and saved `course` content. QnA/flashcards update later in background.

Tests & CI
- There are no unit tests in the repo. Keep changes small and test manually via the endpoints. Add tests only after confirming minimal behavior.

When editing or adding new features
- Preserve the string-storage convention for AI outputs or migrate all reads/writes together and update queries that expect strings.
- If modifying AI prompts or models, update `parseAIResponse` to handle possible new wrappers (e.g., different fence markers or additional metadata).
- When adding endpoints that return course content, include `userEmail` only after fetching the user (existing pattern in `/courses` and `/courses/:id`).

Files to review for related changes
- `index.js`, `db.js`, `models/*.js`, and `package.json`.

If something is unclear, ask for:
- sample `.env` (sanitized) showing expected values
- any external contract for AI responses if the model output shape should be enforced

---
If this should be expanded or made stricter (e.g., full linting rules, recommended tests, or more HTTP examples), tell me which areas to elaborate.
