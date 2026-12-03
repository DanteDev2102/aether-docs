---
title: "ADR-0005: Shared application state"
description: Why c.Global is a pointer to one shared value instead of a per-request copy.
sidebar:
  order: 5
  label: "0005: Shared application state"
---

<span class="status accepted">Accepted</span> · Recorded 2026-12-03 · Since v0.2.0

## Context

`c.Global` used to be a copy of `Config.Global` made for every request. That had two problems:

- **Changes were lost.** Setting a field in one request had no effect on the next, which surprised users.
- **It cost a copy per request**, proportional to the size of the state struct.

## Alternatives considered

| Option | Trade-off |
|---|---|
| Keep the copy and document it as read-only | Safe by default, but the copy is surprising and wasteful, and it does not prevent mutation through pointer fields anyway |
| **Share one value through a pointer** | Changes persist and there is no copy, but concurrent mutation must be synchronized |

## Decision

`Context.Global` is a `*T` that points to the single `Config.Global` value of the application. Field access syntax does not change: `c.Global.Version` works the same for `T` and `*T`.

## Consequences

- ✅ One mental model: there is one application state, and every request sees it.
- ✅ No per-request copy, whatever the size of `T`.
- ❌ Fields that are mutated after startup need synchronization (`sync.Mutex`, `sync/atomic`). The documentation states this in every place that introduces `Global`.
- ❌ Code that assigned to `c.Global` or passed it as a `T` value had to change.
