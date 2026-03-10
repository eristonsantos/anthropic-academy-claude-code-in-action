# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Setup (first time)
npm run setup          # install deps, generate Prisma client, run migrations

# Development
npm run dev            # start dev server with Turbopack

# Testing
npm test               # run Vitest tests
npm test -- --run src/path/to/file.test.ts  # run a single test file

# Linting
npm run lint

# Database
npm run db:reset       # reset and re-migrate the database

# Production
npm run build && npm start
```

## Environment

- Copy `.env` and set `ANTHROPIC_API_KEY` for real AI generation; without it the app uses a `MockLanguageModel` that generates realistic React components for demo/dev.
- Database is SQLite at `prisma/dev.db`.

## Architecture

**UIGen** is a Next.js 15 App Router app that lets users describe React components in a chat interface and see them rendered live in an iframe preview.

### Core Data Flow

1. User sends a chat message → `/api/chat/route.ts` streams a response via Vercel AI SDK
2. Claude uses two tools: `str_replace_editor` (file create/edit) and `file_manager` (file/folder ops)
3. Tool calls update the virtual in-memory `VirtualFileSystem`
4. The file system serializes each file to JS via Babel (`lib/transform/jsx-transformer.ts`), builds an import map pointing at esm.sh CDN, and injects everything into an `<iframe>` for preview

### Key Modules

| Path | Purpose |
|---|---|
| `src/app/api/chat/route.ts` | Streaming chat endpoint; assembles system prompt + tools + calls AI |
| `src/lib/provider.ts` | Returns Anthropic model or MockLanguageModel based on `ANTHROPIC_API_KEY` |
| `src/lib/file-system.ts` | `VirtualFileSystem` class — in-memory file tree, serializable to JSON |
| `src/lib/transform/jsx-transformer.ts` | Babel standalone transforms JSX/TSX → JS; builds import maps; generates Tailwind bundle |
| `src/lib/tools/str-replace.ts` | AI tool: view/create/str_replace/insert on virtual files |
| `src/lib/tools/file-manager.ts` | AI tool: mkdir/rm/mv/ls on virtual files |
| `src/lib/prompts/generation.tsx` | System prompt sent to Claude for component generation |
| `src/lib/contexts/file-system-context.tsx` | React context wrapping `VirtualFileSystem` |
| `src/lib/contexts/chat-context.tsx` | React context for chat state; uses Vercel AI SDK `useChat()` |
| `src/lib/auth.ts` | JWT session management (HTTP-only cookies, `jose`) |
| `src/actions/` | Next.js server actions for auth and project CRUD |
| `src/middleware.ts` | Route protection; verifies JWT before project pages |

### UI Layout

`main-content.tsx` renders a resizable split pane:
- **Left (35%):** `ChatInterface` — message list + input, renders AI tool calls inline
- **Right (65%):** Toggle between **Preview** (iframe) and **Code** (`FileTree` + Monaco `CodeEditor`)

### Auth & Persistence

- JWT in HTTP-only cookie; verified server-side per request
- Authenticated users: projects saved in SQLite via Prisma (`Project` model stores serialized messages + file system JSON)
- Anonymous users: ephemeral in-memory only; tracked in `lib/anon-work-tracker.ts`

### Database Schema (Prisma + SQLite)

Schema is defined in `prisma/schema.prisma` — always reference it when working with database models. Key models:

- `User`: id, email, password (hashed), createdAt/updatedAt
- `Project`: id, name, userId (optional — null for anonymous), messages (JSON string), data (JSON string), createdAt/updatedAt

### Testing Setup

- Vitest + jsdom + `@testing-library/react`
- Tests live in `__tests__/` subdirectories next to source
- Path alias `@/*` maps to `src/*`
