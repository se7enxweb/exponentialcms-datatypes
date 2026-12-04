/**
 * The values of fields as the GraphQL API of Exponential answers them: one type per GraphQL type of the schema
 * (Image, RichText, BinaryFile ...). Every field of a type is optional in a query, so the generated types of
 * @exponentialcms/codegen pick the fields a query asks for; these are the full shapes.
 */

/**
 * An ISO 8601 date and time as the API sends it: `published`, `modified`, and `ezdatetime` fields
 * (`2026-10-29T13:45:00+00:00`). A plain string at run time; the alias documents the format.
 *
 * @example
 * ```ts
 * import type { IsoDateTime } from '@exponentialcms/datatypes';
 *
 * const published: IsoDateTime = '2026-10-29T13:45:00+00:00';
 * new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date(published)); // '29 Oct 2026'
 * ```
 */
export type IsoDateTime = string;
/**
 * A date without a time, as an `ezdate` field answers it: `2026-10-29`. Parse it as a calendar date,
 * not as an instant: `new Date('2026-10-29')` is midnight UTC, which is the day before in America.
 *
 * @example
 * ```ts
 * import type { IsoDate } from '@exponentialcms/datatypes';
 *
 * const day: IsoDate = '2026-10-29';
 * const [year, month, date] = day.split('-').map(Number);
 * ```
 */
export type IsoDate = string;
/**
 * A time of day, as an `eztime` field answers it: `13:45:00`. No date and no time zone.
 *
 * @example
 * ```ts
 * import type { IsoTime } from '@exponentialcms/datatypes';
 *
 * const opens: IsoTime = '09:30:00';
 * const [hours, minutes] = opens.split(':').map(Number);
 * ```
 */
export type IsoTime = string;

/**
 * The value of an `ezimage` field (GraphQL type `Image`). Every size is an image alias of the site's `image.ini`,
 * made by the server when it is first asked for. `url`, `width`, `height` and `mimeType` take an `alias` argument in
 * the query; `variations(aliases: [...])` returns several at once. Every field is `null` for an empty image.
 *
 * @example
 * ```ts
 * import type { Image } from '@exponentialcms/datatypes';
 *
 * // query: image { alt url(alias: "medium") width(alias: "medium") variations(aliases: ["small", "large"]) { alias url width height mimeType } }
 * function hasImage(image: Pick<Image, 'url'> | null): boolean {
 *   return image?.url != null;
 * }
 * ```
 */
export interface Image {
  url: string | null;
  width: number | null;
  height: number | null;
  mimeType: string | null;
  alt: string | null;
  variations: ImageVariation[];
}

/**
 * One alias of an image, as `variations(aliases:)` answers it: the alias name, its address and its size.
 *
 * @example
 * ```ts
 * import type { ImageVariation } from '@exponentialcms/datatypes';
 *
 * const small: ImageVariation = { alias: 'small', url: '/var/site/storage/images/a-small.jpg', width: 300, height: 200, mimeType: 'image/jpeg' };
 * const srcsetEntry = small.url && small.width ? `${small.url} ${small.width}w` : null;
 * ```
 */
export interface ImageVariation {
  alias: string;
  url: string | null;
  width: number | null;
  height: number | null;
  mimeType: string | null;
}

/**
 * The value of an `ezxmltext` field (GraphQL type `RichText`): the rendered `html`, the plain `text`, the stored
 * `xml`, and an `excerpt(length:)` of the text. The HTML is made by the server from editors' content; sanitize it
 * before rendering if you do not trust your editors (`@exponentialcms/richtext` does).
 *
 * @example
 * ```ts
 * import type { RichText } from '@exponentialcms/datatypes';
 *
 * function teaser(body: Pick<RichText, 'excerpt' | 'text'>): string {
 *   return body.excerpt ?? body.text?.slice(0, 200) ?? '';
 * }
 * ```
 */
export interface RichText {
  html: string | null;
  text: string | null;
  xml: string | null;
  excerpt: string | null;
}

