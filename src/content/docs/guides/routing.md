---
title: Routing
description: Register routes, read path parameters, group routes and serve static files.
sidebar:
  order: 1
---

Aether routes with Go's standard `http.ServeMux`, so patterns, wildcards and precedence follow the [standard library rules](https://pkg.go.dev/net/http#hdr-Patterns-ServeMux).

## HTTP methods

Routes are registered with package-level functions that take the router as the first argument. Go does not allow generic methods, so `r.Get(...)` is not possible with a generic router.

```go
r := app.Router()

aether.Get(r, "/users", listUsers)
aether.Post(r, "/users", createUser)       // typed body, see Request binding
aether.Put(r, "/users/{id}", replaceUser)
aether.Patch(r, "/users/{id}", updateUser)
aether.Delete(r, "/users/{id}", deleteUser)
aether.Head(r, "/users", headUsers)
aether.Options(r, "/users", optionsUsers)
```

A `GET` route also answers `HEAD` requests.

## Path parameters

```go
aether.Get(r, "/users/{id}", func(c *aether.Context[App]) {
	id := c.Param("id")
	_ = c.Stringf(http.StatusOK, "user %s", id)
})

// Catch-all wildcard
aether.Get(r, "/files/{path...}", func(c *aether.Context[App]) {
	path := c.Param("path")
	_ = c.String(http.StatusOK, path)
})
```

Query parameters are read with `c.Query("name")`.

## The root path

:::caution
A pattern ending in `/` matches every path under it. `aether.Get(r, "/", h)` also answers `/anything` with `200`. Use `/{$}` to match only the root.
:::

```go
aether.Get(r, "/{$}", home)   // only "/"
aether.Get(r, "/", fallback)  // "/" and every unmatched GET path
```

## Groups

A group shares a path prefix and inherits the middlewares of its parent at the moment it is created.

```go
api := aether.NewGroup("/api/v1", r)
api.Use(authMiddleware)

aether.Get(api, "/users", listUsers) // GET /api/v1/users

admin := aether.NewGroup("/admin", api) // prefix /api/v1/admin
aether.Get(admin, "/stats", stats)      // GET /api/v1/admin/stats
```

See [Middleware](/aether-docs/guides/middleware/#registration-order) for the ordering rule that applies to `Use`.

## Unmatched requests

Requests that match no route still run through the root router's middlewares before Aether answers:

- `404 Not Found` when no route matches the path.
- `405 Method Not Allowed`, with an `Allow` header, when the path exists for other methods.
- Paths without their trailing slash are redirected (`/dir` → `/dir/`) when only the slash version is registered.

This is what makes CORS preflight requests and global logging work on routes that only register `POST`.

## Static files

```go
aether.Static(r, "/assets/", "./public")
```

Files under `./public` are served at `/assets/...` with `http.FileServer`.

:::note
`http.FileServer` lists directory contents when a directory has no `index.html`. Do not point `Static` at a folder that contains files you do not want listed.
:::

## Duplicate routes

Registering the same method and pattern twice panics at startup, so conflicts never reach production.
