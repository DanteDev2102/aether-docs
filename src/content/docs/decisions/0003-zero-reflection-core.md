---
title: "ADR-0003: No reflection in the core"
description: Why Aether's core will not import reflect, how that was compared with minimal reflection, and what it costs.
sidebar:
  order: 3
  label: "0003: No reflection in the core"
---

<span class="status planned">Accepted, in progress</span> · Recorded 2026-12-03 · Target: v0.7

## Context

Typed request parameters (path, query, headers) are the next step after typed bodies. The usual way to provide them, used by Gin, Huma and Fuego, is to read struct tags with `reflect`:

```go
type GetUser struct {
	ID int `path:"id"`
}
```

Reflection is convenient, but it moves type errors to runtime, makes behavior depend on tag strings, and has a runtime cost that ranges from negligible to large depending on how it is used.

Today the only reflection in Aether's core is form binding.

## Options compared

All four strategies bind the same input (one path parameter, two query parameters and one header) and produce identical results. Median of 6 runs:

| Strategy | Time | Allocations | vs. A |
|---|---:|---|---:|
| **A.** No reflection: the type implements `Bind(b)` | 436 ns | 432 B · 4 | 1.00× |
| **B.** Reflection at startup + `unsafe` field offsets | 431 ns | 432 B · 4 | 0.99× |
| **C.** Reflection at startup + `reflect.Value` setters per request | 462 ns | 432 B · 4 | 1.06× |
| **D.** Full reflection on every request | 1,212 ns | 768 B · 7 | 2.78× |

The allocations come from parsing the query string and are the same in every strategy. Careful reflection (C) costs about 6% of binding, under 2% of a typical JSON request. **Performance alone does not decide this.**

| Criterion | No reflection (A) | Minimal reflection (C) |
|---|---|---|
| Type mismatches | Do not compile (`b.PathInt("id", &in.Name)` fails if `Name` is a string) | Detected at startup |
| Custom types | Any conversion, written in the method | Each case has to be supported (`TextUnmarshaler`, pointers, embedded structs) |
| Verbosity | One `Bind` method per type | Struct tags |
| OpenAPI | Needs schemas from code generation | Can be derived from types at startup |

Strategy B was discarded: it matches A's speed but risks memory corruption for a 6% gain.

## Decision

Aether's core will **not import `reflect`**:

- Request inputs describe themselves through methods (`Bind`), checked by generic constraints at compile time.
- Validation is a `Validate() error` method. Users may implement it with any library, including reflection-based ones. That is their choice, not a cost the framework imposes.
- JSON and XML stay behind the swappable `JSONEngine` and `XMLEngine`. The default engines use the standard library, which reflects internally. When a type implements `json.Marshaler` or `json.Unmarshaler` (written by hand or generated with tools such as `easyjson`), the engine will call those methods directly.

The rule is precise: **Aether's packages do not import `reflect` or `unsafe`.** Standard library packages that Aether uses may still reflect internally.

## Plan

| Version | Step |
|---|---|
| v0.3 | Typed handlers with a reflection-free `Binder`; form binding marked as deprecated |
| v0.7 | Reflection-based form binding removed; a CI check fails if any Aether package imports `reflect` |
| After v1.0 | `aethergen`: a code generator that writes `Bind` methods from struct tags, so the convenience of tags comes with zero runtime reflection |

## Consequences

- ✅ Type errors in request binding are caught by the compiler.
- ✅ No runtime reflection in Aether's own code, enforced by CI.
- ✅ Behavior is plain Go code that can be read and debugged.
- ❌ Until `aethergen` exists, `Bind` methods are written by hand, which is more verbose than tags.
- ❌ OpenAPI schemas for request bodies need either code generation or an optional module outside the core. This is still an open question.
