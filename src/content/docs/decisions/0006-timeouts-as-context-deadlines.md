---
title: "ADR-0006: Timeouts as context deadlines"
description: Why Config.Timeout never cuts connections, and how streams can opt out of it.
sidebar:
  order: 6
  label: "0006: Timeouts as context deadlines"
---

<span class="status accepted">Accepted</span> · Recorded 2026-12-03 · Since v0.2.0

## Context

`Config.Timeout` used to set both a deadline on the request context and the `http.Server` read and write timeouts. The write timeout **closed the connection** once it expired, which cut any response that legitimately took longer, Server-Sent Events in particular, with no chance for the handler to react.

## Decision

1. `Config.Timeout` only sets a **deadline on the request context**. Handlers and the code they call with `c.Req().Context()` observe it and decide how to stop, for example by answering `504`.
2. Server-level timeouts are separate, explicit fields: `ReadTimeout`, `WriteTimeout` and `IdleTimeout`. Only `IdleTimeout` has a default (120 s).
3. `Context.ClearTimeout()` removes the deadline for long-lived responses, and `Context.SSE()` calls it automatically.

## Implementation note

`context.WithTimeout` cannot remove a deadline once it is set. Aether uses a small custom context (`deadlineCtx`) whose timer can be stopped while it keeps propagating the parent's cancellation. Clearing the timeout therefore keeps the most important signal: **if the client disconnects, the context is still canceled.** It is tested under `-race`, including a timer that fires during construction.

## Consequences

- ✅ No response is cut behind the handler's back; slow requests are handled explicitly.
- ✅ Streams and WebSockets work with a global timeout configured.
- ✅ The deadline flows into databases and HTTP clients through the standard `context` API.
- ❌ A handler that ignores its context keeps running past the deadline. That is the same contract as the rest of Go, but it must be documented.
- ❌ One more piece of concurrency code to maintain in the core.
