---
title: Design decisions
description: Architecture Decision Records that explain why Aether is built the way it is.
sidebar:
  order: 0
  label: Overview
---

Aether records its important design decisions as **Architecture Decision Records (ADRs)**. Each one explains the problem, the alternatives that were considered, what was decided and what it costs. Where a decision depends on performance, the record includes the measurements behind it.

An accepted ADR is not changed afterwards. If a decision is revisited, a new ADR supersedes it and links back.

| ADR | Decision | Status |
|---|---|---|
| [0001](/aether-docs/decisions/0001-build-on-net-http/) | Build on `net/http` and `http.ServeMux` | <span class="status accepted">Accepted</span> |
| [0002](/aether-docs/decisions/0002-generics-for-state-and-bodies/) | Use generics for application state and request bodies | <span class="status accepted">Accepted</span> |
| [0003](/aether-docs/decisions/0003-zero-reflection-core/) | No reflection in the core | <span class="status planned">Accepted, in progress</span> |
| [0004](/aether-docs/decisions/0004-middleware-registration-order/) | `Use` panics after routes or groups exist | <span class="status accepted">Accepted</span> |
| [0005](/aether-docs/decisions/0005-shared-application-state/) | Application state is a shared `*T` | <span class="status accepted">Accepted</span> |
| [0006](/aether-docs/decisions/0006-timeouts-as-context-deadlines/) | Request timeouts are context deadlines | <span class="status accepted">Accepted</span> |
| [0007](/aether-docs/decisions/0007-pooled-contexts-and-copy/) | Pool request contexts; `Copy()` for background work | <span class="status accepted">Accepted</span> |
| [0008](/aether-docs/decisions/0008-single-route-lookup/) | Fallback route for unmatched requests | <span class="status accepted">Accepted</span> |
