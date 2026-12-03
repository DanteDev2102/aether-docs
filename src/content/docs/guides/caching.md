---
title: Caching
description: Use the built-in in-memory cache or plug in your own store.
sidebar:
  order: 8
---

Set a `CacheStore` in the config and handlers reach it through `c.Cache()`.

```go
store, err := aether.NewOtterStore(aether.OtterConfig{
	MaxSize: 10_000,           // default 10,000 entries
	TTL:     10 * time.Minute, // default 5m; negative disables expiration
})
if err != nil {
	log.Fatal(err)
}

app := aether.New(&aether.Config[App]{Cache: store})
```

`OtterStore` is backed by [Otter](https://github.com/maypok86/otter), a fast concurrent in-memory cache with size-based eviction.

## Usage

```go
aether.Get(r, "/stats", func(c *aether.Context[App]) {
	ctx := c.Req().Context()

	if v, ok := c.Cache().Get(ctx, "stats"); ok {
		_ = c.JSON(http.StatusOK, v)
		return
	}

	stats := computeStats()
	_ = c.Cache().Set(ctx, "stats", stats)
	_ = c.JSON(http.StatusOK, stats)
})
```

## Custom stores

Implement `CacheStore` to use Redis, Memcached or anything else:

```go
type CacheStore interface {
	Get(ctx context.Context, key string) (any, bool)
	Set(ctx context.Context, key string, value any) error
	Delete(ctx context.Context, key string) error
	Clear(ctx context.Context) error
}
```
