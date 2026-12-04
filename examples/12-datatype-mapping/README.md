# 12: The datatype mapping

**Shows:** `DATATYPE_GRAPHQL_TYPES`, `KnownDatatype`, `GraphQLValueTypes`, `FILE_DATATYPES`, `ValueDatatype`,
`FieldValueInputs`.

```bash
npm run build && npm run examples -- 12
```

- `DATATYPE_GRAPHQL_TYPES` holds the 38 datatypes the kernel maps. Every other datatype is a `String` with the
  datatype's text form (`mapped: false` in the server's `contentClasses`).
- `GraphQLValueTypes` maps a GraphQL type name to its TypeScript value type.
- `FILE_DATATYPES` take an `upload`; `ValueDatatype` are the 21 datatypes `serializeFieldValue()` writes. The rest
  (`ezgmaplocation`, `eztags`, `ezoption` ...) have no value format in this package: write them with their text form
  yourself, if the server's datatype reads one.
