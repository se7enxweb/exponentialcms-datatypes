// A createContent mutation with fields built by fieldInput, sent with plain fetch to an end point (the mock here).
import assert from 'node:assert/strict';
import { fieldInput, type FieldInput } from '@exponentialcms/datatypes';
import { mockSite, show } from '../_mock/site.js';

const site = mockSite({
  classes: { ng_article: { title: 'ezstring', intro: 'ezxmltext', publish_date: 'ezdatetime', tags: 'ezkeyword', related: 'ezobjectrelationlist' } },
  required: ['ng_article/title'],
});
const endpoint = 'https://demo.example.com/api/graphql';
const apiKey = 'expk_1_secret'; // a key with graphql:write; servers only

const CreateArticle = `
  mutation CreateArticle($parentId: Int!, $classIdentifier: String!, $fields: [FieldInput!]!) {
    createContent(parentId: $parentId, classIdentifier: $classIdentifier, fields: $fields) { status contentId nodeId version }
  }
`;

async function createArticle(fields: FieldInput[]): Promise<{ status: string; contentId: number }> {
  const response = await site.fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ query: CreateArticle, variables: { parentId: 556, classIdentifier: 'ng_article', fields } }),
  });
  const answer = (await response.json()) as { data: { createContent: { status: string; contentId: number } } | null; errors?: { message: string; extensions: { code: string } }[] };
  if (answer.errors?.length) throw new Error(`${answer.errors[0]?.extensions.code}: ${answer.errors[0]?.message}`);
  if (!answer.data) throw new Error('no data');
  return answer.data.createContent;
}

const created = await createArticle([
  fieldInput('title', 'ezstring', 'Ten minutes of mobility'),
  fieldInput('intro', 'ezxmltext', 'Start every day.\n\nIt takes ten minutes.', 'TEXT'),
  fieldInput('publish_date', 'ezdatetime', '2026-10-29T13:45:00Z'),
  fieldInput('tags', 'ezkeyword', ['health', 'mobility']),
  fieldInput('related', 'ezobjectrelationlist', [312, 318]),
]);
show(created, site.stored[0]?.fields.map((f) => [f.identifier, f.parsed]));
assert.equal(created.status, 'PUBLISHED');
assert.deepEqual(site.stored[0]?.fields.find((f) => f.identifier === 'tags')?.parsed, ['health', 'mobility']);
assert.equal(site.stored[0]?.fields.find((f) => f.identifier === 'publish_date')?.parsed, '2026-10-29T13:45:00.000Z');

// the server's refusals come back as errors with codes
await assert.rejects(createArticle([fieldInput('intro', 'ezxmltext', 'No title', 'TEXT')]), /BAD_USER_INPUT: The field title is required/);
await assert.rejects(createArticle([fieldInput('colour', 'ezstring', 'red')]), /has no attribute colour/);
