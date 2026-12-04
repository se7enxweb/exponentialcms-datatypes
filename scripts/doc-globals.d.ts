// Ambient names the documentation's code blocks may use without setting them up first (scripts/check-doc-blocks.mjs
// type-checks every block with this file). Each stands for something your own application has.
import type { Image, RichText } from '@exponentialcms/datatypes';

declare global {
  /** An article as a query of your application read it: a title, rich text and an image. */
  const article: { title: string; intro: Pick<RichText, 'html' | 'text'>; image: Pick<Image, 'alt' | 'variations'> | null };
  /** The address of your site's GraphQL end point, `https://www.example.com/api/graphql`. */
  const endpoint: string;
  /** A personal API key with graphql:write, for mutations (servers only). */
  const apiKey: string;
}

export {};
