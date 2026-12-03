/**
 * The built-in datatypes of Exponential: the GraphQL type the API answers for each, and the string format a mutation
 * writes it in (FieldInput.value: the format of the CSV import and of the datatype's fromString()).
 */

import type * as V from './values.js';

/** The datatypes the kernel maps; any other datatype is a String (its text form). */
export const DATATYPE_GRAPHQL_TYPES = {
  ezstring: 'String',
  eztext: 'String',
  ezemail: 'String',
  ezisbn: 'String',
  ezidentifier: 'String',
  ezinteger: 'Int',
  ezfloat: 'Float',
  ezboolean: 'Boolean',
  ezdate: 'String',
  ezdatetime: 'String',
  eztime: 'String',
  ezxmltext: 'RichText',
  ezimage: 'Image',
  ezbinaryfile: 'BinaryFile',
  ezmedia: 'BinaryFile',
  ezprice: 'Price',
  ezurl: 'Link',
  ezselection: '[SelectionOption!]!',
  ezcountry: '[Country!]!',
  ezkeyword: '[String!]!',
  ezauthor: '[Author!]!',
  ezmatrix: 'Matrix',
  ezobjectrelation: 'Content',
  ezobjectrelationlist: '[Content!]!',
  ezgmaplocation: 'GeoLocation',
  ezsrrating: 'Rating',
  xrowmetadata: 'Metadata',
  ngenhancedlink: 'EnhancedLink',
  sckenhancedselection: '[String!]!',
  ngclasslist: '[String!]!',
  ezoption: 'OptionList',
  ezmultioption: '[OptionGroup!]!',
  ezrangeoption: 'Range',
  ezmultiprice: '[CurrencyPrice!]!',
  ezenum: '[EnumValue!]!',
  ezsubtreesubscription: 'Boolean',
  ezproductcategory: 'String',
  eztags: '[Tag!]!',
} as const satisfies Record<string, string>;

export type KnownDatatype = keyof typeof DATATYPE_GRAPHQL_TYPES;

/** The value types of the schema's own types, by name. */
export interface GraphQLValueTypes {
  String: string;
  Int: number;
  Float: number;
  Boolean: boolean;
  RichText: V.RichText;
  Image: V.Image;
  BinaryFile: V.BinaryFile;
  Price: V.Price;
  Link: V.Link;
  SelectionOption: V.SelectionOption;
  Country: V.Country;
  Author: V.Author;
  Matrix: V.Matrix;
  GeoLocation: V.GeoLocation;
  Rating: V.Rating;
  Metadata: V.Metadata;
  EnhancedLink: V.EnhancedLink;
  OptionList: V.OptionList;
  OptionGroup: V.OptionGroup;
  Range: V.Range;
  CurrencyPrice: V.CurrencyPrice;
  EnumValue: V.EnumValue;
  Tag: V.Tag;
  Content: V.ContentBase;
}

/** The datatypes whose fields take a file (multipart upload), never a value. */
export const FILE_DATATYPES: readonly string[] = ['ezimage', 'ezbinaryfile', 'ezmedia'];

/** The datatypes a mutation can write as a value, with the TypeScript type it takes. */
export interface FieldValueInputs {
  ezstring: string;
  eztext: string;
  ezemail: string;
  ezisbn: string;
  ezidentifier: string;
  ezinteger: number | bigint;
  ezfloat: number;
  ezboolean: boolean;
  /** A Date, epoch milliseconds of a Date, or an ISO 8601 string. */
  ezdate: Date | string | number;
  ezdatetime: Date | string | number;
  /** HH:MM or HH:MM:SS, or a Date (its local hours, minutes, seconds). */
  eztime: string | Date;
  /** Plain text (TEXT), simple HTML (HTML), or the stored XML. */
  ezxmltext: string;
  /** The names of the chosen options. */
  ezselection: string | string[];
  /** Country codes (DE, AT). */
  ezcountry: string | string[];
  ezkeyword: string | string[];
  ezurl: string | { url: string; text?: string };
  ezauthor: { name: string; email?: string }[];
  ezmatrix: string[][];
  /** Content object ids. */
  ezobjectrelation: number | null;
  ezobjectrelationlist: number[];
  ezprice: { price: number; vatTypeId: number; vatIncluded: boolean };
}

export type ValueDatatype = keyof FieldValueInputs;

/** A field of createContent/updateContent/translateContent. */
export interface FieldInput {
  identifier: string;
  value?: string;
  format?: 'TEXT' | 'HTML';
  /** A file of a multipart request (images, files, media); the clients of this SDK do not send multipart requests yet. */
  upload?: unknown;
}

/** Joins values as eZStringUtils::implodeStr() does: the delimiter and backslashes are escaped. */
export function implodeStr(values: readonly string[], delimiter = '|'): string {
  return values.map((v) => v.replace(/\\/g, '\\\\').split(delimiter).join(`\\${delimiter}`)).join(delimiter);
}