/**
 * The value of an `ezbinaryfile` or `ezmedia` field (GraphQL type `BinaryFile`): the original file name, its
 * MIME type, its size in bytes and its download address.
 *
 * @example
 * ```ts
 * import type { BinaryFile } from '@exponentialcms/datatypes';
 *
 * function downloadLabel(file: BinaryFile): string {
 *   const kb = file.size === null ? '?' : Math.ceil(file.size / 1024);
 *   return `${file.fileName ?? 'file'} (${kb} KB)`;
 * }
 * ```
 */
export interface BinaryFile {
  fileName: string | null;
  mimeType: string | null;
  size: number | null;
  url: string | null;
}

/**
 * The value of an `ezprice` field (GraphQL type `Price`): the stored `price`, the price including and excluding
 * VAT, and the VAT percentage.
 *
 * @example
 * ```ts
 * import type { Price } from '@exponentialcms/datatypes';
 *
 * function format(price: Price, locale = 'de-DE', currency = 'EUR'): string {
 *   return price.incVat === null ? '' : new Intl.NumberFormat(locale, { style: 'currency', currency }).format(price.incVat);
 * }
 * ```
 */
export interface Price {
  price: number | null;
  incVat: number | null;
  exVat: number | null;
  vatPercent: number | null;
}

/**
 * The value of an `ezurl` field (GraphQL type `Link`): the address and its optional link text.
 *
 * @example
 * ```ts
 * import type { Link } from '@exponentialcms/datatypes';
 *
 * const link: Link = { url: 'https://exponential.earth', text: 'Exponential' };
 * const label = link.text ?? link.url ?? '';
 * ```
 */
export interface Link {
  url: string | null;
  text: string | null;
}

/**
 * One chosen option of an `ezselection` field (the field is `[SelectionOption!]!`): its id and its name.
 *
 * @example
 * ```ts
 * import type { SelectionOption } from '@exponentialcms/datatypes';
 *
 * const chosen: SelectionOption[] = [{ id: 1, name: 'News' }];
 * const names = chosen.map((o) => o.name).filter(Boolean).join(', ');
 * ```
 */
export interface SelectionOption {
  id: number;
  name: string | null;
}

/**
 * One country of an `ezcountry` field (the field is `[Country!]!`): its code and its name.
 *
 * @example
 * ```ts
 * import type { Country } from '@exponentialcms/datatypes';
 *
 * const countries: Country[] = [{ code: 'DE', name: 'Germany' }, { code: 'AT', name: 'Austria' }];
 * const codes = countries.map((c) => c.code); // ['DE', 'AT']
 * ```
 */
export interface Country {
  code: string;
  name: string | null;
}

/**
 * One author of an `ezauthor` field (the field is `[Author!]!`). Only the name is in the schema: e-mail addresses
 * are never answered.
 *
 * @example
 * ```ts
 * import type { Author } from '@exponentialcms/datatypes';
 *
 * const authors: Author[] = [{ name: 'Ada' }, { name: 'Grace' }];
 * const byline = authors.map((a) => a.name).join(' and ');
 * ```
 */
export interface Author {
  name: string | null;
}

/**
 * The value of an `ezmatrix` field (GraphQL type `Matrix`): the column names and the rows of cells.
 *
 * @example
 * ```ts
 * import type { Matrix } from '@exponentialcms/datatypes';
 *
 * const table: Matrix = { columns: ['Day', 'Opens'], rows: [['Monday', '09:00'], ['Tuesday', null]] };
 * const html = table.rows.map((row) => `<tr>${row.map((c) => `<td>${c ?? ''}</td>`).join('')}</tr>`).join('');
 * ```
 */
export interface Matrix {
  columns: string[];
  rows: (string | null)[][];
}

/**
 * The value of an `ezgmaplocation` field (GraphQL type `GeoLocation`): latitude, longitude and address.
 *
 * @example
 * ```ts
 * import type { GeoLocation } from '@exponentialcms/datatypes';
 *
 * function mapLink(place: GeoLocation): string | null {
 *   return place.latitude === null || place.longitude === null ? null : `https://www.openstreetmap.org/?mlat=${place.latitude}&mlon=${place.longitude}`;
 * }
 * ```
 */
export interface GeoLocation {
  latitude: number | null;
  longitude: number | null;
  address: string | null;
}

