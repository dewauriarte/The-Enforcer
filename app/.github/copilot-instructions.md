# Copilot Instructions — The Enforcer

## Project Overview

"The Enforcer" is a military-style language learning platform (DLI/FSI methodology) built with Next.js 16, Firebase, and Google Gemini AI. It progresses users from A0 to C2 CEFR levels through structured curriculum with three session modes: **ACQUIRE** (passive input), **FORGE** (active drilling), and **PERFORM** (production under pressure). Multi-language courses are supported (English is the default; French and German are planned).

## Build, Test, and Lint

```bash
npm run dev          # Start dev server (localhost:3000)
npm run build        # Production build
npm run lint         # ESLint (flat config)
npx tsc --noEmit     # Type-check without emitting
```

No test runner is configured. The `test/` and `testsprite_tests/` directories contain external test data (Python-based Testsprite), not an integrated test suite.

## Architecture

### Routing & Provider Composition

Next.js App Router with three main route groups. Each layout acts as an auth/role guard:

- **`/admin/*`** — `COMMANDER`-only. Layout checks `appUser.role` and shows "ACCESS DENIED" for non-admins. Wraps children in `AdminCourseProvider`.
- **`/(dashboard)/*`** — Authenticated users. Layout redirects unauthenticated users to `/`.
- **`/[courseId]/*`** — Course-specific learner routes. Wraps children in `CourseProvider` and `RecruitCourseProvider`.

Provider chain from root: `AuthProvider` → route-group layout guard → route-specific context providers.

### Two Roles

- **`RECRUIT`** — Learner. Default role on sign-up.
- **`COMMANDER`** — Admin. Full CRUD access to curriculum, users, and settings.

### Firebase (Client + Admin)

- **Client SDK** (`src/lib/firebase/config.ts`): Singleton via `getApps()` check. Uses `initializeFirestore()` with `experimentalAutoDetectLongPolling` and `persistentLocalCache` with multi-tab manager. Exports `auth`, `db`, `storage`, `googleProvider`.
- **Admin SDK** (`src/lib/firebase/admin-server.ts`): Server-only. Loads service account from `FIREBASE_SERVICE_ACCOUNT_JSON` or `FIREBASE_SERVICE_ACCOUNT_BASE64` env vars. Exports `getAdminApp()`, `adminAuth()`, `adminDb()`.
- **Barrel exports** (`src/lib/firebase/index.ts`): ~50+ functions grouped by domain — sessions, progress, content, courses, migration. Naming: verb-first (`get`, `record`, `update`, `increment`, `add`) + entity noun.

### AI Integration (Gemini)

- `src/lib/ai/gemini.ts` — AI client with settings cached from Firestore (`settings/ai` doc, 5-minute TTL), falling back to `GEMINI_API_KEY`. Default model: `gemini-2.5-flash`, fallback: `gemini-2.0-flash`, pro: `gemini-2.5-pro`.
- `src/lib/ai/prompts.ts` — Military-grade CEFR/ILR rubrics. Assessment outputs structured JSON with scores, error arrays (severity 1–5), drillCommand, and verdict.

**AI API route pattern** (all routes under `src/app/api/ai/`):
1. Parse request body, validate required fields
2. Fetch API key from Firebase settings via `getAISettings()`
3. Build prompt with system instructions + context + user input
4. Call `model.generateContent(prompt)`
5. Clean response: strip markdown fences (`text.replace(/```json\n?|\n?```/g, '')`)
6. `JSON.parse()` with fallback on error
7. Return `NextResponse.json()`

### State Management

- **Auth**: `AuthProvider` context (`src/lib/firebase/auth.tsx`) — provides `user` (Firebase), `appUser` (Firestore doc with role, progress, stats), `loading`, `signInWithGoogle`, `signOut`. Auto-creates user doc on first login (role: RECRUIT).
- **Course Contexts**: `CourseProvider` (per-route course data), `RecruitCourseProvider` (learner's active course, Firebase-synced), `AdminCourseProvider` (admin's selected course filter, localStorage-backed).
- **Zustand**: Available via `src/stores/` (currently minimal).

### Content Hierarchy & Types

