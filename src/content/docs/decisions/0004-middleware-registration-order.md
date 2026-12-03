---
title: "ADR-0004: Middleware registration order"
description: Why Router.Use panics after routes or groups have been registered.
sidebar:
  order: 4
  label: "0004: Middleware registration order"
---

<span class="status accepted">Accepted</span> · Recorded 2026-12-03 · Since v0.2.0

## Context

A route's middleware chain is built when the route is registered, and a group copies its parent's middlewares when it is created. Before this decision, a `Use` call after `Get` or `NewGroup` was **silently ignored** for the routes that already existed, while requests matching no route (404/405) did pick it up. A middleware such as authentication could quietly fail to apply to some routes.

## Alternatives considered

| Option | Used by | Trade-off |
|---|---|---|
| Keep it and document it | Gin | Simple, but the failure mode is silent and security-relevant |
| Apply `Use` to every route regardless of order | Echo | Convenient, but the chain must be resolved lazily or per request, and the order of middlewares becomes harder to reason about |
| **Panic when `Use` is called too late** | chi | Explicit and impossible to miss; code must be ordered |

## Decision

`Router.Use` panics if the router already has routes or groups created from it. The message names the router and explains the fix. A group can still receive `Use` calls until its own first route is registered.

```go
r.Use(cors)                       // ok
api := aether.NewGroup("/api", r)
api.Use(auth)                     // ok: api has no routes yet
aether.Get(api, "/users", list)
r.Use(other)                      // panics at startup
```

## Consequences

- ✅ A middleware can never silently miss a route; mistakes surface at startup, not in production.
- ✅ Chains stay precomputed at registration, with no per-request cost.
- ✅ Requests that match no route see the same middlewares as every route.
- ❌ Setup code must call `Use` first. Programs that relied on the old behavior panic until they are reordered.
