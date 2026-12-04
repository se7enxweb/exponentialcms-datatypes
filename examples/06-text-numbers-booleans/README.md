# 06: Text, numbers and booleans

**Shows:** `serializeFieldValue()` for `ezstring`, `eztext`, `ezemail`, `ezisbn`, `ezidentifier`, `ezinteger`,
`ezfloat`, `ezboolean`.

```bash
npm run build && npm run examples -- 06
```

| Datatype | Accepts | Written as | Refused |
|---|---|---|---|
| text datatypes | `string` | as it is | nothing (the server validates e-mail and ISBN) |
| `ezinteger` | whole `number`, `bigint` | digits | fractions, `NaN`, infinities |
| `ezfloat` | finite `number` | `String(number)` | `NaN`, infinities |
| `ezboolean` | `boolean` | `1` / `0` | nothing |

Round a float yourself before writing it if the floating-point noise (`0.30000000000000004`) matters.
