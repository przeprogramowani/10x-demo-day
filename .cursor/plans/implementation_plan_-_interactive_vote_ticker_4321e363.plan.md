---
name: Implementation Plan - Interactive Vote Ticker
overview: Create an interactive vote counting dashboard using React, Framer Motion (for animations), and PapaParse (for CSV handling). The app will visualize project rankings changing in real-time as votes are tallied.
todos:
  - id: install-deps
    content: Install dependencies (papaparse, framer-motion, lucide-react, clsx, tailwind-merge)
    status: completed
  - id: create-component
    content: Create VoteTicker component structure and CSV parsing logic
    status: completed
    dependencies:
      - install-deps
  - id: implement-logic
    content: Implement validation rules (unique respondent, unique ranks) and scoring logic
    status: completed
    dependencies:
      - create-component
  - id: add-animations
    content: Add Framer Motion animations for the leaderboard
    status: completed
    dependencies:
      - implement-logic
  - id: integrate-page
    content: Integrate VoteTicker into index.astro and style the page
    status: completed
    dependencies:
      - add-animations
---

# Implementation Plan - Interactive Vote Ticker

This plan builds a client-side React application within Astro to parse, validate, and visualize vote counting with a smooth "race" animation.

## 1. Dependencies

Install necessary libraries for CSV parsing, animations, and icons.

- `papaparse`: Robust CSV parsing.
- `framer-motion`: For smooth layout animations (reordering lists).
- `lucide-react`: For UI icons.
- `clsx`, `tailwind-merge`: For clean styling logic.

## 2. Components

### `src/components/VoteTicker.tsx`

The core component containing the logic and UI.

**State Management:**

- `projects`: Array of objects `{ name: string, score: number, rank: number }` (initialized from `src/PROJECTS.ts`).
- `votes`: Array of parsed and validated vote objects.
- `processing`: Boolean to track if counting is in progress.
- `currentVoteIndex`: Integer tracking the animation progress.

**Key Functions:**

- `handleFileUpload(file)`:
- Parse CSV using `papaparse`.
- Sort by "Submitted at" (to correctly handle "skip further votes" rule).
- **Validation Rule 1**: Set of seen `Respondent ID`s. Filter duplicates.
- **Validation Rule 2**: Check if a row has duplicate project names in columns 1, 2, 3.
- Store validated votes in state.
- `processNextVote()`:
- Take the next vote.
- Update scores (+10, +5, +2).
- Re-sort project list based on new scores.
- Trigger next step (using `useEffect` or `setInterval`).

**UI Structure:**

- **Header**: File upload area (drag & drop or click).
- **Controls**: Big bold "POLICZ GŁOSY" button.
- **Leaderboard**:
- List of projects rendered with `framer-motion`'s `<motion.li layout>`.
- Each row shows: Rank, Project Name, Total Score, and a visual progress bar.
- Smooth transitions when items swap places.

## 3. Integration

### `src/pages/index.astro`

- Import `VoteTicker`.
- Render it with `client:only="react"` (since it relies heavily on browser APIs and interaction).
- Apply global styles if needed.

## 4. Visuals & Styling

- Use Tailwind for layout (centered container, nice typography).
- Use a "Ticker" / "Leaderboard" aesthetic (cards, clear numbers).
- Highlight the "active" project receiving points if possible, or just the movement.

## Implementation Steps

1. Install dependencies.
2. Create `VoteTicker` component with CSV parsing and validation logic.
3. Implement the scoring and animation loop.
4. Integrate into the Astro page.