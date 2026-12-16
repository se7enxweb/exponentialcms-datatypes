# 06: Text, numbers and booleans

**Shows:** `serializeFieldValue()` for `ezstring`, `eztext`, `ezemail`, `ezisbn`, `ezidentifier`, `ezinteger`,
`ezfloat`, `ezboolean`.

```bash
npm run build && npm run examples -- 06
```

| Datatype | Accepts | Written as | Refused |
|---|---|---|---|
| text datatypes | `string` | as it is | an e-mail address with a control character (a line break); an empty `ezidentifier` (the datatype ignores it) |
| `ezinteger` | whole `number`, `bigint` from -2147483648 to 2147483647 | digits | fractions, `NaN`, infinities, numbers beyond the kernel's integer column |
| `ezfloat` | finite `number` | `String(number)` | `NaN`, infinities |
| `ezboolean` | `boolean` | `1` / `0` | nothing |

Round a float yourself before writing it if the floating-point noise (`0.30000000000000004`) matters.
