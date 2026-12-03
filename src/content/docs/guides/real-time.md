---
title: Real-time
description: Server-Sent Events and WebSockets.
sidebar:
  order: 10
---

## Server-Sent Events

```go
aether.Get(r, "/events", func(c *aether.Context[App]) {
	rc, err := c.SSE()
	if err != nil {
		return
	}

	ticker := time.NewTicker(time.Second)
	defer ticker.Stop()

	for {
		select {
		case <-c.Req().Context().Done():
			return // client disconnected or server shutting down
		case t := <-ticker.C:
			fmt.Fprintf(c.Res(), "data: %s\n\n", t.Format(time.RFC3339))
			_ = rc.Flush()
		}
	}
})
```

`c.SSE()` sets the event-stream headers, flushes them and removes the `Config.Timeout` deadline, so the stream is not cut after the request timeout. The context is still canceled when the client disconnects. Streams work behind `GzipMiddleware`.

:::caution
`Config.WriteTimeout` closes connections that write for longer than it allows, streams included. Leave it unset when you serve SSE.
:::

## WebSockets

Use a WebSocket library on top of the underlying writer. Pass `Unwrap()` so the library sees the original `http.ResponseWriter`, which supports hijacking:

```go
var upgrader = websocket.Upgrader{} // github.com/gorilla/websocket

aether.Get(r, "/ws", func(c *aether.Context[App]) {
	c.ClearTimeout()
	w := c.Res().(aether.ResponseWriter).Unwrap()

	conn, err := upgrader.Upgrade(w, c.Req(), nil)
	if err != nil {
		return
	}
	defer conn.Close()
	// read and write messages...
})
```

For full control, `c.Hijack()` returns the raw `net.Conn`.
