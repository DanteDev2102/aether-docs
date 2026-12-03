---
title: Built-in middleware
description: CORS, security headers, rate limiting, JWT, Basic Auth, CSRF, request IDs, gzip and request logging.
sidebar:
  order: 6
---

The `middlewares` package ships the middlewares most APIs need. Each one takes a config struct whose zero values are sensible defaults.

```go
import "github.com/DanteDev2102/aether/middlewares"
```

## CORS

```go
r.Use(middlewares.CORSMiddleware[App](middlewares.CORSConfig{
	AllowOrigins:     []string{"https://app.example.com"},
	AllowCredentials: true,
	MaxAge:           600,
}))
```

- Only the request's `Origin` is echoed back when it is allowed, with `Vary: Origin`.
- An empty list or `"*"` allows any origin. Combining a wildcard with `AllowCredentials` **panics at startup**, because browsers reject that combination. List the origins or use `AllowOriginFunc` instead.
- Preflight requests (`OPTIONS` with `Access-Control-Request-Method`) are answered with `204`, even for routes that only register other methods.

| Field | Default |
|---|---|
| `AllowOrigins` | any origin |
| `AllowOriginFunc` | `nil` (takes precedence over `AllowOrigins` when set) |
| `AllowMethods` | `GET, POST, PUT, PATCH, DELETE, OPTIONS, HEAD` |
| `AllowHeaders` | `Origin, Content-Type, Accept, Authorization, X-Requested-With` |
| `ExposeHeaders` | none |
| `MaxAge` | not sent |

## Security headers (Helmet)

```go
r.Use(middlewares.HelmetMiddleware[App](middlewares.DefaultHelmetConfig()))
```

The defaults send `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Strict-Transport-Security: max-age=31536000; includeSubDomains`, `Referrer-Policy: strict-origin-when-cross-origin` and `X-XSS-Protection: 0`. The last one disables the legacy browser XSS filter, which modern browsers removed and which could itself be abused. Set `ContentSecurityPolicy` for real XSS protection.

## Rate limiter

```go
api.Use(middlewares.RateLimiterMiddleware[App](middlewares.RateLimiterConfig{
	Limit:        60,
	Window:       time.Minute,
	TrustProxies: []string{"10.0.0.0/8"},
}))
```

- Limits per client IP. Defaults: 100 requests per minute.
- Responses carry `X-RateLimit-Limit` and `X-RateLimit-Remaining`. Rejected requests get `429` with `Retry-After`.
- `X-Forwarded-For` is only read when the direct peer is in `TrustProxies` (IPs or CIDR ranges). It is read **right to left**, skipping trusted proxies, because the left-most entries can be forged by the client.
- The default in-memory store removes expired entries, so memory stays bounded. Implement `RateLimiterStore` to share limits across instances, for example with Redis.
- If the store fails, the request is allowed and the error is logged.

## JWT

```go
protected := aether.NewGroup("/admin", r)
protected.Use(middlewares.JWTMiddleware(middlewares.JWTConfig[App]{
	Secret: []byte(os.Getenv("JWT_SECRET")),
}))

aether.Get(protected, "/me", func(c *aether.Context[App]) {
	claims := middlewares.GetMapClaims(c)
	_ = c.JSON(http.StatusOK, claims)
})
```

- `TokenLookup` is `"header:Authorization"` (default, `Bearer` scheme in any case), `"query:<name>"` or `"cookie:<name>"`.
- The default validator uses HMAC-SHA256 and rejects tokens signed with any other algorithm. Use `SigningMethod`, `ClaimsFunc` or a custom `Validator` to change that.
- Missing or invalid tokens get `401`. Set `ErrorHandler` to answer differently; it receives the real request context, and `middlewares.ErrMissingToken` when no token was sent.
- The middleware **panics at startup** when neither `Secret` nor `Validator` is set.

## Basic Auth

```go
r.Use(middlewares.BasicAuthMiddleware[App](middlewares.BasicAuthConfig{
	Users: map[string]string{"admin": os.Getenv("ADMIN_PASSWORD")},
	Realm: "Admin",
}))
```

Passwords are compared in constant time. Use `Validate func(user, password string) bool` to check against a database instead of a fixed map.

## CSRF

```go
r.Use(middlewares.CSRFMiddleware[App](middlewares.CSRFConfig{Secure: true}))
```

- A random token is stored in the `_csrf` cookie and sent in the `X-CSRF-Token` response header.
- `GET`, `HEAD`, `OPTIONS` and `TRACE` pass. Other methods must send the token in the `X-CSRF-Token` header or a `_csrf` form field, or they get `403`.
- Tokens are compared in constant time. The cookie uses `SameSite=Strict` by default.

## Request ID

```go
r.Use(middlewares.RequestIDMiddleware[App]())

id := middlewares.GetRequestID(c)
```

An incoming `X-Request-Id` is reused only if it is safe to log: at most 128 characters of letters, digits and `-_.:`. Otherwise a new UUID is generated. The ID is returned in the `X-Request-Id` response header.

## Gzip

```go
r.Use(middlewares.GzipMiddleware[App]())
```

Compresses responses when the client sends `Accept-Encoding: gzip`. Responses that cannot have a body (`204`, `304`, `HEAD`), responses that already set `Content-Encoding`, and WebSocket upgrades are left untouched. Streaming responses such as SSE keep flushing in real time.

## Request logging

```go
r.Use(middlewares.LoggerMiddleware[App]())
```

Logs method, path, status and duration for every request. It is not installed by default.
