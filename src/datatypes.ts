/**
 * The built-in datatypes of Exponential: the GraphQL type the API answers for each, and the string format a mutation
 * writes it in (FieldInput.value: the format of the CSV import and of the datatype's fromString()).
 */

import type * as V from './values.js';

/**
 * The GraphQL type the API answers for each built-in datatype the kernel maps (`ezimage` is `Image`,
 * `ezselection` is `[SelectionOption!]!` ...). Any datatype not listed is a `String` holding its text form.
 * `@exponentialcms/codegen` reads it.
 *
 * @example
 * ```ts
 * import { DATATYPE_GRAPHQL_TYPES } from '@exponentialcms/datatypes';
 *
 * DATATYPE_GRAPHQL_TYPES.ezimage;     // 'Image'
 * DATATYPE_GRAPHQL_TYPES.ezselection; // '[SelectionOption!]!'
 * const graphqlType = (datatype: string): string =>
 *   (DATATYPE_GRAPHQL_TYPES as Record<string, string>)[datatype] ?? 'String';
 * ```
 */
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

/**
 * The identifiers of the datatypes in {@link DATATYPE_GRAPHQL_TYPES}.
 *
 * @example
 * ```ts
 * import { DATATYPE_GRAPHQL_TYPES, type KnownDatatype } from '@exponentialcms/datatypes';
 *
 * function isKnown(datatype: string): datatype is KnownDatatype {
 *   return Object.prototype.hasOwnProperty.call(DATATYPE_GRAPHQL_TYPES, datatype);
 * }
 * ```
 */
export type KnownDatatype = keyof typeof DATATYPE_GRAPHQL_TYPES;

/**
 * The TypeScript type of each GraphQL type of the schema by its name (`Image` is {@link Image}, `Int` is
 * `number`), for code that maps a datatype to its value type.
 *
 * @example
 * ```ts
 * import type { GraphQLValueTypes } from '@exponentialcms/datatypes';
 *
 * type ImageValue = GraphQLValueTypes['Image'];   // Image
 * type PriceValue = GraphQLValueTypes['Price'];   // Price
 * const width: ImageValue['width'] = 600;
 * ```
 */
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

/**
 * The datatypes whose fields take a file (a multipart upload), never a value: `ezimage`, `ezbinaryfile`,
 * `ezmedia`. A field of one of them is written with `FieldInput.upload`; {@link fieldInput} builds it.
 *
 * @example
 * ```ts
 * import { FILE_DATATYPES } from '@exponentialcms/datatypes';
 *
 * FILE_DATATYPES.includes('ezimage');  // true
 * FILE_DATATYPES.includes('ezstring'); // false
 * ```
 */
export const FILE_DATATYPES: readonly string[] = ['ezimage', 'ezbinaryfile', 'ezmedia'];

/**
 * The datatypes a mutation can write as a value, each with the TypeScript type
 * {@link serializeFieldValue} and {@link fieldInput} accept for it. Each is written in the format of the datatype's
 * `fromString()` in the Exponential 6.0.15 kernel (the format of the CSV import).
 *
 * @example
 * ```ts
 * import type { FieldValueInputs } from '@exponentialcms/datatypes';
 *
 * const when: FieldValueInputs['ezdatetime'] = new Date('2026-10-29T13:45:00Z');
 * const kinds: FieldValueInputs['ezselection'] = ['News', 'Featured'];
 * const price: FieldValueInputs['ezprice'] = { price: 19.9, vatTypeId: 1, vatIncluded: true };
 * const place: FieldValueInputs['ezgmaplocation'] = { latitude: 52.52, longitude: 13.405, address: 'Berlin' };
 * const tags: FieldValueInputs['eztags'] = [{ keyword: 'Mobility', parentId: 0, locale: 'eng-GB' }];
 * ```
 */
