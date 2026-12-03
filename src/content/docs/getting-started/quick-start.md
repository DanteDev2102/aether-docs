---
title: Quick start
description: Install Aether and run your first server.
sidebar:
  order: 2
---

## Install

```bash
go get github.com/DanteDev2102/aether
```

## Your first app

```go
package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"

	"github.com/DanteDev2102/aether"
)

type AppState struct {
	Version string
}

func main() {
	app := aether.New(&aether.Config[AppState]{
		Port:   8080,
		Global: AppState{Version: "1.0.0"},
	})

	r := app.Router()

	aether.Get(r, "/{$}", func(c *aether.Context[AppState]) {
		_ = c.JSON(http.StatusOK, map[string]string{
			"message": "Hello from Aether!",
			"version": c.Global.Version,
		})
	})

	// Stop gracefully on Ctrl+C or SIGTERM.
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	if err := app.Listen(ctx); err != nil {
		log.Fatal(err)
	}
}
```

```bash
go run .
curl http://localhost:8080/
```

:::caution[Why `/{$}` and not `/`?]
In `http.ServeMux` a pattern that ends in `/` matches every path below it. `aether.Get(r, "/", h)` would also answer `/anything` with `200` instead of `404`. Use `/{$}` to match only the root path.
:::

## What happens when you call `New`

- Missing engines get defaults: `encoding/json`, `encoding/xml` and an asynchronous logger that writes to stdout.
- A panic recovery middleware is installed. It logs the panic with its stack trace and answers with a generic `500` that never includes the panic value.
- Request bodies are limited to 2 MB unless you set `MaxBodyBytes`.

## Next steps

- [Configuration](/aether-docs/getting-started/configuration/): every field of `Config`.
- [Routing](/aether-docs/guides/routing/): paths, parameters and groups.
- [Request binding](/aether-docs/guides/request-binding/): typed request bodies.
