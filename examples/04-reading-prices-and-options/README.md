# 04: Prices and options

**Shows:** `Price`, `CurrencyPrice`, `Option`, `OptionList`, `OptionGroup`, `Range`, `EnumValue`.

```bash
npm run build && npm run examples -- 04
```

| Datatype | GraphQL type | Value type |
|---|---|---|
| `ezprice` | `Price` | `Price` |
| `ezmultiprice` | `[CurrencyPrice!]!` | `CurrencyPrice[]` |
| `ezoption` | `OptionList` | `OptionList` of `Option` |
| `ezmultioption` | `[OptionGroup!]!` | `OptionGroup[]` |
| `ezrangeoption` | `Range` | `Range` |
| `ezenum` | `[EnumValue!]!` | `EnumValue[]` |

Prices are numbers; format them with `Intl.NumberFormat` in the visitor's locale and the shop's currency.
