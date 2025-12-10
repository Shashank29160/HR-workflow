# FlowForge HR Workflow Designer

Visual, drag-and-drop tool for modeling HR workflows (onboarding, approvals, task routing, automations) with live simulation, multi-page canvases, and configurable nodes.

## Overview
- Build workflows by dragging nodes onto the canvas and connecting them.
- Configure each node via the detail panel (labels, rules, automation params).
- Simulate flows step-by-step with animated progress and speed control.
- Manage multiple workflow pages and navigate back/forward through page history.
- Responsive UI with zoom, mini-map, fit-to-view, and keyboard-friendly interactions.

## Architecture
- **Frontend**: React + TypeScript (Vite).
- **State**: Zustand store in `src/store/workflowStore.ts` manages nodes/edges, simulation, canvas mode, and multi-page history.
- **Canvas**: `@xyflow/react` for graph rendering; custom nodes in `src/components/workflow/nodes`.
- **UI Kit**: shadcn/ui components in `src/components/ui`; Tailwind for styling (`src/index.css`, `tailwind.config.ts`).
- **Pages & Routing**: `src/App.tsx` wires routes; `src/pages/Index.tsx` hosts the workflow experience.
- **Types & Services**: Shared types in `src/types`; mock/service helpers in `src/services`.

## Getting Started
```sh
npm install
npm run dev
# open http://localhost:5173
```

## Usage
- **Add nodes**: Drag from the left sidebar onto the canvas.
- **Connect**: Drag from a node handle to another to create edges.
- **Configure**: Select a node to open the config panel and adjust properties.
- **Simulate**: Click “Simulate” on the toolbar; watch progress and elapsed time; pause, step, or reset.
- **Pages**: Use the sidebar controls to add/switch/delete pages and navigate back/forward through page history.

## Project Structure
- `src/components/workflow` — Canvas, toolbar, simulation controls, node palette, config panel, custom nodes.
- `src/store` — Zustand store for workflow graph, simulation, canvas state, and page history.
- `src/components/ui` — Reusable UI primitives (buttons, dialogs, sliders, etc.).
- `src/pages` — Top-level routed pages.
- `src/services` — Mock APIs and helpers.
- `src/types` — Shared TypeScript types.
- `public` — Static assets (favicons, placeholders, robots).

## Scripts
- `npm run dev` — start the dev server.
- `npm run build` — production build.
- `npm run preview` — preview the production build.
- `npm run lint` — run ESLint.
