# CodeGraph for Confluence

A Forge app prototype for Confluence Cloud. Add one PlantUML, Mermaid, or DBML
code block to the macro body; Confluence keeps the source in the page, and the
macro detects and renders it as an SVG.

The macro key changed from `plantuml-diagram` to `codegraph-diagram`. Existing
macro instances using the old key will not automatically migrate. Copy their
source before deploying this change and reinsert them using the CodeGraph macro.

Rendering and DBML parsing run in the browser; source is not sent to a public
diagram-rendering server. The prototype supports one code block per macro and
does not configure remote PlantUML `!include` libraries.

DBML diagrams show tables, columns, primary and single-column unique keys, and
relationships. Other DBML metadata such as defaults, notes, and non-key indexes
is not displayed. TablePartial injections and column types or names unsupported
by Mermaid ER syntax are reported as errors rather than silently omitted.

## Local checks

```sh
npm install
npm test
npm run typecheck
npm run build
```

## Marketplace launch

The free Marketplace launch package is defined in:

- [Marketplace listing draft](./docs/marketplace-listing.md)
- [Privacy policy draft](./docs/privacy-policy.md)
- [Support policy](./docs/support-policy.md)
- [Launch checklist](./docs/marketplace-launch-checklist.md)

The policy documents contain placeholders for publisher details and require
review by the publisher or legal counsel before public use.

## Forge setup

Register the app with Forge CLI to generate its app ID, then deploy and install
it on a Confluence Cloud development site. Forge CLI currently requires Node.js
22.23.4+ or 24.22.1+; check the current Forge getting-started guide before
installing the CLI.

To try the macro, edit a Confluence page, insert **CodeGraph**, add one code
block inside its body, and put PlantUML, Mermaid, or DBML source in that block.
Publish the page to see the rendered diagram.

```text
flowchart LR
  A[Write] --> B[Render]
```

```text
Table users {
  id int [pk]
  name varchar
}

Table posts {
  id int [pk]
  user_id int [ref: > users.id]
}
```
