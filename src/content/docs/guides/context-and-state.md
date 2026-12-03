---
title: Context and state
description: Application state, request data, background work and the context lifecycle.
sidebar:
  order: 4
---

Every handler receives a `*aether.Context[T]`, where `T` is your application state type.

## Application state

`Config.Global` holds your application state. Handlers see it as `c.Global`, a `*T` pointing to that single value:

```go
type AppState struct {
	DB      *sql.DB
	Version string
	Hits    atomic.Int64
}

app := aether.New(&aether.Config[AppState]{
	Global: AppState{DB: db, Version: "1.0.0"},
})

aether.Get(r, "/version", func(c *aether.Context[AppState]) {
	c.Global.Hits.Add(1)
	_ = c.String(http.StatusOK, c.Global.Version)
})
```

The field is typed: `c.Global.DB` is a `*sql.DB`, checked at compile time, with no string keys or type assertions.

:::caution
`c.Global` is shared by every request. Changes persist across requests, so synchronize anything you mutate (`sync.Mutex`, `sync/atomic`).
:::

## Request data

```go
c.Req()            // *http.Request
c.Param("id")      // path parameter
c.Query("page")    // query parameter
c.Cookie("name")   // cookie
c.GetBody()        // raw body, rewound so it can be read again
c.Start()          // when the request started
c.Log()            // logger
c.Cache()          // cache store
```

## Context lifecycle and background work

Contexts are pooled: once the handler chain returns, the same `Context` is reused for another request. **Do not keep a `Context` or use it from a goroutine** after the handler returns.

For background work, take a copy with `c.Copy()`:

```go
aether.Post(r, "/orders", func(c *aether.Context[AppState], order Order) {
	cp := c.Copy()
	go func() {
		sendConfirmationEmail(cp.Req().Context(), order)
		cp.Log().Infof("confirmation sent for order %s", order.ID)
	}()
	_ = c.JSON(http.StatusAccepted, map[string]string{"status": "accepted"})
})
```

The copy keeps the request (its context is no longer canceled when the request ends), path parameters, `Global`, the logger and the cache. It cannot write a response (writes fail with `aether.ErrDetachedContext`), and the request body must not be read from it.

## Per-route data

`WithCustomContext` attaches typed data to a single handler:

```go
type Pagination struct{ Size int }

aether.Get(r, "/items", aether.WithCustomContext[AppState](Pagination{Size: 20},
	func(c *aether.CustomContext[AppState, Pagination]) {
		_ = c.JSON(http.StatusOK, map[string]int{"size": c.Data.Size})
	},
))
```
