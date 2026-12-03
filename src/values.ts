/**
 * The values of fields as the GraphQL API of Exponential answers them: one type per GraphQL type of the schema
 * (Image, RichText, BinaryFile ...). Every field of a type is optional in a query, so the generated types of
 * @exponentialcms/codegen pick the fields a query asks for; these are the full shapes.
 */

/** An ISO 8601 date and time (2026-10-29T13:45:00+00:00). */
export type IsoDateTime = string;
/** A date, 2026-10-29 (ezdate). */
export type IsoDate = string;
/** A time, 13:45:00 (eztime). */
export type IsoTime = string;

/** ezimage: every size is an image alias of image.ini, made when first asked for. */
export interface Image {
  url: string | null;
  width: number | null;
  height: number | null;
  mimeType: string | null;
  alt: string | null;
  variations: ImageVariation[];
}

export interface ImageVariation {
  alias: string;
  url: string | null;
  width: number | null;
  height: number | null;
  mimeType: string | null;
}

/** ezxmltext: the rendered HTML, the plain text, the stored XML and an excerpt. */
export interface RichText {
  html: string | null;
  text: string | null;
  xml: string | null;
  excerpt: string | null;
}

/** ezbinaryfile, ezmedia. */
export interface BinaryFile {
  fileName: string | null;
  mimeType: string | null;
  size: number | null;
  url: string | null;
}

/** ezprice. */
export interface Price {
  price: number | null;
  incVat: number | null;
  exVat: number | null;
  vatPercent: number | null;
}

/** ezurl. */
export interface Link {
  url: string | null;
  text: string | null;
}

/** A chosen option of ezselection. */
export interface SelectionOption {
  id: number;
  name: string | null;
}

/** ezcountry. */
export interface Country {
  code: string;
  name: string | null;
}

/** ezauthor. */
export interface Author {
  name: string | null;
}

/** ezmatrix. */
export interface Matrix {
  columns: string[];
  rows: (string | null)[][];
}

/** ezgmaplocation. */
export interface GeoLocation {
  latitude: number | null;
  longitude: number | null;
  address: string | null;
}

/** ezsrrating: average is null without votes. */
export interface Rating {
  average: number | null;
  count: number;
}

/** xrowmetadata. */
export interface Metadata {
  title: string | null;
  description: string | null;
  keywords: string[];
  priority: string | null;
  change: string | null;
  sitemapUse: boolean | null;
  canonicalUrl: string | null;
}

/** ngenhancedlink; `content` is the linked content when readable (any Content type). */
export interface EnhancedLink<TContent = unknown> {
  type: 'internal' | 'external' | null;
  url: string | null;
  label: string | null;
  target: string | null;
  suffix: string | null;
  rel: string | null;
  content: TContent | null;
}

/** A choice of ezoption. */
export interface Option {
  id: number | null;
  value: string | null;
  additionalPrice: number | null;
}

/** ezoption. */
export interface OptionList {
  name: string | null;
  options: Option[];
}

/** A group of ezmultioption. */
export interface OptionGroup {
  name: string | null;
  options: Option[];
}

/** ezrangeoption. */
export interface Range {
  name: string | null;
  start: number | null;
  stop: number | null;
  step: number | null;
}

/** A price of ezmultiprice in one currency. */
export interface CurrencyPrice {
  currency: string;
  value: number | null;
  type: number | null;
}

/** A chosen value of ezenum. */
export interface EnumValue {
  element: string | null;
  value: string | null;
}

/** A tag of eztags (while the eztags extension is active). */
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

/** A location of the content tree. */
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

/** The fields every content type has (the interface Content). */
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

/** A page of a list: totalCount (asked for separately), nodes, edges with cursors, pageInfo. */
export interface ContentConnection<TNode> {
  totalCount: number;
  nodes: TNode[];
  edges: { cursor: string; node: TNode }[];
  pageInfo: { hasNextPage: boolean; hasPreviousPage: boolean; startCursor: string | null; endCursor: string | null };
}
