// Which GraphQL type each datatype answers, which datatypes are files, which can be written as values.
import assert from 'node:assert/strict';
import {
  DATATYPE_GRAPHQL_TYPES,
  FILE_DATATYPES,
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
const writable: ValueDatatype[] = ['ezstring', 'ezdatetime', 'ezprice'];
const when: FieldValueInputs['ezdatetime'] = Date.now();
const readOnly = (Object.keys(DATATYPE_GRAPHQL_TYPES) as KnownDatatype[]).filter(
  (d) => !(['ezstring', 'eztext', 'ezemail', 'ezisbn', 'ezidentifier', 'ezinteger', 'ezfloat', 'ezboolean', 'ezdate', 'ezdatetime', 'eztime', 'ezxmltext', 'ezselection', 'ezcountry', 'ezkeyword', 'ezurl', 'ezauthor', 'ezmatrix', 'ezobjectrelation', 'ezobjectrelationlist', 'ezprice'] as string[]).includes(d) && !FILE_DATATYPES.includes(d),
);
show(de, writable, typeof when, 'no value format here for:', readOnly.join(' '));
assert.ok(readOnly.includes('eztags'));
assert.ok(readOnly.includes('ezgmaplocation'));
