# Value formats of mutations

A mutation writes a field as a string (`FieldInput.value`) in the format the datatype's `fromString()` reads: the
format of Exponential's CSV import. Lists use `eZStringUtils::implodeStr()`, which escapes the delimiter and the
backslash with a backslash; `implodeStr()` here does the same. A rich text field also takes `format: TEXT` (a
paragraph per block of text parted by an empty line) or `format: HTML` (simple HTML).

The kernel's reference: `doc/eng-us/features/6.0/graphql.md`, "Fields: FieldInput", and the `fromString()` of each
datatype in `kernel/classes/datatypes/`.