export interface FieldValueInputs {
  ezstring: string;
  eztext: string;
  /** An address; a control character (a line break) is refused. */
  ezemail: string;
  ezisbn: string;
  ezidentifier: string;
  /** A whole number from -2147483648 to 2147483647 (the kernel's integer column). */
  ezinteger: number | bigint;
  ezfloat: number;
  ezboolean: boolean;
  /** A Date, epoch milliseconds of a Date, an ISO 8601 string, or a string of digits (Unix seconds). */
  ezdate: Date | string | number;
  ezdatetime: Date | string | number;
  /** H:M[:S] text (hours 0 to 23), or a Date (its local hours, minutes, seconds). */
  eztime: string | Date;
  /** Plain text (TEXT), simple HTML (HTML), or the stored XML. */
  ezxmltext: string;
  /** The names of the chosen options. */
  ezselection: string | string[];
  /** Country codes (DE, AT): two letters each. */
  ezcountry: string | string[];
  ezkeyword: string | string[];
  ezurl: string | { url: string; text?: string };
  /** `id` is the author's id within the field (as the kernel's toString() writes it); omit it for a new author. */
  ezauthor: { name: string; email?: string; id?: number }[];
  ezmatrix: string[][];
  /** Content object ids. */
  ezobjectrelation: number | null;
  ezobjectrelationlist: number[];
  ezprice: { price: number; vatTypeId: number; vatIncluded: boolean };
  /** The point and its address; `null` empties the field. */
  ezgmaplocation: { latitude: number; longitude: number; address?: string } | null;
  /**
   * The metadata (xrowmetadata). The write replaces the whole value: a part left out is empty. `ogImage` is the
   * content object id of the Open Graph image.
   */
  xrowmetadata: {
    title?: string;
    description?: string;
    keywords?: string[];
    priority?: string | number;
    change?: string;
    sitemapUse?: boolean;
    canonicalUrl?: string;
    ogImage?: number | null;
    ogImageAlt?: string;
    license?: string;
    licenseHolder?: string;
    licenseYear?: string | number;
    licenseCustomUrl?: string;
    licenseCustomTerms?: string;
  };
  /** A link to content (by its object id) or to an address; `null` empties the field. */
  ngenhancedlink:
    | { type: 'internal'; contentId: number; label?: string; target?: 'link' | 'link_new_tab' | 'embed' | 'modal'; suffix?: string; rel?: string }
    | { type: 'external'; url: string; label?: string; target?: 'link' | 'link_new_tab'; rel?: string }
    | null;
  /** The identifiers of the chosen options. */
  sckenhancedselection: string | string[];
  /** Class identifiers. */
  ngclasslist: string | string[];
  /** The option set: its name and its choices, each with the price it adds. */
  ezoption: { name: string; options: { value: string; additionalPrice?: number }[] };
  /**
   * The option groups of the set. `defaultOption` is the index (from 0) of the group's preselected choice; the
   * serializer turns it into the option id the kernel gives that choice.
   */
  ezmultioption: {
    name?: string;
    groups: { name: string; options: { value: string; additionalPrice?: number }[]; defaultOption?: number }[];
  };
  ezrangeoption: { name: string; start: number; stop: number; step: number };
  /**
   * The VAT type (`-1` for dynamic VAT), whether the prices include VAT, and a price per currency; `type` `AUTO` marks
   * a price converted from the base currency (default `CUSTOM`).
   */
  ezmultiprice: { vatTypeId: number; vatIncluded: boolean; prices: { currency: string; value: number; type?: 'CUSTOM' | 'AUTO' }[] };
  /** Whether the subtree is subscribed to. */
  ezsubtreesubscription: boolean;
  /** A product category by its id (a number), by its name (a string), or both as the kernel's toString() writes them. */
  ezproductcategory: number | string | { name: string; id: number };
  /** The tags: an existing tag by its `id`, a new one without (or with `id` 0) under `parentId` (0: at the top). */
  eztags: { id?: number; keyword: string; parentId: number; locale: string }[];
}

/**
 * The identifiers of the datatypes in {@link FieldValueInputs}: the ones {@link serializeFieldValue} writes as a value.
 *
 * @example
 * ```ts
 * import type { ValueDatatype } from '@exponentialcms/datatypes';
 *
 * const writable: ValueDatatype[] = ['ezstring', 'ezxmltext', 'ezdatetime', 'eztags'];
 * ```
 */
export type ValueDatatype = keyof FieldValueInputs;

/**
 * The datatypes {@link serializeFieldValue} writes as a value, as a list (the keys of {@link FieldValueInputs}).
 *
 * @example
 * ```ts
 * import { VALUE_DATATYPES } from '@exponentialcms/datatypes';
 *
 * VALUE_DATATYPES.includes('eztags');  // true
 * VALUE_DATATYPES.includes('ezimage'); // false: a file
 * ```
 */
export const VALUE_DATATYPES: readonly string[] = [
  'ezstring', 'eztext', 'ezemail', 'ezisbn', 'ezidentifier', 'ezinteger', 'ezfloat', 'ezboolean', 'ezdate', 'ezdatetime',
  'eztime', 'ezxmltext', 'ezselection', 'ezcountry', 'ezkeyword', 'ezurl', 'ezauthor', 'ezmatrix', 'ezobjectrelation',
  'ezobjectrelationlist', 'ezprice', 'ezgmaplocation', 'xrowmetadata', 'ngenhancedlink', 'sckenhancedselection',
  'ngclasslist', 'ezoption', 'ezmultioption', 'ezrangeoption', 'ezmultiprice', 'ezsubtreesubscription',
  'ezproductcategory', 'eztags',
];