/**
 * The value of an `ezsrrating` (star rating) field (GraphQL type `Rating`): the average, `null` without votes, and
 * the number of votes.
 *
 * @example
 * ```ts
 * import type { Rating } from '@exponentialcms/datatypes';
 *
 * const stars = (rating: Rating): string => (rating.average === null ? 'not rated yet' : `${rating.average.toFixed(1)} of 5 (${rating.count})`);
 * ```
 */
export interface Rating {
  average: number | null;
  count: number;
}

/**
 * The value of an `xrowmetadata` field (GraphQL type `Metadata`): title, description, keywords, sitemap priority and
 * change frequency, whether the sitemap uses it, and a canonical address.
 *
 * @example
 * ```ts
 * import type { Metadata } from '@exponentialcms/datatypes';
 *
 * function headTags(meta: Metadata): string[] {
 *   const tags: string[] = [];
 *   if (meta.description) tags.push(`<meta name="description" content="${meta.description}">`);
 *   if (meta.canonicalUrl) tags.push(`<link rel="canonical" href="${meta.canonicalUrl}">`);
 *   return tags;
 * }
 * ```
 */
export interface Metadata {
  title: string | null;
  description: string | null;
  keywords: string[];
  priority: string | null;
  change: string | null;
  sitemapUse: boolean | null;
  canonicalUrl: string | null;
}

/**
 * The value of an `ngenhancedlink` field (GraphQL type `EnhancedLink`): an `internal` link to content or an
 * `external` address, with its label, target, suffix and rel. `content` is the linked content when the user may read
 * it; type it with the parameter.
 *
 * @example
 * ```ts
 * import type { EnhancedLink } from '@exponentialcms/datatypes';
 *
 * type Linked = { name: string; url: string | null };
 * function href(link: EnhancedLink<Linked>): string | null {
 *   const base = link.type === 'internal' ? (link.content?.url ?? null) : link.url;
 *   return base === null ? null : base + (link.suffix ?? '');
 * }
 * ```
 */
export interface EnhancedLink<TContent = unknown> {
  type: 'internal' | 'external' | null;
  url: string | null;
  label: string | null;
  target: string | null;
  suffix: string | null;
  rel: string | null;
  content: TContent | null;
}

/**
 * One choice of an `ezoption` or `ezmultioption` field: its id, its text and the price it adds.
 *
 * @example
 * ```ts
 * import type { Option } from '@exponentialcms/datatypes';
 *
 * const large: Option = { id: 2, value: 'Large', additionalPrice: 1.5 };
 * ```
 */
export interface Option {
  id: number | null;
  value: string | null;
  additionalPrice: number | null;
}

/**
 * The value of an `ezoption` field (GraphQL type `OptionList`): a name and its choices.
 *
 * @example
 * ```ts
 * import type { OptionList } from '@exponentialcms/datatypes';
 *
 * const size: OptionList = { name: 'Size', options: [{ id: 1, value: 'Small', additionalPrice: 0 }] };
 * const values = size.options.map((o) => o.value);
 * ```
 */
export interface OptionList {
  name: string | null;
  options: Option[];
}

/**
 * One group of an `ezmultioption` field (the field is `[OptionGroup!]!`): a name and its choices.
 *
 * @example
 * ```ts
 * import type { OptionGroup } from '@exponentialcms/datatypes';
 *
 * const groups: OptionGroup[] = [{ name: 'Colour', options: [{ id: 1, value: 'Blue', additionalPrice: null }] }];
 * ```
 */
export interface OptionGroup {
  name: string | null;
  options: Option[];
}

/**
 * The value of an `ezrangeoption` field (GraphQL type `Range`): a name, start, stop and step.
 *
 * @example
 * ```ts
 * import type { Range } from '@exponentialcms/datatypes';
 *
 * function values(range: Range): number[] {
 *   const out: number[] = [];
 *   if (range.start === null || range.stop === null || !range.step) return out;
 *   for (let v = range.start; v <= range.stop; v += range.step) out.push(v);
 *   return out;
 * }
 * ```
 */
export interface Range {
  name: string | null;
  start: number | null;
  stop: number | null;
  step: number | null;
}

