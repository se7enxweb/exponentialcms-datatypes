/**
 * @exponentialcms/datatypes: the value types of Exponential's GraphQL API (Image, RichText, Price ...), the GraphQL
 * type of each built-in datatype, and the string formats a mutation writes field values in.
 */
export * from './values.js';
export {
  DATATYPE_GRAPHQL_TYPES,
  FILE_DATATYPES,
  fieldInput,
  imageVariation,
  implodeStr,
  serializeFieldValue,
} from './datatypes.js';
export type { FieldInput, FieldValueInputs, GraphQLValueTypes, KnownDatatype, ValueDatatype } from './datatypes.js';
