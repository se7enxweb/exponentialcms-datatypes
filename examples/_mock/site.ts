/**
 * A mock Exponential end point for the examples: a fetch function that answers `createContent` and `updateContent`
 * the way /api/graphql of a real installation does, and checks the FieldInput values the way the datatypes'
 * fromString() reads them. It is part of the examples, not of the package: copy it into your own tests, or use the
 * real fetch to talk to a real site.
 *
 *   const site = mockSite({ classes: { ng_article: { title: 'ezstring', publish_date: 'ezdatetime' } } });
 *   await site.fetch('https://demo.example.com/api/graphql', { method: 'POST', body: JSON.stringify({ query, variables }) });
 */

/** The fields of one class: attribute identifier to datatype. */
export type ClassDefinition = Record<string, string>;

export interface MockSiteOptions {
  /** The classes the mock knows, by class identifier. */
  classes: Record<string, ClassDefinition>;
  /** Attributes that must have a value in createContent, as "class/attribute". */
  required?: string[];
}

/** One field as the mock read it back from its string. */
export interface StoredField {
  identifier: string;
  datatype: string;
  value: string | undefined;
  format: string | undefined;
  /** The value split the way the datatype's fromString() splits it. */
  parsed: unknown;
}

export interface MockSite {
  fetch: (input: string, init: RequestInit) => Promise<Response>;
  /** What every successful mutation stored, in order. */
  stored: { mutation: string; classIdentifier: string; fields: StoredField[] }[];
}

/** Splits like eZStringUtils::explodeStr(): a backslash escapes the next character. */
export function explodeStr(text: string, delimiter: string): string[] {
  const out: string[] = [];
  let current = '';
  for (let i = 0; i < text.length; i++) {
    const char = text[i] ?? '';
    if (char === '\\' && i + 1 < text.length) {
      current += text[i + 1] ?? '';
      i++;
    } else if (char === delimiter) {
      out.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  out.push(current);
  return out;
}

function parse(datatype: string, value: string): unknown {
  switch (datatype) {
    case 'ezinteger':
    case 'ezfloat':
      return Number(value);
    case 'ezboolean':
      return value === '1';
    case 'ezdate':
    case 'ezdatetime':
      return new Date(Number(value) * 1000).toISOString();
    case 'ezselection':
      return explodeStr(value, '|');
    case 'ezcountry':
      return value.split(',');
    case 'ezkeyword':
      return value.split(',').map((k) => k.trim());
    case 'ezurl': {
      const bar = value.indexOf('|');
      return bar < 0 ? { url: value } : { url: value.slice(0, bar), text: value.slice(bar + 1) };
    }
    case 'ezauthor':
      return explodeStr(value, '&').map((a) => explodeStr(a, '|'));
    case 'ezmatrix':
      return explodeStr(value, '&').map((row) => explodeStr(row, '|'));
    case 'ezobjectrelationlist':
      return value === '' ? [] : value.split('-').map(Number);
    case 'ezobjectrelation':
      return value === '' ? null : Number(value);
    case 'ezprice': {
      const [price, vat, included] = value.split('|');
      return { price: Number(price), vatTypeId: Number(vat), vatIncluded: included === '1' };
    }
    default:
      return value;
  }
}

function answer(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'X-Request-Id': '00000000000000ab' } });
}

function error(message: string, code: string): Response {
  return answer({ data: null, errors: [{ message, extensions: { code, requestId: '00000000000000ab' } }] });
}

/** Creates a mock end point. */
export function mockSite(options: MockSiteOptions): MockSite {
  const stored: MockSite['stored'] = [];
  let nextId = 59338;
  const fetch: MockSite['fetch'] = async (_input, init) => {
    const body = JSON.parse(String(init.body)) as { query: string; variables?: Record<string, unknown> };
    const variables = body.variables ?? {};
    const mutation = /\b(createContent|updateContent)\b/.exec(body.query)?.[1];
    if (!mutation) return error('The mock answers createContent and updateContent only.', 'VALIDATION');
    if (!new Headers(init.headers).get('Authorization')) return error('Anonymous requests may not send mutations.', 'FORBIDDEN');
    const classIdentifier = String(variables['classIdentifier'] ?? 'ng_article');
    const definition = options.classes[classIdentifier];
    if (!definition) return error(`No class ${classIdentifier}.`, 'BAD_USER_INPUT');
    const fields: StoredField[] = [];
    for (const field of (variables['fields'] ?? []) as { identifier: string; value?: string; format?: string }[]) {
      const datatype = definition[field.identifier];
      if (!datatype) return error(`The class ${classIdentifier} has no attribute ${field.identifier}.`, 'BAD_USER_INPUT');
      if (field.format !== undefined && datatype !== 'ezxmltext') return error(`Only rich text takes a format.`, 'BAD_USER_INPUT');
      fields.push({ identifier: field.identifier, datatype, value: field.value, format: field.format, parsed: field.value === undefined ? undefined : parse(datatype, field.value) });
    }
    if (mutation === 'createContent') {
      for (const name of options.required ?? []) {
        const [cls, attribute] = name.split('/');
        if (cls === classIdentifier && !fields.some((f) => f.identifier === attribute && f.value)) {
          return error(`The field ${String(attribute)} is required.`, 'BAD_USER_INPUT');
        }
      }
    }
    stored.push({ mutation, classIdentifier, fields });
    const id = mutation === 'createContent' ? nextId++ : Number(variables['id']);
    return answer({ data: { [mutation]: { status: 'PUBLISHED', contentId: id, nodeId: id - 1892, version: 1 } } });
  };
  return { fetch, stored };
}

/** Prints unless the examples runner asked for quiet output. */
export function show(...values: unknown[]): void {
  if (process.env['EXAMPLES_QUIET'] !== '1') console.log(...values);
}
