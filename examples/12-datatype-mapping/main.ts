// Which GraphQL type each datatype answers, which datatypes are files, which can be written as values.
import assert from 'node:assert/strict';
import {
  DATATYPE_GRAPHQL_TYPES,
  FILE_DATATYPES,
  READ_ONLY_DATATYPES,
  VALUE_DATATYPES,
  type FieldValueInputs,
  type GraphQLValueTypes,
  type KnownDatatype,
  type ValueDatatype,
} from '@exponentialcms/datatypes';
import { show } from '../_mock/site.js';

function graphqlTypeOf(datatype: string): string {
  return (DATATYPE_GRAPHQL_TYPES as Record<string, string>)[datatype] ?? 'String'; // unmapped datatypes are text
}
function isKnown(datatype: string): datatype is KnownDatatype {
  return Object.prototype.hasOwnProperty.call(DATATYPE_GRAPHQL_TYPES, datatype);
}

assert.equal(graphqlTypeOf('ezimage'), 'Image');
assert.equal(graphqlTypeOf('ezselection'), '[SelectionOption!]!');
assert.equal(graphqlTypeOf('mycompany_colorpicker'), 'String');
assert.equal(isKnown('eztags'), true);
assert.equal(isKnown('toString'), false); // own keys only
assert.equal(Object.keys(DATATYPE_GRAPHQL_TYPES).length, 38);

// the named type inside a list type, and its TypeScript value type
const named = (graphqlType: string): string => graphqlType.replace(/[[\]!]/g, '');
assert.equal(named(DATATYPE_GRAPHQL_TYPES.ezcountry), 'Country');
type CountryValue = GraphQLValueTypes['Country'];
const de: CountryValue = { code: 'DE', name: 'Germany' };

// files take an upload, never a value
assert.deepEqual([...FILE_DATATYPES], ['ezimage', 'ezbinaryfile', 'ezmedia']);

// the datatypes this package writes as values, and what each takes
const writable: ValueDatatype[] = ['ezstring', 'ezdatetime', 'ezprice', 'eztags'];
const when: FieldValueInputs['ezdatetime'] = Date.now();
assert.ok(writable.every((d) => VALUE_DATATYPES.includes(d)));

// every mapped datatype is a value, a file, or read-only (with the reason)
const readOnly = (Object.keys(DATATYPE_GRAPHQL_TYPES) as KnownDatatype[]).filter(
  (d) => !VALUE_DATATYPES.includes(d) && !FILE_DATATYPES.includes(d),
);
show(de, writable, typeof when, 'read-only:', readOnly.join(' '));
assert.deepEqual([...readOnly].sort(), Object.keys(READ_ONLY_DATATYPES).sort());
assert.deepEqual(readOnly, ['ezsrrating', 'ezenum']);
