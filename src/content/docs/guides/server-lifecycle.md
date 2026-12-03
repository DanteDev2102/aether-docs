---
title: Server lifecycle
description: Start, stop and configure timeouts for the HTTP server.
sidebar:
  order: 7
---

## Listen

`Listen(ctx)` binds `Config.Host:Config.Port` and serves until `ctx` is canceled. Then it shuts down gracefully: it stops accepting connections, waits up to `ShutdownTimeout` for in-flight requests, and stops all cron jobs before returning.

```go
ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
defer stop()

if err := app.Listen(ctx); err != nil {
	log.Fatal(err)
}
```

`Listen` returns an error when the address cannot be bound or the server fails, and `nil` after a graceful shutdown. It never calls `os.Exit` and never installs signal handlers on its own; you decide when the server stops.

| Method | Use |
|---|---|
| `Listen(ctx)` | HTTP on `Host:Port` |
| `ListenTLS(ctx, certFile, keyFile)` | HTTPS (HTTP/2 enabled by `net/http`) |
| `Serve(ctx, listener)` | An existing `net.Listener`: tests, socket activation |
| `ServeTLS(ctx, listener, certFile, keyFile)` | HTTPS on an existing listener |

Cron jobs start only after the port is bound, so a failed start does not leave jobs running.

## Request timeouts

`Config.Timeout` sets a **deadline on the request context**. It never cuts the connection: handlers, and the database drivers or HTTP clients they call with `c.Req().Context()`, see the deadline and decide how to stop.

```go
app := aether.New(&aether.Config[App]{Timeout: 5 * time.Second})

aether.Get(r, "/report", func(c *aether.Context[App]) {
	rows, err := c.Global.DB.QueryContext(c.Req().Context(), query)
	if errors.Is(err, context.DeadlineExceeded) {
		_ = c.JSON(http.StatusGatewayTimeout, map[string]string{"error": "report took too long"})
		return
	}
	// ...
	_ = rows
})
```

Long-lived responses can drop the deadline with `c.ClearTimeout()`. The request context is still canceled if the client disconnects. `c.SSE()` calls it automatically.

The reasoning is recorded in [ADR-0006](/aether-docs/decisions/0006-timeouts-as-context-deadlines/).

## Connection timeouts

If you do want the server to close slow connections, set the `http.Server` timeouts explicitly:

| Field | Default | Effect |
|---|---|---|
| `ReadTimeout` | none | Closes the connection if reading the request takes longer |
| `WriteTimeout` | none | Closes the connection if writing the response takes longer. This also cuts streams |
| `IdleTimeout` | `120s` | Closes idle keep-alive connections |

The header read timeout is always 5 seconds, which protects against slow-header attacks.
