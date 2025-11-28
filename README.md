## Lifespan Planner

Plan family lifepaths, apply lifestyle changes as branching timelines, and annotate major milestones (health, career, family) to compare futures side by side.

### Tech Stack

- Next.js App Router with React 19
- TypeScript + strict typing (`/lib/models.ts`)
- Tailwind CSS (utility-first styling)
- Local storage persistence for the active life plan

### Environment Setup

All runtime configuration lives in `.env.local` and **must** be present—no defaults/fallbacks are baked into the code.

```
NEXT_PUBLIC_LIFE_PLAN_NAME="Pfeffer Family Lifespan Plan"
NEXT_PUBLIC_CURRENT_YEAR=2025
```

Adjust the plan name/current year before starting the dev server.

### Running the App

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to interact with the planner. Timelines auto-update as you add people, lifestyle changes (branches), or milestones.

### Key Paths

- `components/PlannerShell.tsx` – main client shell wiring state, storage, and UI layout
- `components/timeline/*` – horizontal timeline primitives
- `components/forms/*` – forms for people, changes, milestones
- `lib/models.ts` – domain model definitions
- `lib/lifeLogic.ts` – branch + expectancy helpers
- `lib/storage.ts` – localStorage persistence helpers

### Future Ideas

- API-backed persistence
- Drag-to-adjust milestone ages
- Advanced analytics (risk scoring, branch comparisons)
