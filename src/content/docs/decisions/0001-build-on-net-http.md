---
title: "ADR-0001: Build on net/http"
description: Why Aether uses the standard library's HTTP server and router instead of fasthttp or a custom router.
sidebar:
  order: 1
  label: "0001: Build on net/http"
---

<span class="status accepted">Accepted</span> · Recorded 2026-12-03

## Context

A Go web framework has to choose its foundation:

- **`net/http`**, the standard library server, which the whole Go ecosystem targets.
- **`fasthttp`**, a separate server that reuses memory aggressively and is much faster, but has its own request and response types.
- **A custom router** (usually a radix tree) on top of `net/http`, as Gin and Echo do.

Since Go 1.22, `http.ServeMux` supports methods and path parameters (`GET /users/{id}`), which removed the main reason to write a custom router.

## Decision

Aether is built on `net/http` and routes with `http.ServeMux`. Every route is a standard `http.Handler`.

## Alternatives considered

| Option | Why not |
|---|---|
| `fasthttp` | 40–70% more throughput in our [load tests](/aether-docs/performance/results/), but incompatible with standard middlewares, `httptest`, `context` handling and HTTP/2. It would make Aether a separate ecosystem. |
| Custom radix-tree router | `ServeMux` accounts for roughly 20% of the cost of a trivial request, so a custom router could save about 60–80 ns per request. That is invisible next to a 1 ms database query, and a router is delicate code to maintain. It would also break `Request.PathValue`, host patterns and `{$}`. |

## Consequences

- ✅ Standard middlewares work through `WrapMiddleware`. Handlers are tested with `httptest`. HTTP/2, TLS and `context` cancellation come from the standard library.
- ✅ Routing behavior is the documented standard behavior, not something users have to learn.
- ✅ Security fixes in `net/http` reach Aether by upgrading Go.
- ❌ Aether cannot match `fasthttp`-based frameworks in raw throughput.
- ❌ `ServeMux` rules apply as they are, including surprises such as `/` matching every path, which the docs have to explain.
