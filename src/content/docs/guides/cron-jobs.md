---
title: Cron jobs
description: Run background jobs at fixed intervals, tied to the server lifecycle.
sidebar:
  order: 9
---

```go
app.AddCron("cleanup-sessions", 5*time.Minute, func(ctx context.Context, log aether.Logger) {
	n, err := sessions.DeleteExpired(ctx)
	if err != nil {
		log.Errorf("cleanup failed: %v", err)
		return
	}
	log.Infof("removed %d expired sessions", n)
})
```

## Behavior

- Jobs run **once when the server starts**, then every interval.
- Jobs must be added before `Listen`. Adding one afterwards logs an error and is ignored.
- Each job runs in its own goroutine; one run finishes before the next is scheduled, so a job never overlaps with itself.
- Panics inside a job are recovered and logged; the job keeps its schedule.
- When `Listen`'s context is canceled, the server shuts down first and then every job's `ctx` is canceled. Shutdown waits for running jobs to return.

## Respect the context

Long jobs should check `ctx` so shutdown is not delayed:

```go
app.AddCron("reindex", time.Hour, func(ctx context.Context, log aether.Logger) {
	for _, item := range items {
		select {
		case <-ctx.Done():
			return
		default:
			reindex(item)
		}
	}
})
```

:::note
These are interval jobs, not cron expressions. For calendar schedules ("every Monday at 9:00") use a scheduler library inside a job or alongside the app.
:::
