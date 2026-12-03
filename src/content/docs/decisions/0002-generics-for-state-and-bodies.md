---
title: "ADR-0002: Generics for state and bodies"
description: Why Context[T] and Post[T, B] use type parameters, and what they cost.
sidebar:
  order: 2
  label: "0002: Generics for state and bodies"
---

<span class="status accepted">Accepted</span> · Recorded 2026-12-03

## Context

Most Go frameworks share data between middleware and handlers through a map of `interface{}` values, and leave body decoding to each handler:

```go
db := c.MustGet("db").(*sql.DB) // typo or wrong type: panic at runtime

var u CreateUser
if err := c.ShouldBindJSON(&u); err != nil { // repeated in every handler
	c.JSON(400, gin.H{"error": "invalid body"})
	return
}
```

Both patterns move errors from compile time to runtime and repeat boilerplate.

## Decision

- The application is generic over its state type: `App[T]`, `Context[T]`, `HandlerFunc[T]`. Handlers read `c.Global.DB`, a typed field.
- `Post`, `Put` and `Patch` take the body type as a parameter, `B`, and pass the decoded value to the handler. Decoding and its error responses (`400`, `413`) are written once in the framework.

```go
aether.Post(r, "/users", func(c *aether.Context[App], body CreateUser) { ... })
```

## Cost

Measured in Aether, median of 6 runs:

| Case | Time |
|---|---|
| `Post[T, B]` with the body decoded by the framework | 1,564 ns ±10% |
| Same route with a manual `Bind` in the handler | 1,535 ns ±4% |
| `c.Global.DB` (typed field) | 1.0 ns |
| Map lookup + type assertion, Gin style | 16.6 ns |

The generic body has the same cost as manual binding (the difference is inside the noise, with identical allocations): the wrapper is built once at registration, and Go compiles a specialized version per struct type. Typed state is about 16 times faster than a map lookup.

## Consequences

- ✅ Wrong field names or types in state access do not compile.
- ✅ Every route rejects bad bodies the same way, with no repeated code.
- ✅ A handler's signature documents what it receives.
- ❌ Routes are package functions (`aether.Get(r, ...)`) instead of methods, because Go has no generic methods.
- ❌ `T` appears in every middleware signature, including third-party ones (`CORSMiddleware[App]`).
- ❌ Only the body is typed today; path, query and header parameters are still strings. Typing them is the goal of v0.3.
