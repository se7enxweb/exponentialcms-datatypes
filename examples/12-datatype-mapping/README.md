# 12: The datatype mapping

**Shows:** `DATATYPE_GRAPHQL_TYPES`, `KnownDatatype`, `GraphQLValueTypes`, `FILE_DATATYPES`, `ValueDatatype`,
`VALUE_DATATYPES`, `READ_ONLY_DATATYPES`, `FieldValueInputs`.

```bash
npm run build && npm run examples -- 12
```

- `DATATYPE_GRAPHQL_TYPES` holds the 38 datatypes the kernel maps. Every other datatype is a `String` with the
  datatype's text form (`mapped: false` in the server's `contentClasses`).
- `GraphQLValueTypes` maps a GraphQL type name to its TypeScript value type.
- `FILE_DATATYPES` take an `upload`; `ValueDatatype` (as a list: `VALUE_DATATYPES`) are the 33 datatypes
  `serializeFieldValue()` writes. The other two (`ezenum`, `ezsrrating`) cannot be written: `READ_ONLY_DATATYPES`
  says why for each.
