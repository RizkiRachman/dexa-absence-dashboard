# dexa-absence-dashboard

Absence tracking dashboard built with React JS.

## Tech Stack

- React 18 + TypeScript
- Tailwind CSS
- TanStack Query for server state
- React Router for navigation

## Project Rules

### Code

- Functional components only — no class components
- TypeScript strict mode; no `any` types
- Named exports for all components (default exports only for route pages)
- File naming: `ComponentName.tsx`, `useHookName.ts`
- No comments unless the WHY is non-obvious

### State

- Local state with `useState` / `useReducer`
- Server state with TanStack Query
- Global UI state with Context or Zustand (keep minimal)

### Styling

- Tailwind CSS utility classes only — no inline styles
- Mobile-first responsive design

### Git

- Commit messages: imperative mood, under 72 chars (`add`, `fix`, `update`, `remove`)
- One logical change per commit

### Testing

- React Testing Library for component tests
- Test behavior, not implementation details

## Agents

| Agent | When to use |
|-------|-------------|
| `react-expert` | Component work, hooks, state, performance, UI features |
