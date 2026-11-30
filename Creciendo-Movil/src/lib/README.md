# `src/lib` Boundary

This directory owns shared technical infrastructure, typed backend transport clients (`agent-trujillo`), secure storage helpers, and pure utilities.

## Guidelines

- Transport handles network cancellation, request idempotency, error mapping, and child context headers.
- Storage uses secure Expo storage mechanisms for sensitive tokens and local draft caches.
- Logic is pure, deterministic, and testable without UI dependencies.
