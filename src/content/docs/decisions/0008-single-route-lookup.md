---
title: "ADR-0008: Single route lookup"
description: How unmatched requests run global middlewares without matching every request twice.
sidebar:
  order: 8
  label: "0008: Single route lookup"
---

<span class="status accepted">Accepted</span> · Recorded 2026-12-03 · Since v0.2.1

## Context

Global middlewares (CORS, recovery, logging) must also run for requests that match no route; otherwise CORS preflights to `POST`-only routes fail with `405`. The first implementation achieved that by asking the mux whether a route existed (`mux.Handler(req)`) **before** dispatching through the mux, so every request was matched twice.

Profiling showed this cost about 25% of the CPU time of a simple request. It was the largest single overhead found in the [optimization work](/aether-docs/performance/case-study/), and it had been introduced by Aether itself.

## Decision

The root router registers a fallback pattern `/` on the mux. In `http.ServeMux`, `/` matches every method and path with the lowest precedence, so it only receives requests no route matched. Matched requests are looked up exactly once.

The fallback runs the root middlewares and then answers:

- `405 Method Not Allowed` with an `Allow` header if the path exists for other methods. Only in this rare case does it probe the mux once per method.
- `404 Not Found` otherwise.

Trailing-slash redirects keep working because `ServeMux` handles them before reaching a catch-all pattern.

## Consequences

- ✅ One route lookup per matched request. Together with the other changes in v0.2.1, plaintext requests went from 520 ns to 248 ns.
- ✅ Same behavior as before for 404, 405, `HEAD` and redirects, covered by tests.
- ❌ Aether now produces the `405` response itself instead of delegating it to `ServeMux`.
- ❌ The pattern `/` without a method is reserved by the framework. User routes always include a method, so they do not conflict.