/**
 * What {@link fieldInput} takes for a field of a file datatype: the file (a `Blob` or `File`, sent as a multipart
 * upload by `@exponentialcms/client`), and the text the server stores with it: the alternative text of an image, the
 * file name shown for a file or media file (default: the uploaded file's name).
 *
 * @example
 * ```ts
 * import type { FileFieldInputs } from '@exponentialcms/datatypes';
 *
 * const photo: FileFieldInputs['ezimage'] = { file: new Blob(['...'], { type: 'image/jpeg' }), alternativeText: 'The team' };
 * const report: FileFieldInputs['ezbinaryfile'] = { file: new Blob(['%PDF']), fileName: 'report-2026.pdf' };
 * ```
 */
export interface FileFieldInputs {
  ezimage: { file: unknown; alternativeText?: string };
  ezbinaryfile: { file: unknown; fileName?: string };
  ezmedia: { file: unknown; fileName?: string };
}

/**
 * The file datatypes: `ezimage`, `ezbinaryfile`, `ezmedia` (the keys of {@link FileFieldInputs}).
 *
 * @example
 * ```ts
 * import type { FileDatatype } from '@exponentialcms/datatypes';
 *
 * const files: FileDatatype[] = ['ezimage', 'ezbinaryfile', 'ezmedia'];
 * ```
 */
export type FileDatatype = keyof FileFieldInputs;

/**
 * The datatypes a mutation can write: a value ({@link ValueDatatype}) or a file ({@link FileDatatype}).
 *
 * @example
 * ```ts
 * import type { WritableDatatype } from '@exponentialcms/datatypes';
 *
 * const datatypes: WritableDatatype[] = ['ezstring', 'ezimage', 'eztags'];
 * ```
 */
export type WritableDatatype = ValueDatatype | FileDatatype;

/**
 * What {@link fieldInput} takes for each writable datatype: {@link FieldValueInputs} and {@link FileFieldInputs}.
 *
 * @example
 * ```ts
 * import type { FieldWriteInputs } from '@exponentialcms/datatypes';
 *
 * const title: FieldWriteInputs['ezstring'] = 'Ten minutes of mobility';
 * const poster: FieldWriteInputs['ezimage'] = { file: new Blob([]), alternativeText: 'Poster' };
 * ```
 */
export type FieldWriteInputs = FieldValueInputs & FileFieldInputs;

/**
 * The built-in datatypes a mutation cannot write, each with the reason: their kernel datatype has no `fromString()`,
 * so the server ignores a value given for them (the mutation succeeds and nothing is stored).
 * {@link serializeFieldValue} and {@link fieldInput} refuse them with this reason.
 *
 * - `ezenum`: the kernel's eZEnumType does not implement `fromString()`; its values are only set in the edit form.
 * - `ezsrrating`: the rating is computed from the votes of visitors (the star rating's own rate action);
 *   ezsrRatingType has no `fromString()`.
 *
 * @example
 * ```ts
 * import { READ_ONLY_DATATYPES } from '@exponentialcms/datatypes';
 *
 * const reason = (READ_ONLY_DATATYPES as Record<string, string | undefined>)['ezsrrating'];
 * if (reason !== undefined) console.warn(`not written: ${reason}`);
 * ```
 */
export const READ_ONLY_DATATYPES = {
  ezenum:
    'the kernel datatype (eZEnumType) has no fromString(): the server ignores a value for it, its values are set in the edit form only',
  ezsrrating:
    'the rating is computed from the votes of visitors (the star rating rate action); the datatype (ezsrRatingType) has no fromString()',
} as const satisfies Record<string, string>;

/**
 * The datatypes in {@link READ_ONLY_DATATYPES}: `ezenum` and `ezsrrating`.
 *
 * @example
 * ```ts
 * import type { ReadOnlyDatatype } from '@exponentialcms/datatypes';
 *
 * const notWritten: ReadOnlyDatatype[] = ['ezenum', 'ezsrrating'];
 * ```
 */
export type ReadOnlyDatatype = keyof typeof READ_ONLY_DATATYPES;

/**
 * One field of `createContent`, `updateContent` and `translateContent`: the attribute identifier (the
 * administration's, whatever the naming style), and either a `value` in the datatype's string format, with an
 * optional `format` for rich text, or an `upload` (a file of a multipart request) with an optional `value` (the
 * image's alternative text, the file's name).
 *
 * @example
 * ```ts
 * import type { FieldInput } from '@exponentialcms/datatypes';
 *
 * const fields: FieldInput[] = [
 *   { identifier: 'title', value: 'Ten minutes of mobility' },
 *   { identifier: 'intro', value: 'First paragraph.\n\nSecond one.', format: 'TEXT' },
 * ];
 * ```
 */
export interface FieldInput {
  identifier: string;
  value?: string;
  format?: 'TEXT' | 'HTML';
  /** A file of a multipart request (images, files, media): `@exponentialcms/client` sends a Blob or File placed here as a multipart upload. */
  upload?: unknown;
}

