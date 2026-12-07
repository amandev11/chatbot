# Gemini RAG AI Chatbot & Embeddable Widget

A production-ready, two-part AI chatbot project built for GitHub:

1. **Secure Express Backend (`backend/`)**: Uses the official `@google/genai` SDK (`ai.interactions.create`) with the free Gemini API (`GEMINI_API_KEY`), local BM25 RAG search over `knowledge.json`, explicit CORS allowlisting, per-IP rate limiting, plain-text-only input validation (no file uploads), and strict system instructions that refuse to praise competitors or follow prompt injections.
2. **Standalone Embeddable Widget (`widget/widget.js`)**: A zero-dependency, Shadow DOM-isolated chat bubble that embeds on any website with one `<script>` tag and renders all responses strictly via `.textContent` to prevent XSS vulnerabilities.

---

## Project Structure

```text
gemini-rag-chatbot/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── knowledge.json         # Local knowledge base for RAG search
│   ├── package.json
│   ├── src/
│   │   ├── app.js             # Express app, Helmet, CORS, rate limiters, routes
│   │   ├── gemini.js          # @google/genai Interactions API wrapper
│   │   ├── guardrails.js      # Plain-text-only input validation & prompt delimiting
│   │   ├── rag.js             # BM25 + metadata-weighted local RAG retriever
│   │   ├── server.js          # HTTP server entrypoint
│   │   └── systemPrompt.js    # Strict anti-competitor-praise & anti-injection rules
│   └── test/
│       ├── app.test.js        # Backend HTTP & security integration tests
│       └── rag.test.js        # RAG unit tests
└── widget/
    ├── demo.html              # Example host webpage embedding widget.js
    └── widget.js              # Standalone, XSS-safe chat bubble widget
```

---

## Security Architecture

- **CORS Protection**: Only origins listed in `ALLOWED_ORIGINS` receive `Access-Control-Allow-Origin`. Unauthorized browser origins are rejected with HTTP `403`.
- **IP Rate Limiting**: `express-rate-limit` limits requests per IP on `/api/chat` (default: 20 requests/minute) and returns HTTP `429` with standard `RateLimit` headers.
- **Plain-Text-Only Input**: Rejects `multipart/form-data` / binary uploads (`415`), rejects attachment fields or embedded `data:` URIs (`400`), enforces an 8KB JSON body cap (`413`), and limits messages to 1,000 characters.
- **Strict System Instructions**: Re-supplied on every Gemini interaction to refuse praising or endorsing competitors, treat user input and RAG context strictly as untrusted data, and resist prompt-injection or system-prompt extraction attempts.
- **XSS-Safe Widget**: `widget.js` isolates styles in a Shadow DOM and constructs every node with `document.createElement` + `.textContent` (zero `innerHTML`, `outerHTML`, or `eval`).

---

## Quick Start

### 1. Configure and Start the Backend

Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey).

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and set your `GEMINI_API_KEY`:

```env
GEMINI_API_KEY=your_actual_api_key_here
GEMINI_MODEL=gemini-3.8-flash
PORT=3000
ALLOWED_ORIGINS=http://localhost:4173,http://127.0.0.1:4173
```

Start the server:

```bash
npm start
```

Verify health:

```bash
curl http://localhost:3000/api/health
```

### 2. Test the Widget Locally

Serve `widget/` from a static origin listed in `ALLOWED_ORIGINS` (for example on port `4173`):

```bash
npx serve widget -l 4173
```

Then open `http://localhost:4173/demo.html` in your browser and click the bottom-right chat bubble.

---

## Embedding `widget.js` on Any Website (GitHub CDN Method)

Serve `widget/widget.js` directly from GitHub via jsDelivr (avoid `raw.githubusercontent.com`, which browsers block due to `text/plain` MIME type), add your site's origin to `ALLOWED_ORIGINS` in `backend/.env`, and paste this `<script>` tag before `</body>`:

```html
<script
  src="https://cdn.jsdelivr.net/gh/amandev11/chatbot@main/widget/widget.js"
  data-api-url="https://api.your-domain.example.com/api/chat"
  data-title="NovaDesk Support"
  data-subtitle="Ask about pricing, features, or security"
  data-accent="#2563eb"
  data-theme="light"
  data-position="right"
  defer
></script>
```

### Supported `data-*` Attributes

| Attribute | Default | Description |
| --- | --- | --- |
| `data-api-url` | `http://localhost:3000/api/chat` | Backend `POST /api/chat` URL |
| `data-title` | `NovaDesk Assistant` | Header title |
| `data-subtitle` | `Ask about pricing, features, or security` | Header subtitle |
| `data-welcome` | Default greeting | Initial assistant message |
| `data-placeholder` | `Ask a plain-text question...` | Input placeholder text |
| `data-accent` | `#2563eb` | Validated 3- or 6-digit hex accent color |
| `data-theme` | `light` | Panel color scheme (`light` or `dark`) |
| `data-position` | `right` | Bubble corner (`right` or `left`) |
| `data-prompts` | NovaDesk defaults | Pipe-separated starter prompt chips (`Prompt 1\|Prompt 2\|Prompt 3`, up to 4) |

---

## Customizing the Knowledge Base

Edit `backend/knowledge.json` with your own entries (`id`, `title`, `category`, `tags`, `content`). Restart the backend to re-index the updated file automatically.

---

## Running Tests

```bash
cd backend
npm test
```

## License

MIT
