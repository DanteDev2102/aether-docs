---
title: Testing
description: Test handlers with httptest and run a real server on a random port.
sidebar:
  order: 12
---

The router is a standard `http.Handler`, so handlers are tested with `net/http/httptest` and no server at all.

```go
func newTestApp() *aether.App[App] {
	return aether.New(&aether.Config[App]{
		Logger: aether.NewLogger(aether.LogConfig{}), // discard logs
	})
}

func TestGetUser(t *testing.T) {
	app := newTestApp()
	aether.Get(app.Router(), "/users/{id}", getUser)

	req := httptest.NewRequestWithContext(context.Background(), "GET", "/users/42", nil)
	w := httptest.NewRecorder()
	app.Router().ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", w.Code)
	}
}
```

## A real server on a random port

`Serve` accepts any `net.Listener`. Listen on port `0` to get a free port, and cancel the context to stop the server:

```go
func TestServer(t *testing.T) {
	app := newTestApp()
	aether.Get(app.Router(), "/ping", func(c *aether.Context[App]) {
		_ = c.String(http.StatusOK, "pong")
	})

	var lc net.ListenConfig
	ln, err := lc.Listen(context.Background(), "tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	go func() { _ = app.Serve(ctx, ln) }()

	resp, err := http.Get("http://" + ln.Addr().String() + "/ping")
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
}
```

Run your tests with `-race`; Aether's own test suite does.
