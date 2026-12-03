---
title: Middleware
description: Write middlewares, apply them globally or per group, and reuse net/http middlewares.
sidebar:
  order: 5
---

A middleware is a `HandlerFunc[T]` that calls `c.Next()` to continue the chain:

```go
func Timing[T any]() aether.HandlerFunc[T] {
	return func(c *aether.Context[T]) {
		start := time.Now()
		c.Next()
		c.Log().Infof("%s took %v", c.Req().URL.Path, time.Since(start))
	}
}
```

Stopping the chain is just not calling `c.Next()`:

```go
func RequireKey[T any](key string) aether.HandlerFunc[T] {
	return func(c *aether.Context[T]) {
		if c.Req().Header.Get("X-API-Key") != key {
			_ = c.JSON(http.StatusUnauthorized, map[string]string{"error": "invalid key"})
			return
		}
		c.Next()
	}
}
```

## Applying middlewares

```go
r.Use(Timing[App]())                 // every route

api := aether.NewGroup("/api", r)
api.Use(RequireKey[App]("secret"))   // only /api routes
```

## Registration order

Call `Use` on a router **before** registering routes on it and before creating groups from it. A route receives the middlewares its router has when the route is registered, and a group copies its parent's middlewares when it is created. A later `Use` could not reach them, so instead of silently skipping them, `Use` panics with a clear message:

```go
r.Use(cors)                       // ok
api := aether.NewGroup("/api", r)
api.Use(auth)                     // ok: api has no routes yet
aether.Get(api, "/users", list)
r.Use(other)                      // panics: r already has a group
```

The reasoning is recorded in [ADR-0004](/aether-docs/decisions/0004-middleware-registration-order/).

Root middlewares also run for requests that match no route (404, 405 and CORS preflights).

## Recovery

`aether.New` installs a recovery middleware. On panic it logs the value and stack trace and answers `500 {"error":"Internal Server Error"}`. The panic value is never sent to the client, and nothing is written if the response had already started. Set `Config.ErrorHandler` to answer differently:

```go
app := aether.New(&aether.Config[App]{
	ErrorHandler: func(c *aether.Context[App], err any) {
		_ = c.JSON(http.StatusInternalServerError, map[string]string{"error": "something went wrong"})
	},
})
```

## Standard `net/http` middlewares

`aether.WrapMiddleware` adapts any `func(http.Handler) http.Handler`. If the middleware wraps the response writer, the rest of the chain writes through it, and the original writer is restored afterwards.

```go
r.Use(aether.WrapMiddleware[App](handlers.CompressHandler))
```
