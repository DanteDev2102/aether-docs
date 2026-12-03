---
title: Logging
description: The built-in asynchronous logger and how to use any slog handler instead.
sidebar:
  order: 11
---

Every handler can log through `c.Log()`:

```go
c.Log().Infof("created user %s", user.ID)
c.Log().Errorf("payment failed: %v", err)
```

## Built-in logger

The default logger writes to stdout. Configure it with `NewLogger`:

```go
logger := aether.NewLogger(aether.LogConfig{
	Stdout:    true,
	FilePaths: []string{"logs/app.log"},
	Level:     slog.LevelDebug,
})

app := aether.New(&aether.Config[App]{Logger: logger})
```

Writes are **asynchronous**: messages go to a buffered channel and a background worker writes them in batches, so logging does not block handlers. If the buffer fills up, new messages are dropped and the logger writes a warning with how many were lost. `Sync()` flushes pending messages; Aether calls it on shutdown.

A logger with no outputs, `aether.NewLogger(aether.LogConfig{})`, discards everything. That is handy in tests.

## Any slog handler

`NewSlogLogger` adapts a `*slog.Logger`, so you can use JSON logs, OpenTelemetry or any other `slog` handler:

```go
logger := aether.NewSlogLogger(slog.New(slog.NewJSONHandler(os.Stdout, nil)))
app := aether.New(&aether.Config[App]{Logger: logger})
```

## Request logs

Request logging is opt-in:

```go
r.Use(middlewares.LoggerMiddleware[App]())
// GET /users | 200 | 1.2ms
```
