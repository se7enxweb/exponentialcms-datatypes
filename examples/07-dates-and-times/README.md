# 07: Dates and times

**Shows:** `serializeFieldValue()` for `ezdate`, `ezdatetime` and `eztime`.

```bash
npm run build && npm run examples -- 07
```

| Datatype | Accepts | Written as |
|---|---|---|
| `ezdate`, `ezdatetime` | `Date`, epoch **milliseconds**, any string `new Date()` reads | Unix time in **seconds**, rounded down |
| `eztime` | `HH:MM` or `HH:MM:SS` (hour 0 to 23, one or two digits), or a `Date` | the text as given, or `HH:MM:SS` of the `Date`'s **local** time |

Pitfalls:

- A number is milliseconds (like `Date.now()`), not seconds.
- `'2026-10-29'` is midnight **UTC**. For a calendar date in a site's time zone, build the instant yourself.
- An `eztime` from a `Date` uses the runtime's time zone: a server or an edge function usually runs in UTC. Pass the
  `HH:MM` text when the time zone matters.