function unixSeconds(value: Date | string | number): string {
  const date = value instanceof Date ? value : new Date(value);
  const time = date.getTime();
  if (Number.isNaN(time)) {
    throw new TypeError(`Not a date: ${String(value)}`);
  }
  return String(Math.floor(time / 1000));
}

function list(value: string | readonly string[]): string[] {
  return typeof value === 'string' ? [value] : [...value];
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * The string a mutation writes for a value of a datatype (FieldInput.value). Throws a TypeError for a value the
 * datatype does not accept, before anything is sent.
 */
export function serializeFieldValue<T extends ValueDatatype>(datatype: T, value: FieldValueInputs[T]): string {
  const v: unknown = value;
  switch (datatype) {
    case 'ezstring':
    case 'eztext':
    case 'ezemail':
    case 'ezisbn':
    case 'ezidentifier':
    case 'ezxmltext':
      return String(v);
    case 'ezinteger':
      if (typeof v === 'bigint' || (typeof v === 'number' && Number.isInteger(v))) {
        return String(v);
      }
      throw new TypeError(`ezinteger takes a whole number, not ${String(v)}`);
    case 'ezfloat':
      if (typeof v === 'number' && Number.isFinite(v)) {
        return String(v);
      }
      throw new TypeError(`ezfloat takes a finite number, not ${String(v)}`);
    case 'ezboolean':
      return v ? '1' : '0';
    case 'ezdate':
    case 'ezdatetime':
      return unixSeconds(v as Date | string | number);
    case 'eztime': {
      if (v instanceof Date) {
        return `${pad(v.getHours())}:${pad(v.getMinutes())}:${pad(v.getSeconds())}`;
      }
      const text = String(v);
      if (!/^([01]?\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(text)) {
        throw new TypeError(`eztime takes HH:MM or HH:MM:SS, not ${text}`);
      }
      return text;
    }
    case 'ezselection':
      return implodeStr(list(v as string | string[]), '|');
    case 'ezcountry':
      return list(v as string | string[]).join(',');
    case 'ezkeyword': {
      const keywords = list(v as string | string[]);
      if (keywords.some((k) => k.includes(','))) {
        throw new TypeError('An ezkeyword keyword cannot hold a comma: the datatype splits keywords at commas');
      }
      return keywords.join(', ');
    }
    case 'ezurl': {
      const link = typeof v === 'string' ? { url: v } : (v as { url: string; text?: string });
      if (link.url.includes('|')) {
        throw new TypeError('An ezurl address cannot hold a |: the datatype reads the text after it');
      }
      return link.text === undefined ? link.url : `${link.url}|${link.text}`;
    }
    case 'ezauthor':
      return implodeStr(
        (v as { name: string; email?: string }[]).map((a) => implodeStr([a.name, a.email ?? ''], '|')),
        '&',
      );
    case 'ezmatrix':
      return implodeStr(
        (v as string[][]).map((row) => implodeStr(row, '|')),
        '&',
      );
    case 'ezobjectrelation':
      if (v !== null && (!Number.isInteger(v) || (v as number) <= 0)) {
        throw new TypeError(`ezobjectrelation takes an object id, not ${String(v)}`);
      }
      return v === null ? '' : String(v);
    case 'ezobjectrelationlist':
      for (const id of v as number[]) {
        if (!Number.isInteger(id) || id <= 0) {
          throw new TypeError(`ezobjectrelationlist takes object ids, not ${String(id)}`);
        }
      }
      return (v as number[]).join('-');
    case 'ezprice': {
      const price = v as { price: number; vatTypeId: number; vatIncluded: boolean };
      if (!Number.isFinite(price.price)) {
        throw new TypeError('ezprice takes a finite price');
      }
      return `${price.price}|${price.vatTypeId}|${price.vatIncluded ? 1 : 0}`;
    }
    default:
      throw new TypeError(`No value format for the datatype ${String(datatype)}`);
  }
}

/** A FieldInput for a value of a datatype; ezxmltext takes a format (TEXT, HTML) for text that is not XML. */
export function fieldInput<T extends ValueDatatype>(identifier: string, datatype: T, value: FieldValueInputs[T], format?: 'TEXT' | 'HTML'): FieldInput {
  const input: FieldInput = { identifier, value: serializeFieldValue(datatype, value) };
  if (format !== undefined) {
    if (datatype !== 'ezxmltext') {
      throw new TypeError('Only ezxmltext takes a format');
    }
    input.format = format;
  }
  return input;
}

/** The URL of an image in an alias, from the variations a query asked for (null when it was not asked for). */
export function imageVariation(image: Pick<V.Image, 'variations'> | null | undefined, alias: string): V.ImageVariation | null {
  return image?.variations.find((v) => v.alias === alias) ?? null;
}
