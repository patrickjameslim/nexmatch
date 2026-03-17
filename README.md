# Simple Tournament Builder

Visual tournament builder with infinite canvas (React Flow). Built with TanStack Start, Supabase, and Shadcn/UI.

## Requirements

- **Node.js 20+** (22.12+ recommended for TanStack Start)
- npm or pnpm

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── components/       # UI components
│   ├── ui/           # Shadcn components
│   ├── BracketCanvas.tsx
│   └── ...
├── lib/              # Supabase client, etc.
├── routes/           # TanStack Router file-based routes
├── styles/           # Global CSS
└── utils/            # Utilities (cn, seo)
```

## Tech Stack

- **Framework**: TanStack Start (React 19, Vite 7, Nitro)
- **Routing**: TanStack Router
- **Canvas**: React Flow + elkjs
- **UI**: Shadcn/UI + Tailwind CSS
- **State**: Zustand + TanStack Query
- **Backend**: Supabase

## Environment

Copy `.env.example` to `.env` and add your Supabase credentials when ready:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Scripts

- `npm run dev` — Start dev server
- `npm run build` — Build for production
- `npm run preview` — Preview production build
- `npm run start` — Run production server (after build)

## Docs

- [TECHNICAL_SPEC.md](./TECHNICAL_SPEC.md) — Architecture and data model
- [USER_STORY_BACKLOG.md](./USER_STORY_BACKLOG.md) — User stories and acceptance criteria
