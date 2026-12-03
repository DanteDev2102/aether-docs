---
title: Introduction
description: What Aether is, what it is for, and how it differs from other Go web frameworks.
sidebar:
  order: 1
---

Aether is a web framework for Go that focuses on three things:

1. **Type safety.** Your application state and request bodies are typed with Go generics. There is no `c.MustGet("db").(*sql.DB)` and no binding boilerplate in every handler.
2. **Staying on `net/http`.** Aether routes with the standard `http.ServeMux` and every route is a plain `http.Handler`. Anything that works with the standard library works with Aether.
3. **A predictable, measurable core.** Behavior is explicit: middleware order is enforced, timeouts never cut connections behind your back, and performance claims come with published benchmarks.

## When to use Aether

Aether fits APIs and services that want typed handlers and a complete toolkit (graceful shutdown, cron jobs, cache, logging, security middlewares) without leaving the standard library.

If you need the absolute highest raw throughput and can give up `net/http` compatibility, a `fasthttp`-based framework such as Fiber is faster. See [Performance](/aether-docs/performance/results/) for the numbers and [ADR-0001](/aether-docs/decisions/0001-build-on-net-http/) for why Aether chose not to go that way.

## Project status

Aether is **pre-1.0** (`v0.2.x`). The API may still change between minor versions. Each release documents breaking changes and how to migrate.

The design direction is recorded in the [Design Decisions](/aether-docs/decisions/) section. The most important one is that the core should not use reflection ([ADR-0003](/aether-docs/decisions/0003-zero-reflection-core/)).

## Requirements

- Go **1.25** or newer.
