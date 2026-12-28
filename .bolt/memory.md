# Project memory

## Product intent & audience

- Task management app with an Android-native mobile look and feel (Vite + React).
- Task creation panel was redesigned from a modal into a persistent bottom toolbar-style panel integrated into the app's bottom area.

## Brand personality & voice

- Minimalist, functional, organized — aims for a native Android component aesthetic.

## Visual design & UX direction

- Bottom task-creation panel: fixed above the system nav bar, 100% width, ~20.6% of screen height (≈1/5 of screen), no borders, rounded corners, or strong shadows.
- Background #FAFAFA (slightly grayed white); three vertical sections:
  1. Large left-aligned text input (light-gray placeholder) with gray arrow submit button at right.
  2. Horizontal config options row: gray icons + text labels, green circular indicator at far right (challenge option).
  3. Five equally spaced controls across full width, each icon-above-label; blue icons, dark typography (category, time, duration, tags, difficulty, color distributed here).
- Generous inner spacing, consistent alignment, clear visual hierarchy; remaining 4/5 of screen reserved for header and task list.
- Text input opens with autofocus active (behavior preserved from the old modal form).
- Editing flow must retain difficulty control and task deletion, per previous modal functionality.

## Decisions, constraints & rationale

- Replaced modal task form with the fixed bottom bar while reusing the existing submit/focus logic to avoid breaking typing flow.
- Panel must never overlap the Android navigation bar.
- Build, lint, and type checks pass after the redesign.

## Open questions & assumptions

- Exact mapping of the five bottom controls (which options live in section 2 vs. section 3) may need user confirmation.
- Behavior of the panel when keyboard opens on mobile devices is unverified.