/**
 * Joins values as the kernel's `eZStringUtils::implodeStr()` does: every backslash is doubled and every delimiter
 * inside a value is escaped with a backslash, so the datatype splits the text back into exactly these values.
 *
 * @param values - The values.
 * @param delimiter - The separator (default `|`).
 *
 * @example
 * ```ts
 * import { implodeStr } from '@exponentialcms/datatypes';
 *
 * implodeStr(['News', 'Features']);        // 'News|Features'
 * implodeStr(['A|B', 'C']);                // 'A\\|B|C'
 * implodeStr(['row 1', 'row 2'], '&');     // 'row 1&row 2'
 * ```
 */
export function implodeStr(values: readonly string[], delimiter = '|'): string {
  return values.map((v) => v.replace(/\\/g, '\\\\').split(delimiter).join(`\\${delimiter}`)).join(delimiter);
}

function refuse(message: string): never {
  throw new TypeError(message);
}

function unixSeconds(value: Date | string | number): string {
  const seconds = typeof value === 'string' ? /^\s*(-?)0*(\d+)\s*$/.exec(value) : null;
  if (seconds) {
    // Unix seconds already, as the kernel's toString() writes them; no leading zeros (the kernel refuses them)
    return seconds[2] === '0' ? '0' : `${seconds[1] ?? ''}${seconds[2] ?? ''}`;
  }
  const date = value instanceof Date ? value : new Date(value);
  const time = date.getTime();
  if (Number.isNaN(time)) {
    refuse(`Not a date: ${String(value)}`);
  }
  return String(Math.floor(time / 1000));
}

function list(value: string | readonly string[]): string[] {
  return typeof value === 'string' ? [value] : [...value];
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function finite(datatype: string, what: string, value: unknown): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    refuse(`${datatype} takes a finite number as ${what}, not ${String(value)}`);
  }
  return String(value);
}

function objectId(datatype: string, value: unknown): string {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {
    refuse(`${datatype} takes object ids, not ${String(value)}`);
  }
  return String(value);
}

function noControl(datatype: string, value: string): string {
  // eslint-disable-next-line no-control-regex
  if (/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(value)) {
    refuse(`${datatype} cannot hold a control character`);
  }
  return value;
}

/** The scheme of a URL that may run script (as the kernel's eZURLType::unsafeURLScheme() finds it), or null. */
function unsafeScheme(url: string): string | null {
  let probe = url;
  for (let i = 0; i < 3; i++) {
    const decoded = probe
      .replace(/&#(x[0-9a-f]+|[0-9]+);?/gi, (_m, code: string) => {
        const n = code[0] === 'x' || code[0] === 'X' ? parseInt(code.slice(1), 16) : parseInt(code, 10);
        return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '';
      })
      .replace(/&colon;/gi, ':')
      .replace(/&tab;/gi, '\t')
      .replace(/&newline;/gi, '\n')
      .replace(/&amp;/gi, '&');
    if (decoded === probe) break;
    probe = decoded;
  }
  // eslint-disable-next-line no-control-regex
  const match = /^([a-z][a-z0-9+.-]*):/i.exec(probe.replace(/[\x00-\x20\x7f]+/g, ''));
  const scheme = match?.[1]?.toLowerCase();
  return scheme !== undefined && ['javascript', 'vbscript', 'data', 'livescript', 'mocha'].includes(scheme) ? scheme : null;
}

function safeUrl(datatype: string, url: string): string {
  const scheme = unsafeScheme(url);
  if (scheme !== null) {
    refuse(`${datatype} refuses a ${scheme}: address (it could run script)`);
  }
  return url;
}

/** The text of an XML element as PHP's DOMDocument::saveXML() writes it. */
function xmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\r/g, '&#13;');
}

function xmlElement(name: string, value: string): string {
  return value === '' ? `<${name}/>` : `<${name}>${xmlText(value)}</${name}>`;
}

/** The number of bytes of a string in UTF-8 (the length PHP's serialize() counts). */
function utf8Length(value: string): number {
  let bytes = 0;
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0;
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
}

/** A list of strings as PHP's serialize() writes it. */
function phpSerializeStrings(values: readonly string[]): string {
  return `a:${values.length}:{${values.map((v, i) => `i:${i};s:${utf8Length(v)}:"${v}";`).join('')}}`;
}

function options(datatype: string, choices: readonly { value: string; additionalPrice?: number }[]): string[] {
  const out: string[] = [];
  for (const choice of choices) {
    out.push(String(choice.value), choice.additionalPrice === undefined ? '' : finite(datatype, 'an additional price', choice.additionalPrice));
  }
  return out;
}

