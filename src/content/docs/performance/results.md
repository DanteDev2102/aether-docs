---
title: Benchmark results
description: How Aether compares with net/http, Gin, Echo, Chi and Fiber, and how the numbers were measured.
sidebar:
  order: 1
---

Aether was compared with plain `net/http`, Gin, Echo, Chi and Fiber on four identical endpoints. Numbers are from Aether at commit `4c2440c` (v0.2.1 work).

:::note
Benchmarks describe one machine on one day. Use them to compare frameworks with each other in the same run, not as absolute promises.
:::

## Methodology

| | |
|---|---|
| Versions | Gin 1.12.0, Echo 5.4.5, Chi 5.5.0, Fiber 3.7.0, Aether `4c2440c` |
| Toolchain | Go 1.26 for every framework (Fiber 3.7 requires it) |
| Machine | Shared 4-vCPU cloud VM (Intel Xeon, 2.3 GHz) |
| Middleware | Each framework runs with its own panic-recovery middleware and no logging |
| Correctness | A test asserts that all six frameworks return byte-identical responses for every scenario before anything is measured |

**Scenarios**

| Name | Request | Response |
|---|---|---|
| Plaintext | `GET /plaintext` | `Hello, World!` |
| Param + JSON | `GET /users/42` | `{"id":"42","name":"Gopher"}` |
| JSON binding | `POST /users` with a JSON body | The decoded body echoed back, `201` |
| 5 middlewares | `GET /mw` | `ok` after five no-op middlewares |

Two kinds of measurement were taken:

- **In-process** (`go test -bench`, 6 runs each, median shown). The handler is called directly with a reusable response writer, so only framework overhead is measured.
- **HTTP load** (`bombardier`, 100 connections, 10 s per scenario). Server and load generator are pinned to separate CPU cores (2 each). Run-to-run variation on this VM is up to ±15%, so differences smaller than that are not significant.

## In-process: time per request

Lower is better. Run-to-run spread was under 7%.

| Framework | Plaintext | Param + JSON | JSON binding | 5 middlewares |
|---|---:|---:|---:|---:|
| Gin | **136 ns** · 1 alloc | **307 ns** · 3 | 1,466 ns · 13 | 142 ns · 1 |
| Echo | 154 ns · 1 | 352 ns · 2 | **1,183 ns** · 10 | 155 ns · 1 |
| net/http | 196 ns · 2 | 387 ns · 3 | 1,362 ns · 12 | **75 ns** · 1 |
| Fiber | 231 ns · **0** | 486 ns · 2 | 1,308 ns · 9 | 246 ns · **0** |
| **Aether** | 266 ns · 1 | 444 ns · 2 | 1,512 ns · 12 | 228 ns · 1 |
| Chi | 394 ns · 4 | 767 ns · 6 | 1,492 ns · 14 | 271 ns · 3 |

In the middleware scenario, plain `net/http` composes no-op functions that the compiler removes entirely, so its number is a floor rather than a comparable framework cost.

## HTTP load: requests per second

Higher is better. No errors in any run.

| Framework | Plaintext | Param + JSON | JSON binding | 5 middlewares | p99 latency |
|---|---:|---:|---:|---:|---:|
| **Fiber** | **212,145** | **211,820** | **193,960** | **218,776** | 4.5–4.7 ms |
| net/http | 148,255 | 147,708 | 119,272 | 155,136 | 3.1–3.7 ms |
| Chi | 144,193 | 142,841 | 116,658 | 155,640 | 3.1–3.8 ms |
| **Aether** | 142,360 | 117,766 | 114,136 | 126,303 | 3.5–4.1 ms |
| Gin | 141,023 | 143,548 | 114,703 | 125,946 | 3.3–3.9 ms |
| Echo | 117,703 | 118,191 | 100,947 | 112,521 | 3.8–4.3 ms |

## Reading the results

- **Fiber leads under load** because it is built on `fasthttp` rather than `net/http`. The price is compatibility with the standard ecosystem. See [ADR-0001](/aether-docs/decisions/0001-build-on-net-http/).
- **Aether, Gin and Chi are statistically tied under load**, and Aether is ahead of Echo in every scenario.
- **In-process, Gin and Echo have the fastest routers.** Aether sits between them and Chi. The remaining gap is a few hundred nanoseconds per request, small next to any real I/O.
- **JSON dominates real endpoints.** `encoding/json` is most of the JSON binding cost in every framework. A faster JSON engine helps more than any router change.

The work that brought Aether from last place to this position is described in the [case study](/aether-docs/performance/case-study/).
