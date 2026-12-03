---
title: API overview
description: The exported API of the aether and middlewares packages.
sidebar:
  order: 2
---

The complete, versioned API documentation is on **[pkg.go.dev/github.com/DanteDev2102/aether](https://pkg.go.dev/github.com/DanteDev2102/aether)**. This page is a map of what exists.

## Package `aether`

| Area | API |
|---|---|
| Application | `New`, `Config[T]`, `App[T]`, `App.Router`, `App.Listen`, `App.ListenTLS`, `App.Serve`, `App.ServeTLS`, `App.Addr`, `App.AddCron` |
| Routing | `Get`, `Post`, `Put`, `Patch`, `Delete`, `Head`, `Options`, `Connect`, `Trace`, `Static`, `NewGroup`, `Router[T].Use` |
| Handlers | `HandlerFunc[T]`, `HandlerWithBody[T, B]`, `WithCustomContext`, `CustomContext[T, L]` |
| Request | `Context.Req`, `Param`, `Query`, `Cookie`, `GetBody`, `Bind`, `SaveFile`, `Start` |
| Response | `Context.JSON`, `XML`, `String`, `Stringf`, `Render`, `File`, `Attachment`, `SetCookie`, `ClearCookie`, `SSE`, `Hijack`, `Res`, `SetRes` |
| Lifecycle | `Context.Next`, `Copy`, `ClearTimeout`, `ErrDetachedContext` |
| Middleware | `RecoveryMiddleware`, `CustomErrorHandler[T]`, `WrapMiddleware` |
| Extensibility | `JSONEngine`, `XMLEngine`, `TemplateEngine`, `CacheStore`, `Logger`, `ResponseWriter` |
| Built-ins | `NewOtterStore`, `OtterConfig`, `NewLogger`, `LogConfig`, `NewSlogLogger`, `CronJob` |

## Package `middlewares`

| Middleware | Config | Helpers |
|---|---|---|
| `CORSMiddleware` | `CORSConfig` | |
| `HelmetMiddleware` | `HelmetConfig` | `DefaultHelmetConfig` |
| `RateLimiterMiddleware` | `RateLimiterConfig` | `RateLimiterStore`, `NewMemoryRateLimiterStore` |
| `JWTMiddleware` | `JWTConfig[T]` | `JWTValidator`, `GetClaims`, `GetMapClaims`, `ErrMissingToken` |
| `BasicAuthMiddleware` | `BasicAuthConfig` | |
| `CSRFMiddleware` | `CSRFConfig` | |
| `RequestIDMiddleware` | | `GetRequestID`, `RequestIDHeader` |
| `GzipMiddleware` | | |
| `LoggerMiddleware` | | |