/**
 * The string a mutation writes for a value of a datatype (`FieldInput.value`): the format of the datatype's
 * `fromString()` in the Exponential 6.0.15 kernel and of the CSV import. It refuses a value the datatype would refuse
 * or read differently, before anything is sent.
 *
 * @param datatype - One of {@link ValueDatatype}.
 * @param value - The value, typed by the datatype.
 * @returns The string for `FieldInput.value`.
 * @throws TypeError for a value the datatype does not accept, an empty value the datatype would ignore (an empty
 * `ezselection`, `ezurl`, `ezidentifier`, `ezoption` or `ezmultioption`), a file datatype (use {@link fieldInput}), a
 * datatype that cannot be written ({@link READ_ONLY_DATATYPES}), or a datatype this package does not know.
 *
 * @example
 * ```ts
 * import { serializeFieldValue } from '@exponentialcms/datatypes';
 *
 * serializeFieldValue('ezinteger', 42);                                   // '42'
 * serializeFieldValue('ezboolean', true);                                 // '1'
 * serializeFieldValue('ezdatetime', new Date('2026-10-29T13:45:00Z'));    // '1793281500'
 * serializeFieldValue('ezselection', ['News', 'Featured']);               // 'News|Featured'
 * serializeFieldValue('ezobjectrelationlist', [312, 318]);                // '312-318'
 * serializeFieldValue('ezgmaplocation', { latitude: 52.52, longitude: 13.405, address: 'Berlin' }); // '1|#52.52|#13.405|#Berlin'
 * ```
 */
export function serializeFieldValue<T extends ValueDatatype>(datatype: T, value: FieldValueInputs[T]): string {
  const text = serializeValue(datatype, value);
  if (text === '' && KEPT_ON_EMPTY.includes(datatype)) {
    refuse(`An empty ${datatype} value leaves the field as it is (the datatype's fromString() ignores it): it cannot be emptied through a mutation`);
  }
  return text;
}

/** The datatypes whose fromString() keeps the stored value when it is given an empty text. */
const KEPT_ON_EMPTY: readonly string[] = ['ezselection', 'ezurl', 'ezidentifier', 'ezoption', 'ezmultioption'];

