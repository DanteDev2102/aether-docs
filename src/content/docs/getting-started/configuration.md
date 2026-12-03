---
title: Configuration
description: Every field of aether.Config and its default value.
sidebar:
  order: 3
---

An application is created from a `*aether.Config[T]`, where `T` is the type of your application state.

```go
app := aether.New(&aether.Config[AppState]{
	Port:            8080,
	Timeout:         30 * time.Second,
	ShutdownTimeout: 15 * time.Second,
	Global:          AppState{DB: db},
})
```

| Field | Type | Default | Description |
|---|---|---|---|
| `Port` | `int` | `0` | Port to listen on. |
| `Host` | `string` | `""` | Host to bind. Empty means all interfaces. |
| `Timeout` | `time.Duration` | `0` (none) | Deadline set on each request's context. It **never** cuts the connection. See [Server lifecycle](/aether-docs/guides/server-lifecycle/#request-timeouts). |
| `ReadTimeout` | `time.Duration` | `0` (none) | `http.Server` read timeout. Closes the connection when it expires. |
| `WriteTimeout` | `time.Duration` | `0` (none) | `http.Server` write timeout. Closes the connection when it expires. |
| `IdleTimeout` | `time.Duration` | `120s` | How long an idle keep-alive connection stays open. |
| `ShutdownTimeout` | `time.Duration` | `10s` | How long a graceful shutdown waits for in-flight requests. |
| `MaxBodyBytes` | `int64` | `2 MB` | Maximum request body size. Larger bodies get `413`. |
| `TLSConfig` | `*tls.Config` | `nil` | TLS settings for `ListenTLS` and `ServeTLS`. |
| `JSON` | `JSONEngine` | `encoding/json` | JSON encoder and decoder. |
| `XML` | `XMLEngine` | `encoding/xml` | XML encoder and decoder. |
| `Template` | `TemplateEngine` | `nil` | Renderer used by `c.Render`. |
| `Cache` | `CacheStore` | `nil` | Cache available as `c.Cache()`. |
| `Logger` | `Logger` | stdout logger | Logger available as `c.Log()`. |
| `Global` | `T` | zero value | Application state, shared by all requests as `c.Global` (a `*T`). |
| `ErrorHandler` | `CustomErrorHandler[T]` | `nil` | Called when a handler panics, instead of the default `500` response. |

## Swappable engines

`JSON`, `XML`, `Template`, `Cache` and `Logger` are small interfaces, so you can plug in faster or different implementations without touching your handlers:

```go
type JSONEngine interface {
	Decode(r io.Reader, v any) error
	Encode(w io.Writer, v any) error
}
```
