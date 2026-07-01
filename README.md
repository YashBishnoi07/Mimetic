# Mimetic — AI Interface Guide

Mimetic is a full-stack web app that lets you create custom AI video personas and talk to them face-to-face. While you speak with your AI guide, you can share your screen — the persona watches it in real time, retrieves relevant documentation for whatever is on screen (RAG), and gives spoken, step-by-step guidance through complex UIs like the AWS Console, Terraform dashboards, or any SaaS tool.

## Features

- **AI Persona Creation** — Define a persona with a name, system prompt, and optional visual avatar (Tavus replica). A built-in AI prompt generator helps you write effective system prompts from a short description.
- **Semantic Avatar Matching** — Search for the right visual look using natural language. Embeddings power a cosine-similarity search across all available Tavus replicas.
- **Live AI Video Guide** — Talk face-to-face with your AI persona via Tavus CVI, powered by a Daily.co WebRTC room. The replica sees and hears you and responds in real time.
- **Real-Time Screen-Aware RAG Guidance** — Share your screen; every 5 seconds a frame is captured, described by GPT-4o Vision, embedded, and matched against your knowledge base. The persona silently updates its context on every cycle and speaks proactively when it detects a meaningful UI state change.
- **Picture-in-Picture Mode** — Pop the replica's video into a floating always-on-top window (Document Picture-in-Picture API) so you can keep watching your guide while switching to the app being guided through.

## Architecture — RAG Vision Pipeline

```
Screen Share track
  │
  ▼ every 5 s
Canvas frame capture (JPEG)
  │
  ▼
GPT-4o Vision → { app, screenState, visibleOptions, likelyUserGoal }
  │
  ▼
text-embedding-3-small → query vector
  │
  ▼
pgvector cosine search (Supabase) → top-k knowledge chunks
  │
  ├──► conversation.append_llm_context  (silent context update, every cycle)
  │
  └──► conversation.respond             (replica speaks aloud, only on state change
                                         + replica is not already speaking)
```

All vision, embedding, and retrieval work happens server-side in `app/api/screen-analysis/route.ts`. The browser only sends the JPEG frame and receives the context block, then uses `@daily-co/daily-js` `sendAppMessage` to push it into the live Tavus CVI conversation.

## Prerequisites

- **Node.js** 18+
- A **Supabase** project with the `pgvector` extension enabled
- A **Tavus** account with an API key (CVI access required)
- An **OpenAI** API key with access to `gpt-4o` and `text-embedding-3-small`
- A Chromium-based browser (Chrome 116+) for Document Picture-in-Picture support

## Setup

### 1. Clone and install

```bash
git clone <repo-url> mimetic
cd mimetic
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in your keys in `.env.local`:

```
OPENAI_API_KEY=sk-...
TAVUS_API_KEY=...
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

### 3. Run the Supabase migration

In your Supabase project's **SQL Editor**, run the contents of:

```
supabase/migrations/0001_init.sql
```

This creates the `personas`, `replicas`, and `knowledge_documents` tables, IVFFlat indexes, and the `match_replicas` / `match_documents` RPC functions.

### 4. Seed replicas

Fetches all available Tavus stock replicas, embeds their descriptions, and inserts them into Supabase so replica search works:

```bash
npx tsx scripts/seed-replicas.ts
```

### 5. (Optional) Seed your knowledge base

Point at a directory of `.md` or `.txt` documentation files and assign them a namespace:

```bash
npx tsx scripts/seed-knowledge-base.ts --dir ./docs/aws --namespace aws-console
```

The namespace should match the `doc_namespace` of the personas that will use it (defaults to `general` if not set).

### 6. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Adding Your Own Knowledge Base

To guide users through a new domain (e.g., the GCP Console, Kubernetes dashboards, Figma):

1. Create a folder of `.md` or `.txt` files documenting that tool.
2. Run the seed script with a new namespace:
   ```bash
   npx tsx scripts/seed-knowledge-base.ts --dir ./docs/gcp --namespace gcp-console
   ```
3. When creating a persona, the `doc_namespace` field in the database defaults to `general`. To point a persona at your new namespace, update its row in Supabase:
   ```sql
   UPDATE personas SET doc_namespace = 'gcp-console' WHERE name = 'GCP Guide';
   ```
4. Future personas can be seeded with any namespace and the RAG pipeline will automatically filter to the right knowledge chunks.

## Known Limitations

- **Document Picture-in-Picture** requires Chrome 116+ or another Chromium-based browser. The PiP button is hidden in unsupported browsers.
- **Screen capture** requires a secure context (HTTPS or localhost) and a browser that supports `getDisplayMedia`.
- **IVFFlat indexes** require at least ~100 rows to work efficiently. With fewer rows, Supabase will fall back to a sequential scan (still correct, just slower).
- The `seed-replicas.ts` script uses the `GET /v2/replicas` Tavus endpoint. If Tavus migrates fully to the `/v2/faces` naming, update the fetch URL in the script.
- Conversation start latency is ~2–4 s (Tavus room provisioning). The UI shows a spinner during this window.

## Project Structure

```
app/
  api/            — Next.js Route Handlers (server-only secrets)
  layout.tsx      — Root layout with Inter font
  page.tsx        — Three-column shell: sidebar | video | controls
components/
  conversation/   — ConversationView, ControlsPanel, ScreenCaptureManager, PiP
  persona-modal/  — CreatePersonaModal, ReplicaSearch, PromptGeneratorPopover
  sidebar/        — PersonaList, PersonaCard
  ui/             — Shared Button, Input, Textarea, Modal, Slider, Spinner
lib/
  openai/         — client, embeddings, vision
  supabase/       — browser client, server client
  tavus/          — API wrappers, Daily sendAppMessage helpers
  rag/            — retrieveChunks
scripts/
  seed-replicas.ts
  seed-knowledge-base.ts
supabase/migrations/
  0001_init.sql
types/
  persona.ts  replica.ts  tavus.ts
```

## License

MIT
