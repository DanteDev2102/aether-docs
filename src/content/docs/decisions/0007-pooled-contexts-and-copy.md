---
title: "ADR-0007: Pooled contexts and Copy"
description: Why request contexts are reused, and how background work stays safe.
sidebar:
  order: 7
  label: "0007: Pooled contexts and Copy"
---

<span class="status accepted">Accepted</span> · Recorded 2026-12-03 · Since v0.2.0

## Context

Allocating a new `Context`, plus its response writer, for every request creates garbage on the hottest path of the framework. Reusing them through a `sync.Pool` removes that cost, but a pooled object must not be used after it is returned to the pool: a goroutine still holding it would read or write another request's data.

## Alternatives considered

| Option | Trade-off |
|---|---|
| A new `Context` per request | Always safe to keep, but one or more allocations per request |
| **Pool the context and offer an explicit copy** | No allocation on the hot path; background work must use the copy |

## Decision

- Contexts are pooled. The response writer lives inside the pooled `Context`, so a request reuses both.
- When a request ends, the context drops its references (request, response, handlers, state) so that pooled objects do not keep them alive.
- `Context.Copy()` returns a detached copy for goroutines and background work. It keeps the request (with a context that is no longer canceled when the request ends), path parameters, `Global`, the logger and the cache. Writing a response through it fails with `ErrDetachedContext` instead of corrupting another request.

## Consequences

- ✅ Pooling the response writer is part of what brought a plaintext request from 4 allocations to 1 (see the [case study](/aether-docs/performance/case-study/)).
- ✅ Misuse of a copy fails with a clear error rather than a data race.
- ❌ Users must know the rule: do not keep `c` after the handler returns. The same rule exists in Gin, Echo and Fiber.