Curriculum: **Course → Volume → Chapter → Lesson**. Each entity has `courseId`, `ContentStatus` (`draft` | `published` | `archived`), and soft-delete fields (`isDeleted`, `deletedAt`, `purgeAt`). Volumes map to CEFR levels (0–6). Lessons link to Drills, Quizzes, and Resources by ID arrays.

Core types live in `src/types/`:
- `UserRole`: `'RECRUIT' | 'COMMANDER'`
- `CEFRLevel`: `'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'`
- `SessionMode`: `'ACQUIRE' | 'FORGE' | 'PERFORM'`
- `ContentStatus`: `'draft' | 'published' | 'archived'`
- `ForgeActivityType`: 18+ drill types including military FSI drills (`speed_drill`, `pattern_drill`, `transformation_drill`, `backward_buildup`, etc.)
- `AssignableContentType`: `'quiz' | 'drill' | 'resource' | 'media' | 'perform_task'`
- `DisplayPhase`: `'before' | 'during' | 'after'` — controls when assigned content appears relative to lessons

Content supports **book-style pagination** — the `ContentPage` type divides long content into sequential pages with scroll-to-bottom + time-spent validation for progression.

## Key Conventions

### Path Alias

`@/*` maps to `./src/*` (configured in `tsconfig.json`).

### UI Components

shadcn/ui (new-york style) with Radix primitives. Components live in `src/components/ui/`. Use `npx shadcn@latest add <component>` to add new ones. Icon library: `lucide-react`.

### Component Patterns

- Nearly all components are client components (`'use client'` directive) due to heavy interactivity.
- File naming: **kebab-case** (`quiz-builder.tsx`, `sortable-resource-row.tsx`).
- Forms use manual `useState` — no react-hook-form in components (though it's a dependency).
- Drag-and-drop in admin features uses `@dnd-kit` (`useSortable`, `DndContext`). Helper: `src/lib/dnd.ts`.
- Data tables use `@tanstack/react-table`.
- Class merging: `cn()` from `@/lib/utils` (clsx + tailwind-merge).
- Rich text editing: TipTap with extensions (tables, images, code blocks, task lists, markdown).

### Styling

Tailwind CSS v4 with OKLCh CSS variables for theming. Dark mode is hardcoded (`<html className="dark">`). Military/cyberpunk aesthetic:
- Primary/accent: `#00f3ff` (cyan)
- Danger: `#ff0033`
- Success: `#00ff41`
- Background: deep black (`oklch(0.1 0 0)`)

### Firestore Conventions

- Collections use snake_case: `user_progress`, `drill_attempts`, `srs_cards`, `error_bank`, `input_hours`.
- All user-owned documents must include `userId` field and enforce ownership in security rules.
- Admin-only collections (volumes, chapters, lessons, drills, quizzes, resources, achievements, gates) are publicly readable but write-restricted to `COMMANDER`.

### API Route Auth Patterns

Two distinct auth patterns:
- **Admin routes** (`src/app/api/admin/*`): Use `requireCommander(request)` from `src/lib/api/require-commander.ts` — verifies JWT token and ensures `COMMANDER` role. Uses `adminDb()` for Firestore access.
- **User-facing routes** (`src/app/api/ai/*`, `src/app/api/feedback/*`): Validate Bearer token individually or accept unauthenticated requests with field validation.

All routes return `NextResponse.json({ ... }, { status })` with try-catch error handling.

### ESLint

Flat config (`eslint.config.mjs`) extending `next/core-web-vitals` and `next/typescript`. Disabled rules: `@typescript-eslint/no-explicit-any`, `react/no-unescaped-entities`, `react/jsx-no-comment-textnodes`, `prefer-const`, `react-hooks/purity`, `react-hooks/immutability`, `react-hooks/set-state-in-effect`.

### Environment Variables

Required env vars are documented in `env-template.txt`. Key groups:
- `NEXT_PUBLIC_FIREBASE_*` — Client-side Firebase config
- `FIREBASE_SERVICE_ACCOUNT_JSON` or `FIREBASE_SERVICE_ACCOUNT_BASE64` — Server-side admin SDK
- `GEMINI_API_KEY` — AI features fallback
