# `src/modules` Boundary

This directory owns domain and feature modules (e.g. auth, onboarding, child dashboard, anthropometry, immunization, medication).

## Allowed Imports

- `src/ui`: Creciendo UI primitives and native controls
- `src/lib`: Typed backend transport, storage, and utility helpers
- `src/config`: App and runtime configuration constants
- `src/types`: Shared domain interfaces and types

## Prohibited Imports

- Direct Supabase DB or external network calls bypassing `src/lib` transport contracts
- Web DOM, CSS modules, or `react-dom` primitives
