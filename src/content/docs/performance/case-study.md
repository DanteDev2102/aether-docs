---
title: "Case study: profiling Aether"
description: How a benchmark against five frameworks exposed Aether's overhead, and how profiling halved it.
sidebar:
  order: 2
---

This is the story of Aether's first performance pass: what the benchmarks showed, what the profiler found, and what changed.

## 1. The starting point

The first comparison put Aether **last or second to last in every scenario**:

| Scenario | Aether | net/http | Aether vs. net/http |
|---|---:|---:|---:|
| Plaintext | 520 ns · 4 allocs | 179 ns | 2.9× slower |
| Param + JSON | 758 ns · 6 allocs | 409 ns | 1.9× slower |
| JSON binding | 2,080 ns · 18 allocs | 1,450 ns | 1.4× slower |
| 5 middlewares | 456 ns · 4 allocs | 76 ns | 6.0× slower |

Under HTTP load it reached only 70–75% of plain `net/http` throughput. That was surprising for a framework built directly on `net/http`.

## 2. What the profiler found

CPU and memory profiles of the plaintext and JSON scenarios pointed to six causes:

| Cause | Share | Notes |
|---|---|---|
| **Every request was matched twice** | ~25% of CPU | Introduced by Aether itself, when global middlewares were made to run on unmatched routes |
| `MaxBytesReader` allocated on every request, even `GET` without a body | ~50% of bytes allocated | |
| The response writer was allocated per request | ~25% of bytes allocated | |
| `Content-Type` values allocated a new slice per response | 1 allocation | |
| `String` converted its text to `[]byte` | 1 allocation | |
| JSON binding read the whole body into memory before decoding | +4 allocations on `POST` | |

The first item is worth dwelling on. An earlier change fixed a real bug (CORS preflights failing with `405`) by checking whether a route existed before dispatching. It was correct and tested, but it doubled the routing cost of **every** request. Only a benchmark against other frameworks made the cost visible.

## 3. The changes

1. **A fallback route instead of a second lookup.** A lowest-precedence `/` pattern handles unmatched requests, so matched requests are looked up once ([ADR-0008](/aether-docs/decisions/0008-single-route-lookup/)).
2. **No body limiter without a body.** `MaxBytesReader` is applied only when the request has a body.
3. **The response writer lives in the pooled context** ([ADR-0007](/aether-docs/decisions/0007-pooled-contexts-and-copy/)).
4. **Shared `Content-Type` values** are assigned instead of allocated.
5. **`WriteString`** on the response writer avoids copying text.
6. **Streaming decoding:** JSON and XML are decoded as the body is read.

Each change came with tests for the behavior it could break: `405` with `Allow`, `HEAD` on `GET` routes, trailing-slash redirects, static files at `/`, truncated JSON and gzip compression of `String` responses.

## 4. The result

In-process, measured in the same run as a `net/http` control, which stayed within −5% to +2%:

| Scenario | Before | After | Change | Allocations |
|---|---:|---:|---:|---|
| Plaintext | 520 ns | 248 ns | **−52%** | 4 → 1 |
| Param + JSON | 758 ns | 440 ns | **−42%** | 6 → 2 |
| JSON binding | 2,080 ns | 1,558 ns | **−25%** | 18 → 12 |
| 5 middlewares | 456 ns | 227 ns | **−50%** | 4 → 1 |

Under HTTP load, as a share of plain `net/http` throughput in the same run:

| Scenario | Before | After |
|---|---:|---:|
| Plaintext | 70% | 96% |
| Param + JSON | 75% | 80% |
| JSON binding | 74% | 96% |
| 5 middlewares | 75% | 81% |

Aether moved from last place to a statistical tie with Gin and Chi under load. See the [full results](/aether-docs/performance/results/).

## Lessons

- **Measure against a baseline.** Aether's own tests and benchmarks looked fine; only the comparison with plain `net/http` revealed the overhead.
- **Correct is not the same as free.** The double lookup fixed a real bug and passed every test. Performance regressions need their own checks.
- **Profile before optimizing.** None of the six changes was a guess; each one came from a profile, and each was measured afterwards.
- **Know when to stop.** The next step, a custom router, would save about 70 ns per request at the cost of `net/http` compatibility. That trade was declined ([ADR-0001](/aether-docs/decisions/0001-build-on-net-http/)).