/**
 * One price of an `ezmultiprice` field (the field is `[CurrencyPrice!]!`): the currency code, the value and the
 * price type of the kernel.
 *
 * @example
 * ```ts
 * import type { CurrencyPrice } from '@exponentialcms/datatypes';
 *
 * const prices: CurrencyPrice[] = [{ currency: 'EUR', value: 19.9, type: 1 }, { currency: 'USD', value: 21.5, type: 1 }];
 * const euro = prices.find((p) => p.currency === 'EUR')?.value ?? null;
 * ```
 */
export interface CurrencyPrice {
  currency: string;
  value: number | null;
  type: number | null;
}

/**
 * One chosen value of an `ezenum` field (the field is `[EnumValue!]!`): the element and its value.
 *
 * @example
 * ```ts
 * import type { EnumValue } from '@exponentialcms/datatypes';
 *
 * const chosen: EnumValue[] = [{ element: 'Red', value: 'red' }];
 * ```
 */
export interface EnumValue {
  element: string | null;
  value: string | null;
}

/**
 * A tag of `eztags` (the field is `[Tag!]!`, and the root queries `tag` and `tags` answer it), while the eztags
 * extension is active on the site. `isSynonym` tags point to their main tag with `mainTagId`.
 *
 * @example
 * ```ts
 * import type { Tag } from '@exponentialcms/datatypes';
 *
 * function keywords(tags: Pick<Tag, 'keyword' | 'isSynonym'>[]): string[] {
 *   return tags.filter((t) => !t.isSynonym).map((t) => t.keyword);
 * }
 * ```
 */
export interface Tag {
  id: number;
  keyword: string;
  remoteId: string | null;
  parentId: number | null;
  mainTagId: number | null;
  isSynonym: boolean;
  depth: number | null;
  pathString: string | null;
  modified: IsoDateTime | null;
  languages: string[];
  url: string | null;
}

/**
 * A location (node) of the content tree, as `location`, `mainLocation`, `locations` and `parent` answer it.
 * `hidden` is hidden itself; `invisible` is hidden by an ancestor.
 *
 * @example
 * ```ts
 * import type { Location } from '@exponentialcms/datatypes';
 *
 * function breadcrumbIds(location: Pick<Location, 'pathString'>): number[] {
 *   return location.pathString.split('/').filter(Boolean).map(Number); // '/1/2/58/' -> [1, 2, 58]
 * }
 * ```
 */
export interface Location {
  id: number;
  remoteId: string | null;
  parentId: number | null;
  depth: number;
  pathString: string;
  priority: number | null;
  hidden: boolean;
  invisible: boolean;
  urlAlias: string | null;
  url: string | null;
}

/**
 * The fields every content type has (the GraphQL interface `Content`), whatever its class. A class's own type
 * adds one field per attribute; `@exponentialcms/codegen` generates those types.
 *
 * @example
 * ```ts
 * import type { ContentBase } from '@exponentialcms/datatypes';
 *
 * function isNewerThan(content: Pick<ContentBase, 'modified'>, days: number): boolean {
 *   return content.modified !== null && Date.now() - Date.parse(content.modified) < days * 86_400_000;
 * }
 * ```
 */
export interface ContentBase {
  id: number;
  remoteId: string;
  name: string;
  classIdentifier: string;
  className: string;
  published: IsoDateTime | null;
  modified: IsoDateTime | null;
  language: string;
  languages: string[];
  mainLanguage: string;
  ownerId: number | null;
  ownerName: string | null;
  sectionId: number | null;
  url: string | null;
  urlAlias: string | null;
  location: Location | null;
  mainLocation: Location | null;
  locations: Location[];
}

/**
 * A page of a list (`children`, `search`): `totalCount` (costs a count query; ask only when you show it),
 * `nodes`, `edges` with cursors, and `pageInfo` for cursor pagination.
 *
 * @example
 * ```ts
 * import type { ContentConnection } from '@exponentialcms/datatypes';
 *
 * type Item = { name: string };
 * function nextCursor(page: Pick<ContentConnection<Item>, 'pageInfo'>): string | null {
 *   return page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
 * }
 * ```
 */
export interface ContentConnection<TNode> {
  totalCount: number;
  nodes: TNode[];
  edges: { cursor: string; node: TNode }[];
  pageInfo: { hasNextPage: boolean; hasPreviousPage: boolean; startCursor: string | null; endCursor: string | null };
}