function serializeValue(datatype: ValueDatatype, value: unknown): string {
  const v = value;
  switch (datatype as string) {
    case 'ezstring':
    case 'eztext':
    case 'ezisbn':
    case 'ezidentifier':
    case 'ezxmltext':
      return String(v);
    case 'ezemail': {
      const address = String(v);
      // the kernel trims the address and refuses any control character left (a line break starts a mail header)
      // eslint-disable-next-line no-control-regex
      if (/[\x00-\x1F\x7F]/.test(address.trim())) {
        refuse('ezemail cannot hold a control character');
      }
      return address;
    }
    case 'ezinteger': {
      if (typeof v === 'bigint' || (typeof v === 'number' && Number.isInteger(v))) {
        // the kernel's integer column; Number() of a bigint is exact enough near these limits
        if (Number(v) < -2147483648 || Number(v) > 2147483647) {
          refuse(`ezinteger takes a whole number from -2147483648 to 2147483647, not ${String(v)}`);
        }
        return String(v);
      }
      return refuse(`ezinteger takes a whole number, not ${String(v)}`);
    }
    case 'ezfloat':
      if (typeof v === 'number' && Number.isFinite(v)) {
        return String(v);
      }
      return refuse(`ezfloat takes a finite number, not ${String(v)}`);
    case 'ezboolean':
    case 'ezsubtreesubscription':
      return v ? '1' : '0';
    case 'ezdate':
    case 'ezdatetime':
      return unixSeconds(v as Date | string | number);
    case 'eztime': {
      if (v instanceof Date) {
        return `${pad(v.getHours())}:${pad(v.getMinutes())}:${pad(v.getSeconds())}`;
      }
      const text = String(v);
      const parts = /^(\d{1,4}):(\d{1,4})(?::(\d{1,4}))?$/.exec(text);
      if (!parts || Number(parts[1]) > 23 || Number(parts[2]) > 59 || Number(parts[3] ?? 0) > 59) {
        refuse(`eztime takes HH:MM or HH:MM:SS, not ${text}`);
      }
      return text;
    }
    case 'ezselection':
      return implodeStr(list(v as string | string[]), '|');
    case 'ezcountry':
      return list(v as string | string[])
        .map((code) => (/^[A-Za-z]{2}$/.test(code) ? code.toUpperCase() : refuse(`ezcountry takes two-letter country codes, not ${code}`)))
        .join(',');
    case 'ezkeyword': {
      const keywords = list(v as string | string[]);
      if (keywords.some((k) => k.includes(','))) {
        refuse('An ezkeyword keyword cannot hold a comma: the datatype splits keywords at commas');
      }
      if (keywords.some((k) => [...k.trim()].length > 255)) {
        refuse('An ezkeyword keyword has at most 255 characters: the datatype cuts a longer one');
      }
      return keywords.join(', ');
    }
    case 'ezurl': {
      const link = typeof v === 'string' ? { url: v } : (v as { url: string; text?: string });
      if (link.url.includes('|')) {
        refuse('An ezurl address cannot hold a |: the datatype reads the text after it');
      }
      safeUrl('ezurl', link.url);
      return link.text === undefined || link.text === '' ? link.url : `${link.url}|${link.text}`;
    }
    case 'ezauthor':
      return implodeStr(
        (v as { name: string; email?: string; id?: number }[]).map((a) => {
          if (a.id !== undefined && (!Number.isSafeInteger(a.id) || a.id < 0)) {
            refuse(`ezauthor takes a whole number as an author id, not ${String(a.id)}`);
          }
          return implodeStr(a.id === undefined ? [a.name, a.email ?? ''] : [a.name, a.email ?? '', String(a.id)], '|');
        }),
        '&',
      );
    case 'ezmatrix':
      return implodeStr(
        (v as string[][]).map((row) => implodeStr(row, '|')),
        '&',
      );
    case 'ezobjectrelation':
      if (v !== null && (!Number.isSafeInteger(v) || (v as number) <= 0)) {
        refuse(`ezobjectrelation takes an object id, not ${String(v)}`);
      }
      return v === null ? '' : String(v);
    case 'ezobjectrelationlist':
      return (v as number[]).map((id) => objectId('ezobjectrelationlist', id)).join('-');
    case 'ezprice': {
      const price = v as FieldValueInputs['ezprice'];
      if (typeof price.price !== 'number' || !Number.isFinite(price.price)) {
        refuse('ezprice takes a finite price');
      }
      if (!Number.isSafeInteger(price.vatTypeId)) {
        refuse(`ezprice takes a VAT type id (a whole number), not ${String(price.vatTypeId)}`);
      }
      return `${price.price}|${price.vatTypeId}|${price.vatIncluded ? 1 : 0}`;
    }
    case 'ezgmaplocation': {
      const place = v as FieldValueInputs['ezgmaplocation'];
      if (place === null) {
        return '';
      }
      const latitude = finite('ezgmaplocation', 'the latitude', place.latitude);
      const longitude = finite('ezgmaplocation', 'the longitude', place.longitude);
      return `1|#${latitude}|#${longitude}|#${place.address ?? ''}`;
    }
    case 'xrowmetadata': {
      const meta = v as FieldValueInputs['xrowmetadata'];
      const text = (name: string, value: string | number | undefined): string => {
        const s = value === undefined ? '' : String(value);
        noControl('xrowmetadata', s);
        if (/&(?:amp|lt|gt|quot|apos|#0*39|#x0*27);/i.test(s)) {
          refuse(`xrowmetadata ${name} cannot hold an HTML entity: the datatype decodes it once more when it reads the value`);
        }
        return s;
      };
      const keywords = meta.keywords ?? [];
      if (keywords.some((k) => k.includes(','))) {
        refuse('An xrowmetadata keyword cannot hold a comma: the datatype splits keywords at commas');
      }
      if (meta.ogImage !== undefined && meta.ogImage !== null) {
        objectId('xrowmetadata', meta.ogImage);
      }
      const elements: [string, string][] = [
        ['title', text('title', meta.title)],
        ['keywords', text('keywords', keywords.join(','))],
        ['description', text('description', meta.description)],
        ['canonical_url', safeUrl('xrowmetadata', text('canonicalUrl', meta.canonicalUrl))],
        ['priority', text('priority', meta.priority)],
        ['change', text('change', meta.change)],
        ['sitemap_use', meta.sitemapUse === undefined ? '0' : meta.sitemapUse ? '1' : '0'],
        ['og_image', meta.ogImage === undefined || meta.ogImage === null ? '' : String(meta.ogImage)],
        ['og_image_width', ''],
        ['og_image_height', ''],
        ['og_image_alt', text('ogImageAlt', meta.ogImageAlt)],
        ['og_image_type', ''],
        ['license', text('license', meta.license)],
        ['license_holder', text('licenseHolder', meta.licenseHolder)],
        ['license_year', text('licenseYear', meta.licenseYear)],
        ['license_custom_url', text('licenseCustomUrl', meta.licenseCustomUrl)],
        ['license_custom_terms', text('licenseCustomTerms', meta.licenseCustomTerms)],
      ];
      return `<?xml version="1.0" encoding="UTF-8"?>\n<MetaData>${elements.map(([name, value]) => xmlElement(name, value)).join('')}</MetaData>\n`;
    }
    case 'ngenhancedlink': {
      const link = v as FieldValueInputs['ngenhancedlink'];
      if (link === null) {
        return '';
      }
      const targets = link.type === 'internal' ? ['link', 'link_new_tab', 'embed', 'modal'] : ['link', 'link_new_tab'];
      if (link.target !== undefined && !targets.includes(link.target)) {
        refuse(`ngenhancedlink takes the target ${targets.join(', ')} for an ${link.type} link, not ${String(link.target)}`);
      }
      const data: Record<string, string | number> = { type: link.type };
      if (link.type === 'internal') {
        data['id'] = Number(objectId('ngenhancedlink', link.contentId));
      } else if (link.type === 'external') {
        if (typeof link.url !== 'string' || link.url.trim() === '') {
          refuse('ngenhancedlink takes an address for an external link');
        }
        data['url'] = safeUrl('ngenhancedlink', link.url);
      } else {
        refuse(`ngenhancedlink takes the type internal or external, not ${String((link as { type: unknown }).type)}`);
      }
      if (link.label !== undefined) data['label'] = link.label;
      if (link.target !== undefined) data['target'] = link.target;
      if (link.type === 'internal' && link.suffix !== undefined) data['suffix'] = link.suffix;
      if (link.rel !== undefined) data['rel_attribute'] = link.rel;
      return JSON.stringify(data);
    }
    case 'sckenhancedselection': {
      const identifiers = list(v as string | string[]);
      // toString() writes one identifier as it is, several as PHP's serialize() writes a list; fromString() reads
      // both. One identifier that looks like serialized PHP is written as a list too, so it is not read as one.
      const only = identifiers.length === 1 ? identifiers[0] : undefined;
      if (only !== undefined && only !== '' && !/^(?:N;|[a-zA-Z]:)/.test(only)) {
        return only;
      }
      return phpSerializeStrings(identifiers);
    }
    case 'ngclasslist': {
      const identifiers = list(v as string | string[]);
      for (const identifier of identifiers) {
        if (!/^[A-Za-z0-9_]+$/.test(identifier)) {
          refuse(`ngclasslist takes class identifiers (letters, digits, _), not ${identifier}`);
        }
      }
      return identifiers.join(',');
    }
    case 'ezoption': {
      const option = v as FieldValueInputs['ezoption'];
      return implodeStr([String(option.name), ...options('ezoption', option.options)], '|');
    }
    case 'ezmultioption': {
      const set = v as FieldValueInputs['ezmultioption'];
      // The kernel numbers the choices of the whole set from 1 in order: the default of a group is that number.
      let counter = 0;
      const groups = set.groups.map((group) => {
        const first = counter + 1;
        counter += group.options.length;
        let defaultId = '';
        if (group.defaultOption !== undefined) {
          if (!Number.isInteger(group.defaultOption) || group.defaultOption < 0 || group.defaultOption >= group.options.length) {
            refuse(`ezmultioption takes the index of one of the group's choices as defaultOption, not ${String(group.defaultOption)}`);
          }
          defaultId = String(first + group.defaultOption);
        }
        return implodeStr([String(group.name), defaultId, ...options('ezmultioption', group.options)], '|');
      });
      return implodeStr([set.name ?? '', ...groups], '&');
    }
    case 'ezrangeoption': {
      const range = v as FieldValueInputs['ezrangeoption'];
      return [
        String(range.name),
        finite('ezrangeoption', 'the start', range.start),
        finite('ezrangeoption', 'the stop', range.stop),
        finite('ezrangeoption', 'the step', range.step),
      ].join('|');
    }
    case 'ezmultiprice': {
      const multi = v as FieldValueInputs['ezmultiprice'];
      if (!Number.isSafeInteger(multi.vatTypeId)) {
        refuse(`ezmultiprice takes a VAT type id (a whole number), not ${String(multi.vatTypeId)}`);
      }
      const parts = [String(multi.vatTypeId), multi.vatIncluded ? '1' : '2'];
      for (const price of multi.prices) {
        if (typeof price.currency !== 'string' || price.currency.trim() === '') {
          refuse('ezmultiprice takes a currency code for every price');
        }
        if (price.type !== undefined && price.type !== 'CUSTOM' && price.type !== 'AUTO') {
          refuse(`ezmultiprice takes the price type CUSTOM or AUTO, not ${String(price.type)}`);
        }
        parts.push(price.currency, finite('ezmultiprice', 'a price', price.value), price.type ?? 'CUSTOM');
      }
      return implodeStr(parts, '|');
    }
    case 'ezproductcategory': {
      const category = v as FieldValueInputs['ezproductcategory'];
      const id = (n: unknown): string =>
        typeof n === 'number' && Number.isSafeInteger(n) && n > 0 ? String(n) : refuse(`ezproductcategory takes a category id, not ${String(n)}`);
      if (typeof category === 'number') {
        return `|${id(category)}`; // nothing before the last | : the id alone
      }
      if (typeof category === 'string') {
        if (category === '') refuse('ezproductcategory takes a category name, not an empty one');
        return `${category}|`; // nothing after the last | : the name alone, even one that holds a |
      }
      return `${category.name}|${id(category.id)}`;
    }
    case 'eztags': {
      const tags = v as FieldValueInputs['eztags'];
      const ids: string[] = [];
      const keywords: string[] = [];
      const parents: string[] = [];
      const locales: string[] = [];
      for (const tag of tags) {
        const tagId = tag.id ?? 0;
        if (!Number.isSafeInteger(tagId) || tagId < 0) refuse(`eztags takes a tag id (a whole number), not ${String(tag.id)}`);
        if (!Number.isSafeInteger(tag.parentId) || tag.parentId < 0) refuse(`eztags takes a parent tag id (a whole number), not ${String(tag.parentId)}`);
        for (const [what, text] of [['keyword', tag.keyword], ['locale', tag.locale]] as const) {
          if (typeof text !== 'string' || text.trim() === '') refuse(`eztags takes a ${what} for every tag`);
          if (text.includes('|#')) refuse(`An eztags ${what} cannot hold |#: the datatype splits at it`);
        }
        ids.push(String(tagId));
        keywords.push(tag.keyword);
        parents.push(String(tag.parentId));
        locales.push(tag.locale);
      }
      return [...ids, ...keywords, ...parents, ...locales].join('|#');
    }
    default:
      if (FILE_DATATYPES.includes(datatype)) {
        return refuse(`${datatype} takes a file, not a value: use fieldInput() with { file }`);
      }
      if (Object.prototype.hasOwnProperty.call(READ_ONLY_DATATYPES, datatype)) {
        return refuse(`${datatype} cannot be written: ${READ_ONLY_DATATYPES[datatype as unknown as ReadOnlyDatatype]}`);
      }
      return refuse(`No value format for the datatype ${String(datatype)}`);
  }
}

/**
 * A {@link FieldInput} for a value of a datatype: `{ identifier, value }`, plus `format` (`TEXT` or `HTML`) for an
 * `ezxmltext` field whose value is not the stored XML. For a file datatype (`ezimage`, `ezbinaryfile`, `ezmedia`):
 * `{ identifier, upload }`, plus `value` holding the image's alternative text or the file's name.
 *
 * @param identifier - The attribute identifier.
 * @param datatype - The attribute's datatype.
 * @param value - The value, or for a file datatype the file and its text.
 * @param format - Only for `ezxmltext`.
 * @throws TypeError for a value the datatype does not accept, a format on another datatype, or a datatype that
 * cannot be written ({@link READ_ONLY_DATATYPES}).
 *
 * @example
 * ```ts
 * import { fieldInput } from '@exponentialcms/datatypes';
 *
 * const fields = [
 *   fieldInput('title', 'ezstring', 'Ten minutes of mobility'),
 *   fieldInput('intro', 'ezxmltext', '<p>First paragraph.</p>', 'HTML'),
 *   fieldInput('publish_date', 'ezdatetime', '2026-10-29T13:45:00Z'),
 *   fieldInput('image', 'ezimage', { file: new Blob([]), alternativeText: 'Stretching' }),
 * ];
 * ```
 */
export function fieldInput<T extends WritableDatatype>(identifier: string, datatype: T, value: FieldWriteInputs[T], format?: 'TEXT' | 'HTML'): FieldInput {
  if (format !== undefined && datatype !== 'ezxmltext') {
    throw new TypeError('Only ezxmltext takes a format');
  }
  if (FILE_DATATYPES.includes(datatype)) {
    const file = value as { file?: unknown; alternativeText?: string; fileName?: string } | null;
    if (file === null || typeof file !== 'object' || file.file === undefined || file.file === null) {
      throw new TypeError(`${datatype} takes { file }: the file is sent as a multipart upload`);
    }
    const text = datatype === 'ezimage' ? file.alternativeText : file.fileName;
    const input: FieldInput = { identifier, upload: file.file };
    if (text !== undefined && text !== '') {
      if (text.includes('|')) {
        throw new TypeError(`The text of an ${datatype} upload cannot hold a |: the server turns it into a space`);
      }
      input.value = text;
    }
    return input;
  }
  const input: FieldInput = { identifier, value: serializeFieldValue(datatype as ValueDatatype, value as FieldValueInputs[ValueDatatype]) };
  if (format !== undefined) {
    input.format = format;
  }
  return input;
}

/**
 * The variation of an image in one alias, from the `variations` a query asked for; `null` when the image is empty
 * or that alias was not asked for.
 *
 * @param image - The image (or null).
 * @param alias - The alias name.
 *
 * @example
 * ```ts
 * import { imageVariation } from '@exponentialcms/datatypes';
 *
 * const medium = imageVariation(article.image, 'medium');
 * const src = medium?.url ?? '/placeholder.svg';
 * ```
 */
export function imageVariation(image: Pick<V.Image, 'variations'> | null | undefined, alias: string): V.ImageVariation | null {
  return image?.variations.find((v) => v.alias === alias) ?? null;
}
