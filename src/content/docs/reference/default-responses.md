---
title: Default responses
description: Every response Aether and its middlewares send on their own.
sidebar:
  order: 1
---

These are the responses Aether writes without your handler being involved. Knowing them helps clients handle errors consistently.

## Core

| Situation | Status | Body |
|---|---|---|
| No route matches the path | `404` | `404 page not found` (text) |
| Path exists, method does not | `405` | `Method Not Allowed` (text), with `Allow` header |
| Body cannot be decoded (`Post`/`Put`/`Patch`) | `400` | `{"error":"Invalid request body"}` |
| Body larger than `MaxBodyBytes` | `413` | `{"error":"Request body too large"}` |
| Handler panics (no `ErrorHandler`) | `500` | `{"error":"Internal Server Error"}` |

## Middlewares

| Middleware | Situation | Status | Body |
|---|---|---|---|
| JWT | No token | `401` | `{"error":"Missing or invalid token"}` |
| JWT | Invalid or expired token | `401` | `{"error":"Invalid or expired token"}` |
| Basic Auth | No credentials | `401` | `{"error":"Unauthorized"}` + `WWW-Authenticate` |
| Basic Auth | Wrong credentials | `401` | `{"error":"Invalid credentials"}` + `WWW-Authenticate` |
| CSRF | Missing or wrong token | `403` | `{"error":"Invalid CSRF token"}` |
| CSRF | Token generation failed | `500` | `{"error":"Failed to generate CSRF token"}` |
| Rate limiter | Limit exceeded | `429` | `{"error":"Too Many Requests","message":"Rate limit of N exceeded."}` + `Retry-After` |
| CORS | Preflight request | `204` | empty |
