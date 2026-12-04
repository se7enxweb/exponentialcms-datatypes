# 10: Relations and prices

**Shows:** `serializeFieldValue()` for `ezobjectrelation`, `ezobjectrelationlist`, `ezprice`.

```bash
npm run build && npm run examples -- 10
```

| Datatype | Accepts | Written as | Refused |
|---|---|---|---|
| `ezobjectrelation` | an object id, or `null` | the id, or `''` (no relation) | 0, negative, fractional |
| `ezobjectrelationlist` | object ids | joined by `-`, `''` for none | any id that is not a positive whole number |
| `ezprice` | `{ price, vatTypeId, vatIncluded }` | `price\|vatTypeId\|1 or 0` | a price that is not finite |

Relations are **object ids** (`contentId`), not node ids. The VAT type id is the shop's VAT type (Setup > VAT types),
not a percentage; it is not checked here.
