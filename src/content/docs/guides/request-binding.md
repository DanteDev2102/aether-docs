---
title: Request binding
description: Receive typed request bodies in POST, PUT and PATCH handlers.
sidebar:
  order: 2
---

`Post`, `Put` and `Patch` take a second type parameter, `B`, for the request body. The handler receives the body already decoded:

```go
type CreateUser struct {
	Name  string `json:"name"`
	Email string `json:"email"`
}

aether.Post(r, "/users", func(c *aether.Context[App], body CreateUser) {
	_ = c.JSON(http.StatusCreated, body)
})
```

Go infers `B` from the handler's signature, so you rarely need to write `aether.Post[App, CreateUser](...)`.

## Supported formats

The format is chosen from the `Content-Type` header:

| Content-Type | Decoder |
|---|---|
| `application/json` (or missing/unknown) | The configured `JSONEngine` |
| `application/xml`, `text/xml` | The configured `XMLEngine` |
| `application/x-www-form-urlencoded` | Form fields |
| `multipart/form-data` | Form fields (files through `c.Req().FormFile`) |

## Errors

When the body cannot be decoded, the handler is **not** called and Aether answers:

| Situation | Status | Body |
|---|---|---|
| Malformed JSON/XML, or a form value that does not fit the field type | `400` | `{"error":"Invalid request body"}` |
| Body larger than `Config.MaxBodyBytes` | `413` | `{"error":"Request body too large"}` |

An **empty body is valid** and yields the zero value of `B`. That lets you write bodiless `POST` endpoints:

```go
aether.Post(r, "/logout", func(c *aether.Context[App], _ struct{}) {
	_ = c.String(http.StatusOK, "bye")
})
```

## Form fields

Form fields are matched to struct fields by the `form` tag, then the `json` tag (options like `,omitempty` are ignored and `-` skips the field), then the lowercase field name. Slice fields receive every value, so `?tag=a&tag=b` fills `[]string{"a", "b"}`. Supported field types are strings, integers, unsigned integers, floats, booleans and slices of those.

```go
type Search struct {
	Query string   `form:"q"`
	Page  int      `form:"page"`
	Tags  []string `form:"tag"`
}
```

:::caution[Deprecated direction]
Form binding is the only part of Aether that uses reflection today. Following [ADR-0003](/aether-docs/decisions/0003-zero-reflection-core/), it will be replaced by an explicit, reflection-free binder before v1.0.
:::

## Binding manually

`c.Bind(&v)` runs the same decoding inside any handler. JSON and XML bodies are decoded as they are read, so the body is consumed. If you also need the raw bytes, call `c.GetBody()` first: it reads the body and rewinds it.

```go
aether.Get(r, "/webhook", func(c *aether.Context[App]) {
	raw, _ := c.GetBody() // e.g. to verify a signature
	var event Event
	if err := c.Bind(&event); err != nil {
		_ = c.JSON(http.StatusBadRequest, map[string]string{"error": "invalid event"})
		return
	}
	_ = raw
})
```
