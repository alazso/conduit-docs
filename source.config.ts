import { defineConfig, defineDocs } from 'fumadocs-mdx/config';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import type { Node, Parent, Literal } from 'unist';

// Version shown in dependency snippets and release file names. The
// CONDUIT_VERSION environment variable overrides it. .github/workflows/deploy.yml
// sets that variable from the latest GitHub release of alazso/Conduit.
const CONDUIT_VERSION = process.env.CONDUIT_VERSION || '0.3.5';
// Version shown in the snapshot dependency snippet. The CONDUIT_SNAPSHOT_VERSION
// environment variable overrides it. .github/workflows/deploy.yml sets that
// variable from the version in gradle.properties on the main branch of
// alazso/Conduit.
const CONDUIT_SNAPSHOT_VERSION =
  process.env.CONDUIT_SNAPSHOT_VERSION || '0.3.2-beta-SNAPSHOT';

// Replaces the CONDUIT_SNAPSHOT_VERSION and CONDUIT_VERSION tokens in every node
// that has a string value (text, inline code, code blocks), in table cells too.
// Runs before syntax highlighting. Link URLs and JSX attribute values are not
// replaced.
function remarkConduitVersion() {
  return (tree: Node) => {
    const walk = (node: Node) => {
      const literal = node as Literal;
      if (typeof literal.value === 'string') {
        literal.value = literal.value
          .split('CONDUIT_SNAPSHOT_VERSION')
          .join(CONDUIT_SNAPSHOT_VERSION)
          .split('CONDUIT_VERSION')
          .join(CONDUIT_VERSION);
      }
      const parent = node as Parent;
      if (Array.isArray(parent.children)) parent.children.forEach(walk);
    };
    walk(tree);
  };
}

// You can customize Zod schemas for frontmatter and `meta.json` here
// see https://fumadocs.dev/docs/mdx/collections
export const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

export default defineConfig({
  mdxOptions: {
    remarkPlugins: [remarkConduitVersion],
    // Catppuccin syntax themes pair well with the violet brand palette.
    rehypeCodeOptions: {
      themes: {
        light: 'catppuccin-latte',
        dark: 'catppuccin-mocha',
      },
    },
  },
});
