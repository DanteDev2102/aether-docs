---
title: Responses
description: Write JSON, XML, text, HTML, files and cookies.
sidebar:
  order: 3
---

```go
c.JSON(http.StatusOK, data)            // application/json
c.XML(http.StatusOK, data)             // application/xml
c.String(http.StatusOK, "Hello")       // text/plain, written as is
c.Stringf(http.StatusOK, "Hi %s", n)   // text/plain, formatted
c.Render(http.StatusOK, "page", data)  // text/html, needs Config.Template
c.File("./report.pdf")                 // serves a file
c.Attachment("./report.pdf", "report.pdf") // download with a file name
```

## Encoding errors never leave half a response

`JSON` and `XML` encode into a pooled buffer **before** writing anything. If encoding fails, they return the error and the response is untouched, so you can still answer with a proper error:

```go
if err := c.JSON(http.StatusOK, value); err != nil {
	_ = c.JSON(http.StatusInternalServerError, map[string]string{"error": "encoding failed"})
}
```

## `String` vs `Stringf`

`String` writes its argument literally, so user input containing `%` is safe. Use `Stringf` when you want formatting.

## Cookies

```go
c.SetCookie(&http.Cookie{Name: "theme", Value: "dark", Path: "/", HttpOnly: true})

cookie, err := c.Cookie("theme")

c.ClearCookie("theme") // expires the cookie
```

## The response writer

`c.Res()` returns an `http.ResponseWriter` that also implements `aether.ResponseWriter`:

```go
rw := c.Res().(aether.ResponseWriter)
rw.Status()   // status code sent (200 if none was set explicitly)
rw.Size()     // bytes written
rw.Written()  // whether the status has been sent
rw.Unwrap()   // the underlying http.ResponseWriter
```

Middlewares that need to wrap the response (for example to compress it) replace it with `c.SetRes(w)`.
